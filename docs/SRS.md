# Software Requirements Specification (SRS)

## AgentForge — No-Code AI Chatbot Platform

| Field | Detail |
|-------|--------|
| **Document Title** | Software Requirements Specification |
| **Product Name** | AgentForge |
| **Version** | 1.0 |
| **Date** | February 14, 2026 |
| **Prepared By** | AgentForge Development Team |
| **Document Standard** | IEEE 830-1998 (Adapted for Modern SaaS) |
| **Status** | Draft |

---

## Table of Contents

1. [Introduction](#1-introduction)
   - 1.1 [Purpose](#11-purpose)
   - 1.2 [Scope](#12-scope)
   - 1.3 [Definitions, Acronyms, and Abbreviations](#13-definitions-acronyms-and-abbreviations)
   - 1.4 [References](#14-references)
   - 1.5 [Overview](#15-overview)
2. [Overall Description](#2-overall-description)
   - 2.1 Product Perspective
   - 2.2 Product Functions
   - 2.3 User Classes and Characteristics
   - 2.4 Operating Environment
   - 2.5 Design and Implementation Constraints
   - 2.6 Assumptions and Dependencies
3. [Specific Requirements](#3-specific-requirements)
   - 3.1 Functional Requirements — Authentication & Bot Management
   - 3.2 Functional Requirements — Document Pipeline
   - 3.3 Functional Requirements — RAG Chat Engine
   - 3.4 Functional Requirements — Security, Embedding & Handoffs
4. [Non-Functional Requirements](#4-non-functional-requirements)
5. [System Architecture & Data Model](#5-system-architecture--data-model)
6. [Interface Requirements](#6-interface-requirements)
7. [Validation and Verification Criteria](#7-validation-and-verification-criteria)
8. [Future Enhancements](#8-future-enhancements)
9. [Appendices](#9-appendices)

---

## 1. Introduction

### 1.1 Purpose

This Software Requirements Specification (SRS) document provides a complete and detailed description of the requirements for the **AgentForge** platform — a no-code SaaS application that enables users to create, configure, and deploy AI-powered chatbots using Retrieval-Augmented Generation (RAG) technology.

The intended audience for this document includes:

- **Developers** — to guide implementation and ensure technical alignment.
- **Project Evaluators** — to assess the scope, complexity, and engineering rigor of the system.
- **Stakeholders** — to understand system capabilities, constraints, and expected behavior.

This document serves as the authoritative source of truth for all functional and non-functional requirements of AgentForge v1.0.

### 1.2 Scope

**AgentForge** is a web-based platform that allows users to:

1. **Create AI chatbots** from pre-built templates without writing code.
2. **Upload knowledge base documents** (PDF, TXT, MD) that are processed into vector embeddings for semantic search.
3. **Deploy chatbots** on external websites via an embeddable JavaScript widget.
4. **Monitor chatbot performance** through an analytics dashboard with conversation tracking and human handoff management.

**In Scope:**
- User authentication and authorization (email/password)
- Bot lifecycle management (create, configure, activate/deactivate, delete)
- Document upload, processing, and embedding generation
- RAG-based conversational AI using vector similarity search
- Embeddable chat widget with domain whitelisting
- Human handoff queue for escalation scenarios
- User settings and profile management

**Out of Scope (v1.0):**
- Multi-model LLM provider switching
- Streaming responses (SSE/WebSocket)
- Function calling / tool use (agentic capabilities)
- URL scraping and web crawling
- Voice interface
- Team collaboration / RBAC
- Mobile native applications

### 1.3 Definitions, Acronyms, and Abbreviations

| Term | Definition |
|------|------------|
| **RAG** | Retrieval-Augmented Generation — an AI architecture that combines information retrieval from a knowledge base with generative language model responses. |
| **RLS** | Row-Level Security — a PostgreSQL feature enforced by Supabase that restricts database row access based on user identity and defined policies. |
| **pgvector** | A PostgreSQL extension that enables storage and querying of high-dimensional vector embeddings for similarity search. |
| **LLM** | Large Language Model — a deep learning model trained on large text datasets for natural language understanding and generation (e.g., Gemini, GPT-4). |
| **SSE** | Server-Sent Events — a unidirectional protocol for streaming data from server to client over HTTP. |
| **Edge Function** | A serverless function running on Deno runtime, deployed at the edge via Supabase, used for backend logic. |
| **Cosine Similarity** | A metric measuring the angular distance between two vectors, used for semantic similarity scoring (range: -1 to 1). |
| **Embedding** | A numerical vector representation of text content, enabling mathematical comparison of semantic meaning. |
| **CORS** | Cross-Origin Resource Sharing — an HTTP mechanism that allows controlled access to resources from different origins. |
| **UUID** | Universally Unique Identifier — a 128-bit identifier used as primary keys throughout the system. |
| **SaaS** | Software as a Service — a software distribution model where applications are hosted centrally and accessed via browser. |
| **CRUD** | Create, Read, Update, Delete — the four basic operations of persistent storage. |
| **Bot Owner** | An authenticated user who creates and manages chatbots on the AgentForge platform. |
| **Visitor** | An unauthenticated end-user who interacts with a deployed chatbot on an external website. |

### 1.4 References

| # | Reference | Description |
|---|-----------|-------------|
| 1 | IEEE 830-1998 | IEEE Recommended Practice for Software Requirements Specifications |
| 2 | [Supabase Documentation](https://supabase.com/docs) | Official documentation for Supabase platform services including Auth, Database, Storage, and Edge Functions |
| 3 | [PostgreSQL pgvector](https://github.com/pgvector/pgvector) | Open-source vector similarity search extension for PostgreSQL |
| 4 | [Deno Runtime](https://deno.land/) | Secure JavaScript/TypeScript runtime used by Supabase Edge Functions |
| 5 | [React 18 Documentation](https://react.dev/) | Official documentation for the React UI library |
| 6 | [Tailwind CSS](https://tailwindcss.com/) | Utility-first CSS framework used for styling |
| 7 | AgentForge MASTER_PLAN.md | Internal project roadmap and architecture reference |

### 1.5 Overview

The remainder of this SRS is organized as follows:

- **Section 2** provides an overall description of the product, including its context in the market, user classes, operating environment, and constraints.
- **Section 3** specifies all functional requirements, organized by subsystem: Authentication & Bot Management, Document Pipeline, RAG Chat Engine, and Security & Handoffs. Each requirement is assigned a unique identifier (FR-xxx) for traceability.
- **Section 4** defines non-functional requirements covering performance, security, scalability, usability, reliability, maintainability, and availability.
- **Section 5** describes the system architecture, database schema, edge function inventory, and external integrations.
- **Section 6** details the user interface, API interface, and software interface specifications.
- **Sections 7–9** cover validation criteria, planned future enhancements, and appendices including a glossary and revision history.

---

## 2. Overall Description

### 2.1 Product Perspective

AgentForge operates in the rapidly growing market of AI-powered customer engagement tools. Unlike enterprise solutions such as Dialogflow, IBM Watson Assistant, or Intercom Fin that require significant technical expertise and high subscription costs, AgentForge targets a underserved segment: **individual developers, small businesses, and non-technical users** who need intelligent chatbots without writing code or managing AI infrastructure.

AgentForge is a **standalone web application** — not a plugin or extension to another product. It provides the complete lifecycle from bot creation to deployment, with the following external dependencies:

- **Supabase** — Backend-as-a-Service providing authentication, PostgreSQL database, file storage, and serverless edge functions.
- **Lovable AI Gateway** — Managed proxy for LLM inference (Gemini) and embedding generation, abstracting API key management.
- **pgvector** — PostgreSQL extension enabling vector similarity search within the existing database (no separate vector DB required).

The system follows a **three-tier architecture**:

```
┌─────────────────────────────────────────────────────────┐
│                    PRESENTATION TIER                     │
│        React 18 + TypeScript + Tailwind CSS + shadcn/ui │
├─────────────────────────────────────────────────────────┤
│                     APPLICATION TIER                     │
│           Supabase Edge Functions (Deno Runtime)         │
│     create-bot · delete-bot · list-bots · chat-response │
│         process-document · upload-document               │
├─────────────────────────────────────────────────────────┤
│                       DATA TIER                          │
│    PostgreSQL (Supabase) + pgvector + Supabase Storage  │
│     10 tables · RLS policies · match_documents RPC      │
└─────────────────────────────────────────────────────────┘
```

### 2.2 Product Functions

The following is a high-level summary of the major functions provided by AgentForge:

| # | Function Area | Description |
|---|---------------|-------------|
| F1 | **User Authentication** | Email/password registration, login, logout, and session management via Supabase Auth. |
| F2 | **Bot Creation & Management** | Create chatbots from 8 pre-built templates (Customer Support, Sales Assistant, Onboarding Guide, FAQ Bot, Lead Generation, Feedback Collector, Appointment Booking, Custom Bot). Configure personality, welcome message, and primary color. |
| F3 | **Document Knowledge Base** | Upload PDF, TXT, and MD files to a bot's knowledge base. Documents are automatically chunked, embedded, and indexed for semantic retrieval. |
| F4 | **RAG Conversational AI** | End-users interact with deployed bots via a chat widget. User queries are embedded, matched against the knowledge base using vector similarity search (cosine similarity, threshold 0.5), and answered by an LLM with retrieved context. |
| F5 | **Widget Deployment** | Generate embeddable JavaScript code snippets for deploying chatbots on external websites. Domain whitelisting controls which origins can load the widget. |
| F6 | **Human Handoff** | Escalation mechanism allowing conversations to be flagged for human review. Bot owners manage a queue of pending handoff requests. |
| F7 | **Analytics & Monitoring** | Dashboard displaying bot performance metrics, conversation counts, and document statistics. |
| F8 | **User Settings** | Profile management (name, email, avatar), notification preferences, appearance settings (dark/light theme), and account danger zone (data deletion). |

### 2.3 User Classes and Characteristics

AgentForge serves three distinct user classes:

#### 2.3.1 Bot Owner (Primary User)

| Attribute | Detail |
|-----------|--------|
| **Description** | An authenticated user who creates, configures, and manages chatbots. |
| **Technical Skill** | Low to medium — comfortable using web applications but may not have programming experience. |
| **Access Level** | Full CRUD on own bots, documents, and configurations. Read access to conversations and messages for owned bots. |
| **Frequency of Use** | Regular — daily to weekly for bot management and monitoring. |
| **Key Goals** | Deploy an intelligent chatbot quickly, upload relevant knowledge, monitor performance, and handle escalations. |

#### 2.3.2 Visitor (End User)

| Attribute | Detail |
|-----------|--------|
| **Description** | An unauthenticated user who interacts with a deployed chatbot on an external website. |
| **Technical Skill** | None assumed — general public. |
| **Access Level** | Can create conversations and send messages only. Cannot access dashboard, settings, or any administrative functions. |
| **Frequency of Use** | Ad-hoc — interacts with the chatbot as needed for support, inquiries, or information. |
| **Key Goals** | Get accurate answers to questions quickly. Escalate to a human when the bot cannot help. |

#### 2.3.3 System Administrator

| Attribute | Detail |
|-----------|--------|
| **Description** | A privileged user with elevated access for platform management (future role). |
| **Technical Skill** | High — database and infrastructure knowledge. |
| **Access Level** | Managed via `user_roles` table (role: 'admin'). Not fully implemented in v1.0. |
| **Key Goals** | Monitor platform health, manage users, and enforce policies. |

### 2.4 Operating Environment

| Component | Specification |
|-----------|---------------|
| **Client Browser** | Modern evergreen browsers: Chrome 90+, Firefox 88+, Safari 14+, Edge 90+. |
| **Frontend Runtime** | React 18.2 with TypeScript, bundled by Vite 5.x. |
| **CSS Framework** | Tailwind CSS 3.x with shadcn/ui component library. |
| **Backend Platform** | Supabase (managed PostgreSQL 15+, Auth, Storage, Edge Functions). |
| **Edge Function Runtime** | Deno 1.x (deployed via Supabase Edge Functions). |
| **Database Extensions** | pgvector for vector similarity search. |
| **AI/ML Services** | Lovable AI Gateway (proxied Gemini API for embeddings and chat completions). |
| **File Storage** | Supabase Storage — `bot-documents` bucket (private). |
| **Hosting** | Lovable Cloud (frontend) + Supabase Cloud (backend). |
| **Minimum Network** | Broadband internet connection required (API calls to Supabase and AI Gateway). |

### 2.5 Design and Implementation Constraints

1. **No Custom Backend Server** — All server-side logic must be implemented as Supabase Edge Functions (Deno runtime). No Node.js, Python, or traditional server deployments are supported.
2. **Single LLM Provider (v1.0)** — The system uses the Lovable AI Gateway (Gemini) exclusively. Multi-model support is deferred to future versions.
3. **No Real-Time Streaming** — Chat responses are delivered as complete messages (request-response pattern). Server-Sent Events or WebSocket streaming is not implemented in v1.0.
4. **Row-Level Security Mandatory** — All database tables must have RLS policies enabled. Data isolation between users is enforced at the database level, not the application level.
5. **Supabase Query Limit** — Default query limit of 1,000 rows per request. Pagination must be implemented for any dataset exceeding this threshold.
6. **File Size Constraints** — Document uploads are subject to Supabase Storage limits (default: 50MB per file).
7. **Vector Dimension** — Embeddings must match the dimensionality expected by the `match_documents` RPC function. Changing the embedding model requires reprocessing all existing documents.
8. **Frontend-Only Framework** — The application is built with React (Vite). Server-side rendering (Next.js, Remix) is not supported by the hosting platform.

### 2.6 Assumptions and Dependencies

**Assumptions:**

1. Users have a modern web browser with JavaScript enabled.
2. Users have a stable internet connection for interacting with the platform.
3. Bot Owners will upload relevant, well-structured documents for optimal RAG performance.
4. The Lovable AI Gateway will maintain acceptable uptime and response latency for embedding generation and chat completions.
5. Supabase free/pro tier resources are sufficient for the expected user base in v1.0.

**Dependencies:**

| Dependency | Type | Risk Level | Mitigation |
|------------|------|------------|------------|
| Supabase Auth | External Service | Low | Managed service with 99.9% SLA. |
| Supabase PostgreSQL | External Service | Low | Managed with automated backups. |
| Supabase Edge Functions | External Service | Medium | Cold start latency possible; mitigated by keep-alive patterns. |
| Lovable AI Gateway | External Service | Medium | Single point of failure for AI features; multi-model support planned for v2.0. |
| pgvector Extension | Database Extension | Low | Officially supported by Supabase; no version conflicts expected. |
| React 18.x | Frontend Library | Low | Stable LTS release; large community support. |
| Deno Runtime | Edge Function Runtime | Low | Managed by Supabase; version controlled per deployment. |

---

## 3. Specific Requirements

### 3.1 Functional Requirements — Authentication & Bot Management

---

#### FR-001: User Registration

| Attribute | Detail |
|-----------|--------|
| **ID** | FR-001 |
| **Title** | User Registration |
| **Priority** | High |
| **Source** | Supabase Auth + `handle_new_user` trigger |

**Description:** The system shall allow new users to register using an email address and password via Supabase Auth.

**Functional Details:**
1. The registration form shall collect: email (required), password (required, minimum 6 characters), and full name (optional).
2. Upon successful registration, Supabase Auth creates a record in the `auth.users` table.
3. A database trigger (`on_auth_user_created`) shall automatically execute the `handle_new_user()` function, which:
   - Inserts a new row into the `profiles` table with the user's `id`, `email`, and `full_name`.
   - Assigns a default role of `'user'` in the `user_roles` table.
4. The `emailRedirectTo` parameter shall be set to `window.location.origin` for redirect handling.
5. On success, the user is redirected to the Dashboard (`/dashboard`).
6. On failure, an appropriate error message is displayed (e.g., "Email already registered").

**Preconditions:** None (public action).  
**Postconditions:** User exists in `auth.users`, `profiles`, and `user_roles` tables.

---

#### FR-002: User Login / Logout

| Attribute | Detail |
|-----------|--------|
| **ID** | FR-002 |
| **Title** | User Login and Logout |
| **Priority** | High |
| **Source** | `src/pages/Auth.tsx`, `src/hooks/useAuth.ts` |

**Description:** The system shall authenticate users via email/password and manage session state.

**Functional Details:**
1. **Login:** The system shall authenticate users using `supabase.auth.signInWithPassword()`.
2. **Session Management:** The `useAuth` hook shall:
   - Call `supabase.auth.getSession()` on mount to restore existing sessions.
   - Subscribe to `supabase.auth.onAuthStateChange()` for real-time session updates.
   - Expose `session`, `user`, `isLoading`, and `isAuthenticated` state.
3. **Route Protection:** All `/dashboard/*` routes shall redirect unauthenticated users to `/auth`.
4. **Logout:** The system shall call `supabase.auth.signOut()` and redirect to the landing page (`/`).
5. **Password Reset:** The system shall support password recovery via `supabase.auth.resetPasswordForEmail()`.

**Preconditions:** User must have a registered account (FR-001).  
**Postconditions:** Valid session token stored; user directed to Dashboard.

---

#### FR-003: Profile Management

| Attribute | Detail |
|-----------|--------|
| **ID** | FR-003 |
| **Title** | User Profile Management |
| **Priority** | Medium |
| **Source** | `src/hooks/useProfile.ts`, `src/components/settings/ProfileCard.tsx` |

**Description:** The system shall allow authenticated users to view and update their profile information.

**Functional Details:**
1. Users can update the following fields in the `profiles` table:
   - `full_name` (text)
   - `email` (text)
   - `avatar_url` (text, URL to profile image)
2. Profile data is fetched using `supabase.from('profiles').select().eq('id', user.id).single()`.
3. Updates are performed using `supabase.from('profiles').update({...}).eq('id', user.id)`.
4. RLS Policy: Users can only SELECT, INSERT, and UPDATE their own profile row (`auth.uid() = id`). DELETE is not permitted.

**Preconditions:** User is authenticated.  
**Postconditions:** Profile changes persisted to `profiles` table.

---

#### FR-004: Create Bot

| Attribute | Detail |
|-----------|--------|
| **ID** | FR-004 |
| **Title** | Bot Creation with Templates |
| **Priority** | High |
| **Source** | `supabase/functions/create-bot/index.ts`, `src/lib/templates.ts` |

**Description:** The system shall allow authenticated users to create new chatbots by selecting from 8 pre-built templates.

**Available Templates:**

| Template ID | Name | Description | Icon |
|-------------|------|-------------|------|
| `support` | Customer Support | Handle customer inquiries and issues | Headphones |
| `sales` | Sales Assistant | Lead qualification and product info | TrendingUp |
| `onboarding` | Onboarding Guide | Guide new users through setup | UserPlus |
| `faq` | FAQ Bot | Answer frequently asked questions | HelpCircle |
| `lead_gen` | Lead Generation | Capture and qualify leads | Target |
| `feedback` | Feedback Collector | Gather user feedback and surveys | MessageSquare |
| `booking` | Appointment Booking | Schedule appointments and meetings | Calendar |
| `custom` | Custom Bot | Build from scratch | Sparkles |

**Functional Details:**
1. The `create-bot` Edge Function receives `{ name, template_type, personality }` in the request body.
2. The function authenticates the user via the `Authorization` header.
3. A new row is inserted into the `bots` table: `{ user_id, name, template_type, is_active: true }`.
4. A corresponding row is inserted into `bot_configs`: `{ bot_id, welcome_message, personality, primary_color: '#2563eb' }`.
5. The default welcome message is generated as: `"Hello! I am your {template_type} assistant. How can I help?"`.
6. The created bot object is returned in the response.

**Preconditions:** User is authenticated.  
**Postconditions:** New rows exist in both `bots` and `bot_configs` tables.

---

#### FR-005: Edit Bot Configuration

| Attribute | Detail |
|-----------|--------|
| **ID** | FR-005 |
| **Title** | Bot Configuration Editing |
| **Priority** | High |
| **Source** | `src/components/bot/BotConfigForm.tsx`, `src/pages/dashboard/BotSettings.tsx` |

**Description:** The system shall allow bot owners to modify their bot's configuration settings.

**Editable Fields:**

| Field | Table | Column | Type | Default |
|-------|-------|--------|------|---------|
| Bot Name | `bots` | `name` | text | — |
| Welcome Message | `bot_configs` | `welcome_message` | text | "Hello! How can I help you?" |
| Personality | `bot_configs` | `personality` | text | "professional" |
| Primary Color | `bot_configs` | `primary_color` | text | "#000000" |

**Functional Details:**
1. Bot settings are loaded by querying `bots` joined with `bot_configs` using the bot's UUID.
2. Changes are saved via `supabase.from('bot_configs').update({...}).eq('bot_id', botId)`.
3. RLS Policy: Only the bot owner (`bots.user_id = auth.uid()`) can access and modify configurations.
4. A live preview of the chat widget reflects configuration changes in real-time (via `BotPreviewConfig`).

**Preconditions:** User owns the bot.  
**Postconditions:** Updated configuration persisted; preview reflects changes.

---

#### FR-006: Delete Bot

| Attribute | Detail |
|-----------|--------|
| **ID** | FR-006 |
| **Title** | Bot Deletion |
| **Priority** | Medium |
| **Source** | `supabase/functions/delete-bot/index.ts` |

**Description:** The system shall allow bot owners to permanently delete a bot and all associated data.

**Functional Details:**
1. The `delete-bot` Edge Function receives `{ botId }` in the request body.
2. The function verifies the authenticated user owns the bot.
3. Deletion cascades through related tables:
   - `bot_configs` (configuration)
   - `bot_allowed_domains` (whitelisted domains)
   - `documents` → `embeddings` (knowledge base and vectors)
   - `conversations` → `messages` (chat history)
   - `human_handoffs` (escalation records)
4. Associated files in the `bot-documents` storage bucket are also removed.
5. A confirmation dialog is presented to the user before deletion proceeds.

**Preconditions:** User owns the bot; confirmation accepted.  
**Postconditions:** Bot and all related data permanently removed from all tables and storage.

---

#### FR-007: Toggle Bot Active/Inactive

| Attribute | Detail |
|-----------|--------|
| **ID** | FR-007 |
| **Title** | Bot Activation Toggle |
| **Priority** | Medium |
| **Source** | `src/hooks/useBots.ts`, `bots.is_active` column |

**Description:** The system shall allow bot owners to activate or deactivate their bots without deleting them.

**Functional Details:**
1. The `bots` table contains an `is_active` boolean column (default: `true`).
2. Toggling is performed via `supabase.from('bots').update({ is_active: !currentState }).eq('id', botId)`.
3. When `is_active = false`:
   - The chat widget should not respond to new queries (enforced by the `chat-response` Edge Function).
   - The bot appears as "Inactive" in the dashboard with a visual indicator.
4. RLS Policy: Only the bot owner can update the `is_active` field.

**Preconditions:** User owns the bot.  
**Postconditions:** `bots.is_active` updated; widget behavior changes accordingly.

---

### 3.2 Functional Requirements — Document Pipeline

---

#### FR-008: Upload Documents

| Attribute | Detail |
|-----------|--------|
| **ID** | FR-008 |
| **Title** | Document Upload |
| **Priority** | High |
| **Source** | `supabase/functions/upload-document/index.ts`, `src/components/documents/DocumentUploader.tsx` |

**Description:** The system shall allow bot owners to upload knowledge base documents to a bot's document collection.

**Supported File Types:**

| Format | MIME Type | Notes |
|--------|-----------|-------|
| PDF | `application/pdf` | Parsed via Lovable AI Gateway (Gemini OCR) |
| TXT | `text/plain` | Direct text extraction |
| MD | `text/markdown` | Direct text extraction |

**Functional Details:**
1. The `upload-document` Edge Function accepts a `multipart/form-data` request containing:
   - `file` — the document file (required).
   - `botId` — UUID of the target bot (required).
2. The file is uploaded to the `bot-documents` Supabase Storage bucket at the path: `{user_id}/{bot_id}/{random_uuid}.{extension}`.
3. A record is inserted into the `documents` table with:
   - `bot_id` — the target bot's UUID.
   - `filename` — original file name.
   - `file_path` — storage path.
   - `status` — set to `'pending'` (awaiting processing).
4. The created document record is returned in the response.
5. File size is subject to Supabase Storage limits (default max: 50MB).

**Preconditions:** User is authenticated and owns the target bot.  
**Postconditions:** File stored in `bot-documents` bucket; `documents` row created with status `'pending'`.

---

#### FR-009: Document Processing (Chunking & Embedding)

| Attribute | Detail |
|-----------|--------|
| **ID** | FR-009 |
| **Title** | Document Processing Pipeline |
| **Priority** | High |
| **Source** | `supabase/functions/process-document/index.ts` |

**Description:** The system shall process uploaded documents by extracting text, splitting into chunks, generating vector embeddings, and storing them for semantic retrieval.

**Processing Pipeline:**

```
Document Upload (FR-008)
    │
    ▼
┌─────────────────────────────┐
│  1. Download from Storage   │  supabaseClient.storage.from('bot-documents').download()
├─────────────────────────────┤
│  2. Text Extraction         │  PDF → Gemini OCR  |  TXT/MD → fileData.text()
├─────────────────────────────┤
│  3. Chunking                │  splitText(text, chunkSize=1000, overlap=200)
├─────────────────────────────┤
│  4. Embedding Generation    │  Lovable AI Gateway → text-embedding-3-small
├─────────────────────────────┤
│  5. Vector Storage          │  INSERT into embeddings (content, embedding, document_id)
├─────────────────────────────┤
│  6. Status Update           │  documents.status → 'ready'
└─────────────────────────────┘
```

**Functional Details:**
1. The `process-document` Edge Function receives `{ document_id }` in the request body.
2. The document metadata is fetched from the `documents` table.
3. The file is downloaded from the `bot-documents` storage bucket.
4. **Text Extraction:**
   - **PDF files:** The file is base64-encoded and sent to the Lovable AI Gateway (`google/gemini-pro`) with an OCR prompt to extract raw text content.
   - **TXT/MD files:** Text content is read directly using `fileData.text()`.
5. **Chunking:** The extracted text is split using a character-based splitter:
   - Chunk size: **1,000 characters**.
   - Overlap: **200 characters** (ensures context continuity across chunk boundaries).
   - Chunks shorter than 10 characters (after whitespace cleanup) are discarded.
6. **Embedding Generation:** Each chunk is sent to the Lovable AI Gateway embedding endpoint (`text-embedding-3-small` model) at `https://ai.gateway.lovable.dev/v1/embeddings`.
7. **Vector Storage:** Each embedding is inserted into the `embeddings` table with `document_id`, `content` (the chunk text), and `embedding` (the vector).
8. **Status Update:** Upon successful completion, the document's status is updated to `'ready'`.
9. On failure at any stage, an error response is returned (status remains `'pending'` or should be set to `'failed'`).

**Preconditions:** Document exists in `documents` table with status `'pending'`; file exists in storage.  
**Postconditions:** Embeddings stored in `embeddings` table; document status set to `'ready'`.

---

#### FR-010: Document Status Tracking

| Attribute | Detail |
|-----------|--------|
| **ID** | FR-010 |
| **Title** | Document Processing Status |
| **Priority** | Medium |
| **Source** | `documents.status` column, `src/components/documents/DocumentList.tsx` |

**Description:** The system shall track and display the processing status of each uploaded document.

**Status Values:**

| Status | Meaning | Visual Indicator |
|--------|---------|------------------|
| `pending` | Uploaded but not yet processed | ⏳ Yellow/Warning badge |
| `processing` | Currently being chunked and embedded | 🔄 Spinning indicator |
| `ready` | Successfully processed; embeddings available | ✅ Green/Success badge |
| `failed` | Processing encountered an error | ❌ Red/Error badge |

**Functional Details:**
1. The `documents` table contains a `status` column (text, default: `'pending'`).
2. The `DocumentList` component queries documents for a given bot and displays the status visually.
3. Status transitions follow this lifecycle: `pending` → `processing` → `ready` | `failed`.
4. Users can see at a glance which documents are ready for RAG queries and which need attention.

**Preconditions:** Document has been uploaded (FR-008).  
**Postconditions:** Status accurately reflects current processing state.

---

#### FR-011: Delete Documents

| Attribute | Detail |
|-----------|--------|
| **ID** | FR-011 |
| **Title** | Document Deletion |
| **Priority** | Medium |
| **Source** | `src/hooks/useDocuments.ts` |

**Description:** The system shall allow bot owners to delete documents from a bot's knowledge base.

**Functional Details:**
1. Deletion removes the document record from the `documents` table.
2. Associated rows in the `embeddings` table (linked via `document_id` foreign key) are cascade-deleted.
3. The corresponding file in the `bot-documents` storage bucket is removed via `supabaseClient.storage.from('bot-documents').remove([file_path])`.
4. A confirmation prompt is presented before deletion proceeds.
5. RLS Policy: Only users who own the parent bot can delete documents (`bots.user_id = auth.uid()` via join).

**Preconditions:** User owns the parent bot; document exists.  
**Postconditions:** Document record, embeddings, and storage file all permanently removed.

---

#### FR-012: Storage Management

| Attribute | Detail |
|-----------|--------|
| **ID** | FR-012 |
| **Title** | File Storage Bucket Management |
| **Priority** | Low |
| **Source** | Supabase Storage — `bot-documents` bucket |

**Description:** The system shall manage document file storage using a dedicated Supabase Storage bucket.

**Functional Details:**
1. A private storage bucket named `bot-documents` is provisioned for the platform.
2. The bucket is **not public** — files cannot be accessed via direct URL without authentication.
3. Files are organized using the path convention: `{user_id}/{bot_id}/{document_uuid}.{extension}`.
4. Storage bucket creation is idempotent (uses `ON CONFLICT DO NOTHING` in migration scripts).
5. Access control is enforced at the application level — only authenticated bot owners can upload to or download from their own file paths.
6. Storage limits are governed by the Supabase plan tier (free tier: 1GB, pro tier: 100GB+).

**Preconditions:** Supabase project is provisioned with storage enabled.  
**Postconditions:** Files securely stored and accessible only to authorized users.

---

### 3.3 Functional Requirements — RAG Chat Engine

---

#### FR-013: Chat Widget

| Attribute | Detail |
|-----------|--------|
| **ID** | FR-013 |
| **Title** | Chat Widget Interface |
| **Priority** | High |
| **Source** | `src/components/chat/ChatWidget.tsx`, `src/components/chat/ChatInput.tsx`, `src/components/chat/ChatMessage.tsx` |

**Description:** The system shall provide an interactive chat widget that enables multi-turn conversations between visitors and deployed bots.

**Functional Details:**
1. The chat widget renders a conversational UI with:
   - A header displaying the bot name and status (`ChatWidgetHeader`).
   - A scrollable message area showing alternating user and assistant messages (`ChatMessage`).
   - A text input field with a send button (`ChatInput`).
2. The widget supports **multi-turn conversations** by tracking a `conversation_id` state variable.
3. On the first message, a new conversation is created (no `conversation_id` sent). The returned `conversation_id` is stored for all subsequent messages in the session.
4. Messages are sent to the `chat-response` Edge Function via `supabase.functions.invoke('chat-response', { body: { bot_id, query, conversation_id } })`.
5. The widget displays a loading indicator while awaiting a response.
6. Bot configuration (welcome message, primary color, personality) is applied to the widget's appearance and behavior via `BotPreviewConfig`.

**Preconditions:** A valid `bot_id` is provided; bot is active (`is_active = true`).  
**Postconditions:** User message sent; AI response displayed; conversation persisted.

---

#### FR-014: Query Embedding Generation

| Attribute | Detail |
|-----------|--------|
| **ID** | FR-014 |
| **Title** | Real-Time Query Embedding |
| **Priority** | High |
| **Source** | `supabase/functions/chat-response/index.ts` (lines 72–110) |

**Description:** The system shall convert each user query into a vector embedding for semantic similarity search.

**Functional Details:**
1. The user's query text is sent to the Lovable AI Gateway embedding endpoint:
   - **URL:** `https://ai.gateway.lovable.dev/v1/embeddings`
   - **Model:** `text-embedding-3-small`
   - **Authentication:** `Bearer ${LOVABLE_API_KEY}`
2. The API returns a vector embedding (array of floating-point numbers).
3. The embedding response is validated — if `data[0].embedding` is missing, an error is thrown.
4. **Rate Limit Handling:**
   - HTTP 429 → Returns `"Rate limit exceeded. Please try again later."` (status 429).
   - HTTP 402 → Returns `"AI credits exhausted. Please add funds to your workspace."` (status 402).
5. The generated embedding is used as input for the vector similarity search (FR-015).

**Preconditions:** `LOVABLE_API_KEY` is configured as a Supabase secret.  
**Postconditions:** A vector embedding representing the user's query is available for similarity matching.

---

#### FR-015: Vector Similarity Search

| Attribute | Detail |
|-----------|--------|
| **ID** | FR-015 |
| **Title** | Semantic Document Retrieval |
| **Priority** | High |
| **Source** | `match_documents` RPC function, `supabase/functions/chat-response/index.ts` (lines 113–124) |

**Description:** The system shall perform vector similarity search against the bot's knowledge base to retrieve relevant document chunks.

**Functional Details:**
1. The query embedding (FR-014) is passed to the `match_documents` PostgreSQL RPC function with parameters:
   - `bot_id_param` — filters embeddings to the specific bot's documents.
   - `query_embedding` — the vector representation of the user's query.
   - `match_threshold` — **0.5** (minimum cosine similarity score).
   - `match_count` — **5** (maximum number of chunks returned).
2. The `match_documents` function performs:
   - A JOIN between `embeddings` and `documents` tables (filtering by `bot_id`).
   - Cosine similarity calculation: `1 - (embeddings.embedding <=> query_embedding)`.
   - Filters results where similarity exceeds the threshold.
   - Orders by similarity (descending) and limits to `match_count`.
3. An **HNSW index** (`vector_cosine_ops`) on the `embeddings.embedding` column optimizes search performance.
4. Retrieved chunks are concatenated with `\n---\n` separator to form the context string.
5. If no chunks match (empty result), the context defaults to `"No documents available yet."`.

**Preconditions:** Documents have been processed and embeddings exist (FR-009).  
**Postconditions:** Top-k relevant document chunks retrieved for context injection.

---

#### FR-016: Context-Aware AI Response Generation

| Attribute | Detail |
|-----------|--------|
| **ID** | FR-016 |
| **Title** | LLM Response with RAG Context |
| **Priority** | High |
| **Source** | `supabase/functions/chat-response/index.ts` (lines 126–179) |

**Description:** The system shall generate AI responses by combining retrieved document context with the user's query and bot personality.

**Functional Details:**
1. A **system prompt** is constructed dynamically, incorporating:
   - Bot personality from `bot_configs.personality` (default: `"professional"`).
   - Retrieved context chunks from vector search (FR-015).
   - Instruction: *"If the answer is not in the context, politely say you don't know based on the documents."*
2. The prompt and user query are sent to the Lovable AI Gateway:
   - **URL:** `https://ai.gateway.lovable.dev/v1/chat/completions`
   - **Model:** `google/gemini-3-flash-preview`
   - **Messages:** `[{ role: 'system', content: systemPrompt }, { role: 'user', content: query }]`
3. The response is extracted from `chatData.choices[0].message.content`.
4. **Rate Limit Handling:** Same 429/402 error handling as FR-014.
5. The response is returned as a complete message (non-streaming in v1.0).

**System Prompt Template:**
```
You are a helpful AI assistant.
Personality: {personality}.

Use the following context to answer the user question.
If the answer is not in the context, politely say you don't know based on the documents.

Context:
{retrieved_chunks}
```

**Preconditions:** Query embedding generated (FR-014); context retrieved (FR-015).  
**Postconditions:** AI-generated response available for delivery to the user.

---

#### FR-017: Conversation Persistence

| Attribute | Detail |
|-----------|--------|
| **ID** | FR-017 |
| **Title** | Message and Conversation Storage |
| **Priority** | High |
| **Source** | `supabase/functions/chat-response/index.ts` (lines 182–194), `conversations` and `messages` tables |

**Description:** The system shall persist all conversations and messages to the database for history tracking and analytics.

**Functional Details:**
1. **New Conversation:** If no `conversation_id` is provided in the request, a new row is inserted into the `conversations` table with the `bot_id`. The generated UUID is returned as `conversation_id`.
2. **Message Storage:** Both the user query and the assistant response are inserted into the `messages` table as separate rows:
   - `{ conversation_id, role: 'user', content: query }`
   - `{ conversation_id, role: 'assistant', content: answer }`
3. **RLS Policies:**
   - `conversations`: Public INSERT (visitors can create); bot owner SELECT only.
   - `messages`: Public INSERT (visitors can send); bot owner SELECT only.
   - No UPDATE or DELETE permitted on either table.
4. Each message is timestamped via `created_at` (default: `now()`).

**Database Schema:**

| Table | Column | Type | Notes |
|-------|--------|------|-------|
| `conversations` | `id` | uuid (PK) | Auto-generated |
| | `bot_id` | uuid (FK → bots) | Required |
| | `started_at` | timestamptz | Default: `now()` |
| | `visitor_id` | uuid | Optional (for future tracking) |
| `messages` | `id` | uuid (PK) | Auto-generated |
| | `conversation_id` | uuid (FK → conversations) | Required |
| | `role` | text | `'user'` or `'assistant'` |
| | `content` | text | Message body |
| | `created_at` | timestamptz | Default: `now()` |

**Preconditions:** Chat response generated (FR-016).  
**Postconditions:** Conversation and messages persisted; `conversation_id` returned to client.

---

#### FR-018: Conversation ID Tracking

| Attribute | Detail |
|-----------|--------|
| **ID** | FR-018 |
| **Title** | Client-Side Conversation Continuity |
| **Priority** | Medium |
| **Source** | `src/components/chat/ChatWidget.tsx` |

**Description:** The system shall maintain conversation continuity across multiple messages within a single chat session.

**Functional Details:**
1. The `ChatWidget` component maintains a `conversation_id` state variable, initialized as `null`.
2. On the first message exchange, the `chat-response` Edge Function returns a new `conversation_id` in the response body.
3. The client stores this `conversation_id` and includes it in all subsequent requests to the same Edge Function.
4. This allows the backend to associate all messages in a session with the same conversation record.
5. If the widget is closed and reopened, a new conversation starts (stateless across page reloads unless explicitly persisted in `localStorage`).

**Preconditions:** Chat widget is initialized with a valid `bot_id`.  
**Postconditions:** All messages in a session share the same `conversation_id`.

---

### 3.4 Functional Requirements — Security, Embedding & Handoffs

---

#### FR-019: Domain Whitelisting

| Attribute | Detail |
|-----------|--------|
| **ID** | FR-019 |
| **Title** | Bot Domain Whitelisting |
| **Priority** | High |
| **Source** | `bot_allowed_domains` table, `supabase/functions/chat-response/index.ts` (lines 34–62), `src/components/bot/DomainWhitelist.tsx` |

**Description:** The system shall restrict which external domains can embed and interact with a deployed chatbot via a configurable whitelist.

**Functional Details:**
1. Bot owners manage a list of allowed domains via the `DomainWhitelist` component in Bot Settings.
2. Domains are stored in the `bot_allowed_domains` table:

   | Column | Type | Notes |
   |--------|------|-------|
   | `id` | uuid (PK) | Auto-generated |
   | `bot_id` | uuid (FK → bots) | Required |
   | `domain` | text | e.g., `https://example.com` or `*` for wildcard |
   | `created_at` | timestamptz | Default: `now()` |

3. **Backend Enforcement** (in `chat-response` Edge Function):
   - The `Origin` header is extracted from the incoming request.
   - If the bot has domains configured (`allowedDomains.length > 0`):
     - The origin is checked against the whitelist using exact match or suffix match.
     - A wildcard entry (`*`) permits all origins.
     - If the origin is not in the list → **HTTP 403** `"Domain not allowed"` is returned.
   - If no domains are configured → all origins are permitted (default open).
4. **RLS Policies:**
   - SELECT, INSERT, DELETE: Only users who own the parent bot (`bots.user_id = auth.uid()`).
   - UPDATE: Not permitted.

**Preconditions:** Bot exists and user owns it.  
**Postconditions:** Only requests from whitelisted domains are processed by the chat engine.

---

#### FR-020: Embed Code Generator

| Attribute | Detail |
|-----------|--------|
| **ID** | FR-020 |
| **Title** | Embeddable Widget Code Generation |
| **Priority** | High |
| **Source** | `src/components/bot/EmbedCodeGenerator.tsx` |

**Description:** The system shall generate a copy-paste JavaScript snippet that enables bot owners to deploy the chat widget on external websites.

**Functional Details:**
1. The embed code generator produces an HTML/JavaScript snippet containing:
   - A `<script>` tag that loads the AgentForge widget runtime.
   - Configuration attributes: `bot_id`, Supabase project URL, and anon key.
2. The generated code is displayed in a read-only code block with a **"Copy to Clipboard"** button.
3. When embedded on an external site, the script:
   - Renders a floating chat button (typically bottom-right corner).
   - Opens the chat widget on click.
   - Communicates with the `chat-response` Edge Function using the provided bot ID.
4. Domain whitelisting (FR-019) controls which sites can successfully use the embedded widget.
5. The snippet is unique per bot (contains the bot's UUID).

**Preconditions:** Bot is created and active.  
**Postconditions:** Functional embed code available for copy-paste deployment.

---

#### FR-021: Human Handoff Request

| Attribute | Detail |
|-----------|--------|
| **ID** | FR-021 |
| **Title** | Conversation Escalation to Human |
| **Priority** | Medium |
| **Source** | `human_handoffs` table, `src/hooks/useHandoffs.ts` |

**Description:** The system shall allow conversations to be flagged for human review when the chatbot cannot adequately assist the visitor.

**Functional Details:**
1. A handoff request is created by inserting a row into the `human_handoffs` table:

   | Column | Type | Notes |
   |--------|------|-------|
   | `id` | uuid (PK) | Auto-generated |
   | `conversation_id` | uuid (FK → conversations) | Required |
   | `reason` | text | Optional escalation reason |
   | `status` | text | Default: `'pending'` |
   | `created_at` | timestamptz | Default: `now()` |

2. Handoff triggers can be:
   - **Manual:** The visitor explicitly requests human help via a UI element in the chat widget.
   - **Automatic (future):** Triggered by low confidence scores, negative sentiment, or keyword detection (v2.0).
3. The `reason` field captures why the handoff was requested (e.g., "User requested human agent", "Complex billing question").
4. The handoff is associated with a specific `conversation_id`, linking it to the full message history.

**Preconditions:** An active conversation exists.  
**Postconditions:** Handoff record created with status `'pending'`.

---

#### FR-022: Handoff Queue Management

| Attribute | Detail |
|-----------|--------|
| **ID** | FR-022 |
| **Title** | Handoff Dashboard and Status Management |
| **Priority** | Medium |
| **Source** | `src/pages/dashboard/Handoffs.tsx`, `src/hooks/useHandoffs.ts` |

**Description:** The system shall provide bot owners with a dashboard to view, manage, and resolve human handoff requests.

**Functional Details:**
1. The Handoffs dashboard page lists all pending handoff requests for the authenticated user's bots.
2. Handoffs are fetched via a JOIN: `human_handoffs` → `conversations` → `bots` (filtered by `bots.user_id = auth.uid()`).
3. **Status Lifecycle:**

   | Status | Meaning | Action |
   |--------|---------|--------|
   | `pending` | Awaiting human review | Default state on creation |
   | `in_progress` | Human agent is reviewing | Agent claims the handoff |
   | `resolved` | Issue has been addressed | Agent marks as complete |

4. Bot owners can:
   - View the conversation transcript associated with a handoff.
   - Update the handoff status (pending → in_progress → resolved).
   - Filter handoffs by status and bot.
5. **RLS Policy:** ALL operations (SELECT, INSERT, UPDATE, DELETE) restricted to bot owners via `conversations` → `bots` join (`bots.user_id = auth.uid()`).

**Preconditions:** Handoff requests exist (FR-021).  
**Postconditions:** Handoff status updated; bot owner has full visibility into escalated conversations.

---

#### FR-023: Input Validation and Sanitization

| Attribute | Detail |
|-----------|--------|
| **ID** | FR-023 |
| **Title** | Server-Side Input Validation |
| **Priority** | High |
| **Source** | `supabase/functions/chat-response/index.ts` (lines 19–32) |

**Description:** The system shall validate all user inputs at the Edge Function level to prevent injection attacks, malformed requests, and resource abuse.

**Validation Rules Implemented:**

| Input | Validation | Error Response |
|-------|-----------|----------------|
| `bot_id` | Must match UUID regex: `/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i` | `"Invalid bot_id format"` |
| `query` | Must be a non-empty string | `"Query is required"` |
| `query` (length) | Maximum 5,000 characters | `"Query too long (max 5000 chars)"` |
| `conversation_id` | If provided, must match UUID regex | `"Invalid conversation_id format"` |

**Functional Details:**
1. All validation occurs **server-side** in the Edge Function before any database queries or AI API calls.
2. Invalid inputs return an HTTP 400 response with a descriptive error message.
3. The UUID regex pattern ensures only properly formatted identifiers are processed, preventing SQL injection via malformed IDs.
4. The query length limit (5,000 characters) prevents resource abuse and excessive embedding API costs.
5. Client-side validation is implemented as a UX convenience but is **not relied upon for security** — server-side validation is the authoritative check.

**Preconditions:** Request received by Edge Function.  
**Postconditions:** Only valid, sanitized inputs proceed to business logic.

---

## 4. Non-Functional Requirements

---

#### NFR-001: Performance

| Attribute | Detail |
|-----------|--------|
| **ID** | NFR-001 |
| **Category** | Performance |
| **Priority** | High |

**Requirements:**

| Metric | Target | Measurement |
|--------|--------|-------------|
| Chat response latency (end-to-end) | < 5 seconds (p95) | Time from query submission to full response display |
| Embedding generation latency | < 1 second | Lovable AI Gateway `/v1/embeddings` round-trip |
| Vector similarity search | < 200ms | `match_documents` RPC execution time |
| Dashboard page load | < 2 seconds | Time to interactive (TTI) on broadband |
| Document upload acknowledgment | < 3 seconds | Time from file selection to `pending` status confirmation |
| Document processing (per chunk) | < 2 seconds | Embedding generation per chunk |

**Optimizations Implemented:**
1. **HNSW Index** on `embeddings.embedding` column with `vector_cosine_ops` for sub-linear vector search.
2. **Semantic Caching** (planned) — repeated or similar queries can return cached responses based on embedding similarity threshold, reducing LLM token costs and latency.
3. **Edge Function Cold Start** — mitigated by Supabase managed infrastructure; typical cold start < 500ms.

---

#### NFR-002: Security

| Attribute | Detail |
|-----------|--------|
| **ID** | NFR-002 |
| **Category** | Security |
| **Priority** | Critical |

**Requirements:**

| Security Layer | Implementation | Coverage |
|----------------|---------------|----------|
| **Authentication** | Supabase Auth (email/password, JWT tokens) | All dashboard routes |
| **Authorization (RLS)** | Row-Level Security on all 10 tables | Database-level isolation |
| **Input Validation** | UUID regex, query length limits (5000 chars) | All Edge Functions |
| **CORS Headers** | `Access-Control-Allow-Origin: *` with header whitelist | All Edge Functions |
| **Domain Whitelisting** | `bot_allowed_domains` table + Origin header check | `chat-response` function |
| **Secret Management** | `LOVABLE_API_KEY` stored as Supabase secret (never in client code) | AI Gateway access |
| **Role Separation** | `user_roles` table with `app_role` enum; `has_role()` security definer function | Prevents recursive RLS |
| **Storage Access** | Private `bot-documents` bucket; path-based isolation (`user_id/bot_id/`) | File storage |

**RLS Policy Summary:**

| Table | SELECT | INSERT | UPDATE | DELETE |
|-------|--------|--------|--------|--------|
| `profiles` | Own only | Own only | Own only | ❌ |
| `user_roles` | — | — | — | — |
| `bots` | Own only | Own only | Own only | Own only |
| `bot_configs` | Own bot | Own bot | Own bot | Own bot |
| `bot_allowed_domains` | Own bot | Own bot | ❌ | Own bot |
| `documents` | Own bot | Own bot | Own bot | Own bot |
| `embeddings` | Own bot (via join) | ❌ | ❌ | ❌ |
| `conversations` | Own bot | Public | ❌ | ❌ |
| `messages` | Own bot | Public | ❌ | ❌ |
| `human_handoffs` | Own bot | Own bot | Own bot | Own bot |

---

#### NFR-003: Scalability

| Attribute | Detail |
|-----------|--------|
| **ID** | NFR-003 |
| **Category** | Scalability |
| **Priority** | Medium |

**Requirements:**
1. The system shall support up to **100 concurrent bots** per user without performance degradation.
2. The vector search shall remain performant with up to **100,000 embeddings** per bot (HNSW index ensures O(log n) search complexity).
3. Edge Functions shall handle concurrent requests via Supabase's managed auto-scaling infrastructure.
4. Database connections are managed by Supabase's built-in connection pooler (PgBouncer).
5. The architecture is **horizontally scalable** — adding more bots or users does not require infrastructure changes.

**Scaling Constraints:**
- Supabase free tier: 500MB database, 1GB storage, 500K Edge Function invocations/month.
- Supabase Pro tier: 8GB database, 100GB storage, 2M Edge Function invocations/month.
- The default query limit of 1,000 rows requires pagination for large datasets.

---

#### NFR-004: Usability

| Attribute | Detail |
|-----------|--------|
| **ID** | NFR-004 |
| **Category** | Usability |
| **Priority** | Medium |

**Requirements:**
1. **Responsive Design:** The application shall be fully functional on desktop (1024px+), tablet (768px+), and mobile (320px+) viewports.
2. **Theme Support:** Light and dark modes implemented via HSL-based CSS custom properties in `index.css`, toggled via the Appearance settings page.
3. **Component Library:** All UI elements use shadcn/ui (built on Radix UI primitives) for consistent, accessible interactions.
4. **Bot Creation Wizard:** Users shall be able to create a functional chatbot in under 3 steps (select template → name bot → configure).
5. **Copy-to-Clipboard:** Embed code and API keys are copyable with a single click.
6. **Feedback:** All user actions provide visual feedback via toast notifications (Sonner).
7. **Navigation:** Dashboard sidebar provides persistent access to all major sections (Bots, Documents, Analytics, Handoffs, Settings).

---

#### NFR-005: Reliability

| Attribute | Detail |
|-----------|--------|
| **ID** | NFR-005 |
| **Category** | Reliability |
| **Priority** | High |

**Requirements:**
1. **Error Boundary:** A global `ErrorBoundary` component wraps the entire React application, catching unhandled runtime errors and displaying a user-friendly "Something went wrong" interface with a reload option — preventing white-screen crashes.
2. **Graceful API Error Handling:** All Edge Functions return structured JSON error responses with appropriate HTTP status codes (400, 402, 403, 429, 500).
3. **Rate Limit Resilience:** HTTP 429 (rate limit) and 402 (payment required) responses from the AI Gateway are caught and surfaced to the user with descriptive messages.
4. **Database Integrity:** Foreign key constraints enforce referential integrity across all related tables. Cascade deletion ensures no orphaned records.
5. **Idempotent Migrations:** Storage bucket creation uses `ON CONFLICT DO NOTHING` to prevent deployment failures on re-runs.

---

#### NFR-006: Maintainability

| Attribute | Detail |
|-----------|--------|
| **ID** | NFR-006 |
| **Category** | Maintainability |
| **Priority** | Medium |

**Requirements:**
1. **TypeScript:** The entire codebase (frontend and Edge Functions) is written in TypeScript with strict type checking.
2. **Component Architecture:** UI is decomposed into small, focused, reusable components following the single-responsibility principle:
   - `src/components/bot/` — Bot management components
   - `src/components/chat/` — Chat widget components
   - `src/components/dashboard/` — Dashboard-specific components
   - `src/components/documents/` — Document management components
   - `src/components/layout/` — Layout and navigation components
   - `src/components/settings/` — Settings page components
   - `src/components/ui/` — shadcn/ui base components
3. **Custom Hooks:** Business logic is encapsulated in dedicated hooks (`useBots`, `useDocuments`, `useAuth`, `useProfile`, `useHandoffs`, `useAnalytics`, `useNotifications`, `useDomainWhitelist`).
4. **Design System:** All colors use HSL-based semantic tokens defined in `index.css` and `tailwind.config.ts` — no hardcoded color values in components.
5. **Edge Function Structure:** Each Edge Function is a self-contained module in `supabase/functions/{name}/index.ts` with shared utilities in `supabase/functions/_shared/`.

---

#### NFR-007: Availability

| Attribute | Detail |
|-----------|--------|
| **ID** | NFR-007 |
| **Category** | Availability |
| **Priority** | Medium |

**Requirements:**
1. The system targets **99.9% uptime** aligned with the Supabase platform SLA.
2. **Frontend Hosting:** Lovable Cloud provides CDN-backed hosting with automatic SSL and global distribution.
3. **Database:** Supabase PostgreSQL includes automated daily backups and point-in-time recovery.
4. **Edge Functions:** Deployed across Supabase's edge network for low-latency global access.
5. **Single Points of Failure:**

   | Component | Risk | Mitigation |
   |-----------|------|------------|
   | Lovable AI Gateway | Medium | Multi-model support planned (v2.0) to enable failover |
   | Supabase Auth | Low | Managed service with 99.9% SLA |
   | Supabase Database | Low | Automated backups; managed infrastructure |
   | Edge Functions | Medium | Supabase auto-scaling; cold start < 500ms |

6. **Graceful Degradation:** If the AI Gateway is unavailable, the chat widget displays a user-friendly error message rather than crashing. The dashboard remains fully functional for bot management and configuration.

---

## 5. System Architecture & Data Model

### 5.1 High-Level Architecture

AgentForge follows a three-tier architecture with clear separation between presentation, application, and data layers:

```
┌──────────────────────────────────────────────────────────────────────┐
│                         EXTERNAL WEBSITES                            │
│                    (Embedded Chat Widget via JS)                      │
└──────────────────────┬───────────────────────────────────────────────┘
                       │ HTTP (CORS)
                       ▼
┌──────────────────────────────────────────────────────────────────────┐
│                      PRESENTATION TIER                                │
│                                                                       │
│  React 18 + TypeScript + Vite 5                                       │
│  ├── Tailwind CSS + shadcn/ui (Radix UI primitives)                   │
│  ├── React Router v6 (SPA routing)                                    │
│  ├── TanStack React Query (server state management)                   │
│  ├── Supabase JS Client (auth, database, storage, functions)          │
│  └── ErrorBoundary (global error handling)                            │
│                                                                       │
│  Pages: Landing │ Auth │ Dashboard │ Bots │ Documents │ Analytics     │
│         BotSettings │ BotPreview │ Handoffs │ Settings                │
│                                                                       │
│  Hosting: Lovable Cloud (CDN-backed, automatic SSL)                   │
└──────────────────────┬───────────────────────────────────────────────┘
                       │ HTTPS (Supabase JS SDK)
                       ▼
┌──────────────────────────────────────────────────────────────────────┐
│                      APPLICATION TIER                                 │
│                                                                       │
│  Supabase Edge Functions (Deno Runtime)                               │
│  ├── create-bot        → Bot creation + config initialization         │
│  ├── delete-bot        → Cascade deletion of bot + related data       │
│  ├── list-bots         → Fetch user's bots with configs               │
│  ├── upload-document   → File upload to Storage + DB record           │
│  ├── process-document  → Text extraction, chunking, embedding         │
│  └── chat-response     → RAG pipeline (embed → search → generate)     │
│                                                                       │
│  Shared: _shared/cors.ts (CORS headers)                               │
└──────────┬──────────────────────┬────────────────────────────────────┘
           │                      │
           ▼                      ▼
┌─────────────────────┐  ┌────────────────────────────────────────────┐
│   EXTERNAL SERVICE  │  │              DATA TIER                      │
│                     │  │                                             │
│  Lovable AI Gateway │  │  Supabase PostgreSQL 15+                    │
│  ├── /v1/embeddings │  │  ├── 10 tables with RLS                     │
│  │   (text-embed-   │  │  ├── pgvector extension                     │
│  │    ing-3-small)  │  │  ├── HNSW index (cosine similarity)         │
│  └── /v1/chat/      │  │  ├── match_documents RPC (2 overloads)      │
│      completions    │  │  ├── handle_new_user trigger                │
│      (gemini-3-     │  │  └── has_role security definer function     │
│       flash-preview)│  │                                             │
│                     │  │  Supabase Storage                           │
│  Auth: LOVABLE_API  │  │  └── bot-documents bucket (private)         │
│        _KEY (auto)  │  │                                             │
└─────────────────────┘  └────────────────────────────────────────────┘
```

### 5.2 Database Schema

The database consists of **10 tables** organized into 5 functional layers:

#### Layer 1: Foundation

**`profiles`** — User profile information (auto-created via trigger)

| Column | Type | Constraints | Default |
|--------|------|-------------|---------|
| `id` | uuid | PK | — |
| `email` | text | Nullable | — |
| `full_name` | text | Nullable | — |
| `avatar_url` | text | Nullable | — |
| `created_at` | timestamptz | Nullable | `now()` |

**`user_roles`** — Role-based access control

| Column | Type | Constraints | Default |
|--------|------|-------------|---------|
| `id` | uuid | PK | — |
| `role` | text | Nullable | `'user'` |
| `created_at` | timestamptz | Nullable | `now()` |

#### Layer 2: Bot Management

**`bots`** — Core bot entities

| Column | Type | Constraints | Default |
|--------|------|-------------|---------|
| `id` | uuid | PK | `gen_random_uuid()` |
| `user_id` | uuid | NOT NULL | — |
| `name` | text | NOT NULL | — |
| `template_type` | text | NOT NULL | — |
| `is_active` | boolean | Nullable | `true` |
| `created_at` | timestamptz | Nullable | `now()` |

**`bot_configs`** — Bot configuration and appearance

| Column | Type | Constraints | Default |
|--------|------|-------------|---------|
| `bot_id` | uuid | PK, FK → bots | — |
| `welcome_message` | text | Nullable | `'Hello! How can I help you?'` |
| `personality` | text | Nullable | `'professional'` |
| `primary_color` | text | Nullable | `'#000000'` |

**`bot_allowed_domains`** — Domain whitelist for widget embedding

| Column | Type | Constraints | Default |
|--------|------|-------------|---------|
| `id` | uuid | PK | `gen_random_uuid()` |
| `bot_id` | uuid | NOT NULL, FK → bots | — |
| `domain` | text | NOT NULL | — |
| `created_at` | timestamptz | NOT NULL | `now()` |

#### Layer 3: Document Pipeline

**`documents`** — Uploaded document metadata

| Column | Type | Constraints | Default |
|--------|------|-------------|---------|
| `id` | uuid | PK | `gen_random_uuid()` |
| `bot_id` | uuid | NOT NULL, FK → bots | — |
| `filename` | text | NOT NULL | — |
| `file_path` | text | NOT NULL | — |
| `status` | text | Nullable | `'pending'` |
| `created_at` | timestamptz | Nullable | `now()` |

**`embeddings`** — Vector embeddings for semantic search

| Column | Type | Constraints | Default |
|--------|------|-------------|---------|
| `id` | uuid | PK | `gen_random_uuid()` |
| `document_id` | uuid | NOT NULL, FK → documents | — |
| `content` | text | NOT NULL | — |
| `embedding` | vector | Nullable | — |
| `metadata` | jsonb | Nullable | — |

#### Layer 4: RAG System

**`conversations`** — Chat session records

| Column | Type | Constraints | Default |
|--------|------|-------------|---------|
| `id` | uuid | PK | `gen_random_uuid()` |
| `bot_id` | uuid | NOT NULL, FK → bots | — |
| `visitor_id` | uuid | Nullable | — |
| `started_at` | timestamptz | Nullable | `now()` |

**`messages`** — Individual chat messages

| Column | Type | Constraints | Default |
|--------|------|-------------|---------|
| `id` | uuid | PK | `gen_random_uuid()` |
| `conversation_id` | uuid | NOT NULL, FK → conversations | — |
| `role` | text | NOT NULL | — |
| `content` | text | NOT NULL | — |
| `created_at` | timestamptz | Nullable | `now()` |

#### Layer 5: Advanced Features

**`human_handoffs`** — Escalation records

| Column | Type | Constraints | Default |
|--------|------|-------------|---------|
| `id` | uuid | PK | `gen_random_uuid()` |
| `conversation_id` | uuid | NOT NULL, FK → conversations | — |
| `reason` | text | Nullable | — |
| `status` | text | Nullable | `'pending'` |
| `created_at` | timestamptz | Nullable | `now()` |

#### Entity Relationships

```
profiles ──(1:1)── user_roles
    │
    └──(1:N via user_id)── bots
                             │
                ┌────────────┼────────────────┐
                │            │                │
           bot_configs   bot_allowed     documents
           (1:1)         _domains (1:N)      │(1:N)
                                              │
                                         embeddings
                                           (1:N)
                             │
                        conversations
                          (1:N) │
                    ┌───────────┤
                    │           │
                messages    human_handoffs
                 (1:N)        (1:N)
```

### 5.3 Edge Functions Inventory

| # | Function Name | Endpoint | Method | Auth Required | Description |
|---|---------------|----------|--------|---------------|-------------|
| 1 | `create-bot` | `/functions/v1/create-bot` | POST | Yes (JWT) | Creates a new bot with config |
| 2 | `delete-bot` | `/functions/v1/delete-bot` | POST | Yes (JWT) | Deletes bot and cascades |
| 3 | `list-bots` | `/functions/v1/list-bots` | POST | Yes (JWT) | Fetches user's bots |
| 4 | `upload-document` | `/functions/v1/upload-document` | POST | Yes (JWT) | Uploads file to storage |
| 5 | `process-document` | `/functions/v1/process-document` | POST | Yes (JWT) | Chunks + embeds document |
| 6 | `chat-response` | `/functions/v1/chat-response` | POST | No (public) | RAG pipeline: embed → search → generate |

**Shared Module:**
- `_shared/cors.ts` — CORS headers (`Access-Control-Allow-Origin: *`, header whitelist)

### 5.4 External Integrations

| Integration | Provider | Purpose | Authentication |
|-------------|----------|---------|----------------|
| **Embedding API** | Lovable AI Gateway | Convert text to vector embeddings (`text-embedding-3-small`) | `LOVABLE_API_KEY` (auto-provisioned) |
| **Chat Completion API** | Lovable AI Gateway | Generate context-aware AI responses (`google/gemini-3-flash-preview`) | `LOVABLE_API_KEY` (auto-provisioned) |
| **PDF Text Extraction** | Lovable AI Gateway | OCR and text extraction from PDF documents (`google/gemini-pro`) | `LOVABLE_API_KEY` (auto-provisioned) |
| **Authentication** | Supabase Auth | User registration, login, session management (email/password) | Supabase Anon Key |
| **File Storage** | Supabase Storage | Document file storage (`bot-documents` bucket, private) | Supabase Anon Key + RLS |
| **Database** | Supabase PostgreSQL | Persistent data storage with RLS + pgvector | Supabase Anon Key + RLS |

---

## 6. Interface Requirements

### 6.1 User Interfaces

The application consists of **10 distinct screens/pages**, organized across public-facing and authenticated dashboard views:

#### 6.1.1 Public Pages

| # | Page | Route | Component | Description |
|---|------|-------|-----------|-------------|
| 1 | **Landing Page** | `/` | `src/pages/Index.tsx` | Marketing page with Hero section, Features overview, CTA, and Footer. Introduces AgentForge's value proposition and directs users to sign up. |
| 2 | **Authentication** | `/auth` | `src/pages/Auth.tsx` | Combined login/signup form with email/password fields. Supports registration, sign-in, and password reset flows. Redirects to Dashboard on success. |

#### 6.1.2 Dashboard Pages (Authenticated)

All dashboard pages share a common layout (`DashboardLayout`) with:
- **Header** (`DashboardHeader`) — User avatar, notifications dropdown, sign-out button.
- **Sidebar** (`DashboardSidebar`) — Navigation links to all dashboard sections.
- **Content Area** — Page-specific content rendered within the layout.

| # | Page | Route | Component | Key Features |
|---|------|-------|-----------|--------------|
| 3 | **Dashboard Home** | `/dashboard` | `Dashboard.tsx` | Overview with `StatsCard` components showing bot count, document count, conversation metrics. Quick-access bot cards. |
| 4 | **Bots List** | `/dashboard/bots` | `Bots.tsx` | Grid of `BotCard` components. `CreateBotDialog` for new bot creation (template selection). Empty state for new users (`EmptyState`). |
| 5 | **Bot Settings** | `/dashboard/bots/:id/settings` | `BotSettings.tsx` | `BotConfigForm` (name, welcome message, personality, color). `BotAvatarUploader`. `DomainWhitelist` management. `EmbedCodeGenerator` with copy button. `BotInfoCard` with metadata. |
| 6 | **Bot Documents** | `/dashboard/bots/:id/documents` | `BotDocuments.tsx` | `DocumentUploader` (drag-and-drop file upload). `DocumentList` (status badges, delete action). Supported formats: PDF, TXT, MD. |
| 7 | **Bot Preview** | `/dashboard/bots/:id/preview` | `BotPreview.tsx` | Live `ChatWidget` preview with `BotPreviewConfig` sidebar. Real-time configuration changes reflected in widget appearance. |
| 8 | **Analytics** | `/dashboard/analytics` | `Analytics.tsx` | Charts and metrics for bot performance. Conversation volume, response times, document usage statistics. |
| 9 | **Handoffs** | `/dashboard/handoffs` | `Handoffs.tsx` | Queue of escalated conversations. Status management (pending → in_progress → resolved). Conversation transcript viewer. |
| 10 | **Settings** | `/dashboard/settings` | `Settings.tsx` | `ProfileCard` (name, email, avatar). `NotificationsCard` (preferences). `AppearanceCard` (theme toggle). `DangerZoneCard` (account deletion). |

#### 6.1.3 Error Page

| # | Page | Route | Component | Description |
|---|------|-------|-----------|-------------|
| 11 | **404 Not Found** | `*` | `NotFound.tsx` | Displayed for unmatched routes. Provides navigation back to home. |

### 6.2 API Interfaces

All API communication occurs via Supabase Edge Functions. Below are the request/response formats for each function:

#### 6.2.1 `create-bot`

```
POST /functions/v1/create-bot
Authorization: Bearer <JWT>
Content-Type: application/json

Request Body:
{
  "name": "My Support Bot",          // string, required
  "template_type": "support",        // string, required (one of 8 template IDs)
  "personality": "professional"      // string, optional (default: "professional")
}

Success Response (200):
{
  "id": "uuid",
  "user_id": "uuid",
  "name": "My Support Bot",
  "template_type": "support",
  "is_active": true,
  "created_at": "2026-02-14T00:00:00Z"
}

Error Response (400):
{ "error": "Error message" }
```

#### 6.2.2 `delete-bot`

```
POST /functions/v1/delete-bot
Authorization: Bearer <JWT>
Content-Type: application/json

Request Body:
{ "botId": "uuid" }                  // string (UUID), required

Success Response (200):
{ "message": "Bot deleted successfully" }

Error Response (400):
{ "error": "Error message" }
```

#### 6.2.3 `list-bots`

```
POST /functions/v1/list-bots
Authorization: Bearer <JWT>

Success Response (200):
[
  {
    "id": "uuid",
    "name": "My Bot",
    "template_type": "support",
    "is_active": true,
    "created_at": "2026-02-14T00:00:00Z",
    "bot_configs": {
      "welcome_message": "Hello!",
      "personality": "professional",
      "primary_color": "#2563eb"
    }
  }
]
```

#### 6.2.4 `upload-document`

```
POST /functions/v1/upload-document
Authorization: Bearer <JWT>
Content-Type: multipart/form-data

Form Fields:
  file: <binary file>                // File, required (PDF/TXT/MD)
  botId: "uuid"                      // string (UUID), required

Success Response (200):
{
  "id": "uuid",
  "bot_id": "uuid",
  "filename": "manual.pdf",
  "file_path": "user_id/bot_id/random.pdf",
  "status": "pending",
  "created_at": "2026-02-14T00:00:00Z"
}
```

#### 6.2.5 `process-document`

```
POST /functions/v1/process-document
Authorization: Bearer <JWT>
Content-Type: application/json

Request Body:
{ "document_id": "uuid" }           // string (UUID), required

Success Response (200):
{
  "message": "Processing complete",
  "chunks": 15                       // number of chunks generated
}

Error Response (400):
{ "error": "Document not found" }
```

#### 6.2.6 `chat-response`

```
POST /functions/v1/chat-response
Content-Type: application/json
(No JWT required — public endpoint)

Request Body:
{
  "bot_id": "uuid",                  // string (UUID), required
  "query": "What is your return policy?",  // string, required (max 5000 chars)
  "conversation_id": "uuid"          // string (UUID), optional (null for first message)
}

Success Response (200):
{
  "answer": "Based on our documents, the return policy is...",
  "conversation_id": "uuid"          // new or existing conversation ID
}

Error Responses:
  400: { "error": "Invalid bot_id format" }
  400: { "error": "Query is required" }
  400: { "error": "Query too long (max 5000 chars)" }
  402: { "error": "AI credits exhausted. Please add funds to your workspace." }
  403: { "error": "Domain not allowed" }
  429: { "error": "Rate limit exceeded. Please try again later." }
```

### 6.3 Hardware Interfaces

**Not Applicable.** AgentForge is a cloud-hosted SaaS application with no direct hardware interfaces. All hardware dependencies are abstracted by the hosting providers (Lovable Cloud for frontend, Supabase for backend).

### 6.4 Software Interfaces

| # | Interface | Protocol | Data Format | Purpose |
|---|-----------|----------|-------------|---------|
| 1 | **Supabase PostgreSQL** | PostgreSQL wire protocol (via JS SDK) | JSON (via PostgREST) | CRUD operations on all tables |
| 2 | **Supabase Auth** | HTTPS (REST API via JS SDK) | JSON | User authentication and session management |
| 3 | **Supabase Storage** | HTTPS (REST API via JS SDK) | Binary (multipart upload) / JSON (metadata) | Document file storage and retrieval |
| 4 | **Supabase Edge Functions** | HTTPS | JSON | Serverless backend logic execution |
| 5 | **Lovable AI Gateway — Embeddings** | HTTPS (OpenAI-compatible) | JSON | Vector embedding generation |
| 6 | **Lovable AI Gateway — Chat** | HTTPS (OpenAI-compatible) | JSON | LLM chat completion |
| 7 | **pgvector Extension** | SQL (via RPC) | vector type | Cosine similarity search via `match_documents` |
| 8 | **Deno Runtime** | Native | TypeScript/JavaScript | Edge Function execution environment |

---

## 7. Validation and Verification Criteria

This section defines how each category of requirements will be validated to confirm the system meets its specification.

### 7.1 Functional Requirement Validation

| Requirement Group | Test Method | Acceptance Criteria |
|-------------------|-------------|---------------------|
| **Auth (FR-001–003)** | Manual testing | User can register, login, logout, reset password. Profile auto-created via trigger. Session persists across page reloads. |
| **Bot CRUD (FR-004–007)** | Manual + Edge Function invocation | Bot created with correct template and config defaults. Edit persists. Delete cascades all related data. Toggle reflects in widget behavior. |
| **Document Pipeline (FR-008–012)** | Manual upload + DB verification | File stored in `bot-documents` bucket. Document record status transitions: `pending` → `ready`. Embeddings inserted in `embeddings` table. Deletion removes file + DB records. |
| **RAG Chat (FR-013–018)** | End-to-end chat testing | Query returns contextually relevant answer from uploaded documents. Conversation persisted with correct `conversation_id`. Multi-turn context maintained. |
| **Security (FR-019–023)** | CORS + domain block testing | Requests from non-whitelisted domains receive 403. Invalid UUIDs receive 400. Queries > 5000 chars rejected. |

### 7.2 Non-Functional Requirement Validation

| NFR | Validation Method | Pass Criteria |
|-----|-------------------|---------------|
| **NFR-001 (Performance)** | Response time measurement | Chat response < 5s (p95); vector search < 200ms |
| **NFR-002 (Security)** | RLS policy audit; penetration testing | No cross-user data leakage; all tables have RLS enabled |
| **NFR-003 (Scalability)** | Load testing (simulated) | 100 concurrent bots per user without degradation |
| **NFR-004 (Usability)** | Cross-browser testing | Functional on Chrome, Firefox, Safari, Edge; responsive on mobile (320px+) |
| **NFR-005 (Reliability)** | Error injection testing | ErrorBoundary catches crashes; API errors return structured JSON |
| **NFR-006 (Maintainability)** | Code review; TypeScript strict mode | Zero `any` type usage in business logic; all components < 200 lines |
| **NFR-007 (Availability)** | Uptime monitoring | 99.9% aligned with Supabase SLA |

### 7.3 Traceability Matrix

Every functional requirement (FR-001 to FR-023) and non-functional requirement (NFR-001 to NFR-007) is assigned a unique identifier enabling forward traceability to:
- **Design documents** (SAD, ERD, component diagrams)
- **Test cases** (manual or automated)
- **Source code** (specific files and Edge Functions referenced in each requirement)

A full traceability matrix will be maintained as a separate artifact (`docs/TraceabilityMatrix.md`) as the project evolves.

---

## 8. Future Enhancements

The following features are planned for future versions of AgentForge, as documented in the project roadmap (`MASTER_PLAN.md`):

### 8.1 v2.0 — Intelligence Upgrade

| Feature | Description | Priority | Effort |
|---------|-------------|----------|--------|
| **Streaming Responses (SSE)** | Real-time token-by-token response delivery via Server-Sent Events for improved perceived latency. | Medium | 1–2 days |
| **Multi-Model Support** | Allow bot owners to select from multiple LLM providers: Groq (LLaMA 3.1), OpenAI (GPT-4o-mini), Anthropic (Claude 3.5 Sonnet). | High | 2–3 days |
| **Smart Text Chunking** | Replace basic character splitting with recursive text splitter that respects paragraph/sentence boundaries (separators: `\n\n` → `\n` → `. ` → ` `). | High | 3–4 hours |
| **Source Citations** | Display source document references alongside AI responses with filename, chunk content, and similarity score in a collapsible UI. | Medium | 1 day |

### 8.2 v3.0 — Agentic Capabilities

| Feature | Description | Priority | Effort |
|---------|-------------|----------|--------|
| **Function Calling (Tool Use)** | Enable bots to call external APIs (e.g., check order status, book appointments) via LLM tool-calling with a `bot_tools` table for endpoint configuration. | Critical | 4–5 days |
| **URL Scraping & Web Crawling** | Allow bots to ingest knowledge from web URLs (Cheerio + Readability) in addition to file uploads. | High | 2–3 days |
| **Automated Handoff Triggers** | Auto-escalate conversations based on negative sentiment analysis, keyword detection ("speak to human", "refund"), or low retrieval confidence (similarity < 0.6). | High | 2–3 days |

### 8.3 v4.0 — Enterprise Features

| Feature | Description | Priority | Effort |
|---------|-------------|----------|--------|
| **Conversation History UI** | Admin-facing page to browse, search, filter, and export conversation transcripts grouped by bot. | Medium | 2 days |
| **Widget Theme Variations** | Five pre-built widget themes: Classic, Dark, Minimal, Rounded, Professional. | Medium | 1 day |
| **Team Collaboration / RBAC** | Multi-user workspaces with role-based access control (admin, editor, viewer). | Low | 3–5 days |
| **Voice Interface** | Speech-to-text input and text-to-speech output for the chat widget. | Low | 3–4 days |
| **Mobile SDK** | Native iOS/Android SDKs for embedding the chat widget in mobile applications. | Low | 5+ days |

---

## 9. Appendices

### 9.1 Glossary

| Term | Definition |
|------|------------|
| AgentForge | The no-code AI chatbot platform described in this document. |
| Bot | A configured AI chatbot instance created by a Bot Owner. |
| Bot Owner | An authenticated user who creates and manages bots on the platform. |
| Chunk | A segment of document text (≈1000 characters) stored with its vector embedding for retrieval. |
| Context Window | The relevant document chunks retrieved via vector search and injected into the LLM prompt. |
| Embedding | A high-dimensional vector representation of text for semantic comparison. |
| Edge Function | A serverless function running on Deno, deployed via Supabase. |
| Handoff | An escalation of a conversation from the AI bot to a human agent. |
| Knowledge Base | The collection of uploaded documents and their embeddings associated with a bot. |
| RAG | Retrieval-Augmented Generation — the core AI architecture used by AgentForge. |
| RLS | Row-Level Security — database-level access control enforced by PostgreSQL policies. |
| Visitor | An unauthenticated end-user interacting with a deployed chatbot widget. |
| Widget | The embeddable chat interface deployed on external websites via JavaScript snippet. |

### 9.2 Revision History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | February 14, 2026 | AgentForge Development Team | Initial SRS document — complete specification for v1.0 |

### 9.3 Approval Signatures

| Role | Name | Signature | Date |
|------|------|-----------|------|
| Project Lead | _________________ | _________________ | __________ |
| Technical Reviewer | _________________ | _________________ | __________ |
| Faculty Advisor | _________________ | _________________ | __________ |

---

*This document was prepared in compliance with IEEE 830-1998 standards, adapted for modern SaaS architecture. All technical specifications are derived from the actual AgentForge codebase, database schema, and Edge Function implementations.*

---

**End of Document**
