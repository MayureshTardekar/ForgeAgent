// ============================================================
// ai-providers.ts — AgentForge AI Provider Abstraction Layer
// ============================================================
// Providers: Gemini (primary), Groq (fallback)
// Config:    All keys via Deno environment variables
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

// ─── Gemini Provider ─────────────────────────────────────────

const GEMINI_BASE_URL =
    "https://generativelanguage.googleapis.com/v1beta/models";
const GEMINI_CHAT_MODEL = "gemini-1.5-flash";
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

function pickRandomKey(keys: string[]): string {
    return keys[Math.floor(Math.random() * keys.length)];
}

// ─── Public API — chatWithFallback ───────────────────────────

/**
 * Attempts chat in priority order:
 *   1. Gemini (random key from pool)
 *   2. Groq   (if GROQ_KEY_1 configured)
 * Throws ProviderError if all providers fail.
 */
export async function chatWithFallback(
    messages: ChatMessage[],
): Promise<ChatResult> {
    const errors: string[] = [];

    // ── 1. Gemini pool ──────────────────────────────
    try {
        const geminiKeys = loadGeminiKeyPool();
        const key = pickRandomKey(geminiKeys);
        return await geminiChat(messages, key);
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
            return await groqChat(messages, groqKey);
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
 * Uses Gemini text-embedding-004 (random key from pool).
 * Note: Groq does not offer an embeddings API;
 * future: add OpenAI as embedding fallback.
 */
export async function embedWithFallback(input: string): Promise<EmbedResult> {
    const geminiKeys = loadGeminiKeyPool();
    const key = pickRandomKey(geminiKeys);
    return await geminiEmbed(input, key);
}

// ─── Public API — getPdfKey ───────────────────────────────────

/**
 * Returns a Gemini key for PDF OCR operations.
 * Uses the same pool as chat/embed.
 */
export function getGeminiKey(): string {
    const geminiKeys = loadGeminiKeyPool();
    return pickRandomKey(geminiKeys);
}
