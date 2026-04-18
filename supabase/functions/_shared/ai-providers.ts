// ============================================================
// ai-providers.ts — ForgeAgent AI Provider Abstraction Layer
// ============================================================
// Chat chain: Gemini → NVIDIA (Mistral, Qwen) → Groq (one attempt each; timeout → next).
// Embeddings: Gemini pool + withRetry (transient errors only).
// Secrets: GEMINI_KEY_* | NVIDIA_API_KEY | GROQ_KEY_1 (Supabase Edge secrets).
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

/** Shown to end users when every provider in the chain has failed (optional on ProviderError). */
export const ALL_AI_BUSY_USER_MESSAGE =
    "All AI services are currently busy. Please try again later.";

// Structured provider error with HTTP status for fallback decisions
export class ProviderError extends Error {
    constructor(
        message: string,
        public readonly provider: string,
        public readonly status: number,
        /** When set, chat-response should return this text instead of a generic 503/429 message. */
        public readonly userMessage?: string,
    ) {
        super(message);
        this.name = "ProviderError";
    }
}

// ─── Retry with Exponential Backoff ──────────────────────────

const RETRY_STATUSES = new Set([429, 503]);
const MAX_RETRIES = 3;
/** Used only for embeddings (transient provider errors). */
const BASE_DELAY_MS = 2000;

/** Single-request timeout for chat completions (then try next provider). */
const CHAT_FETCH_TIMEOUT_MS = 120_000;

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

async function fetchWithChatTimeout(
    input: string | URL,
    init?: RequestInit,
): Promise<Response> {
    const ctl = new AbortController();
    const tid = setTimeout(() => ctl.abort(), CHAT_FETCH_TIMEOUT_MS);
    try {
        return await fetch(input, { ...init, signal: ctl.signal });
    } catch (e) {
        if ((e as Error)?.name === "AbortError") {
            throw new ProviderError("Chat request timeout", "network", 408);
        }
        throw e;
    } finally {
        clearTimeout(tid);
    }
}

// ─── Gemini Provider ─────────────────────────────────────────

const GEMINI_BASE_URL =
    "https://generativelanguage.googleapis.com/v1beta/models";
const GEMINI_CHAT_MODEL = "gemini-2.0-flash";

