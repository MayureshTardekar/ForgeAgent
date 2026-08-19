// ============================================================
// retriever.ts — Hybrid Vector + Lexical Search & Reranking
// ============================================================

import { embedWithFallback, type UserKey } from "../ai-providers.ts";
import type { RetrievedChunk } from "./pipeline-types.ts";

export const RAG_MATCH_COUNT = 12;
export const RAG_MATCH_THRESHOLD = 0.18;
export const RAG_PROMPT_MAX_CHUNKS = 5;
export const RAG_COHERE_MIN_SCORE = 0.45;
export const RAG_LEXICAL_ROW_LIMIT = 300;

const RETRIEVAL_STOP_WORDS = new Set([
    "using", "only", "knowledge", "base", "docs", "documentation", "official",
    "links", "give", "tell", "about", "with", "from", "your", "that", "this",
    "what", "where", "when", "which", "should", "would", "could", "please",
]);

export function buildRetrievalQuery(raw: string): string {
    return raw
        .replace(/\busing\s+(only\s+)?(the\s+)?[^.?!]*knowledge base\b/gi, " ")
        .replace(/\b(include|add)\s+(official\s+)?(docs?|documentation)\s+links?\b/gi, " ")
        .replace(/\s+/g, " ")
        .trim() || raw;
}

/**
 * Dynamic, domain-agnostic short-query expansion.
 * Expands purely using botName and businessContext supplied by the bot owner (per-tenant),
 * working identically for SaaS, eCommerce, Portfolio, Healthcare, or Legal bots.
 */
export function expandKnownShortQuery(raw: string, botName: string, businessContext = ""): string {
    const text = raw.normalize("NFKC").replace(/\s+/g, " ").trim().toLowerCase();
    const wordCount = text.split(/\s+/).length;
    if (wordCount > 4) return raw;

    const contextKeywords = businessContext ? businessContext.slice(0, 100) : "";

    if (/\b(pricing|plans?|cost|subscription|price|rates?|tier|tiers)\b/i.test(text)) {
        return `${raw} pricing plans cost subscription tiers ${botName} ${contextKeywords}`.trim();
    }
    if (/\b(features?|capabilities|offerings?|services?|modules?)\b/i.test(text)) {
        return `${raw} features capabilities services specifications ${botName} ${contextKeywords}`.trim();
    }
    if (/\b(refund|cancellation|returns?|policy|guarantee|terms)\b/i.test(text)) {
        return `${raw} refund cancellation return policy terms ${botName}`.trim();
    }
    if (/\b(contact|email|phone|support|helpdesk|reach|address|location)\b/i.test(text)) {
        return `${raw} contact email support phone location ${botName}`.trim();
    }
    if (/\b(education|academic|studies|college|university|degree|courses?|training|certification)\b/i.test(text)) {
        return `${raw} education degree coursework academic university college ${botName}`.trim();
    }
    if (/\b(projects?|products?|built|applications?|portfolio|case\s*studies)\b/i.test(text)) {
        return `${raw} projects products overview key highlights ${botName}`.trim();
    }
    if (/\b(skills?|tech\s*stack|technologies|tools?|experience|background|career)\b/i.test(text)) {
        return `${raw} skills technical stack experience background ${botName}`.trim();
    }

    return botName ? `${raw} ${botName}` : raw;
}

export function retrievalTerms(raw: string): string[] {
    return [...new Set(
        raw
            .normalize("NFKC")
            .toLowerCase()
            .replace(/[^\p{L}\p{N}\s-]/gu, " ")
            .split(/\s+/)
            .map((term) => term.trim())
            .filter((term) => term.length >= 4 && !RETRIEVAL_STOP_WORDS.has(term))
    )].slice(0, 14);
}

