// ============================================================
// ai-providers.ts — ForgeAgent AI Provider Abstraction Layer
// ============================================================
// Providers: Gemini (primary), Groq (fallback)
// Features:  Key pool, exponential backoff retry, BYOK support
// Pattern:   chatWithFallback() tries pool in order → throws on all fail
// ============================================================

// ─── Types ──────────────────────────────────────────────────

export interface ChatMessage {
    role: "system" | "user" | "assistant";
    content: string;
}

export interface ChatResult {
    text: string;
    provider: string;
    model: string;
}

export interface ToolDefinition {
    name: string;
    description: string;
    parameters: Record<string, unknown>; // JSON Schema
}

export interface FunctionCallResult {
    name: string;
    args: Record<string, unknown>;
}

export interface EmbedResult {
    embedding: number[];
    provider: string;
    model: string;
}

export interface UserKey {
    provider: string; // "gemini" | "groq" | "openai" | "claude"
    key: string;
}

// Structured provider error with HTTP status for fallback decisions
export class ProviderError extends Error {
    constructor(
        message: string,
        public readonly provider: string,
        public readonly status: number,
    ) {
        super(message);
        this.name = "ProviderError";
    }
}

// ─── Retry with Exponential Backoff ──────────────────────────

const RETRY_STATUSES = new Set([429, 503]);
const MAX_RETRIES = 3;
const BASE_DELAY_MS = 1000;

async function withRetry<T>(
    fn: () => Promise<T>,
    label: string,
): Promise<T> {
    let lastError: unknown;
    for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
        try {
            return await fn();
        } catch (err) {
            lastError = err;
            const status = (err as ProviderError)?.status;
            if (!status || !RETRY_STATUSES.has(status)) throw err;

            const delay = BASE_DELAY_MS * Math.pow(2, attempt);
            console.warn(
                `[ai-providers] ${label} attempt ${attempt + 1}/${MAX_RETRIES} failed (${status}), retrying in ${delay}ms...`,
            );
            await new Promise((r) => setTimeout(r, delay));
        }
    }
    throw lastError;
}

// ─── Gemini Provider ─────────────────────────────────────────

const GEMINI_BASE_URL =
    "https://generativelanguage.googleapis.com/v1beta/models";
const GEMINI_CHAT_MODEL = "gemini-2.5-flash";

async function geminiChat(
    messages: ChatMessage[],
    apiKey: string,
    temperature: number = 0.7,
): Promise<ChatResult> {
    const systemMessage = messages.find((m) => m.role === "system");
    const conversationMessages = messages.filter((m) => m.role !== "system");

    const requestBody: Record<string, unknown> = {
        contents: conversationMessages.map((m) => ({
            role: m.role === "assistant" ? "model" : "user",
            parts: [{ text: m.content }],
        })),
        generationConfig: {
            temperature,
            maxOutputTokens: 1024,
        },
    };

    if (systemMessage) {
        requestBody.systemInstruction = {
            parts: [{ text: systemMessage.content }],
        };
    }

    const url =
        `${GEMINI_BASE_URL}/${GEMINI_CHAT_MODEL}:generateContent?key=${apiKey}`;
    const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestBody),
    });

    if (!response.ok) {
        const body = await response.text();
        throw new ProviderError(
            `Gemini chat failed: ${response.status} ${body}`,
            "gemini",
            response.status,
        );
    }

    const data = await response.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) throw new ProviderError("Gemini returned empty response", "gemini", 500);

    return { text, provider: "gemini", model: GEMINI_CHAT_MODEL };
}

/**
 * Gemini chat with function calling support.
 * If Gemini returns a functionCall, returns it for the caller to execute.
 * If Gemini returns text, returns it as a normal ChatResult.
 */
