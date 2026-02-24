// ============================================================
// ai-providers.ts — AgentForge AI Provider Abstraction Layer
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
const GEMINI_CHAT_MODEL = "gemini-2.0-flash";
const GEMINI_EMBED_MODEL = "text-embedding-004";

async function geminiChat(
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
            temperature: 0.7,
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

async function geminiEmbed(
    input: string,
    apiKey: string,
): Promise<EmbedResult> {
    const url =
        `${GEMINI_BASE_URL}/${GEMINI_EMBED_MODEL}:embedContent?key=${apiKey}`;
    const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            content: { parts: [{ text: input }] },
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

    return { embedding, provider: "gemini", model: GEMINI_EMBED_MODEL };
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
const GROQ_CHAT_MODEL = "llama-3.1-70b-versatile";

async function groqChat(
    messages: ChatMessage[],
    apiKey: string,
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
            temperature: 0.7,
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
): Promise<ChatResult> {
    const errors: string[] = [];

    // ── 0. BYOK — user's own key ───────────────────────
    if (userKey?.key) {
        try {
            if (userKey.provider === "groq") {
                return await withRetry(
                    () => groqChat(messages, userKey.key),
                    "BYOK-Groq",
                );
            }
            // Default to Gemini for "gemini" or unknown providers
            return await withRetry(
                () => geminiChat(messages, userKey.key),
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
            () => geminiChat(messages, key),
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
                () => groqChat(messages, groqKey),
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

// ─── Batch Embedding (batchEmbedContents) ────────────────────

const BATCH_SIZE = 100; // Gemini max per batchEmbedContents call

/**
 * Embeds up to 100 texts in a single API call using Gemini batchEmbedContents.
 */
async function geminiBatchEmbed(
    inputs: string[],
    apiKey: string,
): Promise<number[][]> {
    const url = `${GEMINI_BASE_URL}/${GEMINI_EMBED_MODEL}:batchEmbedContents?key=${apiKey}`;
    const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            requests: inputs.map((text) => ({
                model: `models/${GEMINI_EMBED_MODEL}`,
                content: { parts: [{ text }] },
            })),
        }),
    });

    if (!response.ok) {
        const body = await response.text();
        throw new ProviderError(
            `Gemini batch embed failed: ${response.status} ${body}`,
            "gemini",
            response.status,
        );
    }

    const data = await response.json();
    const embeddings = data?.embeddings;
    if (!Array.isArray(embeddings) || embeddings.length !== inputs.length) {
        throw new ProviderError(
            `Gemini batch embed returned ${embeddings?.length ?? 0} embeddings for ${inputs.length} inputs`,
            "gemini",
            500,
        );
    }

    return embeddings.map((e: { values: number[] }) => e.values);
}

/**
 * Embeds ALL chunks using batch API. Splits into batches of 100,
 * retries with key rotation + exponential backoff on 429.
 * Returns flat array of embeddings in input order.
 */
export async function batchEmbedAllChunks(
    inputs: string[],
    userKey?: UserKey,
): Promise<number[][]> {
    const allEmbeddings: number[][] = [];
    const totalBatches = Math.ceil(inputs.length / BATCH_SIZE);

    for (let b = 0; b < totalBatches; b++) {
        const batchInputs = inputs.slice(b * BATCH_SIZE, (b + 1) * BATCH_SIZE);
        console.log(`[ai-providers] Batch ${b + 1}/${totalBatches}: embedding ${batchInputs.length} chunks...`);

        let batchEmbeddings: number[][] | null = null;
        let lastErr: unknown;
        const geminiKeys = loadGeminiKeyPool();
        const maxAttempts = geminiKeys.length * 2; // try each key twice

        for (let attempt = 0; attempt < maxAttempts; attempt++) {
            const key = userKey?.key && userKey.provider === "gemini"
                ? userKey.key
                : geminiKeys[attempt % geminiKeys.length];

            try {
                batchEmbeddings = await geminiBatchEmbed(batchInputs, key);
                break;
            } catch (err) {
                lastErr = err;
                const status = (err as ProviderError)?.status;
                if (status === 429 && attempt < maxAttempts - 1) {
                    const delay = Math.min(5000 * Math.pow(2, attempt), 60000);
                    console.warn(`[ai-providers] Batch ${b + 1} rate-limited (attempt ${attempt + 1}/${maxAttempts}), retrying in ${delay / 1000}s...`);
                    await new Promise((r) => setTimeout(r, delay));
                } else if (status !== 429) {
                    throw err; // non-rate-limit error, surface immediately
                }
            }
        }

        if (!batchEmbeddings) {
            throw lastErr || new ProviderError("All embedding attempts failed", "gemini", 429);
        }

        allEmbeddings.push(...batchEmbeddings);

        // 1s pause between batches to avoid rate limits
        if (b < totalBatches - 1) {
            await new Promise((r) => setTimeout(r, 1000));
        }
    }

    return allEmbeddings;
}

// ─── Public API — getPdfKey ───────────────────────────────────

/**
 * Returns a Gemini key for PDF OCR operations.
 * Uses the same pool as chat/embed.
 */
export function getGeminiKey(): string {
    const geminiKeys = loadGeminiKeyPool();
    return pickRoundRobinKey(geminiKeys);
}

// ─── Batch Embed (Free-tier efficient) ───────────────────────

const GEMINI_BATCH_SIZE = 100; // Gemini allows up to 100 texts per batchEmbedContents call

/**
 * Embeds multiple texts in ONE API call using batchEmbedContents.
 * 100 chunks → 1 request (vs 100 individual requests).
 */
async function geminiBatchEmbed(
    inputs: string[],
    apiKey: string,
): Promise<number[][]> {
    const url =
        `${GEMINI_BASE_URL}/${GEMINI_EMBED_MODEL}:batchEmbedContents?key=${apiKey}`;

    const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            requests: inputs.map((text) => ({
                model: `models/${GEMINI_EMBED_MODEL}`,
                content: { parts: [{ text }] },
            })),
        }),
    });

    if (!response.ok) {
        const body = await response.text();
        throw new ProviderError(
            `Gemini batch embed failed: ${response.status} ${body}`,
            "gemini",
            response.status,
        );
    }

    const data = await response.json();
    const embeddings = data?.embeddings as { values: number[] }[] | undefined;
    if (!embeddings?.length) {
        throw new ProviderError("Gemini returned empty batch embeddings", "gemini", 500);
    }

    return embeddings.map((e) => e.values);
}

