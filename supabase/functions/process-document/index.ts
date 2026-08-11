import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.47.0";
import { extractText, getDocumentProxy } from "npm:unpdf";
import {
    embedWithFallback,
    geminiExtractPdfText,
    getGeminiKeyByIndex,
    ProviderError,
    chatWithFallback,
} from "../_shared/ai-providers.ts";
import { requireSessionUser } from "../_shared/edge-auth.ts";
import { getCorsHeaders } from "../_shared/cors.ts";

// ─── Constants ───────────────────────────────────────────────

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const MIN_CHUNK_LENGTH = 10;
const MAX_CHUNKS = 150;
const TARGET_CHARS = 2048;  // ~512 tokens at 4 chars/token
const OVERLAP_CHARS = 200;  // ~50 token overlap

// ─── Helpers ─────────────────────────────────────────────────

let _cors: Record<string, string> = {};
function corsJson(body: Record<string, unknown>, status = 200) {
    return new Response(JSON.stringify(body), {
        headers: { ..._cors, "Content-Type": "application/json" },
        status,
    });
}

function chunkText(text: string): string[] {
    // Sentence-boundary aware chunking (~512 tokens per chunk, ~50 token overlap)
    const sentences = text
        .replace(/\n{3,}/g, "\n\n")
        .split(/(?<=[.!?])\s+(?=[A-Z"'])|(?<=\n\n)/)
        .filter((s) => s.trim().length >= MIN_CHUNK_LENGTH);

    const chunks: string[] = [];
    let current = "";

    for (const sentence of sentences) {
        if (current.length + sentence.length > TARGET_CHARS && current.length > 0) {
            chunks.push(current.trim());
            current = current.slice(-OVERLAP_CHARS) + " " + sentence;
        } else {
            current += (current ? " " : "") + sentence;
        }
    }
    if (current.trim().length >= MIN_CHUNK_LENGTH) {
        chunks.push(current.trim());
    }
    return chunks;
}

// ─── Handler ─────────────────────────────────────────────────

serve(async (req) => {
    _cors = getCorsHeaders(req);

    // CORS preflight
    if (req.method === "OPTIONS") {
        return new Response("ok", { headers: _cors });
    }

    // EVERYTHING inside one try/catch so CORS headers are always returned
    let document_id: string | undefined;

    try {
        const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
        const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";

        const supabaseAdmin = createClient(supabaseUrl, serviceKey);

        const authHeader = req.headers.get("Authorization") || "";
        const isServiceRole = serviceKey.length > 0 && authHeader.includes(serviceKey);

        const reqBody = await req.json();
        let { document_id, bot_id } = reqBody;

        let user: any = null;
        if (!isServiceRole && !bot_id) {
            const auth = await requireSessionUser(req, _cors);
            if (!auth.ok) return auth.response;
            user = auth.user;
        }

        if (!document_id && bot_id) {
            const filePath = `${bot_id}/mayuresh_portfolio_memory.md`;
            const { data: existingDoc } = await supabaseAdmin
                .from("documents")
                .select("*")
                .eq("bot_id", bot_id)
                .eq("filename", "mayuresh_portfolio_memory.md")
                .maybeSingle();

            if (existingDoc) {
                document_id = existingDoc.id;
            } else {
                const { data: newDoc, error: createErr } = await supabaseAdmin
                    .from("documents")
                    .insert({
                        bot_id,
                        filename: "mayuresh_portfolio_memory.md",
                        file_path: filePath,
                        status: "processing"
                    })
                    .select()
                    .single();
                if (createErr || !newDoc) {
                    return corsJson({ error: createErr?.message || "Failed to create document record" }, 500);
                }
                document_id = newDoc.id;
            }
        }

        if (!document_id || !UUID_REGEX.test(document_id)) {
            return corsJson({ error: "Invalid document ID" }, 400);
        }

        // Fetch document and verify ownership: document → bot → user
        const { data: doc, error: docError } = await supabaseAdmin
            .from("documents")
            .select("*, bots!inner(user_id)")
            .eq("id", document_id)
            .single();

        if (docError || !doc) {
            return corsJson({ error: "Document not found" }, 404);
        }

        if (!isServiceRole && user && (doc as any).bots?.user_id !== user.id) {
            return corsJson({ error: "Access denied" }, 403);
        }

        await supabaseAdmin
            .from("documents")
            .update({ status: "processing" })
            .eq("id", document_id);

        const { data: fileData, error: downloadError } = await supabaseAdmin
            .storage
            .from("bot-documents")
            .download(doc.file_path);

        if (downloadError || !fileData) {
            console.error("[process-document] Download failed:", downloadError?.message);
            throw new Error("Failed to download file");
        }

        let textContent = "";

        if (doc.file_path.endsWith(".pdf")) {
            const arrayBuffer = await fileData.arrayBuffer();
            const pdfBytes = new Uint8Array(arrayBuffer);

            // Step 1: Try local PDF text extraction (free, no API call)
            try {
                console.log(`[process-document] Extracting PDF text locally (unpdf)...`);
                const pdfDoc = await getDocumentProxy(pdfBytes);
                const { text } = await extractText(pdfDoc, { mergePages: true });
                textContent = text?.trim() ?? "";
                console.log(`[process-document] Local extraction got ${textContent.length} chars`);
            } catch (err) {
                console.warn(`[process-document] Local PDF extraction failed:`, err);
                textContent = "";
            }

            // Step 2: If local extraction got too little text, fall back to Gemini Vision
            // (handles scanned/image PDFs where text is embedded as images)
            if (textContent.length < 50) {
                console.log(`[process-document] Text too short (${textContent.length} chars), falling back to Gemini Vision...`);
                let binary = "";
                for (let i = 0; i < pdfBytes.length; i += 8192) {
                    binary += String.fromCharCode(...pdfBytes.subarray(i, i + 8192));
                }
                const base64Pdf = btoa(binary);

                let lastErr: unknown;
                const MAX_PDF_RETRIES = 4;
                for (let attempt = 0; attempt < MAX_PDF_RETRIES; attempt++) {
                    try {
                        const geminiKey = getGeminiKeyByIndex(attempt);
                        textContent = await geminiExtractPdfText(base64Pdf, geminiKey);
                        console.log(`[process-document] Gemini Vision extracted ${textContent.length} chars`);
                        lastErr = null;
                        break;
                    } catch (err) {
                        lastErr = err;
                        const status = (err as any)?.status;
                        if (status === 429 && attempt < MAX_PDF_RETRIES - 1) {
                            const delay = Math.pow(2, attempt) * 5000;
                            console.warn(`[process-document] Rate-limited (attempt ${attempt + 1}/${MAX_PDF_RETRIES}), retrying in ${delay / 1000}s...`);
                            await new Promise(r => setTimeout(r, delay));
                        } else {
                            console.error("[process-document] Gemini Vision failed:", err);
                        }
                    }
                }
                if (lastErr) {
                    throw new Error("Failed to extract text from PDF. Your API key may have exceeded its quota.");
                }
            }
        } else {
            textContent = await fileData.text();
            console.log(`[process-document] Text file loaded, ${textContent.length} chars`);
        }

        if (!textContent.trim()) {
            throw new Error("Document appears to be empty");
        }

        const rawChunks = chunkText(textContent);
        const chunks = rawChunks.slice(0, MAX_CHUNKS);
        if (rawChunks.length > MAX_CHUNKS) {
            console.warn(`[process-document] Truncated ${rawChunks.length} chunks to ${MAX_CHUNKS}`);
        }
        console.log(`[process-document] Split into ${chunks.length} chunks`);

        if (chunks.length === 0) {
            throw new Error("No valid text could be extracted");
        }

        console.log(`[process-document] Generating document summary...`);
        let docSummary = "";
        try {
            const summaryPrompt = `Generate a concise 2-sentence summary of the following document. This summary will be prepended to chunks of the document to provide context for AI search retrieval. Do not include any conversational filler, just the summary.\n\nDocument text:\n${textContent.slice(0, 15000)}`;
            const result = await chatWithFallback([
                { role: "user", content: summaryPrompt },
            ]);
            docSummary = result.text.trim();
            console.log(`[process-document] Summary generated: ${docSummary}`);
        } catch (err) {
            console.warn(`[process-document] Failed to generate summary, continuing without it:`, err);
        }

        if (docSummary) {
            for (let i = 0; i < chunks.length; i++) {
                chunks[i] = `Document Summary: ${docSummary}\n\n---\n\n${chunks[i]}`;
            }
        }

        // Embed chunks in parallel batches of 3 (safe for Gemini rate limits)
        console.log(`[process-document] Embedding ${chunks.length} chunks in parallel batches...`);
        let processed = 0;
        const BATCH_SIZE = 5;
        const BATCH_DELAY_MS = 500;

        for (let batchStart = 0; batchStart < chunks.length; batchStart += BATCH_SIZE) {
            const batch = chunks.slice(batchStart, batchStart + BATCH_SIZE);

            const results = await Promise.allSettled(
                batch.map(async (chunk, idx) => {
                    const chunkIdx = batchStart + idx;
                    const embedResult = await embedWithFallback(chunk);
                    console.log(`[process-document] Chunk ${chunkIdx + 1}/${chunks.length} embedded via ${embedResult.provider}`);

                    let insertErr: any = null;
                    const { error: err1 } = await supabaseAdmin.from("embeddings").insert({
                        document_id,
                        content: chunk,
                        embedding: embedResult.embedding as any,
                    });

                    if (err1) {
                        console.warn(`[process-document] Insert with array failed: ${err1.message}, trying stringify...`);
                        const { error: err2 } = await supabaseAdmin.from("embeddings").insert({
                            document_id,
                            content: chunk,
                            embedding: JSON.stringify(embedResult.embedding) as any,
                        });
                        if (err2) {
                            insertErr = err2;
                        }
                    }

                    if (insertErr) throw new Error(`Chunk ${chunkIdx + 1}: ${insertErr.message} (code=${insertErr.code})`);
                    return true;
                }),
            );

            for (const result of results) {
                if (result.status === "fulfilled") processed++;
                else console.error("[process-document] Batch item failed:", result.reason);
            }

            if (batchStart + BATCH_SIZE < chunks.length) {
                await new Promise((r) => setTimeout(r, BATCH_DELAY_MS));
            }
        }

        const finalStatus = processed > 0 ? "ready" : "failed";
        await supabaseAdmin
            .from("documents")
            .update({ status: finalStatus })
            .eq("id", document_id);

        console.log(
            `[process-document] Done. ${processed}/${chunks.length} chunks stored. Status: ${finalStatus}`,
        );

        // Fire notification — non-blocking
        const docUserId = (doc as any).bots?.user_id;
        if (docUserId) {
            const notifPayload = processed > 0
                ? {
                    user_id: docUserId,
                    type: "document_processed",
                    title: "📄 Document Indexed",
                    message: `"${doc.filename}" is ready — ${processed} chunks embedded.`,
                    metadata: { document_id, chunks: processed },
                    read: false,
                }
                : {
                    user_id: docUserId,
                    type: "document_failed",
                    title: "❌ Indexing Failed",
                    message: `"${doc.filename}" was processed but no embeddings were stored. Try re-syncing.`,
                    metadata: { document_id },
                    read: false,
                };

            supabaseAdmin.from("notifications").insert(notifPayload).then(({ error: ne }) => {
                if (ne) console.warn("[process-document] Failed to insert notification:", ne.message);
            });
        }

        return corsJson({
            message: processed > 0 ? "Processing complete" : "Processing failed — no embeddings stored",
            chunks_total: chunks.length,
            chunks_processed: processed,
        });
    } catch (error) {
        console.error("[process-document] Fatal error:", error);

        // Always try to mark as failed and fire failure notification
        if (document_id) {
            try {
                const admin = createClient(
                    Deno.env.get("SUPABASE_URL") ?? "",
                    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
                );

                // Mark document as failed
                await admin.from("documents").update({ status: "failed" }).eq("id", document_id);

                // Fetch user_id to fire the failure notification
                const { data: failDoc } = await admin
                    .from("documents")
                    .select("filename, bots!inner(user_id)")
                    .eq("id", document_id)
                    .single();

                if (failDoc && (failDoc as any).bots?.user_id) {
                    await admin.from("notifications").insert({
                        user_id: (failDoc as any).bots.user_id,
                        type: "document_failed",
                        title: "❌ Indexing Failed",
                        message: `"${failDoc.filename}" could not be processed. ${error instanceof Error ? error.message : "Unknown error"}.`,
                        metadata: { document_id },
                        read: false,
                    });
                }
            } catch (cleanupErr) {
                console.error("[process-document] Cleanup error:", cleanupErr);
            }
        }

        const rawMessage = error instanceof Error ? error.message : String(error);
        return corsJson({ error: rawMessage }, 500);
    }
});