export async function geminiChatWithTools(
    messages: ChatMessage[],
    tools: ToolDefinition[],
    apiKey: string,
    temperature: number = 0.7,
): Promise<ChatResult & { functionCall?: FunctionCallResult }> {
    const systemMessage = messages.find((m) => m.role === "system");
    const conversationMessages = messages.filter((m) => m.role !== "system");

    const requestBody: Record<string, unknown> = {
        contents: conversationMessages.map((m) => ({
            role: m.role === "assistant" ? "model" : "user",
            parts: [{ text: m.content }],
        })),
        generationConfig: {
            temperature,
            maxOutputTokens: 1024,
        },
        tools: [{
            function_declarations: tools.map((t) => ({
                name: t.name,
                description: t.description,
                parameters: t.parameters,
            })),
        }],
    };

    if (systemMessage) {
        requestBody.systemInstruction = {
            parts: [{ text: systemMessage.content }],
        };
    }

    const url = `${GEMINI_BASE_URL}/${GEMINI_CHAT_MODEL}:generateContent?key=${apiKey}`;
    const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestBody),
    });

    if (!response.ok) {
        const body = await response.text();
        throw new ProviderError(
            `Gemini tool call failed: ${response.status} ${body}`,
            "gemini",
            response.status,
        );
    }

    const data = await response.json();
    const parts = data?.candidates?.[0]?.content?.parts;

    if (!parts?.length) {
        throw new ProviderError("Gemini returned empty response", "gemini", 500);
    }

    // Check if Gemini wants to call a function
    const fnCallPart = parts.find((p: any) => p.functionCall);
    if (fnCallPart?.functionCall) {
        return {
            text: "",
            provider: "gemini",
            model: GEMINI_CHAT_MODEL,
            functionCall: {
                name: fnCallPart.functionCall.name,
                args: fnCallPart.functionCall.args ?? {},
            },
        };
    }

    // Normal text response
    const text = parts.find((p: any) => p.text)?.text ?? "";
    return { text, provider: "gemini", model: GEMINI_CHAT_MODEL };
}

/**
 * Send a function response back to Gemini and get the final answer.
 */
export async function geminiChatWithFunctionResponse(
    messages: ChatMessage[],
    tools: ToolDefinition[],
    functionName: string,
    functionResponse: unknown,
    apiKey: string,
    temperature: number = 0.7,
): Promise<ChatResult> {
    const systemMessage = messages.find((m) => m.role === "system");
    const conversationMessages = messages.filter((m) => m.role !== "system");

    const contents = [
        ...conversationMessages.map((m) => ({
            role: m.role === "assistant" ? "model" : "user",
            parts: [{ text: m.content }],
        })),
        // Gemini's function call (model's turn)
        {
            role: "model",
            parts: [{ functionCall: { name: functionName, args: {} } }],
        },
        // Our function response
        {
            role: "function",
            parts: [{
                functionResponse: {
                    name: functionName,
                    response: functionResponse,
                },
            }],
        },
    ];

    const requestBody: Record<string, unknown> = {
        contents,
        generationConfig: { temperature, maxOutputTokens: 1024 },
        tools: [{
            function_declarations: tools.map((t) => ({
                name: t.name,
                description: t.description,
                parameters: t.parameters,
            })),
        }],
    };

    if (systemMessage) {
        requestBody.systemInstruction = {
            parts: [{ text: systemMessage.content }],
        };
    }

    const url = `${GEMINI_BASE_URL}/${GEMINI_CHAT_MODEL}:generateContent?key=${apiKey}`;
    const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestBody),
    });

    if (!response.ok) {
        const body = await response.text();
        throw new ProviderError(
            `Gemini function response failed: ${response.status} ${body}`,
            "gemini",
            response.status,
        );
    }

    const data = await response.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) throw new ProviderError("Gemini returned empty after function call", "gemini", 500);

    return { text, provider: "gemini", model: GEMINI_CHAT_MODEL };
}

