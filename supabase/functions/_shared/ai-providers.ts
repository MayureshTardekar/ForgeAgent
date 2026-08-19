// ============================================================
// ai-providers.ts — ForgeAgent AI Provider Abstraction Layer
// ============================================================
// Chat chain: Gemini (all non-cooling keys) → NVIDIA → Groq; 429 → cooldown → skip slot.
// Embeddings: same pool + cooldown per key slot.
// Secrets: GEMINI_KEY_* | NVIDIA_API_KEY | GROQ_KEY_1 (Supabase Edge secrets).
// ============================================================

import {
    isInProviderCooldown,
    noteFailureForCooldown,
    providerCooldownKeyByokGemini,
    providerCooldownKeyByokGroq,
    providerCooldownKeyGeminiChat,
    providerCooldownKeyGeminiEmbed,
    providerCooldownKeyGroqPool,
    providerCooldownKeyNvidiaMistral,
    providerCooldownKeyNvidiaQwen,
    routerLog,
} from "./provider-cooldown.ts";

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

/**
 * Returns prioritized Gemini model cascade.
 * If a custom model is set in GEMINI_CHAT_MODEL, it takes top priority.
 * Models automatically cascade downwards if a model endpoint is unavailable (404/400).
 */
export function getGeminiChatModels(): string[] {
    const custom = Deno.env.get("GEMINI_CHAT_MODEL")?.trim();
    const cascade = [
        custom,
        "gemini-2.0-flash",
        "gemini-1.5-flash",
        "gemini-2.5-flash",
        "gemini-3.6-flash",
        "gemini-3.1-pro-preview",
    ].filter((m): m is string => Boolean(m && m.length > 0));

    return [...new Set(cascade)];
}

const GEMINI_SAFETY_SETTINGS = [
    { category: "HARM_CATEGORY_HARASSMENT", threshold: "BLOCK_MEDIUM_AND_ABOVE" },
    { category: "HARM_CATEGORY_HATE_SPEECH", threshold: "BLOCK_MEDIUM_AND_ABOVE" },
    { category: "HARM_CATEGORY_SEXUALLY_EXPLICIT", threshold: "BLOCK_MEDIUM_AND_ABOVE" },
    { category: "HARM_CATEGORY_DANGEROUS_CONTENT", threshold: "BLOCK_MEDIUM_AND_ABOVE" },
];

function buildGenerationConfig(temperature: number): Record<string, unknown> {
    const isRagMode = temperature <= 0.1;
    return {
        temperature,
        topP: isRagMode ? 0.1 : 0.95,
        topK: isRagMode ? 1 : 40,
        // RAG mode: tighter cap kills rambling. General mode: more headroom for open-ended answers.
        maxOutputTokens: isRagMode ? 900 : 900,
        // Stop sequences are the PRIMARY anti-preamble lever — zero latency cost.
        // Both capitalised and lowercase variants included (Gemini stop sequences are case-sensitive).
        stopSequences: isRagMode
            ? [
                "[UNVERIFIED]",
                "As an AI", "as an AI",
                "I believe", "I think",
                "probably",
                "Based on the", "based on the",
                "According to the", "according to the",
                "The context", "The provided",
                "It appears", "It seems",
                "From the documents", "from the documents",
            ]
            : [],
    };
}

function isModelUnavailableError(status: number, body: string): boolean {
    if (status === 404) return true;
    if (status === 400 && (body.includes("not found") || body.includes("not supported") || body.includes("unsupported"))) {
        return true;
    }
    return false;
}

function geminiMissingTextError(data: any, message: string): ProviderError {
    const blockReason = data?.promptFeedback?.blockReason;
    const finishReason = data?.candidates?.[0]?.finishReason;
    const safetyRatings = data?.candidates?.[0]?.safetyRatings ?? data?.promptFeedback?.safetyRatings;
    const wasBlocked = Boolean(blockReason) ||
        finishReason === "SAFETY" ||
        finishReason === "PROHIBITED_CONTENT" ||
        finishReason === "BLOCKLIST";

    if (wasBlocked) {
        console.warn("[ai-providers] Gemini safety block:", { blockReason, finishReason, safetyRatings });
        return new ProviderError(
            `${message}: blocked by Gemini safety settings`,
            "gemini",
            400,
            "I cannot answer that request.",
        );
    }

    return new ProviderError(message, "gemini", 500);
}

