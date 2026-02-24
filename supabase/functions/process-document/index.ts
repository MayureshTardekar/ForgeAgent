import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.47.0";
import {
    embedWithFallback,
    geminiExtractPdfText,
    getGeminiKey,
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

            try {
                const geminiKey = getGeminiKey();
                textContent = await geminiExtractPdfText(base64Pdf, geminiKey);
                console.log(
                    `[process-document] PDF extracted, ${textContent.length} chars`,
                );
            } catch (err) {
                console.error("[process-document] PDF extraction failed:", err);
                throw new Error("Failed to extract text from PDF");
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
                    `[process-document] Failed to embed chunk ${processed + 1}:`, err,
                );

                if (e?.status === 429) {
                    throw new Error("Rate limit exceeded. Please retry later.");
                }
                console.warn(`[process-document] Skipping chunk, continuing...`);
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

        // Attempt to mark document as failed (best-effort)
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
            // Silently ignore
        }

        const { message, status } = sanitizeError(error, "process-document");
        return errorResponse(message, status, corsHeaders);
    }
});