// Streaming version — returns a ReadableStream of text chunks
async function geminiChatStream(
    messages: ChatMessage[],
    apiKey: string,
    temperature: number = 0.7,
): Promise<{ stream: ReadableStream<string>; provider: string; model: string }> {
    const systemMessage = messages.find((m) => m.role === "system");
    const conversationMessages = messages.filter((m) => m.role !== "system");

    const requestBody: Record<string, unknown> = {
        contents: conversationMessages.map((m) => ({
            role: m.role === "assistant" ? "model" : "user",
            parts: [{ text: m.content }],
        })),
        generationConfig: {
            temperature,
            maxOutputTokens: 1024,
        },
    };

    if (systemMessage) {
        requestBody.systemInstruction = {
            parts: [{ text: systemMessage.content }],
        };
    }

    const url =
        `${GEMINI_BASE_URL}/${GEMINI_CHAT_MODEL}:streamGenerateContent?alt=sse&key=${apiKey}`;
    const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestBody),
    });

    if (!response.ok) {
        const body = await response.text();
        throw new ProviderError(
            `Gemini stream failed: ${response.status} ${body}`,
            "gemini",
            response.status,
        );
    }

    // Transform Gemini SSE into a stream of plain text chunks
    const reader = response.body!.getReader();
    const decoder = new TextDecoder();

    const stream = new ReadableStream<string>({
        async pull(controller) {
            while (true) {
                const { done, value } = await reader.read();
                if (done) {
                    controller.close();
                    return;
                }
                const text = decoder.decode(value, { stream: true });
                // Gemini SSE sends "data: {...}\n\n" lines
                for (const line of text.split("\n")) {
                    if (!line.startsWith("data: ")) continue;
                    try {
                        const json = JSON.parse(line.slice(6));
                        const chunk = json?.candidates?.[0]?.content?.parts?.[0]?.text;
                        if (chunk) controller.enqueue(chunk);
                    } catch {
                        // skip malformed lines
                    }
                }
            }
        },
        cancel() {
            reader.cancel();
        },
    });

    return { stream, provider: "gemini", model: GEMINI_CHAT_MODEL };
}

// ─── Dynamic Embed Model Discovery ──────────────────────────

let _cachedEmbedModel: string | null = null;

async function discoverEmbedModel(apiKey: string): Promise<string> {
    if (_cachedEmbedModel) return _cachedEmbedModel;

    const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`,
    );
    if (!res.ok) {
        throw new ProviderError(`ListModels failed: ${res.status}`, "gemini", res.status);
    }

    const data = await res.json();
    const embedModel = (data.models as any[])?.find((m) =>
        m.supportedGenerationMethods?.includes("embedContent"),
    );

    if (!embedModel) {
        // List all available models in error for debugging
        const names = (data.models as any[])?.map((m) => m.name).join(", ") ?? "none";
        throw new ProviderError(
            `No embedding model found. Available models: ${names}`,
            "gemini",
            404,
        );
    }

    // model.name is like "models/text-embedding-004", strip prefix
    _cachedEmbedModel = embedModel.name.replace("models/", "");
    console.log(`[ai-providers] Discovered embedding model: ${_cachedEmbedModel}`);
    return _cachedEmbedModel!;
}

async function geminiEmbed(
    input: string,
    apiKey: string,
): Promise<EmbedResult> {
    // Auto-discover the correct embedding model for this API key
    const model = await discoverEmbedModel(apiKey);

    const url =
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:embedContent?key=${apiKey}`;
    const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            content: { parts: [{ text: input }] },
            outputDimensionality: 1536,
        }),
    });

    if (!response.ok) {
        const body = await response.text();
        throw new ProviderError(
            `Gemini embed failed: ${response.status} ${body}`,
            "gemini",
            response.status,
        );
    }

    const data = await response.json();
    const embedding = data?.embedding?.values;
    if (!embedding?.length) {
        throw new ProviderError("Gemini returned empty embedding", "gemini", 500);
    }

    return { embedding, provider: "gemini", model };
}

// ─── Gemini PDF OCR (Vision) ─────────────────────────────────

