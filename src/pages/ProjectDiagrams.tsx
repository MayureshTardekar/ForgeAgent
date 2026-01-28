import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Printer, ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";

export default function ProjectDiagrams() {
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-card/80 backdrop-blur-sm border-b no-print">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link to="/">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back
              </Button>
            </Link>
            <div>
              <h1 className="text-xl font-bold">AgentForge</h1>
              <p className="text-sm text-muted-foreground">Project Diagrams</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="secondary">MCA Final Year Project</Badge>
            <Button variant="outline" size="sm" onClick={handlePrint}>
              <Printer className="h-4 w-4 mr-2" />
              Print All
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8 space-y-16">
        
        {/* 1. System Architecture Diagram */}
        <section className="print-break">
          <h2 className="text-2xl font-bold mb-2 text-center">1. System Architecture Diagram</h2>
          <p className="text-muted-foreground text-center mb-6">High-level overview of AgentForge components</p>
          
          <div className="bg-card rounded-xl border shadow-lg p-6 overflow-x-auto">
            <pre className="text-xs md:text-sm font-mono whitespace-pre leading-relaxed">
{`┌─────────────────────────────────────────────────────────────────────────────────────────────┐
│                              AgentForge - System Architecture                                │
│                        AI-Powered Multi-Purpose Chatbot Builder                              │
├─────────────────────────────────────────────────────────────────────────────────────────────┤
│                                                                                              │
│    ┌──────────────┐                                           ┌──────────────────┐          │
│    │  BOT OWNER   │                                           │  WEBSITE VISITOR │          │
│    │   (Admin)    │                                           │    (End User)    │          │
│    └──────┬───────┘                                           └────────┬─────────┘          │
│           │ Creates & Manages                                          │ Chats with Bot     │
│           ▼                                                            ▼                    │
│    ┌─────────────────────────────────────────────────────────────────────────────────┐      │
│    │                         FRONTEND LAYER (React + Tailwind)                        │      │
│    │  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐  ┌────────────┐  │      │
│    │  │ Admin Dashboard │  │    Auth UI      │  │  Chat Widget    │  │ Analytics  │  │      │
│    │  │ - Bot CRUD      │  │ - Login/Signup  │  │ - Embeddable    │  │ Dashboard  │  │      │
│    │  │ - Doc Upload    │  │ - Google OAuth  │  │ - Multi-lang    │  │ - Metrics  │  │      │
│    │  │ - Bot Config    │  │ - Email/OTP     │  │ - Voice Ready   │  │ - Insights │  │      │
│    │  └─────────────────┘  └─────────────────┘  └─────────────────┘  └────────────┘  │      │
│    └──────────────────────────────────┬──────────────────────────────────────────────┘      │
│                                       │ REST API / Real-time                                 │
│                                       ▼                                                      │
│    ┌─────────────────────────────────────────────────────────────────────────────────┐      │
│    │                          BACKEND LAYER (Supabase)                                │      │
│    │  ┌──────────────┐  ┌──────────────────┐  ┌────────────┐  ┌───────────────────┐  │      │
│    │  │  Auth + RLS  │  │  Edge Functions  │  │  Storage   │  │  Realtime         │  │      │
│    │  │ Multi-tenant │  │  - /chat         │  │  - PDFs    │  │  - Live Updates   │  │      │
│    │  │ Row Security │  │  - /embed        │  │  - Docs    │  │  - Notifications  │  │      │
│    │  └──────────────┘  │  - /process-doc  │  │  - Media   │  └───────────────────┘  │      │
│    │                    │  - /handoff      │  └────────────┘                          │      │
│    │                    └────────┬─────────┘                                          │      │
│    │    ┌────────────────────────┴────────────────────────────────────┐               │      │
│    │    │                 PostgreSQL + pgvector                        │               │      │
│    │    │  ┌────────┐ ┌──────┐ ┌───────────┐ ┌────────────┐ ┌───────┐ │               │      │
│    │    │  │ users  │ │ bots │ │ documents │ │ embeddings │ │ chats │ │               │      │
│    │    │  └────────┘ └──────┘ └───────────┘ │(vector1536)│ └───────┘ │               │      │
│    │    │  ┌─────────────┐ ┌─────────────┐   └────────────┘           │               │      │
│    │    │  │ bot_configs │ │ analytics   │   ┌─────────────────────┐  │               │      │
│    │    │  │ (7 types)   │ │ (metrics)   │   │ human_handoffs      │  │               │      │
│    │    │  └─────────────┘ └─────────────┘   └─────────────────────┘  │               │      │
│    │    └─────────────────────────────────────────────────────────────┘               │      │
│    └──────────────────────────────────┬───────────────────────────────────────────────┘      │
│                                       │ AI API Calls                                         │
│                                       ▼                                                      │
│    ┌─────────────────────────────────────────────────────────────────────────────────┐      │
│    │                          AI LAYER (LLM + Embeddings)                             │      │
│    │  ┌───────────────────┐    ┌───────────────────┐    ┌─────────────────────────┐  │      │
│    │  │  Embedding Model  │ →  │   Vector Search   │ →  │  LLM (GPT-4o / Gemini)  │  │      │
│    │  │ text-embedding-   │    │ Cosine Similarity │    │  Response Generation    │  │      │
│    │  │ 3-small           │    │ Top-K Retrieval   │    │  Multi-language Output  │  │      │
│    │  └───────────────────┘    └───────────────────┘    └─────────────────────────┘  │      │
│    │                                                                                  │      │
│    │                     RAG Pipeline: Query → Context → Answer                       │      │
│    └─────────────────────────────────────────────────────────────────────────────────┘      │
│                                                                                              │
└─────────────────────────────────────────────────────────────────────────────────────────────┘`}
            </pre>
          </div>
        </section>

        {/* 2. Bot Types */}
        <section className="print-break">
          <h2 className="text-2xl font-bold mb-2 text-center">2. Supported Bot Types (7+)</h2>
          <p className="text-muted-foreground text-center mb-6">Different AI assistants that can be created</p>
          
          <div className="bg-card rounded-xl border shadow-lg p-6 overflow-x-auto">
            <pre className="text-xs md:text-sm font-mono whitespace-pre leading-relaxed">
{`┌──────────────────────────────────────────────────────────────────────────────────────┐
│                          AgentForge - Bot Types                                       │
├──────────────────────────────────────────────────────────────────────────────────────┤
│                                                                                       │
│  ┌─────────────────────┐  ┌─────────────────────┐  ┌─────────────────────┐           │
│  │ 1. CUSTOMER SUPPORT │  │ 2. RAG ASSISTANT    │  │ 3. FAQ BOT          │           │
│  │    BOT              │  │                     │  │                     │           │
│  ├─────────────────────┤  ├─────────────────────┤  ├─────────────────────┤           │
│  │ • 24/7 Support      │  │ • Document Q&A      │  │ • Pre-defined Q&A   │           │
│  │ • Ticket Creation   │  │ • Knowledge Base    │  │ • Quick Answers     │           │
│  │ • Issue Resolution  │  │ • PDF/Doc Upload    │  │ • No AI Required    │           │
│  │ • Human Handoff     │  │ • Context Aware     │  │ • Fast Response     │           │
│  └─────────────────────┘  └─────────────────────┘  └─────────────────────┘           │
│                                                                                       │
│  ┌─────────────────────┐  ┌─────────────────────┐  ┌─────────────────────┐           │
│  │ 4. SALES BOT        │  │ 5. APPOINTMENT      │  │ 6. DATA EXPLORER    │           │
│  │                     │  │    BOOKING          │  │                     │           │
│  ├─────────────────────┤  ├─────────────────────┤  ├─────────────────────┤           │
│  │ • Product Showcase  │  │ • Calendar Sync     │  │ • Database Query    │           │
│  │ • Lead Qualification│  │ • Slot Availability │  │ • Report Generation │           │
│  │ • Pricing Info      │  │ • Reminders         │  │ • Data Insights     │           │
│  │ • Cart Assistance   │  │ • Confirmation      │  │ • Chart Display     │           │
│  └─────────────────────┘  └─────────────────────┘  └─────────────────────┘           │
│                                                                                       │
│  ┌─────────────────────┐  ┌─────────────────────┐                                    │
│  │ 7. LEAD GENERATION  │  │ 8. SURVEY BOT       │      ┌─────────────────────────┐   │
│  │    BOT              │  │                     │      │   COMMON FEATURES       │   │
│  ├─────────────────────┤  ├─────────────────────┤      ├─────────────────────────┤   │
│  │ • Contact Capture   │  │ • Feedback Forms    │      │ ✓ Multi-language        │   │
│  │ • Email Collection  │  │ • Rating System     │      │ ✓ Analytics Dashboard   │   │
│  │ • Qualification Q's │  │ • NPS Surveys       │      │ ✓ Human Handoff         │   │
│  │ • CRM Integration   │  │ • Data Export       │      │ ✓ Customizable UI       │   │
│  └─────────────────────┘  └─────────────────────┘      │ ✓ Domain Whitelisting   │   │
│                                                         └─────────────────────────┘   │
└──────────────────────────────────────────────────────────────────────────────────────┘`}
            </pre>
          </div>
        </section>

        {/* 3. Data Flow Diagram */}
        <section className="print-break">
          <h2 className="text-2xl font-bold mb-2 text-center">3. Data Flow Diagram (DFD)</h2>
          <p className="text-muted-foreground text-center mb-6">Level 0 and Level 1 DFD</p>
          
          <div className="bg-card rounded-xl border shadow-lg p-6 overflow-x-auto">
            <pre className="text-xs md:text-sm font-mono whitespace-pre leading-relaxed">
{`┌──────────────────────────────────────────────────────────────────────────────────────┐
│                          Level 0 DFD (Context Diagram)                                │
├──────────────────────────────────────────────────────────────────────────────────────┤
│                                                                                       │
│     ┌──────────────┐                                      ┌──────────────┐           │
│     │   Bot Owner  │                                      │   Visitor    │           │
│     │   (Admin)    │                                      │  (End User)  │           │
│     └──────┬───────┘                                      └──────┬───────┘           │
│            │                                                     │                    │
│            │ Login, Create Bot,                                  │ Chat Messages,     │
│            │ Upload Docs, Config                                 │ Feedback           │
│            ▼                                                     ▼                    │
│     ┌──────────────────────────────────────────────────────────────────────┐         │
│     │                                                                       │         │
│     │                         AGENTFORGE SYSTEM                             │         │
│     │                                                                       │         │
│     └───────────────────────────────┬───────────────────────────────────────┘         │
│                                     │                                                  │
│            ┌────────────────────────┼────────────────────────┐                        │
│            │                        │                        │                        │
│            ▼                        ▼                        ▼                        │
│     ┌────────────┐          ┌────────────┐          ┌────────────┐                   │
│     │  Reports   │          │ Bot Widget │          │   Human    │                   │
│     │ Analytics  │          │  Response  │          │  Handoff   │                   │
│     └────────────┘          └────────────┘          └────────────┘                   │
│                                                                                       │
└──────────────────────────────────────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────────────────────────────────────┐
│                               Level 1 DFD                                             │
├──────────────────────────────────────────────────────────────────────────────────────┤
│                                                                                       │
│  ┌─────────┐    Auth Request     ┌─────────────┐                                     │
│  │  User   │ ─────────────────→  │  1.0        │                                     │
│  │         │ ←─────────────────  │  AUTH       │ ──────→ D1: Users                   │
│  └─────────┘    Token/Session    │  MODULE     │                                     │
│       │                          └─────────────┘                                     │
│       │                                                                               │
│       │ Bot Config               ┌─────────────┐                                     │
│       └───────────────────────→  │  2.0        │                                     │
│                                  │  BOT        │ ──────→ D2: Bots                    │
│                                  │  MANAGEMENT │ ──────→ D3: Bot_Configs             │
│                                  └──────┬──────┘                                     │
│                                         │                                             │
│                                         │ Documents                                   │
│                                         ▼                                             │
│                                  ┌─────────────┐                                     │
│                                  │  3.0        │                                     │
│                                  │  DOCUMENT   │ ──────→ D4: Documents               │
│                                  │  PROCESSOR  │ ──────→ D5: Embeddings              │
│                                  └─────────────┘                                     │
│                                         │                                             │
│  ┌─────────┐    Chat Query              │ Embedded Vectors                           │
│  │ Visitor │ ─────────────────→  ┌──────┴──────┐                                     │
│  │         │ ←─────────────────  │  4.0        │                                     │
│  └─────────┘    AI Response      │  RAG        │ ──────→ D6: Conversations           │
│       │                          │  ENGINE     │ ←────── AI Layer                    │
│       │                          └──────┬──────┘                                     │
│       │ Handoff Request                 │                                             │
│       └───────────────────────→  ┌──────┴──────┐                                     │
│                                  │  5.0        │                                     │
│                                  │  HUMAN      │ ──────→ D7: Handoffs                │
│                                  │  HANDOFF    │ ──────→ Notification Service        │
│                                  └─────────────┘                                     │
│                                                                                       │
│  Data Stores:                                                                         │
│  D1: Users    D2: Bots    D3: Bot_Configs    D4: Documents                           │
│  D5: Embeddings (Vector)    D6: Conversations    D7: Human_Handoffs                  │
│                                                                                       │
└──────────────────────────────────────────────────────────────────────────────────────┘`}
            </pre>
          </div>
        </section>

        {/* 4. ER Diagram */}
        <section className="print-break">
          <h2 className="text-2xl font-bold mb-2 text-center">4. Entity-Relationship (ER) Diagram</h2>
          <p className="text-muted-foreground text-center mb-6">Database schema with relationships</p>
          
          <div className="bg-card rounded-xl border shadow-lg p-6 overflow-x-auto">
            <pre className="text-xs md:text-sm font-mono whitespace-pre leading-relaxed">
{`┌──────────────────────────────────────────────────────────────────────────────────────────────┐
│                              Entity-Relationship Diagram                                      │
├──────────────────────────────────────────────────────────────────────────────────────────────┤
│                                                                                               │
│  ┌───────────────────────┐         1:N          ┌───────────────────────┐                    │
│  │        USERS          │─────────────────────▶│         BOTS          │                    │
│  ├───────────────────────┤                      ├───────────────────────┤                    │
│  │ PK: id (UUID)         │                      │ PK: id (UUID)         │                    │
│  │ email (VARCHAR)       │                      │ FK: user_id (UUID)    │                    │
│  │ full_name (VARCHAR)   │                      │ name (VARCHAR)        │                    │
│  │ avatar_url (TEXT)     │                      │ description (TEXT)    │                    │
│  │ role (ENUM)           │                      │ bot_type (ENUM)       │                    │
│  │ created_at (TIMESTAMP)│                      │ welcome_message (TEXT)│                    │
│  └───────────────────────┘                      │ is_active (BOOLEAN)   │                    │
│                                                 │ created_at (TIMESTAMP)│                    │
│                                                 └───────────┬───────────┘                    │
│                                                             │                                 │
│                          ┌──────────────────────────────────┼──────────────────────┐         │
│                          │                                  │                      │         │
│                          ▼ 1:1                              ▼ 1:N                  ▼ 1:N     │
│           ┌───────────────────────┐          ┌───────────────────────┐  ┌──────────────────┐│
│           │     BOT_CONFIGS       │          │      DOCUMENTS        │  │  CONVERSATIONS   ││
│           ├───────────────────────┤          ├───────────────────────┤  ├──────────────────┤│
│           │ PK: id (UUID)         │          │ PK: id (UUID)         │  │ PK: id (UUID)    ││
│           │ FK: bot_id (UUID)     │          │ FK: bot_id (UUID)     │  │ FK: bot_id (UUID)││
│           │ language (VARCHAR)    │          │ title (VARCHAR)       │  │ session_id (UUID)││
│           │ theme_color (VARCHAR) │          │ file_path (TEXT)      │  │ visitor_id (TEXT)││
│           │ position (VARCHAR)    │          │ file_type (VARCHAR)   │  │ started_at (TS)  ││
│           │ allowed_domains (TEXT)│          │ content (TEXT)        │  │ ended_at (TS)    ││
│           │ human_handoff (BOOL)  │          │ status (ENUM)         │  │ status (ENUM)    ││
│           │ analytics_enabled(BOOL│          │ created_at (TIMESTAMP)│  │ language (VARCHAR││
│           └───────────────────────┘          └───────────┬───────────┘  └────────┬─────────┘│
│                                                          │                       │          │
│                                                          ▼ 1:N                   ▼ 1:N      │
│                                           ┌───────────────────────┐  ┌──────────────────────┐
│                                           │      EMBEDDINGS       │  │   CHAT_MESSAGES      │
│                                           ├───────────────────────┤  ├──────────────────────┤
│                                           │ PK: id (UUID)         │  │ PK: id (UUID)        │
│                                           │ FK: document_id (UUID)│  │ FK: conversation_id  │
│                                           │ chunk_text (TEXT)     │  │ role (ENUM)          │
│                                           │ embedding (VECTOR1536)│  │ content (TEXT)       │
│                                           │ chunk_index (INT)     │  │ created_at (TS)      │
│                                           │ created_at (TIMESTAMP)│  │ metadata (JSONB)     │
│                                           └───────────────────────┘  └──────────────────────┘
│                                                                                               │
│  ┌───────────────────────┐                              ┌───────────────────────┐            │
│  │    HUMAN_HANDOFFS     │                              │      ANALYTICS        │            │
│  ├───────────────────────┤                              ├───────────────────────┤            │
│  │ PK: id (UUID)         │                              │ PK: id (UUID)         │            │
│  │ FK: conversation_id   │◀─────────────────────────────│ FK: bot_id (UUID)     │            │
│  │ FK: assigned_agent_id │                              │ date (DATE)           │            │
│  │ status (ENUM)         │                              │ total_conversations   │            │
│  │ priority (ENUM)       │                              │ avg_response_time     │            │
│  │ created_at (TIMESTAMP)│                              │ satisfaction_score    │            │
│  │ resolved_at (TS)      │                              │ handoff_count         │            │
│  └───────────────────────┘                              └───────────────────────┘            │
│                                                                                               │
│  LEGEND:  PK = Primary Key    FK = Foreign Key    TS = Timestamp                             │
│           ───▶ = One-to-Many    ───── = One-to-One                                           │
│                                                                                               │
└──────────────────────────────────────────────────────────────────────────────────────────────┘`}
            </pre>
          </div>
        </section>

        {/* 5. Sequence Diagram */}
        <section className="print-break">
          <h2 className="text-2xl font-bold mb-2 text-center">5. Sequence Diagram</h2>
          <p className="text-muted-foreground text-center mb-6">Chat interaction flow with RAG</p>
          
          <div className="bg-card rounded-xl border shadow-lg p-6 overflow-x-auto">
            <pre className="text-xs md:text-sm font-mono whitespace-pre leading-relaxed">
{`┌──────────────────────────────────────────────────────────────────────────────────────┐
│                     Sequence Diagram: Chat with RAG Flow                              │
├──────────────────────────────────────────────────────────────────────────────────────┤
│                                                                                       │
│  Visitor      Widget       Edge Function      Database       Embedding      LLM      │
│     │            │              │                │              API          API      │
│     │            │              │                │               │            │       │
│     │──(1)──────▶│              │                │               │            │       │
│     │  Send Msg  │              │                │               │            │       │
│     │            │──(2)────────▶│                │               │            │       │
│     │            │  POST /chat  │                │               │            │       │
│     │            │              │                │               │            │       │
│     │            │              │──(3)──────────▶│               │            │       │
│     │            │              │ Get Bot Config │               │            │       │
│     │            │              │◀───────────────│               │            │       │
│     │            │              │                │               │            │       │
│     │            │              │──(4)───────────────────────────▶            │       │
│     │            │              │ Create Query Embedding                      │       │
│     │            │              │◀────────────────────────────────            │       │
│     │            │              │                │               │            │       │
│     │            │              │──(5)──────────▶│               │            │       │
│     │            │              │ Vector Similarity Search       │            │       │
│     │            │              │ (pgvector cosine)              │            │       │
│     │            │              │◀──────────────│               │            │       │
│     │            │              │ Top-K Chunks  │               │            │       │
│     │            │              │                │               │            │       │
│     │            │              │──(6)─────────────────────────────────────────▶      │
│     │            │              │ Send: System Prompt + Context + Query              │
│     │            │              │◀─────────────────────────────────────────────      │
│     │            │              │ Stream Response                │            │       │
│     │            │              │                │               │            │       │
│     │            │              │──(7)──────────▶│               │            │       │
│     │            │              │ Save Conversation              │            │       │
│     │            │              │◀───────────────│               │            │       │
│     │            │              │                │               │            │       │
│     │            │◀─(8)─────────│                │               │            │       │
│     │◀───────────│  Stream SSE  │                │               │            │       │
│     │  Display   │              │                │               │            │       │
│     │            │              │                │               │            │       │
│                                                                                       │
└──────────────────────────────────────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────────────────────────────────────┐
│                   Sequence Diagram: Human Handoff Flow                                │
├──────────────────────────────────────────────────────────────────────────────────────┤
│                                                                                       │
│  Visitor      Bot       Edge Function      Database       Agent        Notification  │
│     │          │              │                │            │              │          │
│     │──────────▶              │                │            │              │          │
│     │ "Talk to │              │                │            │              │          │
│     │  human"  │              │                │            │              │          │
│     │          │──(1)────────▶│                │            │              │          │
│     │          │ Detect Intent│                │            │              │          │
│     │          │              │                │            │              │          │
│     │          │              │──(2)──────────▶│            │              │          │
│     │          │              │ Create Handoff │            │              │          │
│     │          │              │ Record         │            │              │          │
│     │          │              │◀───────────────│            │              │          │
│     │          │              │                │            │              │          │
│     │          │              │──(3)───────────────────────────────────────▶          │
│     │          │              │ Push Notification to Available Agents                 │
│     │          │              │◀───────────────────────────────────────────          │
│     │          │              │                │            │              │          │
│     │◀─────────│              │                │            │              │          │
│     │ "Agent   │              │                │            │              │          │
│     │  will    │              │                │──(4)──────▶│              │          │
│     │  join"   │              │                │  Notify    │              │          │
│     │          │              │                │◀───────────│              │          │
│     │          │              │                │            │ Accept       │          │
│     │          │              │                │            │              │          │
│     │◀─────────────────────────────────────────────────────│              │          │
│     │                    Live Chat with Human Agent         │              │          │
│     │          │              │                │            │              │          │
│                                                                                       │
└──────────────────────────────────────────────────────────────────────────────────────┘`}
            </pre>
          </div>
        </section>

        {/* 6. Additional Features */}
        <section className="print-break">
          <h2 className="text-2xl font-bold mb-2 text-center">6. Additional Features Architecture</h2>
          <p className="text-muted-foreground text-center mb-6">Multi-language, Analytics, Human Handoff</p>
          
          <div className="bg-card rounded-xl border shadow-lg p-6 overflow-x-auto">
            <pre className="text-xs md:text-sm font-mono whitespace-pre leading-relaxed">
{`┌──────────────────────────────────────────────────────────────────────────────────────┐
│                          Additional Features Architecture                             │
├──────────────────────────────────────────────────────────────────────────────────────┤
│                                                                                       │
│  ┌─────────────────────────────────────────────────────────────────────────────────┐ │
│  │                         1. MULTI-LANGUAGE SUPPORT                                │ │
│  ├─────────────────────────────────────────────────────────────────────────────────┤ │
│  │                                                                                  │ │
│  │   ┌──────────────┐      ┌──────────────┐      ┌──────────────┐                  │ │
│  │   │   Visitor    │ ──▶  │   Language   │ ──▶  │   LLM with   │                  │ │
│  │   │   Message    │      │   Detection  │      │   Target     │                  │ │
│  │   │  (Any Lang)  │      │   (Auto)     │      │   Language   │                  │ │
│  │   └──────────────┘      └──────────────┘      └──────────────┘                  │ │
│  │                                                                                  │ │
│  │   Supported: Hindi, English, Spanish, French, German, Chinese, Japanese, etc.   │ │
│  │   • Auto-detect input language                                                   │ │
│  │   • Respond in same language                                                     │ │
│  │   • Bot owner can set default language                                           │ │
│  │                                                                                  │ │
│  └─────────────────────────────────────────────────────────────────────────────────┘ │
│                                                                                       │
│  ┌─────────────────────────────────────────────────────────────────────────────────┐ │
│  │                         2. ANALYTICS DASHBOARD                                   │ │
│  ├─────────────────────────────────────────────────────────────────────────────────┤ │
│  │                                                                                  │ │
│  │   ┌────────────────────────────────────────────────────────────────────────┐    │ │
│  │   │                        METRICS COLLECTED                                │    │ │
│  │   ├────────────────────────────────────────────────────────────────────────┤    │ │
│  │   │                                                                         │    │ │
│  │   │  ┌────────────┐  ┌────────────┐  ┌────────────┐  ┌────────────┐        │    │ │
│  │   │  │ Total      │  │ Avg.       │  │ User       │  │ Handoff    │        │    │ │
│  │   │  │ Chats      │  │ Response   │  │ Satisfaction│  │ Rate       │        │    │ │
│  │   │  │            │  │ Time       │  │ Score      │  │            │        │    │ │
│  │   │  └────────────┘  └────────────┘  └────────────┘  └────────────┘        │    │ │
│  │   │                                                                         │    │ │
│  │   │  ┌────────────┐  ┌────────────┐  ┌────────────┐  ┌────────────┐        │    │ │
│  │   │  │ Peak       │  │ Popular    │  │ Failed     │  │ Language   │        │    │ │
│  │   │  │ Hours      │  │ Questions  │  │ Queries    │  │ Distribution│        │    │ │
│  │   │  │            │  │            │  │            │  │            │        │    │ │
│  │   │  └────────────┘  └────────────┘  └────────────┘  └────────────┘        │    │ │
│  │   │                                                                         │    │ │
│  │   └────────────────────────────────────────────────────────────────────────┘    │ │
│  │                                                                                  │ │
│  └─────────────────────────────────────────────────────────────────────────────────┘ │
│                                                                                       │
│  ┌─────────────────────────────────────────────────────────────────────────────────┐ │
│  │                         3. HUMAN HANDOFF SYSTEM                                  │ │
│  ├─────────────────────────────────────────────────────────────────────────────────┤ │
│  │                                                                                  │ │
│  │   Trigger Methods:                                                               │ │
│  │   ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐                 │ │
│  │   │ User Request    │  │ Sentiment       │  │ Repeated        │                 │ │
│  │   │ "Talk to human" │  │ Detection       │  │ Failed Queries  │                 │ │
│  │   │                 │  │ (Frustration)   │  │ (> 3 failures)  │                 │ │
│  │   └─────────────────┘  └─────────────────┘  └─────────────────┘                 │ │
│  │                                                                                  │ │
│  │   Handoff Flow:                                                                  │ │
│  │   ┌─────────┐    ┌─────────┐    ┌─────────┐    ┌─────────┐    ┌─────────┐      │ │
│  │   │ Detect  │ →  │ Create  │ →  │ Notify  │ →  │ Agent   │ →  │ Live    │      │ │
│  │   │ Trigger │    │ Ticket  │    │ Agents  │    │ Accept  │    │ Chat    │      │ │
│  │   └─────────┘    └─────────┘    └─────────┘    └─────────┘    └─────────┘      │ │
│  │                                                                                  │ │
│  │   Agent Dashboard:                                                               │ │
│  │   • View pending handoffs with priority                                          │ │
│  │   • See full conversation history                                                │ │
│  │   • Take over chat seamlessly                                                    │ │
│  │   • Close & return to bot                                                        │ │
│  │                                                                                  │ │
│  └─────────────────────────────────────────────────────────────────────────────────┘ │
│                                                                                       │
└──────────────────────────────────────────────────────────────────────────────────────┘`}
            </pre>
          </div>
        </section>

        {/* Footer */}
        <footer className="pt-8 mt-8 border-t text-center text-sm text-muted-foreground">
          <p className="font-semibold">AgentForge - MCA Final Year Project 2025</p>
          <p className="mt-1">System Architecture & Design Documentation</p>
          <p className="mt-2 text-xs">Technology Stack: React, Tailwind CSS, Supabase, PostgreSQL + pgvector, OpenAI/Gemini API</p>
        </footer>
      </main>
    </div>
  );
}
