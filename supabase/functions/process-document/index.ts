import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.47.0";
import {
    embedWithFallback,
    geminiExtractPdfText,
    getGeminiKeyByIndex,
    ProviderError,
} from "../_shared/ai-providers.ts";
import { corsHeaders } from "../_shared/cors.ts";
import { sanitizeError, errorResponse } from "../_shared/error-handler.ts";

// ─── Constants ───────────────────────────────────────────────

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const CHUNK_SIZE = 1000;
const CHUNK_OVERLAP = 200;
const MIN_CHUNK_LENGTH = 10;

// ─── Text Chunker ─────────────────────────────────────────────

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

        if (!document_id || !UUID_REGEX.test(document_id)) {
            return errorResponse("Invalid document ID", 400, corsHeaders);
        }

        const { data: doc, error: docError } = await supabaseClient
            .from("documents")
            .select("*")
            .eq("id", document_id)
            .single();

        if (docError || !doc) {
            return errorResponse("Document not found", 404, corsHeaders);
        }

        await supabaseClient
            .from("documents")
            .update({ status: "processing" })
            .eq("id", document_id);

        const { data: fileData, error: downloadError } = await supabaseClient
            .storage
            .from("bot-documents")
            .download(doc.file_path);

        if (downloadError || !fileData) {
            console.error("[process-document] Download failed:", downloadError?.message);
            throw new Error("Failed to download file");
        }

        let textContent = "";

        if (doc.file_path.endsWith(".pdf")) {
            console.log(`[process-document] Extracting PDF text via Gemini Vision`);
            const arrayBuffer = await fileData.arrayBuffer();
            const bytes = new Uint8Array(arrayBuffer);
            let binary = "";
            for (let i = 0; i < bytes.length; i += 8192) {
                binary += String.fromCharCode(...bytes.subarray(i, i + 8192));
            }
            const base64Pdf = btoa(binary);

            // Try PDF extraction with retry and key rotation
            let lastErr: unknown;
            const MAX_PDF_RETRIES = 4;
            for (let attempt = 0; attempt < MAX_PDF_RETRIES; attempt++) {
                try {
                    const geminiKey = getGeminiKeyByIndex(attempt);
                    textContent = await geminiExtractPdfText(base64Pdf, geminiKey);
                    console.log(
                        `[process-document] PDF extracted, ${textContent.length} chars`,
                    );
                    lastErr = null;
                    break;
                } catch (err) {
                    lastErr = err;
                    const status = (err as any)?.status;
                    if (status === 429 && attempt < MAX_PDF_RETRIES - 1) {
                        const delay = Math.pow(2, attempt) * 5000; // 5s, 10s, 20s
                        console.warn(`[process-document] PDF extraction rate-limited (attempt ${attempt + 1}/${MAX_PDF_RETRIES}), retrying in ${delay / 1000}s...`);
                        await new Promise(r => setTimeout(r, delay));
                    } else {
                        console.error("[process-document] PDF extraction failed:", err);
                    }
                }
            }
            if (lastErr) {
                throw new Error("Failed to extract text from PDF. Your API key may have exceeded its quota — please wait or add more keys.");
            }
        } else {
            textContent = await fileData.text();
            console.log(
                `[process-document] Text file loaded, ${textContent.length} chars`,
            );
        }

        if (!textContent.trim()) {
            throw new Error("Document appears to be empty");
        }

        const chunks = chunkText(textContent);
        console.log(`[process-document] Split into ${chunks.length} chunks`);

        if (chunks.length === 0) {
            throw new Error("No valid text could be extracted");
        }

        let processed = 0;

        for (const chunk of chunks) {
            // Throttle: 4s between chunks (free tier = 15 RPM = 1 req/4s)
            if (processed > 0) {
                await new Promise((r) => setTimeout(r, 4000));
            }

            let embedded = false;
            for (let attempt = 0; attempt < 3; attempt++) {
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
                    embedded = true;
                    break;
                } catch (err) {
                    const e = err instanceof ProviderError ? err : null;
                    if (e?.status === 429 && attempt < 2) {
                        const wait = (attempt + 1) * 10000; // 10s, 20s
                        console.warn(`[process-document] Embed rate-limited, waiting ${wait / 1000}s before retry...`);
                        await new Promise((r) => setTimeout(r, wait));
                    } else {
                        console.error(`[process-document] Failed to embed chunk ${processed + 1}:`, err);
                        console.warn(`[process-document] Skipping chunk, continuing...`);
                        break;
                    }
                }
            }

            if (!embedded) {
                console.warn(`[process-document] Chunk ${processed + 1} skipped after all retries.`);
            }
        }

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

        // Mark document as failed using the already-parsed document_id
        try {
            const supabaseAdmin = createClient(
                Deno.env.get("SUPABASE_URL") ?? "",
                Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
            );
            await supabaseAdmin
                .from("documents")
                .update({ status: "failed" })
                .eq("id", document_id);
        } catch {
            // Silently ignore
        }

        const { message, status } = sanitizeError(error, "process-document");
        return errorResponse(message, status, corsHeaders);
    }
});
