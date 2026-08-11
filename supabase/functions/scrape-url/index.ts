import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.47.0";
import { embedWithFallback } from "../_shared/ai-providers.ts";
import { requireSessionUser } from "../_shared/edge-auth.ts";
import { getCorsHeaders } from "../_shared/cors.ts";

// ─── Constants ───────────────────────────────────────────────

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const CHUNK_SIZE = 2000;
const CHUNK_OVERLAP = 200;
const MIN_CHUNK_LENGTH = 10;
const MAX_CHUNKS = 50;
const MAX_CONTENT_LENGTH = 500_000; // 500KB of text max
const FETCH_TIMEOUT_MS = 15_000;
const DEFAULT_MAX_PAGES = 12;

// ─── Helpers ─────────────────────────────────────────────────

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
        .replace(/<\/(p|div|h[1-6]|li|tr|br|hr|td|th)[^>]*>/gi, "\n")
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

/**
 * Extract internal subpage links from HTML that share the same origin and path prefix.
 */
function extractChildLinks(html: string, rootUrlStr: string, maxLinks = DEFAULT_MAX_PAGES): string[] {
    try {
        const rootUrl = new URL(rootUrlStr);
        const links = new Set<string>();
        // Base prefix e.g. /developers/docs/ or /en/developers/docs/
        const basePath = rootUrl.pathname.endsWith('/') ? rootUrl.pathname : rootUrl.pathname.slice(0, rootUrl.pathname.lastIndexOf('/') + 1);

        const hrefRegex = /href=["']([^"']+)["']/gi;
        let match: RegExpExecArray | null;

        while ((match = hrefRegex.exec(html)) !== null) {
            let href = match[1].split('#')[0].split('?')[0].trim();
            if (!href || href.startsWith('javascript:') || href.startsWith('mailto:')) continue;

            try {
                const resolved = new URL(href, rootUrl);
                // Must match origin and start with same path prefix
                if (resolved.origin === rootUrl.origin && resolved.pathname.startsWith(basePath)) {
                    // Exclude non-page assets
                    if (!/\.(png|jpg|jpeg|gif|svg|pdf|zip|css|js|ico|json|mp4|webm)$/i.test(resolved.pathname)) {
                        // Normalize trailing slash
                        const normalized = resolved.href.replace(/\/$/, "");
                        const rootNormalized = rootUrl.href.replace(/\/$/, "");
                        if (normalized !== rootNormalized) {
                            links.add(resolved.href);
                        }
                    }
                }
            } catch {}

            if (links.size >= maxLinks) break;
        }

        return Array.from(links);
    } catch {
        return [];
    }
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
        const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";

        const supabaseAdmin = createClient(supabaseUrl, serviceKey);

        const auth = await requireSessionUser(req, _cors);
        if (!auth.ok) return auth.response;
        const supabaseClient = auth.client;
        const user = auth.user;

        // Parse request
        const { bot_id, url, crawl_subpages = false, max_pages = DEFAULT_MAX_PAGES } = await req.json();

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

        // Helper to process a single URL page and store document + chunks
        async function processSingleUrl(targetUrlStr: string): Promise<{ docId: string; chunksProcessed: number }> {
            const targetUrl = new URL(targetUrlStr);
            const hostname = targetUrl.hostname;
            const pathParts = targetUrl.pathname.split('/').filter(Boolean);
            const pageSlug = pathParts.slice(-2).join('_') || 'home';
            const filename = `🌐 ${hostname}_${pageSlug}`.slice(0, 100);

            // Create document record
            const { data: docRecord, error: createErr } = await supabaseAdmin
                .from("documents")
                .insert({
                    bot_id,
                    filename,
                    file_path: targetUrlStr,
                    status: "processing",
                })
                .select()
                .single();

            if (createErr || !docRecord) {
                throw new Error(`Failed to create document record: ${createErr?.message}`);
            }

            // Fetch page content
            const controller = new AbortController();
            const timeout = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
            let response: Response;
            try {
                response = await fetch(targetUrlStr, {
                    signal: controller.signal,
                    headers: {
                        "User-Agent": "ForgeAgent Bot/1.0 (+https://forgeagent.in)",
                        "Accept": "text/html, text/plain, application/json",
                    },
                });
            } catch (err) {
                clearTimeout(timeout);
                await supabaseAdmin.from("documents").update({ status: "failed" }).eq("id", docRecord.id);
                throw new Error(`Failed to fetch ${targetUrlStr}: ${(err as Error).message}`);
            }
            clearTimeout(timeout);

            if (!response.ok) {
                await supabaseAdmin.from("documents").update({ status: "failed" }).eq("id", docRecord.id);
                throw new Error(`URL ${targetUrlStr} returned HTTP ${response.status}`);
            }

            const contentType = response.headers.get("Content-Type") || "";
            const rawBody = await response.text();

            let textContent: string;
            if (contentType.includes("text/html")) {
                textContent = htmlToText(rawBody.slice(0, MAX_CONTENT_LENGTH));
            } else if (contentType.includes("application/json")) {
                try {
                    textContent = JSON.stringify(JSON.parse(rawBody.slice(0, MAX_CONTENT_LENGTH)), null, 2);
                } catch {
                    textContent = rawBody.slice(0, MAX_CONTENT_LENGTH);
                }
            } else {
                textContent = rawBody.slice(0, MAX_CONTENT_LENGTH);
            }

            if (textContent.trim().length < 20) {
                await supabaseAdmin.from("documents").update({ status: "failed" }).eq("id", docRecord.id);
                throw new Error(`Page ${targetUrlStr} has too little readable text`);
            }

            // Chunk & embed
            const rawChunks = chunkText(textContent);
            const chunks = rawChunks.slice(0, MAX_CHUNKS);
            let processed = 0;

            for (let i = 0; i < chunks.length; i++) {
                const embedResult = await embedWithFallback(chunks[i]);
                const { error: insErr } = await supabaseAdmin.from("embeddings").insert({
                    document_id: docRecord.id,
                    content: chunks[i],
                    embedding: JSON.stringify(embedResult.embedding),
                });
                if (!insErr) processed++;
                if (i < chunks.length - 1) await new Promise((r) => setTimeout(r, 200));
            }

            const finalStatus = processed > 0 ? "ready" : "failed";
            await supabaseAdmin.from("documents").update({ status: finalStatus }).eq("id", docRecord.id);

            return { docId: docRecord.id, chunksProcessed: processed, html: rawBody };
        }

        // Process Root URL
        console.log(`[scrape-url] Processing Root URL: ${url} (crawl_subpages=${crawl_subpages})`);
        const rootResult = await processSingleUrl(url);
        document_id = rootResult.docId;
        let totalDocs = 1;
        let totalChunks = rootResult.chunksProcessed;

        // If Deep Crawling enabled → discover child links and process subpages
        if (crawl_subpages && (rootResult as any).html) {
            const childLinks = extractChildLinks((rootResult as any).html, url, max_pages);
            console.log(`[scrape-url] Discovered ${childLinks.length} child subpages to crawl`);

            for (const childUrl of childLinks) {
                try {
                    console.log(`[scrape-url] Crawling child subpage: ${childUrl}`);
                    const childRes = await processSingleUrl(childUrl);
                    totalDocs++;
                    totalChunks += childRes.chunksProcessed;
                } catch (childErr) {
                    console.warn(`[scrape-url] Failed to crawl child ${childUrl}:`, childErr);
                }
            }
        }

        // Fire notification
        await supabaseAdmin.from("notifications").insert({
            user_id: user.id,
            type: "document_processed",
            title: crawl_subpages ? "🌐 Deep Website Crawled" : "🌐 URL Scraped",
            message: crawl_subpages
                ? `Scraped ${totalDocs} pages (${totalChunks} vector chunks total).`
                : `Processed "${parsedUrl.hostname}" (${totalChunks} chunks embedded).`,
            metadata: { url, total_docs: totalDocs, total_chunks: totalChunks },
            read: false,
        });

        return corsJson({
            message: "URL processing complete",
            document_id,
            total_documents: totalDocs,
            chunks_processed: totalChunks,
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
