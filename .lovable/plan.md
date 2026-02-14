

# SRS Document for AgentForge -- Incremental Plan (10 Responses)

The SRS will be created as a professional `docs/SRS.md` file in the project, built incrementally across 10 responses so every section gets proper attention.

---

## Delivery Schedule (10 Parts)

### Response 1 (10%) -- Title Page + Table of Contents + Section 1: Introduction
- Document title, version, date, author
- Table of contents (full structure preview)
- 1.1 Purpose
- 1.2 Scope
- 1.3 Definitions, Acronyms, Abbreviations (RAG, RLS, pgvector, SSE, LLM, etc.)
- 1.4 References (IEEE 830 standard, Supabase docs, etc.)
- 1.5 Overview of document

### Response 2 (20%) -- Section 2: Overall Description
- 2.1 Product Perspective (where AgentForge fits in the market)
- 2.2 Product Functions (high-level summary of all features)
- 2.3 User Classes and Characteristics (Bot Owner, End User/Visitor, Admin)
- 2.4 Operating Environment (Browser, Supabase, Deno Edge Functions)
- 2.5 Design and Implementation Constraints
- 2.6 Assumptions and Dependencies

### Response 3 (30%) -- Section 3.1: Functional Requirements (Auth + Bot CRUD)
- FR-001: User Registration (email/password via Supabase Auth)
- FR-002: User Login / Logout
- FR-003: Profile Management
- FR-004: Create Bot (with 8 templates)
- FR-005: Edit Bot Configuration (welcome message, personality, color)
- FR-006: Delete Bot
- FR-007: Toggle Bot Active/Inactive

### Response 4 (40%) -- Section 3.2: Functional Requirements (Document Pipeline)
- FR-008: Upload Documents (PDF, TXT, MD)
- FR-009: Document Processing (chunking, embedding generation)
- FR-010: Document Status Tracking (pending/processing/ready/failed)
- FR-011: Delete Documents
- FR-012: Storage Management (Supabase Storage bucket)

### Response 5 (50%) -- Section 3.3: Functional Requirements (RAG Chat Engine)
- FR-013: Chat Widget (multi-turn conversations)
- FR-014: Query Embedding Generation
- FR-015: Vector Similarity Search (match_documents RPC, cosine similarity, 0.5 threshold)
- FR-016: Context-Aware AI Response (Gemini via Lovable AI Gateway)
- FR-017: Conversation Persistence (messages table)
- FR-018: Conversation ID Tracking

### Response 6 (60%) -- Section 3.4: Functional Requirements (Security + Embed + Handoffs)
- FR-019: Domain Whitelisting (bot_allowed_domains table)
- FR-020: Embed Code Generator (copy-paste JavaScript snippet)
- FR-021: Human Handoff Request (manual trigger)
- FR-022: Handoff Queue Management (pending/resolved status)
- FR-023: Input Validation (UUID regex, query length limits)

### Response 7 (70%) -- Section 4: Non-Functional Requirements
- NFR-001: Performance (response time targets)
- NFR-002: Security (RLS policies on all tables, CORS headers, domain whitelisting)
- NFR-003: Scalability (Supabase managed infrastructure)
- NFR-004: Usability (responsive UI, dark/light theme)
- NFR-005: Reliability (Error Boundary, graceful error handling)
- NFR-006: Maintainability (TypeScript, component-based architecture)
- NFR-007: Availability (99.9% Supabase SLA)

### Response 8 (80%) -- Section 5: System Architecture + Data Model
- 5.1 High-level architecture diagram description (React frontend, Supabase backend, Edge Functions, AI Gateway)
- 5.2 Database schema (all 8 tables with columns and relationships)
- 5.3 Edge Functions inventory (6 functions with endpoints)
- 5.4 External integrations (Lovable AI Gateway for embeddings + chat)

### Response 9 (90%) -- Section 6: Interface Requirements
- 6.1 User Interfaces (Landing page, Auth, Dashboard, Bot Settings, Documents, Chat Preview, Analytics, Handoffs, Settings)
- 6.2 API Interfaces (Edge Function request/response formats)
- 6.3 Hardware Interfaces (N/A -- cloud hosted)
- 6.4 Software Interfaces (Supabase, pgvector, Deno runtime)

### Response 10 (100%) -- Section 7-9: Appendices + Final Review
- Section 7: Validation and Verification Criteria
- Section 8: Future Enhancements (from MASTER_PLAN.md -- streaming, multi-model, function calling, URL scraping)
- Section 9: Appendices (glossary, revision history, approval signatures placeholder)
- Final review pass for consistency

---

## Technical Details

- **File location:** `docs/SRS.md`
- **Format:** IEEE 830-1998 compliant structure adapted for modern SaaS
- **Content source:** All data pulled from actual codebase -- real table schemas, real Edge Function logic, real component structure
- **Length estimate:** ~2500-3000 words total across all sections
- **Every requirement** will have a unique ID (FR-xxx, NFR-xxx) for traceability matrix later

## Why Incremental?
- Each section gets dedicated attention -- no hallucinated or generic content
- You can review and correct each part before moving forward
- The final document will be cohesive because each part builds on the previous

