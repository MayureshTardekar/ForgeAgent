import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function ERDiagram() {
  return (
    <div className="space-y-6">
      <div className="text-center border-b pb-6">
        <h2 className="text-2xl font-bold mb-2">Entity Relationship Diagram</h2>
        <p className="text-muted-foreground">Database schema with relationships and cardinality</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>ER Diagram - AgentForge Database</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="bg-muted/30 p-4 rounded-lg overflow-x-auto">
            <pre className="text-[10px] md:text-xs font-mono whitespace-pre leading-relaxed">
{`
┌─────────────────────────────────────────────────────────────────────────────────────┐
│                           AgentForge Database Schema                                 │
└─────────────────────────────────────────────────────────────────────────────────────┘

     ┌─────────────────────┐
     │       USERS         │
     ├─────────────────────┤
     │ PK id: UUID         │
     │    email: VARCHAR   │
     │    full_name: TEXT  │
     │    avatar_url: TEXT │
     │    created_at: TS   │
     └──────────┬──────────┘
                │
                │ 1
                │
                │
                ▼ N
     ┌─────────────────────┐              ┌─────────────────────┐
     │        BOTS         │              │    BOT_CONFIGS      │
     ├─────────────────────┤              ├─────────────────────┤
     │ PK id: UUID         │──────1:1────►│ PK id: UUID         │
     │ FK user_id: UUID    │              │ FK bot_id: UUID     │
     │    name: VARCHAR    │              │    theme_color: TEXT│
     │    template_type:   │              │    position: TEXT   │
     │      ENUM           │              │    welcome_msg: TEXT│
     │    is_active: BOOL  │              │    language: TEXT   │
     │    created_at: TS   │              │    domains: TEXT[]  │
     └──────────┬──────────┘              └─────────────────────┘
                │
                │ 1
       ┌────────┴────────┐
       │                 │
       ▼ N               ▼ N
┌─────────────────┐  ┌─────────────────────┐
│    DOCUMENTS    │  │   CONVERSATIONS     │
├─────────────────┤  ├─────────────────────┤
│ PK id: UUID     │  │ PK id: UUID         │
│ FK bot_id: UUID │  │ FK bot_id: UUID     │
│    filename:    │  │    visitor_id: TEXT │
│      VARCHAR    │  │    started_at: TS   │
│    file_path:   │  │    ended_at: TS     │
│      TEXT       │  │    satisfaction:    │
│    file_type:   │  │      INTEGER        │
│      VARCHAR    │  │    status: ENUM     │
│    status: ENUM │  └──────────┬──────────┘
│    created_at:  │             │
│      TS         │             │ 1
└────────┬────────┘             │
         │                      │
         │ 1               ┌────┴────┐
         │                 │         │
         ▼ N               ▼ N       ▼ 0..1
┌─────────────────┐  ┌───────────────────┐  ┌─────────────────────┐
│   EMBEDDINGS    │  │     MESSAGES      │  │   HUMAN_HANDOFFS    │
├─────────────────┤  ├───────────────────┤  ├─────────────────────┤
│ PK id: UUID     │  │ PK id: UUID       │  │ PK id: UUID         │
│ FK document_id: │  │ FK conversation_id│  │ FK conversation_id: │
│    UUID         │  │    UUID           │  │    UUID             │
│    content: TEXT│  │    role: ENUM     │  │    reason: TEXT     │
│    embedding:   │  │    content: TEXT  │  │    agent_email: TEXT│
│      VECTOR(1536)│ │    created_at: TS │  │    status: ENUM     │
│    metadata:    │  │    tokens: INT    │  │    created_at: TS   │
│      JSONB      │  │                   │  │    resolved_at: TS  │
│    created_at:  │  │                   │  │                     │
│      TS         │  │                   │  │                     │
└─────────────────┘  └───────────────────┘  └─────────────────────┘


═══════════════════════════════════════════════════════════════════════════════════════
                               RELATIONSHIP NOTATION
═══════════════════════════════════════════════════════════════════════════════════════

    ────1:1────►    One-to-One relationship
    ────1:N────►    One-to-Many relationship (1 on arrow side, N on pointed side)
    ────0..1───►    Zero or One (optional relationship)

    PK = Primary Key
    FK = Foreign Key
    TS = Timestamp
    ENUM = Enumerated type
`}
            </pre>
          </div>
        </CardContent>
      </Card>

      {/* Entity Descriptions */}
      <Card>
        <CardHeader>
          <CardTitle>Entity Descriptions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div className="space-y-3">
              <div className="p-4 border rounded-lg">
                <div className="font-semibold text-frontend mb-2">USERS</div>
                <p className="text-muted-foreground mb-2">Bot owners who create and manage chatbots</p>
                <div className="font-mono text-xs bg-muted/30 p-2 rounded">
                  users.id → bots.user_id (1:N)
                </div>
              </div>
              <div className="p-4 border rounded-lg">
                <div className="font-semibold text-frontend mb-2">BOTS</div>
                <p className="text-muted-foreground mb-2">Chatbot instances with configuration</p>
                <div className="font-mono text-xs bg-muted/30 p-2 rounded">
                  bots.id → documents.bot_id (1:N)<br/>
                  bots.id → conversations.bot_id (1:N)
                </div>
              </div>
              <div className="p-4 border rounded-lg">
                <div className="font-semibold text-backend mb-2">BOT_CONFIGS</div>
                <p className="text-muted-foreground mb-2">Extended configuration for each bot</p>
                <div className="font-mono text-xs bg-muted/30 p-2 rounded">
                  bots.id → bot_configs.bot_id (1:1)
                </div>
              </div>
              <div className="p-4 border rounded-lg">
                <div className="font-semibold text-storage mb-2">DOCUMENTS</div>
                <p className="text-muted-foreground mb-2">Uploaded training documents</p>
                <div className="font-mono text-xs bg-muted/30 p-2 rounded">
                  documents.id → embeddings.document_id (1:N)
                </div>
              </div>
            </div>
            <div className="space-y-3">
              <div className="p-4 border rounded-lg">
                <div className="font-semibold text-ai-layer mb-2">EMBEDDINGS</div>
                <p className="text-muted-foreground mb-2">Vector embeddings for semantic search</p>
                <div className="font-mono text-xs bg-muted/30 p-2 rounded">
                  Uses pgvector extension<br/>
                  1536-dimensional vectors
                </div>
              </div>
              <div className="p-4 border rounded-lg">
                <div className="font-semibold text-backend mb-2">CONVERSATIONS</div>
                <p className="text-muted-foreground mb-2">Chat sessions between visitors and bots</p>
                <div className="font-mono text-xs bg-muted/30 p-2 rounded">
                  conversations.id → messages.conversation_id (1:N)
                </div>
              </div>
              <div className="p-4 border rounded-lg">
                <div className="font-semibold text-backend mb-2">MESSAGES</div>
                <p className="text-muted-foreground mb-2">Individual chat messages</p>
                <div className="font-mono text-xs bg-muted/30 p-2 rounded">
                  role: 'user' | 'assistant' | 'system'
                </div>
              </div>
              <div className="p-4 border rounded-lg">
                <div className="font-semibold text-storage mb-2">HUMAN_HANDOFFS</div>
                <p className="text-muted-foreground mb-2">Escalation records when bot can't help</p>
                <div className="font-mono text-xs bg-muted/30 p-2 rounded">
                  conversations.id → human_handoffs (0..1)
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Enum Types */}
      <Card>
        <CardHeader>
          <CardTitle>Enumerated Types</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div className="p-4 border rounded-lg bg-muted/20">
              <div className="font-mono font-semibold mb-2">template_type</div>
              <ul className="list-disc list-inside text-muted-foreground">
                <li>customer_support</li>
                <li>sales</li>
                <li>technical_help</li>
                <li>onboarding</li>
                <li>faq</li>
                <li>lead_generation</li>
                <li>feedback</li>
                <li>custom</li>
              </ul>
            </div>
            <div className="p-4 border rounded-lg bg-muted/20">
              <div className="font-mono font-semibold mb-2">document_status</div>
              <ul className="list-disc list-inside text-muted-foreground">
                <li>pending</li>
                <li>processing</li>
                <li>completed</li>
                <li>failed</li>
              </ul>
            </div>
            <div className="p-4 border rounded-lg bg-muted/20">
              <div className="font-mono font-semibold mb-2">handoff_status</div>
              <ul className="list-disc list-inside text-muted-foreground">
                <li>pending</li>
                <li>assigned</li>
                <li>in_progress</li>
                <li>resolved</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
