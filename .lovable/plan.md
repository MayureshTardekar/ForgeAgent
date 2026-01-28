

## Single System Design Diagram for AgentForge

I'll replace the current multi-section architecture page with a **single unified diagram** that shows the complete system design in one view - ideal for explaining to your project guide.

---

### Diagram Layout (Single Page View)

```text
┌─────────────────────────────────────────────────────────────────────────────────┐
│                           AgentForge - System Design                             │
│                     AI-Powered Customer Support Chatbot Builder                  │
├─────────────────────────────────────────────────────────────────────────────────┤
│                                                                                  │
│  ┌─────────────────┐                              ┌─────────────────────────┐   │
│  │   BOT OWNER     │                              │   WEBSITE VISITOR       │   │
│  │   (Admin)       │                              │   (End User)            │   │
│  └────────┬────────┘                              └───────────┬─────────────┘   │
│           │                                                   │                  │
│           ▼                                                   ▼                  │
│  ┌─────────────────────────────────────────────────────────────────────────┐    │
│  │                         FRONTEND LAYER (React)                           │    │
│  │  ┌─────────────────┐    ┌─────────────────┐    ┌─────────────────────┐  │    │
│  │  │ Admin Dashboard │    │  Auth UI        │    │  Chat Widget (JS)   │  │    │
│  │  │ - Bot CRUD      │    │  - Login/Signup │    │  - Embeddable       │  │    │
│  │  │ - Doc Upload    │    │  - OAuth        │    │  - <script> tag     │  │    │
│  │  │ - Analytics     │    │                 │    │  - Real-time chat   │  │    │
│  │  └─────────────────┘    └─────────────────┘    └─────────────────────┘  │    │
│  └───────────────────────────────┬──────────────────────────────────────────┘    │
│                                  │ API Calls                                     │
│                                  ▼                                               │
│  ┌─────────────────────────────────────────────────────────────────────────┐    │
│  │                      BACKEND LAYER (Supabase)                            │    │
│  │                                                                          │    │
│  │  ┌──────────────┐   ┌──────────────┐   ┌──────────────┐                 │    │
│  │  │ Auth + RLS   │   │ Edge         │   │ Storage      │                 │    │
│  │  │              │   │ Functions    │   │ (Documents)  │                 │    │
│  │  │ Multi-tenant │   │ - /chat      │   │ PDF, TXT,    │                 │    │
│  │  │ Security     │   │ - /embed     │   │ URLs         │                 │    │
│  │  │              │   │ - /process   │   │              │                 │    │
│  │  └──────────────┘   └──────┬───────┘   └──────────────┘                 │    │
│  │                            │                                             │    │
│  │         ┌──────────────────┴───────────────────┐                        │    │
│  │         │      PostgreSQL + pgvector           │                        │    │
│  │         │  ┌────────┐ ┌────────┐ ┌──────────┐  │                        │    │
│  │         │  │ users  │ │ bots   │ │documents │  │                        │    │
│  │         │  └────────┘ └────────┘ └──────────┘  │                        │    │
│  │         │  ┌────────────────┐ ┌─────────────┐  │                        │    │
│  │         │  │ embeddings     │ │conversations│  │                        │    │
│  │         │  │ (vector 1536)  │ │             │  │                        │    │
│  │         │  └────────────────┘ └─────────────┘  │                        │    │
│  │         └──────────────────────────────────────┘                        │    │
│  └──────────────────────────────────┬───────────────────────────────────────┘    │
│                                     │ AI API Calls                               │
│                                     ▼                                            │
│  ┌─────────────────────────────────────────────────────────────────────────┐    │
│  │                         AI LAYER (LLM + Embeddings)                      │    │
│  │                                                                          │    │
│  │  ┌───────────────────┐    ┌───────────────────┐    ┌─────────────────┐  │    │
│  │  │ Embedding Model   │    │ Vector Search     │    │ LLM (GPT-4o)    │  │    │
│  │  │ text-embedding-   │ →  │ Cosine Similarity │ →  │ Response        │  │    │
│  │  │ 3-small           │    │ Top-K Retrieval   │    │ Generation      │  │    │
│  │  └───────────────────┘    └───────────────────┘    └─────────────────┘  │    │
│  │                                                                          │    │
│  │                    RAG Pipeline (Query → Context → Answer)               │    │
│  └─────────────────────────────────────────────────────────────────────────┘    │
│                                                                                  │
└─────────────────────────────────────────────────────────────────────────────────┘
```

---

### What Will Be Shown

**Single Card with 4 Horizontal Layers:**

1. **Users Layer (Top)**
   - Bot Owner icon (left) - creates bots, uploads docs
   - Website Visitor icon (right) - chats with bot

2. **Frontend Layer (Blue)**
   - Admin Dashboard, Auth UI, Embeddable Widget
   - All in one horizontal row

3. **Backend Layer (Green)**
   - Supabase Auth, Edge Functions, Storage
   - Database tables shown as connected sub-boxes (users, bots, documents, embeddings, conversations)

4. **AI Layer (Purple)**
   - Embedding Model → Vector Search → LLM
   - Shows the RAG pipeline flow

**Connecting Arrows:**
- Animated arrows between layers showing data flow
- Labels: "API Calls", "AI Requests", "Responses"

---

### Changes to Make

| File | Action |
|------|--------|
| `src/components/architecture/UnifiedSystemDiagram.tsx` | Create - Single comprehensive diagram component |
| `src/pages/ArchitectureDiagram.tsx` | Modify - Replace 6 sections with single unified diagram |
| Remove imports | Remove unused section components from the page |

---

### Technical Details

**Component Structure:**
- One main `UnifiedSystemDiagram` component
- Uses existing `DiagramBox` and `FlowArrow` components
- CSS Grid layout for precise positioning
- Responsive: stacks vertically on mobile, full diagram on desktop/projector

**Styling:**
- Same color scheme (Blue=Frontend, Green=Backend, Purple=AI, Orange=Storage)
- Clean white card background
- Animated flow arrows between layers
- Tooltips on hover for detailed explanations
- Print-friendly for documentation

