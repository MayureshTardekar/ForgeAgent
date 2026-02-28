import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.47.0";
import {
    chatWithFallback,
    embedWithFallback,
    ProviderError,
    type ChatMessage,
    type UserKey,
} from "../_shared/ai-providers.ts";
import { corsHeaders } from "../_shared/cors.ts";

// ─── Plan Limits ─────────────────────────────────────────────

const PLAN_DAILY_LIMITS: Record<string, number> = {
    free: 50,
    pro: 500,
    premium: Infinity,
};

// ─── Constants ───────────────────────────────────────────────

const UUID_REGEX =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const MAX_QUERY_LENGTH = 5000;
const RAG_MATCH_THRESHOLD = 0.5;
const RAG_MATCH_COUNT = 3;

// ─── Helper ──────────────────────────────────────────────────

function errorResponse(message: string, status: number): Response {
    return new Response(JSON.stringify({ error: message }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status,
    });
}

// ─── Handler ─────────────────────────────────────────────────

serve(async (req) => {
    if (req.method === "OPTIONS") {
        return new Response("ok", { headers: corsHeaders });
    }

    try {
        // ── Supabase clients ──────────────────────────────────────
        const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
        const anonKey = Deno.env.get("SUPABASE_ANON_KEY") ?? "";
        const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";

        const supabaseClient = createClient(supabaseUrl, anonKey, {
            global: { headers: { Authorization: req.headers.get("Authorization")! } },
        });
        const supabaseAdmin = createClient(supabaseUrl, serviceKey);

        // ── Parse + validate request ──────────────────────────────
        const { bot_id, query, conversation_id } = await req.json();

        if (!bot_id || !UUID_REGEX.test(bot_id)) {
            return errorResponse("Invalid bot_id format", 400);
        }
        if (!query || typeof query !== "string" || query.trim().length === 0) {
            return errorResponse("Query is required", 400);
        }
        if (query.length > MAX_QUERY_LENGTH) {
            return errorResponse(
                `Query too long (max ${MAX_QUERY_LENGTH} characters)`,
                400,
            );
        }
        if (conversation_id && !UUID_REGEX.test(conversation_id)) {
            return errorResponse("Invalid conversation_id format", 400);
        }

        // ── Phase 1: Parallel — auth + bot config + domain check ─
        const origin = req.headers.get("Origin");

        const [authResult, domainsResult, botConfigResult] = await Promise.all([
            supabaseClient.auth.getUser(),
            origin
                ? supabaseClient.from("bot_allowed_domains").select("domain").eq("bot_id", bot_id)
                : Promise.resolve({ data: null, error: null }),
            supabaseClient.from("bot_configs")
                .select("personality, welcome_message, chat_provider, embedding_provider, use_own_key")
                .eq("bot_id", bot_id)
                .single(),
        ]);

        // Early exit: auth
        const { data: { user }, error: authError } = authResult;
        if (authError || !user) {
            return errorResponse("Unauthorized", 401);
        }
        const userId = user.id;

        // Early exit: domain whitelist
        if (origin) {
            const { data: allowedDomains, error: domainError } = domainsResult;
            if (!domainError && allowedDomains && allowedDomains.length > 0) {
                const isAllowed = allowedDomains.some(
                    (d: { domain: string }) =>
                        d.domain === "*" ||
                        origin === d.domain ||
                        origin.endsWith(d.domain),
                );
                if (!isAllowed) {
                    console.warn(`[chat-response] Blocked origin: ${origin} for bot ${bot_id}`);
                    return errorResponse("Domain not allowed", 403);
                }
            }
        }

        const botConfig = botConfigResult.data;

        // ── Phase 2: Parallel — plan check + BYOK keys ───────────
        const byokProviders = botConfig?.use_own_key
            ? [...new Set([botConfig.chat_provider ?? "gemini", botConfig.embedding_provider ?? "gemini"])]
            : [];

        const [planResult, userKeysResult] = await Promise.all([
            supabaseAdmin.from("user_plans")
                .select("plan, daily_limit")
                .eq("user_id", userId)
                .single(),
            byokProviders.length > 0
                ? supabaseAdmin.from("user_api_keys")
                    .select("provider, encrypted_key")
                    .eq("user_id", userId)
                    .in("provider", byokProviders)
                : Promise.resolve({ data: null }),
        ]);

        // Enforce daily usage limit
        const planRow = planResult.data;
        const userPlan = planRow?.plan ?? "free";
        const planLimit = planRow?.daily_limit ?? PLAN_DAILY_LIMITS[userPlan] ?? 50;

        if (planLimit !== Infinity) {
            const { count } = await supabaseAdmin
                .from("usage_logs")
                .select("*", { count: "exact", head: true })
                .eq("user_id", userId)
                .eq("request_type", "chat")
                .gte("created_at", new Date(Date.now() - 86400000).toISOString());

            if ((count ?? 0) >= planLimit) {
                console.warn(`[chat-response] User ${userId} hit daily limit (${planLimit})`);
                return errorResponse(
                    `Daily limit reached (${planLimit} requests/day on ${userPlan} plan). Upgrade for more.`,
                    429,
                );
            }
        }

        // Resolve BYOK keys
        let chatUserKey: UserKey | undefined;
        let embedUserKey: UserKey | undefined;

        if (botConfig?.use_own_key && userKeysResult.data?.length) {
            const chatProvider = botConfig.chat_provider ?? "gemini";
            const embedProvider = botConfig.embedding_provider ?? "gemini";
            const keyMap = Object.fromEntries(
                userKeysResult.data.map((k: { provider: string; encrypted_key: string }) => [k.provider, k.encrypted_key]),
            );
            if (keyMap[chatProvider]) {
                chatUserKey = { provider: chatProvider, key: keyMap[chatProvider] };
            }
            if (keyMap[embedProvider]) {
                embedUserKey = { provider: embedProvider, key: keyMap[embedProvider] };
            }
        }

        // ── Phase 3: AI calls (sequential — each depends on previous) ─
        // 3a. Generate query embedding
        let queryEmbedding: number[];
        try {
            const embedResult = await embedWithFallback(query, embedUserKey);
            queryEmbedding = embedResult.embedding;
            console.log(`[chat-response] Embedding via ${embedResult.provider}:${embedResult.model}`);
        } catch (err) {
            if (err instanceof ProviderError && err.status === 429) {
                return errorResponse("Rate limit exceeded. Please try again later.", 429);
            }
            throw err;
        }

        // 3b. Vector similarity search
        const { data: chunks, error: matchError } = await supabaseAdmin.rpc(
            "match_documents",
            {
                bot_id_param: bot_id,
                query_embedding: queryEmbedding,
                match_threshold: RAG_MATCH_THRESHOLD,
                match_count: RAG_MATCH_COUNT,
            },
        );

        if (matchError) {
            console.error("[chat-response] Vector search error:", matchError);
        }

        const contextText =
            chunks?.map((c: { content: string }) => c.content).join("\n---\n") ?? "";

        // 3c. Build messages + generate response
        const systemPrompt = [
            "You are a helpful AI assistant.",
            `Personality: ${botConfig?.personality ?? "professional"}.`,
            "",
            "Use the following context to answer the user's question.",
            "If the answer is not in the context, politely say you don't know based on the available documents.",
            "",
            "Context:",
            contextText || "No documents available yet.",
        ].join("\n");

        const messages: ChatMessage[] = [
            { role: "system", content: systemPrompt },
            { role: "user", content: query },
        ];

        let chatResult;
        try {
            chatResult = await chatWithFallback(messages, chatUserKey);
            console.log(`[chat-response] Chat via ${chatResult.provider}:${chatResult.model}`);
        } catch (err) {
            if (err instanceof ProviderError) {
                if (err.status === 429) {
                    return errorResponse("Rate limit exceeded. Please try again later.", 429);
                }
                if (err.status === 503) {
                    return errorResponse("AI service temporarily unavailable. Please try again in a minute.", 503);
                }
            }
            throw err;
        }

        const answer = chatResult.text;

        // ── Phase 4: Fire-and-forget writes (don't block response) ─
        let convId = conversation_id;

        // Create conversation if needed (must await for convId)
        if (!convId) {
            const { data: conv } = await supabaseClient
                .from("conversations")
                .insert({ bot_id })
                .select()
                .single();
            convId = conv?.id;
        }

        // Fire-and-forget: log usage + persist messages
        Promise.all([
            supabaseAdmin.from("usage_logs").insert({
                user_id: userId,
                bot_id: bot_id,
                request_type: "chat",
                provider_used: chatResult.provider,
            }),
            convId
                ? supabaseClient.from("messages").insert([
                    { conversation_id: convId, role: "user", content: query },
                    { conversation_id: convId, role: "assistant", content: answer },
                ])
                : Promise.resolve(),
        ]).catch((err) => console.error("[chat-response] Background write error:", err));

        return new Response(
            JSON.stringify({ answer, conversation_id: convId }),
            {
                headers: { ...corsHeaders, "Content-Type": "application/json" },
                status: 200,
            },
        );
    } catch (error) {
        console.error("[chat-response] Unhandled error:", error);
        return errorResponse("An unexpected error occurred. Please try again.", 500);
    }
});
