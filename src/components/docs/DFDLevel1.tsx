import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function DFDLevel1() {
  return (
    <div className="space-y-6">
      <div className="text-center border-b pb-6">
        <h2 className="text-2xl font-bold mb-2">Data Flow Diagram - Level 1</h2>
        <p className="text-muted-foreground">Detailed process decomposition</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>DFD Level 1 - Process Decomposition</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="bg-muted/30 p-4 rounded-lg overflow-x-auto">
            <pre className="text-[10px] md:text-xs font-mono whitespace-pre leading-relaxed">
{`
┌─────────────┐                                                          ┌─────────────┐
│ Bot Owner   │                                                          │   Visitor   │
└──────┬──────┘                                                          └──────┬──────┘
       │                                                                        │
       │ Credentials                                                            │
       ▼                                                                        │
┌──────────────┐      Auth Token      ┌──────────────┐                         │
│              │─────────────────────►│              │                         │
│     P1       │                      │     D1       │                         │
│Authentication│◄─────────────────────│    Users     │                         │
│   Process    │   User Data          │              │                         │
│              │                      └──────────────┘                         │
└──────┬───────┘                                                               │
       │                                                                        │
       │ Session                                                                │
       ▼                                                                        │
┌──────────────┐      Bot Config      ┌──────────────┐                         │
│              │─────────────────────►│              │                         │
│     P2       │                      │     D2       │                         │
│     Bot      │◄─────────────────────│    Bots      │◄────────────────────────┤
│  Management  │    Bot Data          │              │    Bot ID               │
│              │                      └──────────────┘                         │
└──────┬───────┘                                                               │
       │                                                                        │
       │ Documents                                                              │
       ▼                                                                        │
┌──────────────┐      File Path       ┌──────────────┐                         │
│              │─────────────────────►│              │                         │
│     P3       │                      │     D3       │                         │
│  Document    │   Raw Text           │  Documents   │                         │
│  Processing  │◄─────────────────────│              │                         │
│              │                      └──────────────┘                         │
└──────┬───────┘                                                               │
       │                                                                        │
       │ Text Chunks                                                            │
       ▼                                                                        │
┌──────────────┐      Embeddings      ┌──────────────┐      Query Vector       │
│              │─────────────────────►│              │◄────────────────────────┤
│     P4       │                      │     D4       │                         │
│  Embedding   │  Vector Search       │  Embeddings  │     Similar Chunks      │
│  Generation  │◄─────────────────────│  (pgvector)  │─────────────────────────┤
│              │                      └──────────────┘                         │
└──────────────┘                                                               │
                                                                               │
                                                                               │
┌──────────────┐      Message Log     ┌──────────────┐      Chat Message      │
│              │─────────────────────►│              │◄────────────────────────┘
│     P5       │                      │     D5       │
│   Chat/RAG   │   Context + History  │Conversations │
│   Process    │◄─────────────────────│              │
│              │                      └──────────────┘
└──────┬───────┘
       │
       │ AI Response
       ▼
┌──────────────┐      Analytics       ┌──────────────┐
│              │─────────────────────►│              │
│     P6       │                      │     D6       │
│  Analytics   │◄─────────────────────│  Analytics   │
│   Process    │   Stats & Reports    │    Data      │
│              │                      └──────────────┘
└──────────────┘


═══════════════════════════════════════════════════════════════════════════════
                                    LEGEND
═══════════════════════════════════════════════════════════════════════════════

┌──────────────┐                    ┌──────────────┐
│     Pn       │  = Process         │     Dn       │  = Data Store
│  Process     │    (Circle)        │  Data Store  │    (Open Rectangle)
└──────────────┘                    └──────────────┘

    ────────►     = Data Flow           ────────    = Bidirectional Flow
                  (Arrow shows direction)
`}
            </pre>
          </div>
        </CardContent>
      </Card>

      {/* Process Descriptions */}
      <Card>
        <CardHeader>
          <CardTitle>Process Descriptions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
            <div className="p-4 border rounded-lg">
              <div className="font-semibold text-frontend mb-2">P1: Authentication</div>
              <p className="text-muted-foreground">Handles user registration, login via email/password or Google OAuth. Issues JWT tokens.</p>
            </div>
            <div className="p-4 border rounded-lg">
              <div className="font-semibold text-frontend mb-2">P2: Bot Management</div>
              <p className="text-muted-foreground">CRUD operations for bots. Manages bot configuration, templates, and settings.</p>
            </div>
            <div className="p-4 border rounded-lg">
              <div className="font-semibold text-backend mb-2">P3: Document Processing</div>
              <p className="text-muted-foreground">Parses uploaded files (PDF, TXT, DOCX), extracts text, and splits into chunks.</p>
            </div>
            <div className="p-4 border rounded-lg">
              <div className="font-semibold text-ai-layer mb-2">P4: Embedding Generation</div>
              <p className="text-muted-foreground">Converts text chunks to 1536-dim vectors using OpenAI embedding model.</p>
            </div>
            <div className="p-4 border rounded-lg">
              <div className="font-semibold text-ai-layer mb-2">P5: Chat/RAG Process</div>
              <p className="text-muted-foreground">Handles chat flow: query embedding → vector search → LLM response generation.</p>
            </div>
            <div className="p-4 border rounded-lg">
              <div className="font-semibold text-storage mb-2">P6: Analytics</div>
              <p className="text-muted-foreground">Aggregates conversation data, calculates metrics, generates reports.</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Data Store Descriptions */}
      <Card>
        <CardHeader>
          <CardTitle>Data Store Descriptions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
            <div className="p-4 border rounded-lg bg-muted/20">
              <div className="font-mono font-semibold mb-1">D1: Users</div>
              <p className="text-muted-foreground">User accounts, auth tokens, profile data</p>
            </div>
            <div className="p-4 border rounded-lg bg-muted/20">
              <div className="font-mono font-semibold mb-1">D2: Bots</div>
              <p className="text-muted-foreground">Bot configurations, templates, settings</p>
            </div>
            <div className="p-4 border rounded-lg bg-muted/20">
              <div className="font-mono font-semibold mb-1">D3: Documents</div>
              <p className="text-muted-foreground">Uploaded files metadata, storage paths</p>
            </div>
            <div className="p-4 border rounded-lg bg-muted/20">
              <div className="font-mono font-semibold mb-1">D4: Embeddings</div>
              <p className="text-muted-foreground">Vector embeddings (pgvector), text chunks</p>
            </div>
            <div className="p-4 border rounded-lg bg-muted/20">
              <div className="font-mono font-semibold mb-1">D5: Conversations</div>
              <p className="text-muted-foreground">Chat history, messages, visitor sessions</p>
            </div>
            <div className="p-4 border rounded-lg bg-muted/20">
              <div className="font-mono font-semibold mb-1">D6: Analytics</div>
              <p className="text-muted-foreground">Aggregated metrics, satisfaction scores</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