async function geminiChat(
    messages: ChatMessage[],
    apiKey: string,
    temperature: number = 0.7,
): Promise<ChatResult> {
    const models = getGeminiChatModels();
    const systemMessage = messages.find((m) => m.role === "system");
    const conversationMessages = messages.filter((m) => m.role !== "system");

    const requestBody: Record<string, unknown> = {
        contents: conversationMessages.map((m) => ({
            role: m.role === "assistant" ? "model" : "user",
            parts: [{ text: m.content }],
        })),
        generationConfig: buildGenerationConfig(temperature),
        safetySettings: GEMINI_SAFETY_SETTINGS,
    };

    if (systemMessage) {
        requestBody.systemInstruction = {
            parts: [{ text: systemMessage.content }],
        };
    }

    let lastError: unknown;
    for (const model of models) {
        try {
            const url = `${GEMINI_BASE_URL}/${model}:generateContent?key=${apiKey}`;
            const response = await fetchWithChatTimeout(url, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(requestBody),
            });

            if (!response.ok) {
                const body = await response.text();
                if (isModelUnavailableError(response.status, body)) {
                    console.warn(`[ai-providers] Gemini model ${model} unavailable (${response.status}), cascading to next...`);
                    continue;
                }
                throw new ProviderError(
                    `Gemini chat failed (${model}): ${response.status} ${body}`,
                    "gemini",
                    response.status,
                );
            }

            const data = await response.json();
            const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
            if (!text) throw geminiMissingTextError(data, `Gemini (${model}) returned empty response`);

            return { text, provider: "gemini", model };
        } catch (err) {
            lastError = err;
            if (err instanceof ProviderError && (err.status === 404 || (err.status === 400 && err.message.includes("not found")))) {
                continue;
            }
            throw err;
        }
    }

    throw lastError || new ProviderError("All Gemini chat models failed in cascade", "gemini", 500);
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
                "Comprehensive and well-described answer using clean markdown. For multi-item topics (education, projects, features, steps, skills), format with structured bullets and bold headings (e.g. '* **Item**: Details'). Conclude with a natural contextual follow-up question inviting the user to explore related topics. NO 'Based on...' preambles. Exactly NULL_RESULT if context is insufficient.",
        },
        citations: {
            type: "array",
            items: { type: "integer" },
            description:
                "1-based chunk indices actually used (minimal set, often 1–2). Empty if NULL_RESULT or small talk.",
        },
    },
    required: ["answer", "citations"],
};

/**
 * Gemini call with JSON schema enforcement (RAG mode only).
 * Temperature locked to 0.0. Returns raw JSON string matching RAG_EXTRACTION_SCHEMA.
 * Automatically cascades through models (3.6 -> 3.1 -> 2.5 -> 2.0).
 */
export async function geminiChatStructured(
    messages: ChatMessage[],
    apiKey: string,
): Promise<ChatResult> {
    const models = getGeminiChatModels();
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
            maxOutputTokens: 900,
            responseMimeType: "application/json",
            responseSchema: RAG_EXTRACTION_SCHEMA,
        },
        safetySettings: GEMINI_SAFETY_SETTINGS,
    };

    if (systemMessage) {
        requestBody.systemInstruction = {
            parts: [{ text: systemMessage.content }],
        };
    }

    let lastError: unknown;
    for (const model of models) {
        try {
            const url = `${GEMINI_BASE_URL}/${model}:generateContent?key=${apiKey}`;
            const response = await fetchWithChatTimeout(url, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(requestBody),
            });

            if (!response.ok) {
                const body = await response.text();
                if (isModelUnavailableError(response.status, body)) {
                    console.warn(`[ai-providers] Gemini structured model ${model} unavailable (${response.status}), cascading to next...`);
                    continue;
                }
                throw new ProviderError(
                    `Gemini structured chat failed (${model}): ${response.status} ${body}`,
                    "gemini",
                    response.status,
                );
            }

            const data = await response.json();
            const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
            if (!text) throw geminiMissingTextError(data, `Gemini structured (${model}) response empty`);

            return { text, provider: "gemini", model };
        } catch (err) {
            lastError = err;
            if (err instanceof ProviderError && (err.status === 404 || (err.status === 400 && err.message.includes("not found")))) {
                continue;
            }
            throw err;
        }
    }

    throw lastError || new ProviderError("All Gemini structured models failed in cascade", "gemini", 500);
}