export async function geminiExtractPdfText(
    base64Pdf: string,
    apiKey: string,
): Promise<string> {
    const url =
        `${GEMINI_BASE_URL}/${GEMINI_CHAT_MODEL}:generateContent?key=${apiKey}`;
    const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            contents: [
                {
                    role: "user",
                    parts: [
                        {
                            text:
                                "Extract all text from this PDF document. Return only the raw text content, preserving paragraphs and key-value pairs. Do not add any markdown, commentary, or formatting.",
                        },
                        {
                            inline_data: {
                                mime_type: "application/pdf",
                                data: base64Pdf,
                            },
                        },
                    ],
                },
            ],
        }),
    });

    if (!response.ok) {
        const body = await response.text();
        throw new ProviderError(
            `Gemini PDF OCR failed: ${response.status} ${body}`,
            "gemini",
            response.status,
        );
    }

    const data = await response.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) throw new ProviderError("Gemini OCR returned empty result", "gemini", 500);

    return text;
}

// ─── Groq Provider (Fallback) ─────────────────────────────────

const GROQ_CHAT_URL = "https://api.groq.com/openai/v1/chat/completions";
const GROQ_CHAT_MODEL = "llama-3.3-70b-versatile";

async function groqChat(
    messages: ChatMessage[],
    apiKey: string,
    temperature: number = 0.7,
): Promise<ChatResult> {
    const response = await fetch(GROQ_CHAT_URL, {
        method: "POST",
        headers: {
            "Authorization": `Bearer ${apiKey}`,
            "Content-Type": "application/json",
        },
        body: JSON.stringify({
            model: GROQ_CHAT_MODEL,
            messages: messages.map((m) => ({ role: m.role, content: m.content })),
            temperature,
            max_tokens: 1024,
        }),
    });

    if (!response.ok) {
        const body = await response.text();
        throw new ProviderError(
            `Groq chat failed: ${response.status} ${body}`,
            "groq",
            response.status,
        );
    }

    const data = await response.json();
    const text = data?.choices?.[0]?.message?.content;
    if (!text) throw new ProviderError("Groq returned empty response", "groq", 500);

    return { text, provider: "groq", model: GROQ_CHAT_MODEL };
}

// ─── Key Pool ──────────────────────────────────────────────────

function loadGeminiKeyPool(): string[] {
    const keys = [
        Deno.env.get("GEMINI_KEY_1"),
        Deno.env.get("GEMINI_KEY_2"),
        Deno.env.get("GEMINI_KEY_3"),
    ].filter((k): k is string => Boolean(k));

    if (keys.length === 0) {
        throw new Error(
            "No Gemini API keys configured. Set GEMINI_KEY_1 in Supabase secrets.",
        );
    }

    return keys;
}

let _roundRobinIndex = 0;

function pickRoundRobinKey(keys: string[]): string {
    const key = keys[_roundRobinIndex % keys.length];
    _roundRobinIndex++;
    return key;
}

/**
 * Returns a Gemini key by explicit index (for retry loops).
 * index 0 → KEY_1, index 1 → KEY_2, etc. (wraps around)
 */
export function getGeminiKeyByIndex(index: number): string {
    const keys = loadGeminiKeyPool();
    return keys[index % keys.length];
}

// ─── Public API — chatWithFallback ───────────────────────────

/**
 * Attempts chat in priority order:
 *   0. User's own key (if provided, BYOK)
 *   1. Gemini (random key from pool)
 *   2. Groq   (if GROQ_KEY_1 configured)
 * Throws ProviderError if all providers fail.
 */