/**
 * Batch-embeds ALL chunks using batchEmbedContents.
 *
 * - 100 chunks = 1 API call (massive reduction vs individual calls)
 * - 1s pause between batches only (not between chunks)
 * - Retries with key rotation + exponential backoff on 429 (5s → 10s → 20s → max 60s)
 * - 2-4 min load time acceptable, success guaranteed over rate-limited individual calls
 */
export async function batchEmbedAllChunks(
    inputs: string[],
    userKey?: UserKey,
): Promise<number[][]> {
    const geminiKeys = userKey?.key && userKey.provider === "gemini"
        ? [userKey.key, ...loadGeminiKeyPool()]
        : loadGeminiKeyPool();

    const allEmbeddings: number[][] = [];
    const totalBatches = Math.ceil(inputs.length / GEMINI_BATCH_SIZE);

    for (let batchStart = 0; batchStart < inputs.length; batchStart += GEMINI_BATCH_SIZE) {
        const batch = inputs.slice(batchStart, batchStart + GEMINI_BATCH_SIZE);
        const batchNum = Math.floor(batchStart / GEMINI_BATCH_SIZE) + 1;

        // 1s pause between batches (not between individual chunks)
        if (batchStart > 0) {
            await new Promise((r) => setTimeout(r, 1000));
        }

        let batchEmbeddings: number[][] | null = null;
        let lastErr: unknown;

        // Try each key with exponential backoff on 429
        for (let attempt = 0; attempt < geminiKeys.length * 3; attempt++) {
            const key = geminiKeys[attempt % geminiKeys.length];
            try {
                console.log(
                    `[ai-providers] Batch ${batchNum}/${totalBatches}: embedding ${batch.length} chunks...`,
                );
                batchEmbeddings = await geminiBatchEmbed(batch, key);
                lastErr = null;
                break;
            } catch (err) {
                lastErr = err;
                const status = (err as ProviderError)?.status;
                if (status === 429) {
                    const wait = Math.min(Math.pow(2, attempt) * 5000, 60000);
                    console.warn(
                        `[ai-providers] Batch ${batchNum} rate-limited (attempt ${attempt + 1}), waiting ${wait / 1000}s...`,
                    );
                    await new Promise((r) => setTimeout(r, wait));
                } else {
                    throw err; // Non-429 errors surface immediately
                }
            }
        }

        if (!batchEmbeddings) throw lastErr;
        allEmbeddings.push(...batchEmbeddings);
    }

    return allEmbeddings;
}