/**
 * Gemini chat with function calling support.
 * Cascades across model list if a model is unavailable.
 */
export async function geminiChatWithTools(
    messages: ChatMessage[],
    tools: ToolDefinition[],
    apiKey: string,
    temperature: number = 0.7,
): Promise<ChatResult & { functionCall?: FunctionCallResult }> {
    const models = getGeminiChatModels();
    const systemMessage = messages.find((m) => m.role === "system");
    const conversationMessages = messages.filter((m) => m.role !== "system");

    const requestBody: Record<string, unknown> = {
        contents: conversationMessages.map((m) => ({
            role: m.role === "assistant" ? "model" : "user",
            parts: [{ text: m.content }],
        })),
        generationConfig: buildGenerationConfig(temperature),
        safetySettings: GEMINI_SAFETY_SETTINGS,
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

    let lastError: unknown;
    for (const model of models) {
        try {
            const url = `${GEMINI_BASE_URL}/${model}:generateContent?key=${apiKey}`;
            const response = await fetchWithChatTimeout(url, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(requestBody),
            });

            if (!response.ok) {
                const body = await response.text();
                if (isModelUnavailableError(response.status, body)) {
                    console.warn(`[ai-providers] Gemini tool model ${model} unavailable (${response.status}), cascading...`);
                    continue;
                }
                throw new ProviderError(
                    `Gemini tool call failed (${model}): ${response.status} ${body}`,
                    "gemini",
                    response.status,
                );
            }

            const data = await response.json();
            const parts = data?.candidates?.[0]?.content?.parts;

            if (!parts?.length) {
                throw geminiMissingTextError(data, `Gemini (${model}) returned empty response`);
            }

            const fnCallPart = parts.find((p: any) => p.functionCall);
            if (fnCallPart?.functionCall) {
                return {
                    text: "",
                    provider: "gemini",
                    model,
                    functionCall: {
                        name: fnCallPart.functionCall.name,
                        args: fnCallPart.functionCall.args ?? {},
                    },
                };
            }

            const text = parts.find((p: any) => p.text)?.text ?? "";
            return { text, provider: "gemini", model };
        } catch (err) {
            lastError = err;
            if (err instanceof ProviderError && (err.status === 404 || (err.status === 400 && err.message.includes("not found")))) {
                continue;
            }
            throw err;
        }
    }

    throw lastError || new ProviderError("All Gemini tool models failed in cascade", "gemini", 500);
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
    const models = getGeminiChatModels();
    const systemMessage = messages.find((m) => m.role === "system");
    const conversationMessages = messages.filter((m) => m.role !== "system");

    const contents = [
        ...conversationMessages.map((m) => ({
            role: m.role === "assistant" ? "model" : "user",
            parts: [{ text: m.content }],
        })),
        {
            role: "model",
            parts: [{ functionCall: { name: functionName, args: {} } }],
        },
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
        safetySettings: GEMINI_SAFETY_SETTINGS,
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

    let lastError: unknown;
    for (const model of models) {
        try {
            const url = `${GEMINI_BASE_URL}/${model}:generateContent?key=${apiKey}`;
            const response = await fetchWithChatTimeout(url, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(requestBody),
            });

            if (!response.ok) {
                const body = await response.text();
                if (isModelUnavailableError(response.status, body)) {
                    console.warn(`[ai-providers] Gemini function response model ${model} unavailable (${response.status}), cascading...`);
                    continue;
                }
                throw new ProviderError(
                    `Gemini function response failed (${model}): ${response.status} ${body}`,
                    "gemini",
                    response.status,
                );
            }

            const data = await response.json();
            const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
            if (!text) throw geminiMissingTextError(data, `Gemini (${model}) returned empty after function call`);

            return { text, provider: "gemini", model };
        } catch (err) {
            lastError = err;
            if (err instanceof ProviderError && (err.status === 404 || (err.status === 400 && err.message.includes("not found")))) {
                continue;
            }
            throw err;
        }
    }

    throw lastError || new ProviderError("All Gemini function models failed in cascade", "gemini", 500);
}

