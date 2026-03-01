import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.47.0";
import { embedWithFallback } from "../_shared/ai-providers.ts";
import { getCorsHeaders } from "../_shared/cors.ts";

// ─── Constants ───────────────────────────────────────────────

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const CHUNK_SIZE = 2000;
const CHUNK_OVERLAP = 200;
const MIN_CHUNK_LENGTH = 10;
const MAX_CHUNKS = 50;
const MAX_CONTENT_LENGTH = 500_000; // 500KB of text max
const FETCH_TIMEOUT_MS = 15_000;

// ─── Helpers ─────────────────────────────────────────────────

// corsJson is set per-request below after cors is computed
let _cors: Record<string, string> = {};
function corsJson(body: Record<string, unknown>, status = 200) {
    return new Response(JSON.stringify(body), {
        headers: { ..._cors, "Content-Type": "application/json" },
        status,
    });
}

function chunkText(text: string): string[] {
    const chunks: string[] = [];
    const step = CHUNK_SIZE - CHUNK_OVERLAP;

    for (let i = 0; i < text.length; i += step) {
        const chunk = text.slice(i, i + CHUNK_SIZE).replace(/\n+/g, " ").trim();
        if (chunk.length >= MIN_CHUNK_LENGTH) {
            chunks.push(chunk);
        }
    }

    return chunks;
}

/**
 * Extract readable text from HTML by stripping tags, scripts, styles, and
 * normalizing whitespace. Pure regex — no DOM parser needed.
 */