export async function lexicalFallbackChunks(
    supabaseAdmin: any,
    botId: string,
    query: string,
): Promise<RetrievedChunk[]> {
    const terms = retrievalTerms(query);
    if (terms.length === 0) return [];

    // bot_id filter is mandatory for strict multi-tenant SaaS isolation
    const { data: readyDocs, error: docsError } = await supabaseAdmin
        .from("documents")
        .select("id, filename, file_path")
        .eq("bot_id", botId)
        .in("status", ["ready", "processed"]);

    if (docsError || !readyDocs?.length) return [];

    const filenameByDocId = new Map(readyDocs.map((doc: any) => [doc.id, doc.filename]));
    const filePathByDocId = new Map(readyDocs.map((doc: any) => [doc.id, doc.file_path]));

    const { data, error } = await supabaseAdmin
        .from("embeddings")
        .select("id, content, document_id")
        .in("document_id", readyDocs.map((doc: any) => doc.id))
        .limit(RAG_LEXICAL_ROW_LIMIT);

    if (error || !data) return [];

    return data
        .map((row: any) => {
            const content = String(row.content ?? "");
            const lower = content.toLowerCase();
            const score = terms.reduce((sum, term) => {
                const stem = term.length > 5 ? term.slice(0, 4) : term;
                if (lower.includes(term)) {
                    return sum + (lower.slice(0, 500).includes(term) ? 2 : 1);
                } else if (lower.includes(stem)) {
                    return sum + 0.5;
                }
                return sum;
            }, 0);
            return {
                id: row.id,
                content,
                document_id: row.document_id,
                filename: filenameByDocId.get(row.document_id),
                source_url: filePathByDocId.get(row.document_id),
                similarity: score / Math.max(terms.length, 1),
            };
        })
        .filter((chunk: RetrievedChunk) => chunk.content.trim().length > 0 && chunk.similarity > 0)
        .sort((a: RetrievedChunk, b: RetrievedChunk) => b.similarity - a.similarity)
        .slice(0, RAG_MATCH_COUNT);
}

export async function rerankCandidates(
    query: string,
    candidates: RetrievedChunk[],
): Promise<RetrievedChunk[]> {
    const cap = (arr: RetrievedChunk[]) => arr.slice(0, RAG_PROMPT_MAX_CHUNKS);
    if (candidates.length === 0) return [];

    const cohereKey = Deno.env.get("COHERE_API_KEY");
    if (!cohereKey) return cap(candidates);

    try {
        const res = await fetch("https://api.cohere.com/v1/rerank", {
            method: "POST",
            headers: { "Authorization": `Bearer ${cohereKey}`, "Content-Type": "application/json" },
            body: JSON.stringify({
                model: "rerank-english-v3.0",
                query,
                documents: candidates.map((c) => c.content),
                top_n: Math.min(candidates.length, 12),
                return_documents: false,
            }),
        });
        if (!res.ok) return cap(candidates);
        const data = await res.json();
        const results = data.results as Array<{ index: number; relevance_score: number }>;
        if (!results?.length) return cap(candidates);

        const softFiltered = results
            .filter((r) => r.relevance_score >= RAG_COHERE_MIN_SCORE)
            .map((r) => candidates[r.index]);
        const chosen = softFiltered.length > 0 ? softFiltered : results.map((r) => candidates[r.index]);
        return cap(chosen);
    } catch {
        return cap(candidates);
    }
}

// ============================================================
// executeHybridRetrieval — unified vector (RPC) + lexical fallback
// ============================================================

export async function executeHybridRetrieval(
    supabaseAdmin: any,
    botId: string,
    queryText: string,
    userKey?: UserKey,
): Promise<{ chunks: RetrievedChunk[]; usedLexicalFallback: boolean }> {
    let queryEmbedding: number[] | null = null;
    let usedLexicalFallback = false;

    // 1. Generate query embedding with fallback
    try {
        const embedRes = await embedWithFallback(queryText, userKey);
        queryEmbedding = embedRes.embedding;
    } catch (err) {
        console.warn("[retriever] Embedding generation failed; falling back to lexical search:", (err as Error).message);
        queryEmbedding = null;
    }

    let chunks: RetrievedChunk[] = [];

    // 2. Execute hybrid Postgres RPC if embedding succeeded
    if (queryEmbedding) {
        const { data, error } = await supabaseAdmin.rpc("match_documents_hybrid", {
            bot_id_param: botId,
            query_text: queryText,
            query_embedding: queryEmbedding,
            match_threshold: RAG_MATCH_THRESHOLD,
            match_count: RAG_MATCH_COUNT,
        });
        if (error) {
            console.warn("[retriever] match_documents_hybrid RPC failed; falling back to lexical search:", error.message);
        } else if (data && data.length > 0) {
            chunks = data as RetrievedChunk[];
        }
    }

    // 3. Fallback to lexical search if RPC returned 0 chunks or embedding failed
    if (chunks.length === 0) {
        usedLexicalFallback = true;
        chunks = await lexicalFallbackChunks(supabaseAdmin, botId, queryText);
    }

    return { chunks, usedLexicalFallback };
}