// Streaming version — returns a ReadableStream of text chunks
async function geminiChatStream(
    messages: ChatMessage[],
    apiKey: string,
    temperature: number = 0.7,
): Promise<{ stream: ReadableStream<string>; provider: string; model: string }> {
    const models = getGeminiChatModels();
    const systemMessage = messages.find((m) => m.role === "system");
    const conversationMessages = messages.filter((m) => m.role !== "system");

    const requestBody: Record<string, unknown> = {
        contents: conversationMessages.map((m) => ({
            role: m.role === "assistant" ? "model" : "user",
            parts: [{ text: m.content }],
        })),
        generationConfig: buildGenerationConfig(temperature),
        safetySettings: GEMINI_SAFETY_SETTINGS,
    };

    if (systemMessage) {
        requestBody.systemInstruction = {
            parts: [{ text: systemMessage.content }],
        };
    }

    let lastError: unknown;
    for (const model of models) {
        try {
            const url = `${GEMINI_BASE_URL}/${model}:streamGenerateContent?alt=sse&key=${apiKey}`;
            const response = await fetchWithChatTimeout(url, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(requestBody),
            });

            if (!response.ok) {
                const body = await response.text();
                if (isModelUnavailableError(response.status, body)) {
                    console.warn(`[ai-providers] Gemini stream model ${model} unavailable (${response.status}), cascading...`);
                    continue;
                }
                throw new ProviderError(
                    `Gemini stream failed (${model}): ${response.status} ${body}`,
                    "gemini",
                    response.status,
                );
            }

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

            return { stream, provider: "gemini", model };
        } catch (err) {
            lastError = err;
            if (err instanceof ProviderError && (err.status === 404 || (err.status === 400 && err.message.includes("not found")))) {
                continue;
            }
            throw err;
        }
    }

    throw lastError || new ProviderError("All Gemini stream models failed in cascade", "gemini", 500);
}

// ─── Dynamic Embed Model Discovery & Robust Fallback ──────────

const EMBEDDING_CANDIDATE_MODELS = [
    "text-embedding-004",
    "gemini-embedding-001",
    "embedding-001",
];

let _cachedEmbedModel: string | null = null;

async function discoverEmbedModel(apiKey: string): Promise<string> {
    if (_cachedEmbedModel) return _cachedEmbedModel;

    try {
        const res = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`,
        );
        if (res.ok) {
            const data = await res.json();
            const embedModel = (data.models as any[])?.find((m) =>
                m.supportedGenerationMethods?.includes("embedContent"),
            );
            if (embedModel) {
                _cachedEmbedModel = embedModel.name.replace("models/", "");
                console.log(`[ai-providers] Discovered embedding model: ${_cachedEmbedModel}`);
                return _cachedEmbedModel!;
            }
        }
    } catch (e) {
        console.warn("[ai-providers] ListModels discovery failed, falling back to static list:", e);
    }

    _cachedEmbedModel = "text-embedding-004";
    return _cachedEmbedModel;
}

async function geminiEmbed(
    input: string,
    apiKey: string,
): Promise<EmbedResult> {
    const discovered = await discoverEmbedModel(apiKey);
    const modelsToTry = [...new Set([discovered, ...EMBEDDING_CANDIDATE_MODELS])];

    let lastError: unknown;
    for (const model of modelsToTry) {
        try {
            const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:embedContent?key=${apiKey}`;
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
                if (isModelUnavailableError(response.status, body)) {
                    console.warn(`[ai-providers] Embedding model ${model} unavailable (${response.status}), trying next candidate...`);
                    continue;
                }
                throw new ProviderError(
                    `Gemini embed failed (${model}): ${response.status} ${body}`,
                    "gemini",
                    response.status,
                );
            }

            const data = await response.json();
            const embedding = data?.embedding?.values;
            if (embedding?.length) {
                _cachedEmbedModel = model;
                return { embedding, provider: "gemini", model };
            }
        } catch (err) {
            lastError = err;
            if (err instanceof ProviderError && (err.status === 404 || (err.status === 400 && err.message.includes("not found")))) {
                continue;
            }
            throw err;
        }
    }

    throw lastError || new ProviderError("All Gemini embedding model candidates failed", "gemini", 500);
}

