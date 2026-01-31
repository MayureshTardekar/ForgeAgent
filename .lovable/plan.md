

# Phase 1: Clean Slate + Professional Documentation

## Overview

This plan covers **Phase 1** of the Build in Public approach - deleting old architecture code and creating professional software engineering documentation for AgentForge.

---

## Part A: Code Cleanup

### Files to Delete

| File | Reason |
|------|--------|
| `src/components/architecture/DatabaseSchema.tsx` | Old diagram component |
| `src/components/architecture/DiagramBox.tsx` | Old diagram component |
| `src/components/architecture/DocumentPipeline.tsx` | Old diagram component |
| `src/components/architecture/FlowArrow.tsx` | Old diagram component |
| `src/components/architecture/RAGFlow.tsx` | Old diagram component |
| `src/components/architecture/SectionTitle.tsx` | Old diagram component |
| `src/components/architecture/SystemOverview.tsx` | Old diagram component |
| `src/components/architecture/UnifiedSystemDiagram.tsx` | Old diagram component |
| `src/components/architecture/UserFlow.tsx` | Old diagram component |
| `src/components/architecture/WidgetArchitecture.tsx` | Old diagram component |
| `src/pages/ArchitectureDiagram.tsx` | Old page |
| `src/pages/ProjectDiagrams.tsx` | Old page (484 lines) |

### Files to Modify

**App.tsx** - Remove old routes:
- Remove `/architecture` route
- Remove `/diagrams` route
- Remove imports for deleted pages

**Index.tsx** - Update landing page:
- Remove link to `/architecture`
- Add link to new `/docs` page
- Keep feature cards (useful for project showcase)

### Files to Keep (Unchanged)

- `tailwind.config.ts` - Keep custom colors (frontend, backend, ai-layer, storage)
- `src/index.css` - Keep CSS variables and print styles
- `src/components/NavLink.tsx` - Utility component

---

## Part B: Professional Documentation

### New File Structure

```text
src/
├── pages/
│   ├── Index.tsx (modified)
│   ├── NotFound.tsx (unchanged)
│   └── Documentation.tsx (NEW - main docs page)
└── components/
    └── docs/
        ├── SRSDocument.tsx (NEW)
        ├── UseCaseDiagram.tsx (NEW)
        ├── DFDLevel0.tsx (NEW)
        ├── DFDLevel1.tsx (NEW)
        ├── ERDiagram.tsx (NEW)
        ├── SequenceDiagrams.tsx (NEW)
        └── TableOfContents.tsx (NEW)
```

---

## Part C: Documentation Content

### 1. Software Requirements Specification (SRS)

**Functional Requirements (FR):**
| ID | Requirement | Priority |
|----|-------------|----------|
| FR-01 | User Registration & Authentication (Email, Google OAuth) | High |
| FR-02 | Bot CRUD Operations (Create, Read, Update, Delete) | High |
| FR-03 | Document Upload & Processing (PDF, TXT, DOCX, URL) | High |
| FR-04 | RAG-based Chat Response Generation | High |
| FR-05 | Embeddable Widget Code Generation | High |
| FR-06 | Multi-language Support (Auto-detection) | Medium |
| FR-07 | Human Handoff on Sentiment Detection | Medium |
| FR-08 | Analytics Dashboard (Conversations, Satisfaction) | Medium |
| FR-09 | Bot Template Selection (8 types) | Medium |
| FR-10 | Domain Whitelisting for Widget | Low |

**Non-Functional Requirements (NFR):**
| ID | Requirement | Metric |
|----|-------------|--------|
| NFR-01 | Response Time | < 2 seconds |
| NFR-02 | Uptime | 99.9% availability |
| NFR-03 | Security | RLS for multi-tenancy |
| NFR-04 | Scalability | 1000+ concurrent users |
| NFR-05 | Browser Support | Chrome, Firefox, Safari, Edge |

### 2. Use Case Diagram

**Actors:**
- Bot Owner (Primary)
- Website Visitor (Secondary)
- System Admin (Optional)

**Use Cases:**
- Register/Login
- Create Bot
- Configure Bot Settings
- Upload Documents
- Get Embed Code
- View Analytics
- Chat with Bot
- Request Human Support

### 3. Data Flow Diagrams

**DFD Level 0 (Context Diagram):**
- External Entities: Bot Owner, Website Visitor
- Single Process: AgentForge System
- Data Flows: Login, Bot Config, Documents, Chat Messages, Responses

**DFD Level 1:**
- P1: Authentication Process
- P2: Bot Management Process
- P3: Document Processing
- P4: Chat/RAG Process
- P5: Analytics Process
- Data Stores: D1-Users, D2-Bots, D3-Documents, D4-Embeddings, D5-Conversations

### 4. ER Diagram

**Entities & Relationships:**
```text
users (1) ──────< (N) bots
bots (1) ──────< (N) documents
bots (1) ──────< (N) conversations
documents (1) ──────< (N) embeddings
conversations (1) ──────< (N) messages
bots (1) ──────< (1) bot_configs
conversations (1) ──────< (0..1) human_handoffs
```

**Key Tables:**
- `users` - id, email, created_at
- `bots` - id, user_id, name, template_type, is_active
- `documents` - id, bot_id, filename, file_path, status
- `embeddings` - id, document_id, content, embedding (vector 1536)
- `conversations` - id, bot_id, visitor_id, started_at
- `messages` - id, conversation_id, role, content, created_at

### 5. Sequence Diagrams

**RAG Chat Flow:**
```text
Visitor → Widget: Send Message
Widget → Edge Function: POST /chat
Edge Function → Embedding API: Generate Query Vector
Embedding API → Edge Function: Return Vector
Edge Function → pgvector: Similarity Search
pgvector → Edge Function: Top-K Documents
Edge Function → LLM: Generate Response with Context
LLM → Edge Function: AI Response
Edge Function → Widget: Return Answer
Widget → Visitor: Display Response
```

**Human Handoff Flow:**
```text
Widget → Edge Function: Message with low sentiment
Edge Function → Sentiment Analyzer: Check frustration
Sentiment Analyzer → Edge Function: Score < threshold
Edge Function → Database: Create handoff record
Edge Function → Widget: Handoff initiated
Widget → Visitor: "Connecting to human agent..."
```

---

## Technical Implementation

### Documentation Page Features

1. **Table of Contents** - Clickable navigation
2. **Print-friendly** - Uses existing `@media print` styles
3. **Tabs/Accordion** - Switch between SRS, UML diagrams
4. **ASCII Art Diagrams** - Professional monospace diagrams (like existing ProjectDiagrams.tsx)
5. **Export Ready** - Can be copied for project report

### Route Structure

```text
/          → Index (Landing page with project overview)
/docs      → Documentation (SRS + All UML Diagrams)
```

---

## Summary of Changes

| Action | Count |
|--------|-------|
| Files to Delete | 12 |
| Files to Create | 8 |
| Files to Modify | 2 |
| Total Components | 7 new doc components |

### Deliverables

After Phase 1 completion:
1. Clean codebase with no old architecture code
2. Professional SRS document with 10+ requirements
3. Use Case Diagram (standard UML notation)
4. DFD Level 0 & Level 1
5. ER Diagram with cardinality
6. Sequence Diagrams (RAG flow, Human Handoff)
7. Printable documentation page at `/docs`

