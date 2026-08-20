<div align="center">

# ⚡ AgentForge (ForgeAgent)

### **Turn Your Documents & Knowledge Base into Autonomous, Enterprise-Grade AI Chatbots in Minutes.**

An enterprise-ready, multi-tenant AI chatbot builder. Upload documents (PDF, Markdown, TXT) or scrape URLs to automatically chunk, embed, and deploy custom conversational AI agents with an embeddable website widget.

[![MIT License](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![React](https://img.shields.io/badge/Frontend-React%2018%20%7C%20TypeScript%20%7C%20Vite-61DAFB?logo=react&logoColor=black)](https://reactjs.org/)
[![Supabase](https://img.shields.io/badge/Backend-Supabase%20%7C%20pgvector-3ECF8E?logo=supabase&logoColor=white)](https://supabase.com)
[![Gemini](https://img.shields.io/badge/AI-Google%20Gemini%20%7C%20Groq%20LLaMA%203.3-orange)](https://deepmind.google/technologies/gemini/)
[![TailwindCSS](https://img.shields.io/badge/Styling-Tailwind%20CSS%20%7C%20shadcn%2Fui-38B2AC?logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)

[Key Features](#-key-features) • [Architecture](#-system-architecture) • [Tech Stack](#-tech-stack) • [Quick Start](#-quick-start) • [Security](#-security--multi-tenancy)

</div>

---

## 🚀 Overview

Building a bespoke AI chatbot traditionally requires days of gluing together vector databases, chunking algorithms, multi-turn state management, rate limiters, fallback models, and responsive frontend widgets.

**AgentForge eliminates this complexity**:
1. **Upload Knowledge**: Drag-and-drop PDFs, Markdown, TXT documents or scrape public URLs.
2. **Configure Identity**: Choose from 8 pre-built domain templates (Support, Sales, FAQ, Onboarding, etc.), custom system instructions, brand voice, and personality.
3. **One-Line Integration**: Paste a single `<script>` tag on any website (Shopify, WordPress, Webflow, React, HTML).
4. **Deploy & Monitor**: Deliver grounded, sub-second responses backed by **Hybrid Vector + Lexical Search**, real-time analytics, and human operator escalation.

---

## ✨ Key Features

### 🧠 Enterprise Hybrid RAG Engine
- **Hybrid Vector + Lexical Search**: Combines `pgvector` 1536-dimensional cosine similarity with PostgreSQL Full-Text Keyword Search (`tsvector`) for high-precision retrieval across both semantic concepts and exact keyword matches.
- **Universal Progressive Disclosure**: Overview questions receive crisp, scannable 1–2 sentence summaries with contextual drill-down prompts; in-depth questions dynamically receive complete architectural details.
- **Vector Health & Chunk Inspector**: In-dashboard visual inspector to view chunk token distributions, embedding statuses, and semantic health scores.

### 🛡️ Multi-Provider AI Routing & Auto-Failover
- **Resilient AI Cascade**: Primary execution on **Gemini 2.0 Flash** with cascade across Gemini models, **NVIDIA NIM (Mistral / Qwen)**, and **Groq (LLaMA 3.3 70B Versatile)**.
- **Smart Quota Cooldowns**: Autonomous in-memory cooldown tracking per edge isolate ensures temporary upstream 429 rate limits seamlessly route to the next healthy provider without user interruption.
- **BYOK (Bring Your Own Key)**: Support for user-provided Gemini and Groq API keys with zero platform markup.

### 🎨 Drop-In Embeddable Widget
- **Zero-Code Installation**: Single `<script>` embed tag for instant integration on any website.
- **Customizable Theming**: Real-time theme picker with presets (Dark Modern, Midnight Glow, Forest Minimal, Cyberpunk, Crimson Sunset) or bespoke hex palette configurations.
- **Domain Whitelisting**: Strict origin verification ensuring your bot widget only executes on your authorized domains.
- **Streaming & SSE**: High-speed Token Streaming with fallback to JSON responses and dynamic citation badges.

### 📊 Real-Time Analytics & Human Operator Handoff
- **Live Interaction Analytics**: Track total queries, response confidence distributions, document health, and unanswered turn rates in real time.
- **Automated Human Escalation**: Automatic handoff triggers when queries require human intervention or exceed unanswered thresholds, notifying support operators via real-time dashboard queues and webhooks.

### 🏢 8 Pre-Built Industry Templates
- **Customer Support**: Resolves common queries, troubleshooting steps, and warranty policies.
- **Sales Assistant**: Explains product tiers, feature comparisons, and qualification workflows.
- **FAQ Bot**: Instant Q&A extraction from knowledge documents.
- **Onboarding Guide**: Step-by-step user onboarding and workflow tutorials.
- **Lead Generation**: Captures visitor interest and routes prospects.
- **Feedback Collector**: Gathers qualitative product feedback and feature requests.
- **Appointment Booking**: Collects booking parameters and scheduling inquiries.
- **Custom Agent**: Fully configurable system prompt and business context.

---

## 🏗️ System Architecture

```
                    ┌──────────────────────────────────────────────┐
                    │               Client Frontend                │
                    │   React 18 Dashboard  │  Embeddable Widget   │
                    └───────────────────────┬──────────────────────┘
                                            │ HTTPS / SSE
                                            ▼
                    ┌──────────────────────────────────────────────┐
                    │         Supabase Edge Runtime (Deno)         │
                    │  ┌────────────────────────────────────────┐  │
                    │  │ Edge Auth & Domain Whitelist Filter    │  │
                    │  └───────────────────┬────────────────────┘  │
                    │                      │                       │
                    │  ┌───────────────────▼────────────────────┐  │
                    │  │ Prompt Injection & Jailbreak Guard     │  │
                    │  └───────────────────┬────────────────────┘  │
                    │                      │                       │
                    │  ┌───────────────────▼────────────────────┐  │
                    │  │ Hybrid Retriever (pgvector + FTS)      │  │
                    │  └───────────────────┬────────────────────┘  │
                    │                      │                       │
                    │  ┌───────────────────▼────────────────────┐  │
                    │  │ AI Multi-Provider Router with Cooldown │  │
                    │  │  ├─ Primary: Gemini 2.0 Flash Pool     │  │
                    │  │  ├─ Tier 2: NVIDIA NIM (Mistral/Qwen)  │  │
                    │  │  └─ Tier 3: Groq LLaMA 3.3 70B         │  │
                    │  └───────────────────┬────────────────────┘  │
                    │                      │                       │
                    │  ┌───────────────────▼────────────────────┐  │
                    │  │ Progressive Disclosure & Citation Post │  │
                    │  └────────────────────────────────────────┘  │
                    └───────────────────────┬──────────────────────┘
                                            │
                                            ▼
                    ┌──────────────────────────────────────────────┐
                    │             PostgreSQL Database              │
                    │  • pgvector (1536-dim embeddings)            │
                    │  • Row-Level Security (RLS) multi-tenancy    │
                    │  • Conversations & Analytics telemetry      │
                    └──────────────────────────────────────────────┘
```

---

## 💻 Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend UI** | React 18, TypeScript, Vite, Tailwind CSS, shadcn/ui, Radix UI |
| **State & Data** | TanStack Query (React Query), React Router v6, Lucide Icons |
| **Animation** | Framer Motion, GSAP (ScrollTrigger) |
| **Backend & DB** | Supabase (PostgreSQL 15, `pgvector`, Deno Edge Functions) |
| **Security & Auth** | Row-Level Security (RLS), Edge Anon Key Verification, Origin Whitelisting |
| **AI Models** | Google Gemini 2.0 Flash (`gemini-2.0-flash`), Groq `llama-3.3-70b-versatile` |
| **Embeddings** | `text-embedding-004` / `gemini-embedding-001` (1536 dimensions) |
| **Document OCR** | `unpdf` text extraction + Gemini Vision OCR fallback |

---

## ⚡ Quick Start

### Prerequisites
- [Node.js](https://nodejs.org/) (v18 or higher)
- [Supabase CLI](https://supabase.com/docs/guides/cli) (`npm install -g supabase`)
- Google Gemini API Key

### 1. Clone the Repository
```bash
git clone https://github.com/MayureshTardekar/ForgeAgent.git
cd ForgeAgent
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Configure Environment Variables
Create a `.env` file in the root directory:
```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
```

### 4. Database Setup & Migrations
Link your Supabase project and apply migrations:
```bash
npx supabase link --project-ref your-project-ref
npx supabase db push
```

Set edge function secrets:
```bash
npx supabase secrets set GEMINI_KEY_1="your-gemini-api-key"
# Optional secondary fallback keys:
npx supabase secrets set GEMINI_KEY_2="your-backup-gemini-key"
npx supabase secrets set GROQ_KEY_1="your-groq-api-key"
```

### 5. Deploy Edge Functions
```bash
npx supabase functions deploy chat-response --no-verify-jwt
npx supabase functions deploy process-document --no-verify-jwt
npx supabase functions deploy create-bot --no-verify-jwt
npx supabase functions deploy delete-bot --no-verify-jwt
npx supabase functions deploy list-bots --no-verify-jwt
npx supabase functions deploy upload-document --no-verify-jwt
npx supabase functions deploy scrape-url --no-verify-jwt
```

### 6. Run the Development Server
```bash
npm run dev
```
Open [http://localhost:8080](http://localhost:8080) to access the dashboard.

---

## 🔒 Security & Multi-Tenancy

- **Row-Level Security (RLS)**: Enforced across all database tables (`bots`, `documents`, `bot_configs`, `conversations`, `messages`). Users can only access resources belonging to their `auth.uid()`.
- **Domain Whitelisting**: Widgets check the HTTP `Origin` header against `bot_allowed_domains` in the database to prevent unauthorized third-party embedding.
- **Prompt Injection Defense**: Input normalization, zero-trust system prompt constraints, and strict JSON output schema parsing at the model level ensure immunity against prompt leak and extraction attacks.
- **Credentials Protection**: API keys are securely stored in Supabase Vault / Edge Function secrets and are never exposed to client browsers or widget runtimes.

---

## 📄 License

Distributed under the MIT License. See [`LICENSE`](./LICENSE) for more information.

---

## 👨‍💻 Author

**Mayuresh Tardekar**  
- **GitHub**: [@MayureshTardekar](https://github.com/MayureshTardekar)  
- **LinkedIn**: [Mayuresh Tardekar](https://www.linkedin.com/in/mayuop)  
- **Email**: [mayutardekar1205@gmail.com](mailto:mayutardekar1205@gmail.com)