// ─── Gemini PDF OCR (Vision) ─────────────────────────────────

export async function geminiExtractPdfText(
    base64Pdf: string,
    apiKey: string,
): Promise<string> {
    const models = getGeminiChatModels();
    let lastError: unknown;

    for (const model of models) {
        try {
            const url = `${GEMINI_BASE_URL}/${model}:generateContent?key=${apiKey}`;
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
                    safetySettings: GEMINI_SAFETY_SETTINGS,
                }),
            });

            if (!response.ok) {
                const body = await response.text();
                if (isModelUnavailableError(response.status, body)) {
                    console.warn(`[ai-providers] Gemini PDF OCR model ${model} unavailable (${response.status}), cascading...`);
                    continue;
                }
                throw new ProviderError(
                    `Gemini PDF OCR failed (${model}): ${response.status} ${body}`,
                    "gemini",
                    response.status,
                );
            }

            const data = await response.json();
            const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
            if (!text) throw geminiMissingTextError(data, `Gemini OCR (${model}) returned empty result`);

            return text;
        } catch (err) {
            lastError = err;
            if (err instanceof ProviderError && (err.status === 404 || (err.status === 400 && err.message.includes("not found")))) {
                continue;
            }
            throw err;
        }
    }

    throw lastError || new ProviderError("All Gemini PDF OCR models failed", "gemini", 500);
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

/** Prompt-only JSON RAG shape (NVIDIA has no Gemini responseSchema). */
const NVIDIA_JSON_RAG_SUFFIX =
    'Output ONLY valid minified JSON: {"answer":"...","citations":[...]}. The answer value must be normal prose only (no JSON inside the string, no comparison tables as JSON). One concise answer; do not merge unrelated facts from different chunks. If context is insufficient, use answer "NULL_RESULT" and citations []. Chunk numbers are 1-based matching CHUNK headers. No markdown.';

