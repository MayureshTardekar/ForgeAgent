import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.47.0";
import {
    embedWithFallback,
    geminiExtractPdfText,
    getGeminiKey,
    ProviderError,
} from "../_shared/ai-providers.ts";
import { corsHeaders } from "../_shared/cors.ts";

// ─── Constants ───────────────────────────────────────────────

const CHUNK_SIZE = 1000;  // characters per chunk
const CHUNK_OVERLAP = 200; // overlap between consecutive chunks
const MIN_CHUNK_LENGTH = 10; // skip chunks shorter than this

// ─── Text Chunker ─────────────────────────────────────────────

/**
 * Splits text into overlapping chunks for embedding.
 * Simple fixed-size strategy; upgrade to recursive/semantic later.
 */
function chunkText(
    text: string,
    chunkSize = CHUNK_SIZE,
    overlap = CHUNK_OVERLAP,
): string[] {
    const chunks: string[] = [];
    const step = chunkSize - overlap;

    for (let i = 0; i < text.length; i += step) {
        const chunk = text.slice(i, i + chunkSize).replace(/\n+/g, " ").trim();
        if (chunk.length >= MIN_CHUNK_LENGTH) {
            chunks.push(chunk);
        }
    }

    return chunks;
}

// ─── Handler ─────────────────────────────────────────────────

serve(async (req) => {
    if (req.method === "OPTIONS") {
        return new Response("ok", { headers: corsHeaders });
    }

    try {
        // ── Supabase client (user-scoped) ─────────────────────────
        const supabaseClient = createClient(
            Deno.env.get("SUPABASE_URL") ?? "",
            Deno.env.get("SUPABASE_ANON_KEY") ?? "",
            {
                global: {
                    headers: { Authorization: req.headers.get("Authorization")! },
                },
            },
        );

        const { document_id } = await req.json();

        if (!document_id) {
            return errorResponse("document_id is required", 400);
        }

        // ── Fetch document metadata ───────────────────────────────
        const { data: doc, error: docError } = await supabaseClient
            .from("documents")
            .select("*")
            .eq("id", document_id)
            .single();

        if (docError || !doc) {
            return errorResponse("Document not found", 404);
        }

        // Mark as processing immediately
        await supabaseClient
            .from("documents")
            .update({ status: "processing" })
            .eq("id", document_id);

        // ── Download file from storage ────────────────────────────
        const { data: fileData, error: downloadError } = await supabaseClient
            .storage
            .from("bot-documents")
            .download(doc.file_path);

        if (downloadError || !fileData) {
            throw new Error(`Failed to download file: ${downloadError?.message}`);
        }

        // ── Extract text ──────────────────────────────────────────
        let textContent = "";

        if (doc.file_path.endsWith(".pdf")) {
            console.log(`[process-document] Extracting PDF text via Gemini Vision`);
            const arrayBuffer = await fileData.arrayBuffer();
            const base64Pdf = btoa(
                String.fromCharCode(...new Uint8Array(arrayBuffer)),
            );

            try {
                const geminiKey = getGeminiKey();
                textContent = await geminiExtractPdfText(base64Pdf, geminiKey);
                console.log(
                    `[process-document] PDF extracted, ${textContent.length} chars`,
                );
            } catch (err) {
                if (err instanceof ProviderError) {
                    throw new Error(`PDF extraction failed: ${err.message}`);
                }
                throw err;
            }
        } else {
            // Plain text / Markdown files
            textContent = await fileData.text();
            console.log(
                `[process-document] Text file loaded, ${textContent.length} chars`,
            );
        }

        if (!textContent.trim()) {
            throw new Error("Document appears to be empty or could not be parsed");
        }

        // ── Chunk text ────────────────────────────────────────────
        const chunks = chunkText(textContent);
        console.log(`[process-document] Split into ${chunks.length} chunks`);

        if (chunks.length === 0) {
            throw new Error("No valid text chunks could be extracted from document");
        }

        // ── Embed each chunk and store ────────────────────────────
        let processed = 0;

        for (const chunk of chunks) {
            try {
                const embedResult = await embedWithFallback(chunk);
                console.log(
                    `[process-document] Chunk ${processed + 1}/${chunks.length} embedded via ${embedResult.provider}`,
                );

                await supabaseClient.from("embeddings").insert({
                    document_id,
                    content: chunk,
                    embedding: embedResult.embedding,
                });

                processed++;
            } catch (err) {
                const e = err instanceof ProviderError ? err : null;
                console.error(
                    `[process-document] Failed to embed chunk ${processed + 1}: ${err}`,
                );

                // Rate-limited: fail fast — don't waste remaining quota
                if (e?.status === 429) {
                    throw new Error(
                        `Embedding rate limit hit after ${processed} chunks. Please retry later.`,
                    );
                }
                // Non-rate-limit errors: skip chunk and continue
                console.warn(`[process-document] Skipping chunk due to error, continuing...`);
            }
        }

        // ── Mark document as ready ────────────────────────────────
        await supabaseClient
            .from("documents")
            .update({ status: "ready" })
            .eq("id", document_id);

        console.log(
            `[process-document] Done. ${processed}/${chunks.length} chunks stored.`,
        );

        return new Response(
            JSON.stringify({
                message: "Processing complete",
                chunks_total: chunks.length,
                chunks_processed: processed,
            }),
            {
                headers: { ...corsHeaders, "Content-Type": "application/json" },
                status: 200,
            },
        );
    } catch (error) {
        console.error("[process-document] Fatal error:", error);
        const message = error instanceof Error ? error.message : "Unknown error";

        // Attempt to mark document as failed (best-effort, non-throwing)
        try {
            const supabaseAdmin = createClient(
                Deno.env.get("SUPABASE_URL") ?? "",
                Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
            );
            const body = await new Request("").json().catch(() => ({})) as { document_id?: string };
            if (body?.document_id) {
                await supabaseAdmin
                    .from("documents")
                    .update({ status: "failed" })
                    .eq("id", body.document_id);
            }
        } catch {
            // Silently ignore: the primary error is already being returned
        }

        return errorResponse(message, 500);
    }
});

// ─── Helpers ─────────────────────────────────────────────────

function errorResponse(message: string, status: number): Response {
    return new Response(
        JSON.stringify({ error: message }),
        {
            headers: { ...corsHeaders, "Content-Type": "application/json" },
            status,
        },
    );
}
