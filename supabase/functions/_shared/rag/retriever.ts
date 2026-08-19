// ============================================================
// retriever.ts — Hybrid Vector + Lexical Search & Reranking
// ============================================================

import { embedWithFallback, type UserKey } from "../ai-providers.ts";
import type { RetrievedChunk } from "./pipeline-types.ts";

export const RAG_MATCH_COUNT = 12;
export const RAG_MATCH_THRESHOLD = 0.18;
export const RAG_PROMPT_MAX_CHUNKS = 5;
export const RAG_COHERE_MIN_SCORE = 0.45;

const RETRIEVAL_STOP_WORDS = new Set([
    "using", "only", "knowledge", "base", "docs", "documentation", "official",
    "links", "give", "tell", "about", "with", "from", "your", "that", "this",
    "what", "where", "when", "which", "should", "would", "could", "please",
    "beginner", "friendly", "common", "mistakes",
]);

export function normalizePortfolioTypos(raw: string): string {
    return raw
        .replace(/\beduction\b/gi, "education")
        .replace(/\bedukation\b/gi, "education")
        .replace(/\beducaton\b/gi, "education")
        .replace(/\beductn\b/gi, "education")
        .replace(/\bprojct(s)?\b/gi, "project$1")
        .replace(/\bprofect(s)?\b/gi, "project$1")
        .replace(/\bprjct(s)?\b/gi, "project$1")
        .replace(/\bskil(s)?\b/gi, "skill$1")
        .replace(/\bskll(s)?\b/gi, "skill$1")
        .replace(/\bexprience\b/gi, "experience")
        .replace(/\bexpereince\b/gi, "experience")
        .replace(/\bexpeirnce\b/gi, "experience")
        .replace(/\bcontct\b/gi, "contact")
        .replace(/\bcntact\b/gi, "contact")
        .replace(/\breusme\b/gi, "resume")
        .replace(/\bresum\b/gi, "resume")
        .replace(/\bqualifcation(s)?\b/gi, "qualification$1");
}

export function buildRetrievalQuery(raw: string): string {
    return raw
        .replace(/\busing\s+(only\s+)?(the\s+)?[^.?!]*knowledge base\b/gi, " ")
        .replace(/\b(include|add)\s+(official\s+)?(docs?|documentation)\s+links?\b/gi, " ")
        .replace(/\s+/g, " ")
        .trim() || raw;
}

export function expandKnownShortQuery(raw: string, botName: string, businessContext = ""): string {
    const text = raw.normalize("NFKC").replace(/\s+/g, " ").trim().toLowerCase();
    const wordCount = text.split(/\s+/).length;
    if (wordCount > 4) return raw;

    if (/\b(education|academic|studies|college|university|degree|sgpa|cgpa|spit|thakur)\b/i.test(text)) {
        return `${raw} education SPIT MCA degree`;
    }
    if (/\b(projects?|built|applications?|products?|apps?|forgeagent|bidarena|ezyvote|sahayak)\b/i.test(text)) {
        return `${raw} projects ForgeAgent BidArena EzyVote SAHAYAK`;
    }
    if (/\b(skills?|tech\s*stack|technologies|languages?|frameworks?|tools?)\b/i.test(text)) {
        return `${raw} skills React Node.js TypeScript Python PostgreSQL`;
    }
    if (/\b(contact|email|linkedin|github|portfolio|website|reach|location)\b/i.test(text)) {
        return `${raw} contact email LinkedIn GitHub`;
    }
    if (/\b(experience|work|background|summary|bio|profile|resume|cv)\b/i.test(text)) {
        return `${raw} experience developer profile resume`;
    }
    return raw;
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

    const { data: readyDocs, error: docsError } = await supabaseAdmin
        .from("documents")
        .select("id, filename, file_path")
        .eq("bot_id", botId);

    if (docsError || !readyDocs?.length) return [];

    const filenameByDocId = new Map(readyDocs.map((doc: any) => [doc.id, doc.filename]));
    const filePathByDocId = new Map(readyDocs.map((doc: any) => [doc.id, doc.file_path]));

    const { data, error } = await supabaseAdmin
        .from("embeddings")
        .select("id, content, document_id")
        .in("document_id", readyDocs.map((doc: any) => doc.id))
        .limit(160);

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
