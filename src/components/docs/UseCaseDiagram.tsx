import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function UseCaseDiagram() {
  return (
    <div className="space-y-6">
      <div className="text-center border-b pb-6">
        <h2 className="text-2xl font-bold mb-2">Use Case Diagram</h2>
        <p className="text-muted-foreground">Actor-System Interactions for AgentForge</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>UML Use Case Diagram</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="bg-muted/30 p-4 rounded-lg overflow-x-auto">
            <pre className="text-xs md:text-sm font-mono whitespace-pre leading-relaxed">
{`
┌─────────────────────────────────────────────────────────────────────────────────┐
│                              AgentForge System                                   │
│                                                                                  │
│   ┌──────────────────────────────────────────────────────────────────────────┐  │
│   │                                                                          │  │
│   │    ┌─────────────────┐         ┌─────────────────┐                      │  │
│   │    │   Register /    │         │   Create Bot    │                      │  │
│   │    │     Login       │         │                 │                      │  │
│   │    └────────┬────────┘         └────────┬────────┘                      │  │
│   │             │                           │                                │  │
│   │             │     ┌─────────────────────┤                                │  │
│   │             │     │                     │                                │  │
│   │             ▼     ▼                     ▼                                │  │
│   │    ┌─────────────────┐         ┌─────────────────┐                      │  │
│   │    │   Configure     │         │    Upload       │                      │  │
│   │    │   Bot Settings  │         │   Documents     │                      │  │
│   │    └────────┬────────┘         └────────┬────────┘                      │  │
│   │             │                           │                                │  │
│   │             │     ┌─────────────────────┘                                │  │
│   │             │     │                                                      │  │
│   │             ▼     ▼                                                      │  │
│   │    ┌─────────────────┐         ┌─────────────────┐                      │  │
│   │    │   Get Embed     │         │     View        │                      │  │
│   │    │     Code        │         │   Analytics     │                      │  │
│   │    └─────────────────┘         └─────────────────┘                      │  │
│   │                                                                          │  │
│   │    - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - │  │
│   │                                                                          │  │
│   │    ┌─────────────────┐         ┌─────────────────┐                      │  │
│   │    │   Chat with     │         │    Request      │                      │  │
│   │    │      Bot        │─────────│  Human Support  │                      │  │
│   │    └─────────────────┘         └─────────────────┘                      │  │
│   │           «extends»                                                      │  │
│   │                                                                          │  │
│   └──────────────────────────────────────────────────────────────────────────┘  │
│                                                                                  │
└─────────────────────────────────────────────────────────────────────────────────┘

    ┌───────┐                                                         ┌───────┐
    │ ☻     │                                                         │ ☻     │
    │/│\\   │  Bot Owner                                     Visitor  │/│\\   │
    │/ \\   │  (Primary Actor)                      (Secondary Actor) │/ \\   │
    └───────┘                                                         └───────┘
`}
            </pre>
          </div>
        </CardContent>
      </Card>

      {/* Use Case Descriptions */}
      <Card>
        <CardHeader>
          <CardTitle>Use Case Descriptions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-4">
              <h4 className="font-semibold text-frontend">Bot Owner Use Cases</h4>
              <div className="space-y-2 text-sm">
                <div className="p-3 border rounded-lg">
                  <strong>UC-01: Register/Login</strong>
                  <p className="text-muted-foreground">User creates account or logs in via Email/Google OAuth</p>
                </div>
                <div className="p-3 border rounded-lg">
                  <strong>UC-02: Create Bot</strong>
                  <p className="text-muted-foreground">Create new bot with name, template type, and welcome message</p>
                </div>
                <div className="p-3 border rounded-lg">
                  <strong>UC-03: Configure Bot Settings</strong>
                  <p className="text-muted-foreground">Modify bot personality, appearance, and behavior</p>
                </div>
                <div className="p-3 border rounded-lg">
                  <strong>UC-04: Upload Documents</strong>
                  <p className="text-muted-foreground">Upload PDF/TXT/DOCX files or URLs for RAG training</p>
                </div>
                <div className="p-3 border rounded-lg">
                  <strong>UC-05: Get Embed Code</strong>
                  <p className="text-muted-foreground">Generate script tag for website embedding</p>
                </div>
                <div className="p-3 border rounded-lg">
                  <strong>UC-06: View Analytics</strong>
                  <p className="text-muted-foreground">Monitor conversation metrics and satisfaction scores</p>
                </div>
              </div>
            </div>
            <div className="space-y-4">
              <h4 className="font-semibold text-backend">Website Visitor Use Cases</h4>
              <div className="space-y-2 text-sm">
                <div className="p-3 border rounded-lg">
                  <strong>UC-07: Chat with Bot</strong>
                  <p className="text-muted-foreground">Send messages and receive AI-generated responses</p>
                </div>
                <div className="p-3 border rounded-lg">
                  <strong>UC-08: Request Human Support</strong>
                  <p className="text-muted-foreground">Escalate to human agent when bot cannot help</p>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
