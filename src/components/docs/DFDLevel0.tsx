import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function DFDLevel0() {
  return (
    <div className="space-y-6">
      <div className="text-center border-b pb-6">
        <h2 className="text-2xl font-bold mb-2">Data Flow Diagram - Level 0</h2>
        <p className="text-muted-foreground">Context Diagram showing system boundaries</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Context Diagram (DFD Level 0)</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="bg-muted/30 p-4 rounded-lg overflow-x-auto">
            <pre className="text-xs md:text-sm font-mono whitespace-pre leading-relaxed">
{`
                              ┌─────────────────────┐
                              │                     │
                              │      Bot Owner      │
                              │    (External Entity)│
                              │                     │
                              └──────────┬──────────┘
                                         │
                    ┌────────────────────┼────────────────────┐
                    │                    │                    │
                    ▼                    ▼                    │
            ┌───────────────┐    ┌───────────────┐           │
            │ Login/Signup  │    │ Bot Config    │           │
            │ Credentials   │    │ & Documents   │           │
            └───────┬───────┘    └───────┬───────┘           │
                    │                    │                    │
                    │                    │                    │
                    ▼                    ▼                    ▼
    ┌───────────────────────────────────────────────────────────────────┐
    │                                                                   │
    │                                                                   │
    │                         ┌───────────────┐                         │
    │                         │               │                         │
    │                         │  AgentForge   │                         │
    │                         │    System     │                         │
    │                         │     (P0)      │                         │
    │                         │               │                         │
    │                         └───────────────┘                         │
    │                                                                   │
    │                                                                   │
    └───────────────────────────────────────────────────────────────────┘
                    │                    │                    ▲
                    │                    │                    │
                    ▼                    ▼                    │
            ┌───────────────┐    ┌───────────────┐    ┌──────┴────────┐
            │ Dashboard &   │    │ AI Responses  │    │ Chat Messages │
            │ Analytics     │    │ to Queries    │    │   & Queries   │
            └───────┬───────┘    └───────┬───────┘    └───────┬───────┘
                    │                    │                    │
                    ▼                    │                    │
            ┌───────────────┐            │                    │
            │               │            ▼                    │
            │   Bot Owner   │     ┌─────────────────┐        │
            │               │     │                 │        │
            └───────────────┘     │ Website Visitor │◄───────┘
                                  │ (External Entity)│
                                  │                 │
                                  └─────────────────┘


    ═══════════════════════════════════════════════════════════════════
                                 LEGEND
    ═══════════════════════════════════════════════════════════════════

    ┌───────────────┐
    │ External      │     Rectangle = External Entity (Source/Sink)
    │ Entity        │
    └───────────────┘

        ───────►          Arrow = Data Flow (direction indicates flow)

    ┌───────────────┐
    │   Process     │     Rounded Rectangle / Circle = Process
    │     (P0)      │
    └───────────────┘
`}
            </pre>
          </div>
        </CardContent>
      </Card>

      {/* Data Flow Descriptions */}
      <Card>
        <CardHeader>
          <CardTitle>Data Flow Descriptions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-3">
              <h4 className="font-semibold text-frontend">Inbound Data Flows</h4>
              <div className="space-y-2 text-sm">
                <div className="p-3 border-l-4 border-frontend bg-frontend/5 rounded-r-lg">
                  <strong>DF-01: Login/Signup Credentials</strong>
                  <p className="text-muted-foreground">Email, password, OAuth tokens from Bot Owner</p>
                </div>
                <div className="p-3 border-l-4 border-frontend bg-frontend/5 rounded-r-lg">
                  <strong>DF-02: Bot Configuration</strong>
                  <p className="text-muted-foreground">Bot name, template, welcome message, settings</p>
                </div>
                <div className="p-3 border-l-4 border-frontend bg-frontend/5 rounded-r-lg">
                  <strong>DF-03: Documents</strong>
                  <p className="text-muted-foreground">PDF, TXT, DOCX files, URLs for training</p>
                </div>
                <div className="p-3 border-l-4 border-backend bg-backend/5 rounded-r-lg">
                  <strong>DF-04: Chat Messages</strong>
                  <p className="text-muted-foreground">User queries from Website Visitors via widget</p>
                </div>
              </div>
            </div>
            <div className="space-y-3">
              <h4 className="font-semibold text-ai-layer">Outbound Data Flows</h4>
              <div className="space-y-2 text-sm">
                <div className="p-3 border-l-4 border-ai-layer bg-ai-layer/5 rounded-r-lg">
                  <strong>DF-05: Dashboard & Analytics</strong>
                  <p className="text-muted-foreground">Conversation stats, satisfaction scores to Bot Owner</p>
                </div>
                <div className="p-3 border-l-4 border-ai-layer bg-ai-layer/5 rounded-r-lg">
                  <strong>DF-06: Embed Code</strong>
                  <p className="text-muted-foreground">JavaScript snippet for website integration</p>
                </div>
                <div className="p-3 border-l-4 border-ai-layer bg-ai-layer/5 rounded-r-lg">
                  <strong>DF-07: AI Responses</strong>
                  <p className="text-muted-foreground">RAG-generated answers to Website Visitors</p>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
