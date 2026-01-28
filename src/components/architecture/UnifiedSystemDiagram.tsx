import { DiagramBox } from "./DiagramBox";
import { FlowArrow } from "./FlowArrow";
import {
  User,
  Users,
  Layout,
  Shield,
  Code,
  MessageSquare,
  Database,
  HardDrive,
  Cpu,
  Search,
  Bot,
  FileText,
  Table,
} from "lucide-react";
import { TooltipProvider } from "@/components/ui/tooltip";

export function UnifiedSystemDiagram() {
  return (
    <TooltipProvider>
      <div className="bg-card rounded-xl border shadow-lg p-8 max-w-6xl mx-auto">
        {/* Title */}
        <div className="text-center mb-8 pb-6 border-b">
          <h2 className="text-2xl font-bold mb-2">AgentForge - System Design</h2>
          <p className="text-muted-foreground">AI-Powered Customer Support Chatbot Builder</p>
        </div>

        {/* Users Layer */}
        <div className="flex justify-between items-start mb-6 px-12">
          <div className="flex flex-col items-center gap-2">
            <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center">
              <User className="h-8 w-8 text-foreground" />
            </div>
            <div className="text-center">
              <p className="font-semibold text-sm">Bot Owner</p>
              <p className="text-xs text-muted-foreground">(Admin)</p>
            </div>
          </div>

          <div className="flex flex-col items-center gap-2">
            <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center">
              <Users className="h-8 w-8 text-foreground" />
            </div>
            <div className="text-center">
              <p className="font-semibold text-sm">Website Visitor</p>
              <p className="text-xs text-muted-foreground">(End User)</p>
            </div>
          </div>
        </div>

        {/* Arrow from Users to Frontend */}
        <div className="flex justify-center mb-4">
          <FlowArrow direction="down" />
        </div>

        {/* Frontend Layer */}
        <div className="bg-frontend/10 rounded-lg border-2 border-frontend p-6 mb-4">
          <h3 className="text-frontend font-bold text-center mb-4 text-lg">
            FRONTEND LAYER (React + Tailwind)
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <DiagramBox
              title="Admin Dashboard"
              subtitle="Bot CRUD, Doc Upload, Analytics"
              icon={Layout}
              variant="frontend"
              tooltip="React-based dashboard for bot owners to create/manage bots, upload training documents, and view conversation analytics"
            />
            <DiagramBox
              title="Auth UI"
              subtitle="Login, Signup, OAuth"
              icon={Shield}
              variant="frontend"
              tooltip="Authentication interface supporting email/password and Google OAuth for secure user access"
            />
            <DiagramBox
              title="Chat Widget"
              subtitle="Embeddable <script> tag"
              icon={MessageSquare}
              variant="frontend"
              tooltip="JavaScript widget that can be embedded on any website. Loads via <script> tag with unique bot-id"
            />
          </div>
        </div>

        {/* Arrow from Frontend to Backend */}
        <div className="flex justify-center mb-4">
          <FlowArrow direction="down" label="API Calls" />
        </div>

        {/* Backend Layer */}
        <div className="bg-backend/10 rounded-lg border-2 border-backend p-6 mb-4">
          <h3 className="text-backend font-bold text-center mb-4 text-lg">
            BACKEND LAYER (Supabase)
          </h3>
          
          {/* Backend Services Row */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <DiagramBox
              title="Auth + RLS"
              subtitle="Multi-tenant Security"
              icon={Shield}
              variant="backend"
              tooltip="Supabase Auth with Row Level Security ensuring users can only access their own organization's data"
            />
            <DiagramBox
              title="Edge Functions"
              subtitle="/chat, /embed, /process"
              icon={Code}
              variant="backend"
              tooltip="Serverless functions handling chat requests, widget embedding, and document processing"
            />
            <DiagramBox
              title="Storage"
              subtitle="PDF, TXT, DOCX, URLs"
              icon={HardDrive}
              variant="storage"
              tooltip="Supabase Storage bucket for uploaded documents - PDFs, text files, Word docs, and crawled web content"
            />
          </div>

          {/* Database Section */}
          <div className="bg-storage/10 rounded-lg border-2 border-storage p-4">
            <h4 className="text-storage font-semibold text-center mb-3 flex items-center justify-center gap-2">
              <Database className="h-5 w-5" />
              PostgreSQL + pgvector
            </h4>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
              <div className="bg-card rounded border p-2 text-center">
                <Table className="h-4 w-4 mx-auto mb-1 text-storage" />
                <p className="text-xs font-medium">users</p>
              </div>
              <div className="bg-card rounded border p-2 text-center">
                <Table className="h-4 w-4 mx-auto mb-1 text-storage" />
                <p className="text-xs font-medium">bots</p>
              </div>
              <div className="bg-card rounded border p-2 text-center">
                <Table className="h-4 w-4 mx-auto mb-1 text-storage" />
                <p className="text-xs font-medium">documents</p>
              </div>
              <div className="bg-card rounded border p-2 text-center">
                <Cpu className="h-4 w-4 mx-auto mb-1 text-ai-layer" />
                <p className="text-xs font-medium">embeddings</p>
                <p className="text-[10px] text-muted-foreground">(vector 1536)</p>
              </div>
              <div className="bg-card rounded border p-2 text-center">
                <Table className="h-4 w-4 mx-auto mb-1 text-storage" />
                <p className="text-xs font-medium">conversations</p>
              </div>
            </div>
          </div>
        </div>

        {/* Arrow from Backend to AI */}
        <div className="flex justify-center mb-4">
          <FlowArrow direction="down" label="AI API Calls" />
        </div>

        {/* AI Layer */}
        <div className="bg-ai-layer/10 rounded-lg border-2 border-ai-layer p-6">
          <h3 className="text-ai-layer font-bold text-center mb-4 text-lg">
            AI LAYER (LLM + Embeddings)
          </h3>
          <div className="flex flex-col md:flex-row items-center justify-center gap-4">
            <DiagramBox
              title="Embedding Model"
              subtitle="text-embedding-3-small"
              icon={FileText}
              variant="ai"
              tooltip="OpenAI's embedding model converts text into 1536-dimensional vectors for semantic search"
            />
            <FlowArrow direction="right" className="hidden md:flex" />
            <FlowArrow direction="down" className="md:hidden" />
            <DiagramBox
              title="Vector Search"
              subtitle="Cosine Similarity, Top-K"
              icon={Search}
              variant="ai"
              tooltip="pgvector performs fast similarity search to find the most relevant document chunks for each query"
            />
            <FlowArrow direction="right" className="hidden md:flex" />
            <FlowArrow direction="down" className="md:hidden" />
            <DiagramBox
              title="LLM (GPT-4o)"
              subtitle="Response Generation"
              icon={Bot}
              variant="ai"
              tooltip="Large Language Model generates natural, context-aware responses using retrieved document chunks"
            />
          </div>
          <p className="text-center text-sm text-ai-layer mt-4 font-medium">
            RAG Pipeline: Query → Context Retrieval → Answer Generation
          </p>
        </div>

        {/* Legend */}
        <div className="flex flex-wrap justify-center gap-6 mt-8 pt-6 border-t">
          <div className="flex items-center gap-2">
            <div className="h-4 w-4 rounded bg-frontend"></div>
            <span className="text-sm">Frontend</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="h-4 w-4 rounded bg-backend"></div>
            <span className="text-sm">Backend</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="h-4 w-4 rounded bg-ai-layer"></div>
            <span className="text-sm">AI Layer</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="h-4 w-4 rounded bg-storage"></div>
            <span className="text-sm">Storage</span>
          </div>
        </div>
      </div>
    </TooltipProvider>
  );
}
