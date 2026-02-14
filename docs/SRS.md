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