export async function nvidiaStructuredRagJson(
    messages: ChatMessage[],
    apiKey: string,
    temperature: number,
    variant: "mistral" | "qwen",
): Promise<ChatResult> {
    const augmented: ChatMessage[] = messages.map((m, i, arr) => {
        if (i === arr.length - 1 && m.role === "user") {
            return { role: "user", content: `${m.content}\n\n${NVIDIA_JSON_RAG_SUFFIX}` };
        }
        return m;
    });
    const body = variant === "mistral"
        ? nvidiaMistralBody(augmented, temperature, false)
        : nvidiaQwenBody(augmented, temperature, false);
    return await nvidiaChatOnce(apiKey, body);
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
            // Groq is a fallback — apply same output discipline as primary Gemini path.
            max_tokens: temperature <= 0.1 ? 900 : 900,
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
 * BYOK → every non-cooling Gemini pool key → NVIDIA (mistral, qwen) → Groq.
 * HTTP 429 starts a short cooldown for that route so we do not hammer the same quota.
 */
export async function chatWithFallback(
    messages: ChatMessage[],
    userKey?: UserKey,
    temperature: number = 0.7,
): Promise<ChatResult> {
    const errors: string[] = [];

    if (userKey?.key) {
        const byokRoute = userKey.provider === "groq"
            ? providerCooldownKeyByokGroq()
            : providerCooldownKeyByokGemini();
        if (!isInProviderCooldown(byokRoute)) {
            try {
                if (userKey.provider === "groq") {
                    const r = await groqChat(messages, userKey.key, temperature);
                    routerLog("ok", "BYOK Groq");
                    return r;
                }
                const r = await geminiChat(messages, userKey.key, temperature);
                routerLog("ok", "BYOK Gemini");
                return r;
            } catch (err) {
                noteFailureForCooldown(err, byokRoute);
                errors.push(`BYOK(${userKey.provider}): ${(err as Error).message}`);
                routerLog("fail", `BYOK ${userKey.provider} status ${(err as ProviderError).status}`);
            }
        } else {
            errors.push(`BYOK skipped (cooldown ${byokRoute})`);
            routerLog("skip", byokRoute);
        }
    }

    const geminiKeys = loadGeminiKeyPool();
    for (let i = 0; i < geminiKeys.length; i++) {
        const route = providerCooldownKeyGeminiChat(i);
        if (isInProviderCooldown(route)) {
            routerLog("skip", `Gemini chat slot ${i} (cooldown)`);
            continue;
        }
        try {
            const r = await geminiChat(messages, geminiKeys[i], temperature);
            routerLog("ok", `Gemini chat slot ${i}`);
            return r;
        } catch (err) {
            noteFailureForCooldown(err, route);
            errors.push(`Gemini[${i}]: ${(err as ProviderError).message}`);
            routerLog("fail", `Gemini chat slot ${i} status ${(err as ProviderError).status}`);
        }
    }

    const nvidiaKey = Deno.env.get("NVIDIA_API_KEY");
    if (nvidiaKey) {
        const mistralRoute = providerCooldownKeyNvidiaMistral();
        if (!isInProviderCooldown(mistralRoute)) {
            try {
                const r = await nvidiaChatOnce(
                    nvidiaKey,
                    nvidiaMistralBody(messages, temperature, false),
                );
                routerLog("ok", "NVIDIA Mistral");
                return r;
            } catch (err) {
                noteFailureForCooldown(err, mistralRoute);
                errors.push(`NVIDIA-Mistral: ${(err as ProviderError).message}`);
                routerLog("fail", `NVIDIA Mistral status ${(err as ProviderError).status}`);
            }
        } else {
            errors.push("NVIDIA-Mistral skipped (cooldown)");
            routerLog("skip", mistralRoute);
        }

        const qwenRoute = providerCooldownKeyNvidiaQwen();
        if (!isInProviderCooldown(qwenRoute)) {
            try {
                const r = await nvidiaChatOnce(
                    nvidiaKey,
                    nvidiaQwenBody(messages, temperature, false),
                );
                routerLog("ok", "NVIDIA Qwen");
                return r;
            } catch (err) {
                noteFailureForCooldown(err, qwenRoute);
                errors.push(`NVIDIA-Qwen: ${(err as ProviderError).message}`);
                routerLog("fail", `NVIDIA Qwen status ${(err as ProviderError).status}`);
            }
        } else {
            errors.push("NVIDIA-Qwen skipped (cooldown)");
            routerLog("skip", qwenRoute);
        }
    } else {
        console.warn(`[ai-providers] NVIDIA_API_KEY not set, skipping NVIDIA fallbacks`);
    }

    const groqKey = Deno.env.get("GROQ_KEY_1");
    const groqRoute = providerCooldownKeyGroqPool();
    if (groqKey && !isInProviderCooldown(groqRoute)) {
        try {
            const r = await groqChat(messages, groqKey, temperature);
            routerLog("ok", "Groq pool");
            return r;
        } catch (err) {
            noteFailureForCooldown(err, groqRoute);
            errors.push(`Groq: ${(err as ProviderError).message}`);
            routerLog("fail", `Groq status ${(err as ProviderError).status}`);
        }
    } else if (groqKey) {
        errors.push("Groq skipped (cooldown)");
        routerLog("skip", groqRoute);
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
        const byokRoute = providerCooldownKeyByokGemini();
        if (!isInProviderCooldown(byokRoute)) {
            try {
                const r = await geminiChatStream(messages, userKey.key, temperature);
                routerLog("ok", "BYOK Gemini stream");
                return r;
            } catch (err) {
                noteFailureForCooldown(err, byokRoute);
                errors.push(`BYOK: ${(err as ProviderError).message}`);
                routerLog("fail", `BYOK Gemini stream ${(err as ProviderError).status}`);
            }
        } else {
            errors.push("BYOK Gemini stream skipped (cooldown)");
            routerLog("skip", byokRoute);
        }
    }

    const geminiKeys = loadGeminiKeyPool();
    for (let i = 0; i < geminiKeys.length; i++) {
        const route = providerCooldownKeyGeminiChat(i);
        if (isInProviderCooldown(route)) {
            routerLog("skip", `Gemini stream slot ${i} (cooldown)`);
            continue;
        }
        try {
            const r = await geminiChatStream(messages, geminiKeys[i], temperature);
            routerLog("ok", `Gemini stream slot ${i}`);
            return r;
        } catch (err) {
            noteFailureForCooldown(err, route);
            errors.push(`Gemini[${i}]: ${(err as ProviderError).message}`);
            routerLog("fail", `Gemini stream slot ${i} ${(err as ProviderError).status}`);
        }
    }

    const nvidiaKey = Deno.env.get("NVIDIA_API_KEY");
    if (nvidiaKey) {
        const mr = providerCooldownKeyNvidiaMistral();
        if (!isInProviderCooldown(mr)) {
            try {
                const { stream, model } = await nvidiaChatStreamOnce(
                    nvidiaKey,
                    nvidiaMistralBody(messages, temperature, true),
                );
                routerLog("ok", "NVIDIA Mistral stream");
                return { stream, provider: "nvidia", model };
            } catch (err) {
                noteFailureForCooldown(err, mr);
                errors.push(`NVIDIA-Mistral: ${(err as ProviderError).message}`);
            }
        } else {
            errors.push("NVIDIA-Mistral stream skipped (cooldown)");
            routerLog("skip", mr);
        }

        const qr = providerCooldownKeyNvidiaQwen();
        if (!isInProviderCooldown(qr)) {
            try {
                const { stream, model } = await nvidiaChatStreamOnce(
                    nvidiaKey,
                    nvidiaQwenBody(messages, temperature, true),
                );
                routerLog("ok", "NVIDIA Qwen stream");
                return { stream, provider: "nvidia", model };
            } catch (err) {
                noteFailureForCooldown(err, qr);
                errors.push(`NVIDIA-Qwen: ${(err as ProviderError).message}`);
            }
        } else {
            errors.push("NVIDIA-Qwen stream skipped (cooldown)");
            routerLog("skip", qr);
        }
    }

    const groqKey = Deno.env.get("GROQ_KEY_1");
    const gr = providerCooldownKeyGroqPool();
    if (groqKey && !isInProviderCooldown(gr)) {
        try {
            const result = await groqChat(messages, groqKey, temperature);
            routerLog("ok", "Groq stream (buffered)");
            const stream = new ReadableStream<string>({
                start(controller) {
                    controller.enqueue(result.text);
                    controller.close();
                },
            });
            return { stream, provider: result.provider, model: result.model };
        } catch (err) {
            noteFailureForCooldown(err, gr);
            errors.push(`Groq: ${(err as ProviderError).message}`);
        }
    } else if (groqKey) {
        errors.push("Groq stream skipped (cooldown)");
        routerLog("skip", gr);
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
    for (let i = 0; i < keys.length; i++) {
        const route = providerCooldownKeyGeminiEmbed(i);
        if (isInProviderCooldown(route)) {
            routerLog("skip", `Gemini embed slot ${i} (cooldown)`);
            continue;
        }
        try {
            const r = await geminiEmbed(input, keys[i]);
            routerLog("ok", `Gemini embed slot ${i}`);
            return r;
        } catch (err) {
            noteFailureForCooldown(err, route);
            errors.push(`Gemini-embed[${i}]: ${(err as ProviderError).message}`);
            routerLog("fail", `Gemini embed slot ${i} ${(err as ProviderError).status}`);
        }
    }

    throw allProvidersExhausted(errors);
}

