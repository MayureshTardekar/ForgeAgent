// ============================================================
// pipeline-types.ts — Shared RAG Pipeline Data Structures
// ============================================================

import type { ChatMessage, ToolDefinition, UserKey } from "../ai-providers.ts";

export interface BotContext {
    userId: string;
    botConfig: Record<string, any>;
    botName: string;
    isWidget: boolean;
}

export interface RetrievedChunk {
    id?: string;
    content: string;
    similarity: number;
    document_id?: string;
    filename?: string;
    source_url?: string;
}

export interface Citation {
    chunk: number;
    filename?: string;
    document_id?: string;
    url?: string;
}

export interface StructuredRagExtraction {
    answer: string;
    citations: number[];
}

export interface ActionDefinition {
    name: string;
    description: string;
    api_url: string;
    method: string;
    headers?: Record<string, string>;
    params_schema?: Record<string, unknown>;
}

export interface WebhookContext {
    isNewConversation: boolean;
    confidence: string;
    query: string;
    conversationId: string | null;
}
