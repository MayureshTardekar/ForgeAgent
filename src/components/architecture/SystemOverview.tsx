import { DiagramBox } from "./DiagramBox";
import { FlowArrow } from "./FlowArrow";
import { SectionTitle } from "./SectionTitle";
import {
  Monitor,
  Layout,
  MessageSquare,
  Server,
  Database,
  Shield,
  Zap,
  Brain,
  FileText,
  Search,
} from "lucide-react";

export function SystemOverview() {
  return (
    <div className="space-y-6">
      <SectionTitle
        number={1}
        title="High-Level System Architecture"
        subtitle="Three-tier architecture: Frontend, Backend, and AI Layer"
      />

      <div className="bg-card rounded-xl p-6 border shadow-sm">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Frontend Layer */}
          <div className="space-y-4">
            <div className="text-center mb-4">
              <span className="inline-block px-3 py-1 rounded-full bg-frontend text-frontend-foreground text-xs font-semibold">
                FRONTEND LAYER
              </span>
            </div>
            <DiagramBox
              title="Admin Dashboard"
              subtitle="React + Tailwind"
              icon={Layout}
              variant="frontend"
              tooltip="Web application for bot owners to manage bots, upload documents, view analytics, and get embed codes"
            />
            <DiagramBox
              title="Chat Widget"
              subtitle="Embeddable JS"
              icon={MessageSquare}
              variant="frontend"
              tooltip="Lightweight JavaScript widget that website owners embed on their sites. Loads via <script> tag."
            />
            <DiagramBox
              title="User Interface"
              subtitle="Authentication & Forms"
              icon={Monitor}
              variant="frontend"
              tooltip="Login, signup, and dashboard interfaces for managing bots and viewing conversation history"
            />
          </div>

          {/* Arrows */}
          <div className="hidden lg:flex flex-col items-center justify-center gap-8">
            <div className="flex items-center gap-2">
              <FlowArrow direction="right" label="API Calls" />
            </div>
            <div className="flex items-center gap-2">
              <FlowArrow direction="left" label="Responses" />
            </div>
          </div>

          {/* Backend Layer */}
          <div className="space-y-4">
            <div className="text-center mb-4">
              <span className="inline-block px-3 py-1 rounded-full bg-backend text-backend-foreground text-xs font-semibold">
                BACKEND LAYER
              </span>
            </div>
            <DiagramBox
              title="Edge Functions"
              subtitle="Serverless APIs"
              icon={Zap}
              variant="backend"
              tooltip="Serverless functions for document processing, chat handling, and AI orchestration. Auto-scales with traffic."
            />
            <DiagramBox
              title="PostgreSQL + pgvector"
              subtitle="Vector Database"
              icon={Database}
              variant="backend"
              tooltip="Stores user data, bot configs, documents, and vector embeddings for semantic search"
            />
            <DiagramBox
              title="Auth & RLS"
              subtitle="Row Level Security"
              icon={Shield}
              variant="backend"
              tooltip="Supabase Auth with Row Level Security policies for multi-tenant data isolation"
            />
          </div>
        </div>

        {/* AI Layer at Bottom */}
        <div className="mt-8 pt-6 border-t">
          <div className="text-center mb-4">
            <span className="inline-block px-3 py-1 rounded-full bg-ai-layer text-ai-layer-foreground text-xs font-semibold">
              AI LAYER
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <DiagramBox
              title="Embedding Model"
              subtitle="text-embedding-3-small"
              icon={FileText}
              variant="ai"
              tooltip="Converts text chunks into 1536-dimensional vectors for semantic similarity search"
            />
            <DiagramBox
              title="LLM (GPT-4o-mini)"
              subtitle="Response Generation"
              icon={Brain}
              variant="ai"
              tooltip="Generates natural language responses using retrieved context from the knowledge base"
            />
            <DiagramBox
              title="Vector Search"
              subtitle="Similarity Matching"
              icon={Search}
              variant="ai"
              tooltip="Uses cosine similarity to find the most relevant document chunks for each query"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