export async function chatWithFallback(
    messages: ChatMessage[],
    userKey?: UserKey,
    temperature: number = 0.7,
): Promise<ChatResult> {
    const errors: string[] = [];

    // ── 0. BYOK — user's own key ───────────────────────
    if (userKey?.key) {
        try {
            if (userKey.provider === "groq") {
                return await withRetry(
                    () => groqChat(messages, userKey.key, temperature),
                    "BYOK-Groq",
                );
            }
            // Default to Gemini for "gemini" or unknown providers
            return await withRetry(
                () => geminiChat(messages, userKey.key, temperature),
                "BYOK-Gemini",
            );
        } catch (err) {
            const e = err as ProviderError;
            errors.push(`BYOK(${userKey.provider}): ${e.message}`);
            console.warn(`[ai-providers] BYOK key failed, falling back to platform keys...`);
        }
    }

    // ── 1. Gemini pool ──────────────────────────────
    try {
        const geminiKeys = loadGeminiKeyPool();
        const key = pickRoundRobinKey(geminiKeys);
        return await withRetry(
            () => geminiChat(messages, key, temperature),
            "Gemini",
        );
    } catch (err) {
        const e = err as ProviderError;
        errors.push(`Gemini: ${e.message}`);
        // Only fallback on rate-limit (429); surface other errors immediately
        if (e.status !== 429) throw err;
        console.warn(`[ai-providers] Gemini rate-limited, trying fallback...`);
    }

    // ── 2. Groq fallback ────────────────────────────
    const groqKey = Deno.env.get("GROQ_KEY_1");
    if (groqKey) {
        try {
            return await withRetry(
                () => groqChat(messages, groqKey, temperature),
                "Groq-fallback",
            );
        } catch (err) {
            const e = err as ProviderError;
            errors.push(`Groq: ${e.message}`);
            console.warn(`[ai-providers] Groq also failed: ${e.message}`);
        }
    } else {
        console.warn(`[ai-providers] GROQ_KEY_1 not configured, skipping fallback`);
    }

    throw new ProviderError(
        `All providers exhausted. Errors: ${errors.join(" | ")}`,
        "none",
        503,
    );
}

// ─── Public API — chatStreamWithFallback ─────────────────────

/**
 * Streaming version of chatWithFallback.
 * Only Gemini supports streaming; falls back to non-streaming for Groq.
 */
export async function chatStreamWithFallback(
    messages: ChatMessage[],
    userKey?: UserKey,
    temperature: number = 0.7,
): Promise<{ stream: ReadableStream<string>; provider: string; model: string }> {
    const errors: string[] = [];

    // BYOK Gemini streaming
    if (userKey?.key && userKey.provider !== "groq") {
        try {
            return await geminiChatStream(messages, userKey.key, temperature);
        } catch (err) {
            errors.push(`BYOK: ${(err as ProviderError).message}`);
        }
    }

    // Gemini pool streaming
    try {
        const geminiKeys = loadGeminiKeyPool();
        const key = pickRoundRobinKey(geminiKeys);
        return await geminiChatStream(messages, key, temperature);
    } catch (err) {
        const e = err as ProviderError;
        errors.push(`Gemini: ${e.message}`);
        if (e.status !== 429) throw err;
    }

    // Groq fallback — wrap non-streaming response as single-chunk stream
    const groqKey = Deno.env.get("GROQ_KEY_1");
    if (groqKey) {
        try {
            const result = await withRetry(() => groqChat(messages, groqKey, temperature), "Groq-stream-fallback");
            const stream = new ReadableStream<string>({
                start(controller) {
                    controller.enqueue(result.text);
                    controller.close();
                },
            });
            return { stream, provider: result.provider, model: result.model };
        } catch (err) {
            errors.push(`Groq: ${(err as ProviderError).message}`);
        }
    }

    throw new ProviderError(`All stream providers exhausted: ${errors.join(" | ")}`, "none", 503);
}

// ─── Public API — embedWithFallback ──────────────────────────

/**
 * Generates a vector embedding for the given text.
 * Uses user's Gemini key (BYOK) if provided, else platform pool.
 */
export async function embedWithFallback(
    input: string,
    userKey?: UserKey,
): Promise<EmbedResult> {
    // BYOK: try user's Gemini key first
    if (userKey?.key && (userKey.provider === "gemini" || !userKey.provider)) {
        try {
            return await withRetry(
                () => geminiEmbed(input, userKey.key),
                "BYOK-Embed",
            );
        } catch (err) {
            console.warn(`[ai-providers] BYOK embed failed, falling back to platform keys...`);
        }
    }

    const geminiKeys = loadGeminiKeyPool();
    const key = pickRoundRobinKey(geminiKeys);
    return await withRetry(
        () => geminiEmbed(input, key),
        "Embed",
    );
}

