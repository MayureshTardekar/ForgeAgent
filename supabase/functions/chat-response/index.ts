import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.47.0";
import {
    chatWithFallback,
    embedWithFallback,
    ProviderError,
    type ChatMessage,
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
const RAG_MATCH_COUNT = 5;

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

        // User-scoped: respects RLS (reads bot data, conversations)
        const supabaseClient = createClient(supabaseUrl, anonKey, {
            global: { headers: { Authorization: req.headers.get("Authorization")! } },
        });

        // Admin: bypasses RLS (writes usage_logs, reads user_plans)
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

        // ── Resolve authenticated user ────────────────────────────
        const {
            data: { user },
            error: authError,
        } = await supabaseClient.auth.getUser();
        if (authError || !user) {
            return errorResponse("Unauthorized", 401);
        }
        const userId = user.id;

        // ── Enforce daily usage limit ─────────────────────────────
        const { data: planRow } = await supabaseAdmin
            .from("user_plans")
            .select("plan, daily_limit")
            .eq("user_id", userId)
            .single();

        const userPlan = planRow?.plan ?? "free";
        const planLimit =
            planRow?.daily_limit ?? PLAN_DAILY_LIMITS[userPlan] ?? 50;

        if (planLimit !== Infinity) {
            const { count } = await supabaseAdmin
                .from("usage_logs")
                .select("*", { count: "exact", head: true })
                .eq("user_id", userId)
                .eq("request_type", "chat")
                .gte("created_at", new Date(Date.now() - 86400000).toISOString());

            if ((count ?? 0) >= planLimit) {
                console.warn(
                    `[chat-response] User ${userId} hit daily limit (${planLimit})`,
                );
                return errorResponse(
                    `Daily limit reached (${planLimit} requests/day on ${userPlan} plan). Upgrade for more.`,
                    429,
                );
            }
        }

        // ── Domain whitelist check ────────────────────────────────
        const origin = req.headers.get("Origin");
        if (origin) {
            const { data: allowedDomains, error: domainError } =
                await supabaseClient
                    .from("bot_allowed_domains")
                    .select("domain")
                    .eq("bot_id", bot_id);

            if (!domainError && allowedDomains && allowedDomains.length > 0) {
                const isAllowed = allowedDomains.some(
                    (d: { domain: string }) =>
                        d.domain === "*" ||
                        origin === d.domain ||
                        origin.endsWith(d.domain),
                );
                if (!isAllowed) {
                    console.warn(
                        `[chat-response] Blocked origin: ${origin} for bot ${bot_id}`,
                    );
                    return errorResponse("Domain not allowed", 403);
                }
            }
        }

        // ── Generate query embedding for RAG ─────────────────────
        let queryEmbedding: number[];
        try {
            const embedResult = await embedWithFallback(query);
            queryEmbedding = embedResult.embedding;
            console.log(
                `[chat-response] Embedding via ${embedResult.provider}:${embedResult.model}`,
            );
        } catch (err) {
            if (err instanceof ProviderError && err.status === 429) {
                return errorResponse(
                    "Rate limit exceeded. Please try again later.",
                    429,
                );
            }
            throw err;
        }

        // ── RAG: vector similarity search ─────────────────────────
        const { data: chunks, error: matchError } = await supabaseClient.rpc(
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

        // ── Fetch bot personality config ──────────────────────────
        const { data: botConfig } = await supabaseClient
            .from("bot_configs")
            .select("personality, welcome_message")
            .eq("bot_id", bot_id)
            .single();

        // ── Build messages ────────────────────────────────────────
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

        // ── Generate response with fallback chain ─────────────────
        let chatResult;
        try {
            chatResult = await chatWithFallback(messages);
            console.log(
                `[chat-response] Chat via ${chatResult.provider}:${chatResult.model}`,
            );
        } catch (err) {
            if (err instanceof ProviderError) {
                if (err.status === 429) {
                    return errorResponse(
                        "Rate limit exceeded. Please try again later.",
                        429,
                    );
                }
                if (err.status === 503) {
                    return errorResponse(
                        "AI service temporarily unavailable. Please try again in a minute.",
                        503,
                    );
                }
            }
            throw err;
        }

        const answer = chatResult.text;

        // ── Log usage ─────────────────────────────────────────────
        await supabaseAdmin.from("usage_logs").insert({
            user_id: userId,
            bot_id: bot_id,
            request_type: "chat",
            provider_used: chatResult.provider,
        });

        // ── Persist conversation history ──────────────────────────
        let convId = conversation_id;
        if (!convId) {
            const { data: conv } = await supabaseClient
                .from("conversations")
                .insert({ bot_id })
                .select()
                .single();
            convId = conv?.id;
        }

        if (convId) {
            await supabaseClient.from("messages").insert([
                { conversation_id: convId, role: "user", content: query },
                { conversation_id: convId, role: "assistant", content: answer },
            ]);
        }

        return new Response(
            JSON.stringify({ answer, conversation_id: convId }),
            {
                headers: { ...corsHeaders, "Content-Type": "application/json" },
                status: 200,
            },
        );
    } catch (error) {
        console.error("[chat-response] Unhandled error:", error);
        const message = error instanceof Error ? error.message : "Unknown error";
        return errorResponse(message, 500);
    }
});