function htmlToText(html: string): string {
    return html
        // Remove script/style blocks entirely
        .replace(/<script[\s\S]*?<\/script>/gi, "")
        .replace(/<style[\s\S]*?<\/style>/gi, "")
        .replace(/<noscript[\s\S]*?<\/noscript>/gi, "")
        // Remove HTML comments
        .replace(/<!--[\s\S]*?-->/g, "")
        // Convert common block elements to newlines
        .replace(/<\/(p|div|h[1-6]|li|tr|br|hr)[^>]*>/gi, "\n")
        .replace(/<br\s*\/?>/gi, "\n")
        // Strip all remaining tags
        .replace(/<[^>]+>/g, " ")
        // Decode common HTML entities
        .replace(/&nbsp;/gi, " ")
        .replace(/&amp;/gi, "&")
        .replace(/&lt;/gi, "<")
        .replace(/&gt;/gi, ">")
        .replace(/&quot;/gi, '"')
        .replace(/&#39;/gi, "'")
        .replace(/&#x27;/gi, "'")
        .replace(/&#(\d+);/g, (_m, n) => String.fromCharCode(Number(n)))
        // Normalize whitespace
        .replace(/[ \t]+/g, " ")
        .replace(/\n\s*\n/g, "\n\n")
        .trim();
}

// ─── Handler ─────────────────────────────────────────────────

serve(async (req) => {
    _cors = getCorsHeaders(req);

    if (req.method === "OPTIONS") {
        return new Response("ok", { headers: _cors });
    }

    let document_id: string | undefined;

    try {
        // Auth
        const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
        const anonKey = Deno.env.get("SUPABASE_ANON_KEY") ?? "";
        const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";

        const supabaseClient = createClient(supabaseUrl, anonKey, {
            global: { headers: { Authorization: req.headers.get("Authorization")! } },
        });
        const supabaseAdmin = createClient(supabaseUrl, serviceKey);

        const { data: { user }, error: authError } = await supabaseClient.auth.getUser();
        if (authError || !user) {
            return corsJson({ error: "Unauthorized" }, 401);
        }

        // Parse request
        const { bot_id, url } = await req.json();

        if (!bot_id || !UUID_REGEX.test(bot_id)) {
            return corsJson({ error: "Invalid bot_id" }, 400);
        }

        // Verify bot belongs to authenticated user
        const { data: botOwner, error: botOwnerError } = await supabaseClient
            .from('bots')
            .select('id')
            .eq('id', bot_id)
            .eq('user_id', user.id)
            .single();

        if (botOwnerError || !botOwner) {
            return corsJson({ error: "Bot not found or access denied" }, 403);
        }

        if (!url || typeof url !== "string") {
            return corsJson({ error: "URL is required" }, 400);
        }

        // Validate URL
        let parsedUrl: URL;
        try {
            parsedUrl = new URL(url);
            if (!["http:", "https:"].includes(parsedUrl.protocol)) {
                throw new Error("Only HTTP/HTTPS URLs are supported");
            }
        } catch {
            return corsJson({ error: "Invalid URL format" }, 400);
        }

        // Create document record first (status: processing)
        const hostname = parsedUrl.hostname;
        const filename = `${hostname}${parsedUrl.pathname}`.slice(0, 100).replace(/[^a-zA-Z0-9._-]/g, "_");

        const { data: doc, error: docError } = await supabaseAdmin
            .from("documents")
            .insert({
                bot_id,
                filename: `🌐 ${filename}`,
                file_path: url, // Store original URL as file_path
                status: "processing",
            })
            .select()
            .single();

        if (docError) {
            console.error("[scrape-url] Failed to create document:", docError);
            return corsJson({ error: "Failed to create document record" }, 500);
        }

        document_id = doc.id;
        console.log(`[scrape-url] Created document ${document_id} for URL: ${url}`);

        // Fetch the page
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

        let response: Response;
        try {
            response = await fetch(url, {
                signal: controller.signal,
                headers: {
                    "User-Agent": "ForgeAgent Bot/1.0 (+https://forgeagent.in)",
                    "Accept": "text/html, text/plain, application/json",
                },
            });
        } catch (err) {
            clearTimeout(timeout);
            throw new Error(`Failed to fetch URL: ${(err as Error).message}`);
        }
        clearTimeout(timeout);

        if (!response.ok) {
            throw new Error(`URL returned HTTP ${response.status}`);
        }

        const contentType = response.headers.get("Content-Type") || "";
        const rawBody = await response.text();

        if (rawBody.length > MAX_CONTENT_LENGTH) {
            console.warn(`[scrape-url] Content too large (${rawBody.length} chars), truncating`);
        }

        // Extract text based on content type
        let textContent: string;
        if (contentType.includes("text/html")) {
            textContent = htmlToText(rawBody.slice(0, MAX_CONTENT_LENGTH));
        } else if (contentType.includes("application/json")) {
            // For JSON, stringify nicely
            try {
                textContent = JSON.stringify(JSON.parse(rawBody.slice(0, MAX_CONTENT_LENGTH)), null, 2);
            } catch {
                textContent = rawBody.slice(0, MAX_CONTENT_LENGTH);
            }
        } else {
            // Plain text or other
            textContent = rawBody.slice(0, MAX_CONTENT_LENGTH);
        }

        console.log(`[scrape-url] Extracted ${textContent.length} chars from ${url}`);

        if (textContent.trim().length < 20) {
            throw new Error("Page has too little readable text content");
        }

        // Chunk and embed (same pipeline as process-document)
        const rawChunks = chunkText(textContent);
        const chunks = rawChunks.slice(0, MAX_CHUNKS);
        console.log(`[scrape-url] Split into ${chunks.length} chunks`);

        if (chunks.length === 0) {
            throw new Error("No valid text could be extracted from the page");
        }

        let processed = 0;
        for (let i = 0; i < chunks.length; i++) {
            const embedResult = await embedWithFallback(chunks[i]);
            console.log(`[scrape-url] Chunk ${i + 1}/${chunks.length} embedded via ${embedResult.provider}`);

            const { error } = await supabaseAdmin.from("embeddings").insert({
                document_id,
                content: chunks[i],
                embedding: JSON.stringify(embedResult.embedding),
            });

            if (error) {
                console.error(`[scrape-url] DB insert failed for chunk ${i + 1}:`, error.message);
            } else {
                processed++;
            }

            // Small delay to avoid rate limiting
            if (i < chunks.length - 1) {
                await new Promise((r) => setTimeout(r, 300));
            }
        }

        const finalStatus = processed > 0 ? "ready" : "failed";
        await supabaseAdmin
            .from("documents")
            .update({ status: finalStatus })
            .eq("id", document_id);

        console.log(`[scrape-url] Done. ${processed}/${chunks.length} chunks stored. Status: ${finalStatus}`);

        return corsJson({
            message: processed > 0 ? "URL processed successfully" : "Failed to process URL",
            document_id,
            chunks_total: chunks.length,
            chunks_processed: processed,
        });
    } catch (error) {
        console.error("[scrape-url] Error:", error);

        if (document_id) {
            try {
                const admin = createClient(
                    Deno.env.get("SUPABASE_URL") ?? "",
                    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
                );
                await admin.from("documents").update({ status: "failed" }).eq("id", document_id);
            } catch {}
        }

        return corsJson({ error: error instanceof Error ? error.message : String(error) }, 500);
    }
});