function buildGenerationConfig(temperature: number): Record<string, unknown> {
    const isRagMode = temperature <= 0.1;
    return {
        temperature,
        topP: isRagMode ? 0.1 : 0.95,
        topK: isRagMode ? 1 : 40,
        maxOutputTokens: 1024,
        stopSequences: isRagMode
            ? ["[UNVERIFIED]", "As an AI", "I believe", "I think", "probably"]
            : [],
    };
}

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
        generationConfig: buildGenerationConfig(temperature),
    };

    if (systemMessage) {
        requestBody.systemInstruction = {
            parts: [{ text: systemMessage.content }],
        };
    }

    const url =
        `${GEMINI_BASE_URL}/${GEMINI_CHAT_MODEL}:generateContent?key=${apiKey}`;
    const response = await fetchWithChatTimeout(url, {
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

// ─── Structured RAG Output (JSON Schema Enforcement) ─────────

/**
 * Schema enforced at the Gemini API level.
 * The first token the model emits MUST be `{` — free text is physically impossible.
 */
export const RAG_EXTRACTION_SCHEMA = {
    type: "object",
    properties: {
        answer: {
            type: "string",
            description:
                "Answer derived STRICTLY from the context chunks. If the context does not contain the answer, use exactly: NULL_RESULT",
        },
        citations: {
            type: "array",
            items: { type: "integer" },
            description:
                "Integer chunk IDs (1-indexed, matching the Chunk-N header numbers). Empty array if answer is NULL_RESULT.",
        },
    },
    required: ["answer", "citations"],
};

/**
 * Gemini call with JSON schema enforcement (RAG mode only).
 * Temperature locked to 0.0. Returns raw JSON string matching RAG_EXTRACTION_SCHEMA.
 * Does NOT fall back to Groq — Groq does not support responseSchema.
 * Caller should catch ProviderError and fall back to sanitizeAnswer path if needed.
 */
export async function geminiChatStructured(
    messages: ChatMessage[],
    apiKey: string,
): Promise<ChatResult> {
    const systemMessage = messages.find((m) => m.role === "system");
    const conversationMessages = messages.filter((m) => m.role !== "system");

    const requestBody: Record<string, unknown> = {
        contents: conversationMessages.map((m) => ({
            role: m.role === "assistant" ? "model" : "user",
            parts: [{ text: m.content }],
        })),
        generationConfig: {
            temperature: 0.0,
            topP: 0.1,
            topK: 1,
            maxOutputTokens: 1024,
            responseMimeType: "application/json",
            responseSchema: RAG_EXTRACTION_SCHEMA,
        },
    };

    if (systemMessage) {
        requestBody.systemInstruction = {
            parts: [{ text: systemMessage.content }],
        };
    }

    const url = `${GEMINI_BASE_URL}/${GEMINI_CHAT_MODEL}:generateContent?key=${apiKey}`;
    const response = await fetchWithChatTimeout(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestBody),
    });

    if (!response.ok) {
        const body = await response.text();
        throw new ProviderError(
            `Gemini structured chat failed: ${response.status} ${body}`,
            "gemini",
            response.status,
        );
    }

    const data = await response.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) throw new ProviderError("Gemini structured response empty", "gemini", 500);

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
        generationConfig: buildGenerationConfig(temperature),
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
    const response = await fetchWithChatTimeout(url, {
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
        generationConfig: buildGenerationConfig(temperature),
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
    const response = await fetchWithChatTimeout(url, {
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
        generationConfig: buildGenerationConfig(temperature),
    };

    if (systemMessage) {
        requestBody.systemInstruction = {
            parts: [{ text: systemMessage.content }],
        };
    }

    const url =
        `${GEMINI_BASE_URL}/${GEMINI_CHAT_MODEL}:streamGenerateContent?alt=sse&key=${apiKey}`;
    const response = await fetchWithChatTimeout(url, {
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

// ─── NVIDIA NIM (OpenAI-compatible chat completions) ───────────

const NVIDIA_CHAT_URL = "https://integrate.api.nvidia.com/v1/chat/completions";
const NVIDIA_MODEL_MISTRAL = "mistralai/mistral-small-4-119b-2603";
const NVIDIA_MODEL_QWEN = "qwen/qwen3.5-122b-a10b";

function openAiMessages(messages: ChatMessage[]) {
    return messages.map((m) => ({ role: m.role, content: m.content }));
}

function nvidiaMistralBody(
    messages: ChatMessage[],
    temperature: number,
    stream: boolean,
): Record<string, unknown> {
    const ragLike = temperature <= 0.1;
    return {
        model: NVIDIA_MODEL_MISTRAL,
        messages: openAiMessages(messages),
        max_tokens: 8192,
        temperature: ragLike ? 0.1 : temperature,
        top_p: 1.0,
        stream,
        reasoning_effort: "high",
    };
}

function nvidiaQwenBody(
    messages: ChatMessage[],
    temperature: number,
    stream: boolean,
): Record<string, unknown> {
    const ragLike = temperature <= 0.1;
    return {
        model: NVIDIA_MODEL_QWEN,
        messages: openAiMessages(messages),
        max_tokens: 8192,
        temperature: ragLike ? 0.35 : Math.max(0.6, temperature),
        top_p: 0.95,
        stream,
        chat_template_kwargs: { enable_thinking: true },
    };
}

async function nvidiaChatOnce(
    apiKey: string,
    body: Record<string, unknown>,
): Promise<ChatResult> {
    const response = await fetchWithChatTimeout(NVIDIA_CHAT_URL, {
        method: "POST",
        headers: {
            "Authorization": `Bearer ${apiKey}`,
            "Content-Type": "application/json",
            Accept: "application/json",
        },
        body: JSON.stringify(body),
    });
    if (!response.ok) {
        const bodyText = await response.text();
        throw new ProviderError(
            `NVIDIA chat failed: ${response.status} ${bodyText}`,
            "nvidia",
            response.status,
        );
    }
    const data = await response.json();
    const text = data?.choices?.[0]?.message?.content;
    if (!text || typeof text !== "string") {
        throw new ProviderError("NVIDIA returned empty response", "nvidia", 500);
    }
    const model = typeof body.model === "string" ? body.model : "nvidia";
    return { text, provider: "nvidia", model };
}

/** OpenAI-style SSE → plain text deltas */
function openAiSseToTextStream(body: ReadableStream<Uint8Array>): ReadableStream<string> {
    const reader = body.getReader();
    const decoder = new TextDecoder();
    let carry = "";
    return new ReadableStream<string>({
        async pull(controller) {
            const { done, value } = await reader.read();
            if (done) {
                controller.close();
                return;
            }
            carry += decoder.decode(value, { stream: true });
            const lines = carry.split("\n");
            carry = lines.pop() ?? "";
            for (const line of lines) {
                const trimmed = line.trim();
                if (!trimmed.startsWith("data:")) continue;
                const raw = trimmed.slice(5).trim();
                if (raw === "[DONE]") continue;
                try {
                    const j = JSON.parse(raw);
                    const piece = j?.choices?.[0]?.delta?.content ?? "";
                    if (piece) controller.enqueue(piece);
                } catch {
                    // skip malformed SSE JSON
                }
            }
        },
        cancel() {
            reader.cancel();
        },
    });
}

async function nvidiaChatStreamOnce(
    apiKey: string,
    body: Record<string, unknown>,
): Promise<{ stream: ReadableStream<string>; model: string }> {
    const response = await fetchWithChatTimeout(NVIDIA_CHAT_URL, {
        method: "POST",
        headers: {
            "Authorization": `Bearer ${apiKey}`,
            "Content-Type": "application/json",
            Accept: "text/event-stream",
        },
        body: JSON.stringify({ ...body, stream: true }),
    });
    if (!response.ok) {
        const t = await response.text();
        throw new ProviderError(
            `NVIDIA stream failed: ${response.status} ${t}`,
            "nvidia",
            response.status,
        );
    }
    if (!response.body) {
        throw new ProviderError("NVIDIA stream missing body", "nvidia", 500);
    }
    const model = typeof body.model === "string" ? body.model : "nvidia";
    return { stream: openAiSseToTextStream(response.body), model };
}

function allProvidersExhausted(errors: string[]): ProviderError {
    return new ProviderError(
        `All providers exhausted. Errors: ${errors.join(" | ")}`,
        "none",
        503,
        ALL_AI_BUSY_USER_MESSAGE,
    );
}

// ─── Groq Provider (Fallback) ─────────────────────────────────

const GROQ_CHAT_URL = "https://api.groq.com/openai/v1/chat/completions";
const GROQ_CHAT_MODEL = "llama-3.3-70b-versatile";

async function groqChat(
    messages: ChatMessage[],
    apiKey: string,
    temperature: number = 0.7,
): Promise<ChatResult> {
    const response = await fetchWithChatTimeout(GROQ_CHAT_URL, {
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
 * One attempt each (no per-provider retries): BYOK → Gemini pool → NVIDIA Mistral → NVIDIA Qwen → Groq.
 * Any failure (429, timeout, 5xx, …) moves to the next provider.
 */
export async function chatWithFallback(
    messages: ChatMessage[],
    userKey?: UserKey,
    temperature: number = 0.7,
): Promise<ChatResult> {
    const errors: string[] = [];

    if (userKey?.key) {
        try {
            if (userKey.provider === "groq") {
                return await groqChat(messages, userKey.key, temperature);
            }
            return await geminiChat(messages, userKey.key, temperature);
        } catch (err) {
            errors.push(`BYOK(${userKey.provider}): ${(err as Error).message}`);
            console.warn(`[ai-providers] BYOK failed, continuing with platform chain...`);
        }
    }

    try {
        const geminiKeys = loadGeminiKeyPool();
        const key = pickRoundRobinKey(geminiKeys);
        return await geminiChat(messages, key, temperature);
    } catch (err) {
        errors.push(`Gemini: ${(err as ProviderError).message}`);
        console.warn(`[ai-providers] Gemini failed, trying NVIDIA...`);
    }

    const nvidiaKey = Deno.env.get("NVIDIA_API_KEY");
    if (nvidiaKey) {
        try {
            return await nvidiaChatOnce(
                nvidiaKey,
                nvidiaMistralBody(messages, temperature, false),
            );
        } catch (err) {
            errors.push(`NVIDIA-Mistral: ${(err as ProviderError).message}`);
        }
        try {
            return await nvidiaChatOnce(
                nvidiaKey,
                nvidiaQwenBody(messages, temperature, false),
            );
        } catch (err) {
            errors.push(`NVIDIA-Qwen: ${(err as ProviderError).message}`);
        }
    } else {
        console.warn(`[ai-providers] NVIDIA_API_KEY not set, skipping NVIDIA fallbacks`);
    }

    const groqKey = Deno.env.get("GROQ_KEY_1");
    if (groqKey) {
        try {
            return await groqChat(messages, groqKey, temperature);
        } catch (err) {
            errors.push(`Groq: ${(err as ProviderError).message}`);
        }
    }

    throw allProvidersExhausted(errors);
}

// ─── Public API — chatStreamWithFallback ─────────────────────

/**
 * Same order as chatWithFallback; NVIDIA uses OpenAI-style SSE.
 */
export async function chatStreamWithFallback(
    messages: ChatMessage[],
    userKey?: UserKey,
    temperature: number = 0.7,
): Promise<{ stream: ReadableStream<string>; provider: string; model: string }> {
    const errors: string[] = [];

    if (userKey?.key && userKey.provider !== "groq") {
        try {
            return await geminiChatStream(messages, userKey.key, temperature);
        } catch (err) {
            errors.push(`BYOK: ${(err as ProviderError).message}`);
        }
    }

    try {
        const geminiKeys = loadGeminiKeyPool();
        const key = pickRoundRobinKey(geminiKeys);
        return await geminiChatStream(messages, key, temperature);
    } catch (err) {
        errors.push(`Gemini: ${(err as ProviderError).message}`);
    }

    const nvidiaKey = Deno.env.get("NVIDIA_API_KEY");
    if (nvidiaKey) {
        try {
            const { stream, model } = await nvidiaChatStreamOnce(
                nvidiaKey,
                nvidiaMistralBody(messages, temperature, true),
            );
            return { stream, provider: "nvidia", model };
        } catch (err) {
            errors.push(`NVIDIA-Mistral: ${(err as ProviderError).message}`);
        }
        try {
            const { stream, model } = await nvidiaChatStreamOnce(
                nvidiaKey,
                nvidiaQwenBody(messages, temperature, true),
            );
            return { stream, provider: "nvidia", model };
        } catch (err) {
            errors.push(`NVIDIA-Qwen: ${(err as ProviderError).message}`);
        }
    }

    const groqKey = Deno.env.get("GROQ_KEY_1");
    if (groqKey) {
        try {
            const result = await groqChat(messages, groqKey, temperature);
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

    throw allProvidersExhausted(errors);
}

// ─── Public API — embedWithFallback ──────────────────────────

/**
 * Generates a vector embedding for the given text.
 * BYOK: one attempt. Platform: one attempt per Gemini key in the pool (separate quotas),
 * then fail with ALL_AI_BUSY_USER_MESSAGE — avoids surfacing 429 after only one key was tried.
 */
export async function embedWithFallback(
    input: string,
    userKey?: UserKey,
): Promise<EmbedResult> {
    const errors: string[] = [];

    if (userKey?.key && (userKey.provider === "gemini" || !userKey.provider)) {
        try {
            return await geminiEmbed(input, userKey.key);
        } catch (err) {
            errors.push(`BYOK-Embed: ${(err as Error).message}`);
            console.warn(`[ai-providers] BYOK embed failed, falling back to platform keys...`);
        }
    }

    const keys = loadGeminiKeyPool();
    for (const key of keys) {
        try {
            return await geminiEmbed(input, key);
        } catch (err) {
            errors.push(`Gemini-embed: ${(err as ProviderError).message}`);
        }
    }

    throw allProvidersExhausted(errors);
}

