import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.47.0";
import {
    chatWithFallback,
    chatStreamWithFallback,
    embedWithFallback,
    geminiChatWithTools,
    geminiChatWithFunctionResponse,
    ProviderError,
    type ChatMessage,
    type ToolDefinition,
    type UserKey,
} from "../_shared/ai-providers.ts";
import { corsHeaders, getCorsHeaders } from "../_shared/cors.ts";

// ─── Plan Limits ─────────────────────────────────────────────

const PLAN_DAILY_LIMITS: Record<string, number> = {
    free: 50,
    pro: 500,
    premium: Infinity,
};

// Per-minute burst limits (prevents abuse / runaway loops)
const PLAN_BURST_LIMITS: Record<string, number> = {
    free: 10,
    pro: 30,
    premium: 60,
};

// ─── Constants ───────────────────────────────────────────────

const UUID_REGEX =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const MAX_QUERY_LENGTH = 5000;
const RAG_MATCH_THRESHOLD = 0.62;
const RAG_MATCH_COUNT = 10;

// ─── Handler ─────────────────────────────────────────────────

serve(async (req) => {
    const cors = getCorsHeaders(req);

    function errorResponse(message: string, status: number): Response {
        return new Response(JSON.stringify({ error: message }), {
            headers: { ...cors, "Content-Type": "application/json" },
            status,
        });
    }

    if (req.method === "OPTIONS") {
        return new Response("ok", { headers: cors });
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
        const { bot_id, query, conversation_id, stream: wantStream, widget: isWidget } = await req.json();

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

        let userId: string;
        let botConfig: any;

        if (isWidget) {
            // Widget mode: no user auth required, look up bot owner
            const [botResult, domainsResult, botConfigResult] = await Promise.all([
                supabaseAdmin.from("bots").select("user_id").eq("id", bot_id).single(),
                origin
                    ? supabaseAdmin.from("bot_allowed_domains").select("domain").eq("bot_id", bot_id)
                    : Promise.resolve({ data: null, error: null }),
                supabaseAdmin.from("bot_configs")
                    .select("personality, welcome_message, chat_provider, embedding_provider, use_own_key, instructions")
                    .eq("bot_id", bot_id)
                    .single(),
            ]);

            if (!botResult.data) {
                return errorResponse("Bot not found", 404);
            }
            userId = botResult.data.user_id;
            botConfig = botConfigResult.data;

            // Enforce domain whitelist for widget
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
        } else {
            // Dashboard mode: user must be authenticated
            const [authResult, domainsResult, botConfigResult] = await Promise.all([
                supabaseClient.auth.getUser(),
                origin
                    ? supabaseClient.from("bot_allowed_domains").select("domain").eq("bot_id", bot_id)
                    : Promise.resolve({ data: null, error: null }),
                supabaseClient.from("bot_configs")
                    .select("personality, welcome_message, chat_provider, embedding_provider, use_own_key, instructions")
                    .eq("bot_id", bot_id)
                    .single(),
            ]);

            const { data: { user }, error: authError } = authResult;
            if (authError || !user) {
                return errorResponse("Unauthorized", 401);
            }
            userId = user.id;
            botConfig = botConfigResult.data;

            // Domain whitelist check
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
        }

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

        // Enforce per-minute burst limit
        const burstLimit = PLAN_BURST_LIMITS[userPlan] ?? 10;
        {
            const { count: burstCount } = await supabaseAdmin
                .from("usage_logs")
                .select("*", { count: "exact", head: true })
                .eq("user_id", userId)
                .eq("request_type", "chat")
                .gte("created_at", new Date(Date.now() - 60000).toISOString());

            if ((burstCount ?? 0) >= burstLimit) {
                console.warn(`[chat-response] User ${userId} hit burst limit (${burstLimit}/min)`);
                return errorResponse(
                    "Too many requests. Please wait a moment before sending another message.",
                    429,
                );
            }
        }

        // Resolve BYOK keys (decrypt from DB)
        let chatUserKey: UserKey | undefined;
        let embedUserKey: UserKey | undefined;

        if (botConfig?.use_own_key && userKeysResult.data?.length) {
            const chatProvider = botConfig.chat_provider ?? "gemini";
            const embedProvider = botConfig.embedding_provider ?? "gemini";

            const keyMap: Record<string, string> = {};
            for (const k of userKeysResult.data as { provider: string; encrypted_key: string }[]) {
                try {
                    const { data: decrypted, error: decryptErr } = await supabaseAdmin.rpc(
                        'decrypt_api_key',
                        { encrypted_key_val: k.encrypted_key }
                    );
                    if (!decryptErr && decrypted) {
                        keyMap[k.provider] = decrypted;
                    } else {
                        console.warn(`[chat-response] Failed to decrypt key for ${k.provider}:`, decryptErr?.message);
                        // Fallback: use raw value (may be unencrypted legacy key)
                        keyMap[k.provider] = k.encrypted_key;
                    }
                } catch {
                    // Decryption not available — use raw value
                    keyMap[k.provider] = k.encrypted_key;
                }
            }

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

        // 3b. Hybrid Vector + Keyword Search (RRF)
        const { data: chunks, error: matchError } = await supabaseAdmin.rpc(
            "match_documents_hybrid",
            {
                bot_id_param: bot_id,
                query_text: query,
                query_embedding: queryEmbedding,
                match_threshold: RAG_MATCH_THRESHOLD,
                match_count: RAG_MATCH_COUNT,
            },
        );

        if (matchError) {
            console.error("[chat-response] Vector search error:", matchError);
        }

        const contextText =
            chunks?.map((c: { content: string; filename?: string }, idx: number) =>
                `[Chunk-${idx + 1}] [Source: ${c.filename || "document"}]\n${c.content}`
            ).join("\n---\n") ?? "";

        // 3c. Load bot actions (for tool calling)
        const { data: botActions } = await supabaseAdmin
            .from("bot_actions")
            .select("name, description, api_url, method, headers, params_schema")
            .eq("bot_id", bot_id)
            .eq("is_active", true);

        const tools: ToolDefinition[] = (botActions ?? []).map((a: any) => ({
            name: a.name,
            description: a.description,
            parameters: a.params_schema ?? { type: "object", properties: {} },
        }));

        // Action lookup map for execution
        const actionMap = new Map(
            (botActions ?? []).map((a: any) => [a.name, a]),
        );

        // 3d. Build messages + generate response
        const hasContext = (chunks?.length ?? 0) > 0;
        // hasKnowledgeBase = true if the vector search ran successfully (even with 0 results),
        // meaning docs exist but this query didn't match any of them
        const hasKnowledgeBase = Array.isArray(chunks) && !matchError;
        const isOffTopic = hasKnowledgeBase && !hasContext;
        const hasInstructions = !!botConfig?.instructions?.trim();

        // A bot is "specialized" if it has instructions OR has documents in its knowledge base.
        // Specialized bots NEVER fall back to general LLM knowledge.
        const isSpecialized = hasInstructions || hasKnowledgeBase;

        console.log(`[chat-response] RAG state: hasContext=${hasContext}, hasKnowledgeBase=${hasKnowledgeBase}, isOffTopic=${isOffTopic}, isSpecialized=${isSpecialized}, chunks=${chunks?.length ?? 0}, matchError=${!!matchError}`);

        // -- Build the system prompt in clear, non-contradictory sections --
        const promptParts: string[] = [
            "You are a helpful AI assistant.",
            `Personality: ${botConfig?.personality ?? "professional"}.`,
        ];

        // Section 1: Bot-specific instructions (highest priority)
        if (hasInstructions) {
            promptParts.push(
                "",
                "=== YOUR INSTRUCTIONS (HIGHEST PRIORITY - ALWAYS FOLLOW) ===",
                botConfig!.instructions,
                "================================================================",
            );
        }

        // Section 2: Language rule
        promptParts.push(
            "",
            "LANGUAGE RULE: Always detect and match the language of the user's message.",
        );

        // Section 3: Knowledge and scope rules
        if (hasContext) {
            // Relevant documents were found -- answer ONLY from them
            promptParts.push(
                "",
                "=== KNOWLEDGE BASE RULES ===",
                "Relevant documents from the knowledge base are provided in the CONTEXT section below.",
                "Rule 1: For factual/knowledge questions -- answer STRICTLY and ONLY from the CONTEXT. Do NOT use any external or general knowledge.",
                "Rule 2: If the answer is not found in the CONTEXT, say exactly: \"I don't have information on that in my knowledge base.\" -- do NOT guess.",
                "Rule 3: For casual messages (greetings, thanks, small talk) -- respond briefly and naturally.",
                "Rule 4: Cite the chunk ID(s) you used at the end of every factual sentence, e.g. '[Chunk-2]'. If you cannot cite a specific chunk, do NOT state the fact.",
                "Rule 5: If NO chunk supports a claim, output exactly: \"I don't have information on that in my knowledge base.\" — do NOT guess or infer.",
                "=========================",
                "",
                "=== CONTEXT ===",
                contextText,
                "===============",
            );
        } else if (isOffTopic) {
            // Vector search ran but found NO matching documents
            const offTopicRules: string[] = [
                "",
                "=== STRICT SCOPE RULES ===",
                "The user's question did NOT match any documents in your knowledge base.",
                "Rule 1: For ANY factual, technical, or informational question -- you MUST NOT answer it. You have no information on this topic.",
                "Rule 2: NEVER use general world knowledge or training data to answer. Your knowledge is limited to your documents only.",
                "Rule 3: For casual messages (greetings, thanks, small talk) -- respond briefly and warmly.",
                "Rule 4: For out-of-scope questions -- politely say this topic is outside your knowledge base and suggest what topics you CAN help with.",
                "=========================",
            ];
            if (hasInstructions) {
                offTopicRules.splice(-1, 0, "Rule 5: Use your instructions above to describe your focus area to the user.");
            }
            promptParts.push(...offTopicRules);
        } else if (isSpecialized) {
            // Specialized bot but no documents yet uploaded
            const specializedRules: string[] = [
                "",
                "=== STRICT SCOPE RULES ===",
                "No documents have been uploaded to your knowledge base yet.",
                "Rule 1: Do NOT answer factual or knowledge questions using general LLM knowledge. You have no verified information source.",
                "Rule 2: For casual messages (greetings, thanks, small talk) -- respond briefly and naturally.",
                "Rule 3: For any substantive question -- politely inform the user that your knowledge base is empty and they should upload relevant documents first.",
                "=========================",
            ];
            if (hasInstructions) {
                specializedRules.splice(-1, 0, "Rule 4: You may describe your focus area (from your instructions) but only answer questions once documents are uploaded.");
            }
            promptParts.push(...specializedRules);
        } else {
            // Truly general-purpose bot: no instructions, no documents
            promptParts.push(
                "",
                "No documents have been uploaded to this bot's knowledge base yet.",
                "Answer the user's question using your general knowledge. Keep responses helpful and concise.",
            );
        }

        if (tools.length > 0) {
            promptParts.push(
                "",
                "You also have access to actions/tools you can call to help the user. Use them when appropriate.",
            );
        }

        const systemPrompt = promptParts.filter((p) => p.trim().length > 0).join("\n");

        // ── Resolve conversation ID early (needed for memory + both paths) ─
        const dbClient = isWidget ? supabaseAdmin : supabaseClient;
        let convId = conversation_id;
        const isNewConv = !convId;
        if (!convId) {
            const { data: conv } = await dbClient
                .from("conversations")
                .insert({ bot_id })
                .select()
                .single();
            convId = conv?.id;
        }

        // ── Fetch conversation history for multi-turn memory ─
        let conversationHistory: ChatMessage[] = [];
        if (convId && !isNewConv) {
            const { data: prevMessages } = await supabaseAdmin
                .from("messages")
                .select("role, content")
                .eq("conversation_id", convId)
                .order("created_at", { ascending: true })
                .limit(10);

            if (prevMessages && prevMessages.length > 0) {
                conversationHistory = prevMessages.map((m: { role: string; content: string }) => ({
                    role: m.role as "user" | "assistant",
                    content: m.content,
                }));
            }
        }

        // ── Hard-restrict the user's query for off-topic / specialized bots ──
        // This wrapper prevents Gemini Flash from ignoring system-level scope rules.
        const shouldRestrict = isSpecialized && !hasContext && !matchError;
        const restrictionReason = isOffTopic
            ? "zero documents matched your query in the knowledge base"
            : "the knowledge base has no documents yet";

        const effectiveQuery = shouldRestrict
            ? `User asked: "${query}"\n\n[ENFORCEMENT: ${restrictionReason}. You are STRICTLY FORBIDDEN from answering this question using general knowledge or training data. You MUST decline and redirect the user. Maximum 2 sentences. Do NOT explain what you know about the topic -- just say it is outside your knowledge base.]`
            : query;

        const messages: ChatMessage[] = [
            { role: "system", content: systemPrompt },
            ...conversationHistory,
            { role: "user", content: effectiveQuery },
        ];

        // ── Human handoff: explicit request ─────────────────────
        const HANDOFF_PHRASES = [
            "__request_human_handoff__",
            "talk to human", "talk to a human", "talk to agent",
            "customer support", "real person", "human agent",
            "agent se baat", "connect me to", "speak to someone",
        ];

        const queryLower = query.toLowerCase().trim();
        const isHandoffRequest = HANDOFF_PHRASES.some((p) => queryLower.includes(p));

        if (isHandoffRequest && convId) {
            const handoffAnswer =
                "I'm connecting you to a human agent. Someone will be with you shortly.";

            // Create handoff + save messages in parallel
            await Promise.all([
                supabaseAdmin.from("human_handoffs").insert({
                    conversation_id: convId,
                    reason: query === "__REQUEST_HUMAN_HANDOFF__"
                        ? "User requested human support"
                        : `User asked: "${query.slice(0, 200)}"`,
                    status: "pending",
                }),
                dbClient.from("messages").insert([
                    { conversation_id: convId, role: "user", content: query },
                    { conversation_id: convId, role: "assistant", content: handoffAnswer, confidence: "high" },
                ]),
                supabaseAdmin.from("usage_logs").insert({
                    user_id: userId, bot_id, request_type: "chat", provider_used: "handoff",
                }),
            ]);

            // Fire webhooks
            fireWebhooks(supabaseAdmin, userId, bot_id, {
                isNewConversation: isNewConv,
                confidence: "high",
                query,
                conversationId: convId,
            }).catch((e) => console.error("[chat-response] Webhook error:", e));

            if (wantStream) {
                const encoder = new TextEncoder();
                const body = new ReadableStream({
                    start(controller) {
                        controller.enqueue(encoder.encode(
                            `data: ${JSON.stringify({ token: handoffAnswer })}\n\n`
                        ));
                        controller.enqueue(encoder.encode(
                            `data: ${JSON.stringify({ done: true, conversation_id: convId, handoff_requested: true })}\n\n`
                        ));
                        controller.close();
                    },
                });
                return new Response(body, {
                    headers: { ...cors, "Content-Type": "text/event-stream", "Cache-Control": "no-cache", "Connection": "keep-alive" },
                    status: 200,
                });
            }

            return new Response(
                JSON.stringify({ answer: handoffAnswer, conversation_id: convId, handoff_requested: true }),
                { headers: { ...cors, "Content-Type": "application/json" }, status: 200 },
            );
        }

        // ── Helper: detect confidence level from answer ──
        function detectConfidence(text: string): "high" | "low" | "unanswered" {
            const lowerText = text.toLowerCase();
            if (
                lowerText.includes("i don't have information") ||
                lowerText.includes("i don't know") ||
                lowerText.includes("not in my knowledge") ||
                lowerText.includes("no information about that")
            ) {
                return "unanswered";
            }
            if (
                lowerText.includes("i'm not sure") ||
                lowerText.includes("might be") ||
                lowerText.includes("i think")
            ) {
                return "low";
            }
            return "high";
        }

        // ── Helper: auto-handoff on consecutive unanswered ──
        async function checkAutoHandoff(
            confidence: string,
            conversationId: string | null,
        ): Promise<boolean> {
            if (confidence !== "unanswered" || !conversationId) return false;
            try {
                // Check for existing pending/in_progress handoff on this conversation
                const { data: existing } = await supabaseAdmin
                    .from("human_handoffs")
                    .select("id")
                    .eq("conversation_id", conversationId)
                    .in("status", ["pending", "in_progress"])
                    .limit(1);

                if (existing && existing.length > 0) return false; // Already has active handoff

                // Check last 2 assistant messages for consecutive unanswered
                const { data: recentMsgs } = await supabaseAdmin
                    .from("messages")
                    .select("confidence")
                    .eq("conversation_id", conversationId)
                    .eq("role", "assistant")
                    .order("created_at", { ascending: false })
                    .limit(2);

                const consecutiveUnanswered = (recentMsgs ?? [])
                    .filter((m: any) => m.confidence === "unanswered").length;

                // Current message is unanswered + at least 1 previous unanswered = 2+ consecutive
                if (consecutiveUnanswered >= 1) {
                    await supabaseAdmin.from("human_handoffs").insert({
                        conversation_id: conversationId,
                        reason: "Bot unable to answer multiple queries consecutively",
                        status: "pending",
                    });
                    console.log(`[chat-response] Auto-handoff created for conversation ${conversationId}`);
                    return true;
                }
            } catch (err) {
                console.error("[chat-response] Auto-handoff check failed:", err);
            }
            return false;
        }

        // ── Helper: execute a bot action's API call ──
        async function executeAction(
            actionName: string,
            args: Record<string, unknown>,
        ): Promise<unknown> {
            const action = actionMap.get(actionName);
            if (!action) return { error: `Action ${actionName} not found` };

            try {
                let url: string = action.api_url;
                // Replace URL placeholders with args
                for (const [key, val] of Object.entries(args)) {
                    url = url.replace(`{${key}}`, encodeURIComponent(String(val)));
                }

                const headers: Record<string, string> = {
                    "Content-Type": "application/json",
                    ...(action.headers ?? {}),
                };

                const fetchOpts: RequestInit = {
                    method: action.method,
                    headers,
                };

                if (action.method !== "GET" && Object.keys(args).length > 0) {
                    fetchOpts.body = JSON.stringify(args);
                }

                const res = await fetch(url, fetchOpts);
                const body = await res.text();

                try {
                    return JSON.parse(body);
                } catch {
                    return { result: body.slice(0, 2000) };
                }
            } catch (err) {
                console.error(`[chat-response] Action ${actionName} failed:`, err);
                return { error: `Failed to execute action: ${(err as Error).message}` };
            }
        }

        // ── AI Call with optional tool calling ──
        let answer: string;
        let providerUsed: string;

        if (tools.length > 0) {
            // Use function calling path
            const geminiKeys = [
                Deno.env.get("GEMINI_KEY_1"),
                Deno.env.get("GEMINI_KEY_2"),
                Deno.env.get("GEMINI_KEY_3"),
            ].filter(Boolean) as string[];
            const apiKey = chatUserKey?.key ?? geminiKeys[0];

            try {
                // Use low temperature (0.05) strictly when context is present to force grounded answers
                const result = await geminiChatWithTools(messages, tools, apiKey, hasContext ? 0.05 : 0.7);

                if (result.functionCall) {
                    // Execute the action
                    console.log(`[chat-response] Gemini wants to call: ${result.functionCall.name}(${JSON.stringify(result.functionCall.args)})`);
                    const actionResult = await executeAction(result.functionCall.name, result.functionCall.args);
                    console.log(`[chat-response] Action result:`, JSON.stringify(actionResult).slice(0, 200));

                    // Send function response back to Gemini for final answer
                    const finalResult = await geminiChatWithFunctionResponse(
                        messages,
                        tools,
                        result.functionCall.name,
                        actionResult,
                        apiKey,
                        hasContext ? 0.05 : 0.7,
                    );
                    answer = finalResult.text;
                    providerUsed = finalResult.provider;
                } else {
                    answer = result.text;
                    providerUsed = result.provider;
                }
            } catch (err) {
                if (err instanceof ProviderError) {
                    if (err.status === 429) return errorResponse("Rate limit exceeded. Please try again later.", 429);
                    if (err.status === 503) return errorResponse("AI service temporarily unavailable.", 503);
                }
                throw err;
            }
        } else if (wantStream) {
            // ── STREAMING PATH (no tools) ──
            let streamResult;
            try {
                // Low temperature for grounded context retrieval
                streamResult = await chatStreamWithFallback(messages, chatUserKey, hasContext ? 0.05 : 0.7);
                console.log(`[chat-response] Stream via ${streamResult.provider}:${streamResult.model}`);
            } catch (err) {
                if (err instanceof ProviderError) {
                    if (err.status === 429) return errorResponse("Rate limit exceeded. Please try again later.", 429);
                    if (err.status === 503) return errorResponse("AI service temporarily unavailable.", 503);
                }
                throw err;
            }

            const streamProvider = streamResult.provider;
            const aiReader = streamResult.stream.getReader();
            const encoder = new TextEncoder();
            let fullAnswer = "";

            const sseStream = new ReadableStream({
                async pull(controller) {
                    while (true) {
                        const { done, value } = await aiReader.read();
                        if (done) {
                            const confidence = detectConfidence(fullAnswer);

                            // Save messages first (needed for auto-handoff check)
                            if (convId) {
                                await dbClient.from("messages").insert([
                                    { conversation_id: convId, role: "user", content: query },
                                    { conversation_id: convId, role: "assistant", content: fullAnswer, confidence },
                                ]);
                            }

                            // Check for auto-handoff
                            const handoffTriggered = await checkAutoHandoff(confidence, convId);
                            if (handoffTriggered) {
                                const note = "\n\n_I've notified a human agent who can help you further._";
                                controller.enqueue(
                                    encoder.encode(`data: ${JSON.stringify({ token: note })}\n\n`),
                                );
                                fullAnswer += note;
                            }

                            controller.enqueue(
                                encoder.encode(`data: ${JSON.stringify({
                                    done: true,
                                    conversation_id: convId,
                                    ...(handoffTriggered ? { handoff_requested: true } : {}),
                                })}\n\n`),
                            );
                            controller.close();

                            // Fire-and-forget: usage log + webhooks
                            supabaseAdmin.from("usage_logs").insert({
                                user_id: userId, bot_id, request_type: "chat", provider_used: streamProvider,
                            }).catch((e: unknown) => console.error("[chat-response] Usage log error:", e));

                            fireWebhooks(supabaseAdmin, userId, bot_id, {
                                isNewConversation: isNewConv,
                                confidence,
                                query,
                                conversationId: convId,
                            }).catch((e: unknown) => console.error("[chat-response] Webhook error:", e));

                            return;
                        }
                        fullAnswer += value;
                        controller.enqueue(
                            encoder.encode(`data: ${JSON.stringify({ token: value })}\n\n`),
                        );
                    }
                },
                cancel() { aiReader.cancel(); },
            });

            return new Response(sseStream, {
                headers: { ...cors, "Content-Type": "text/event-stream", "Cache-Control": "no-cache", "Connection": "keep-alive" },
                status: 200,
            });
        } else {
            // ── NON-STREAMING PATH (no tools) ──
            let chatResult;
            try {
                // Low temperature for grounded context retrieval
                chatResult = await chatWithFallback(messages, chatUserKey, hasContext ? 0.05 : 0.7);
                console.log(`[chat-response] Chat via ${chatResult.provider}:${chatResult.model}`);
            } catch (err) {
                if (err instanceof ProviderError) {
                    if (err.status === 429) return errorResponse("Rate limit exceeded. Please try again later.", 429);
                    if (err.status === 503) return errorResponse("AI service temporarily unavailable.", 503);
                }
                throw err;
            }
            answer = chatResult.text;
            providerUsed = chatResult.provider;
        }

        // ── Phase 4: Writes + auto-handoff ──
        const confidence = detectConfidence(answer);

        // Save messages (must complete before handoff check)
        if (convId) {
            await dbClient.from("messages").insert([
                { conversation_id: convId, role: "user", content: query },
                { conversation_id: convId, role: "assistant", content: answer, confidence },
            ]);
        }

        // Check for auto-handoff on consecutive unanswered
        const handoffTriggered = await checkAutoHandoff(confidence, convId);
        if (handoffTriggered) {
            answer += "\n\n_I've notified a human agent who can help you further._";
        }

        // Fire-and-forget: usage log + webhooks
        supabaseAdmin.from("usage_logs").insert({
            user_id: userId, bot_id, request_type: "chat", provider_used: providerUsed,
        }).catch((err: unknown) => console.error("[chat-response] Usage log error:", err));

        fireWebhooks(supabaseAdmin, userId, bot_id, {
            isNewConversation: isNewConv,
            confidence,
            query,
            conversationId: convId,
        }).catch((err: unknown) => console.error("[chat-response] Webhook error:", err));

        return new Response(
            JSON.stringify({
                answer,
                conversation_id: convId,
                ...(handoffTriggered ? { handoff_requested: true } : {}),
            }),
            {
                headers: { ...cors, "Content-Type": "application/json" },
                status: 200,
            },
        );
    } catch (error) {
        console.error("[chat-response] Unhandled error:", error);
        const debugMessage = error instanceof Error ? error.message : "Unknown error";
        return new Response(
            JSON.stringify({
                answer: `🛑 **Internal System Error**\n\nI encountered a crash while processing your message. Details:\n\`${debugMessage}\``,
                conversation_id: null,
            }),
            {
                headers: { ...cors, "Content-Type": "application/json" },
                status: 200,
            },
        );
    }
});

// ─── Webhook Helper ─────────────────────────────────────────

async function fireWebhooks(
    supabaseAdmin: any,
    userId: string,
    botId: string,
    ctx: {
        isNewConversation: boolean;
        confidence: string;
        query: string;
        conversationId: string | null;
    },
) {
    // Determine which events fired
    const firedEvents: string[] = [];
    if (ctx.isNewConversation) firedEvents.push("conversation.created");
    if (ctx.confidence === "unanswered") firedEvents.push("message.unanswered");

    if (firedEvents.length === 0) return;

    // Fetch active webhooks for this user that subscribe to any fired event
    const { data: webhooks } = await supabaseAdmin
        .from("webhooks")
        .select("url, events, secret")
        .eq("user_id", userId)
        .eq("is_active", true);

    if (!webhooks || webhooks.length === 0) return;

    const payload = {
        event: firedEvents,
        bot_id: botId,
        conversation_id: ctx.conversationId,
        query: ctx.query,
        confidence: ctx.confidence,
        timestamp: new Date().toISOString(),
    };

    for (const wh of webhooks) {
        // Check if webhook subscribes to any of the fired events
        const match = (wh.events as string[]).some((e: string) => firedEvents.includes(e));
        if (!match) continue;

        try {
            const headers: Record<string, string> = {
                "Content-Type": "application/json",
            };
            if (wh.secret) {
                headers["X-Webhook-Secret"] = wh.secret;
            }

            fetch(wh.url, {
                method: "POST",
                headers,
                body: JSON.stringify(payload),
            }).catch((err: Error) =>
                console.error(`[webhook] Failed to deliver to ${wh.url}:`, err.message),
            );
        } catch (err) {
            console.error(`[webhook] Error preparing webhook for ${wh.url}:`, err);
        }
    }
}
