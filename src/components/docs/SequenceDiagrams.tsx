import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export function SequenceDiagrams() {
  return (
    <div className="space-y-6">
      <div className="text-center border-b pb-6">
        <h2 className="text-2xl font-bold mb-2">Sequence Diagrams</h2>
        <p className="text-muted-foreground">Object interactions over time for key workflows</p>
      </div>

      <Tabs defaultValue="rag" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="rag">RAG Chat Flow</TabsTrigger>
          <TabsTrigger value="handoff">Human Handoff</TabsTrigger>
          <TabsTrigger value="document">Document Upload</TabsTrigger>
        </TabsList>

        {/* RAG Chat Flow */}
        <TabsContent value="rag">
          <Card>
            <CardHeader>
              <CardTitle>Sequence Diagram: RAG-based Chat Response</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="bg-muted/30 p-4 rounded-lg overflow-x-auto">
                <pre className="text-[10px] md:text-xs font-mono whitespace-pre leading-relaxed">
{`
┌────────┐      ┌────────┐      ┌────────────┐      ┌────────────┐      ┌────────┐      ┌─────┐
│Visitor │      │ Widget │      │Edge Function│     │Embedding API│     │pgvector │      │ LLM │
└───┬────┘      └───┬────┘      └─────┬──────┘      └─────┬──────┘      └───┬────┘      └──┬──┘
    │               │                 │                   │                 │              │
    │  Type Message │                 │                   │                 │              │
    │──────────────►│                 │                   │                 │              │
    │               │                 │                   │                 │              │
    │               │ POST /chat      │                   │                 │              │
    │               │ {message, botId}│                   │                 │              │
    │               │────────────────►│                   │                 │              │
    │               │                 │                   │                 │              │
    │               │                 │ Generate Query    │                 │              │
    │               │                 │ Embedding         │                 │              │
    │               │                 │──────────────────►│                 │              │
    │               │                 │                   │                 │              │
    │               │                 │   Query Vector    │                 │              │
    │               │                 │   [1536 dims]     │                 │              │
    │               │                 │◄──────────────────│                 │              │
    │               │                 │                   │                 │              │
    │               │                 │ Similarity Search                   │              │
    │               │                 │ (cosine distance)                   │              │
    │               │                 │────────────────────────────────────►│              │
    │               │                 │                                     │              │
    │               │                 │     Top-K Relevant Chunks           │              │
    │               │                 │     (with metadata)                 │              │
    │               │                 │◄────────────────────────────────────│              │
    │               │                 │                                     │              │
    │               │                 │                                     │              │
    │               │                 │ Generate Response with Context      │              │
    │               │                 │ {system_prompt, context, query}     │              │
    │               │                 │────────────────────────────────────────────────────►
    │               │                 │                                     │              │
    │               │                 │                    AI-Generated Response           │
    │               │                 │◄───────────────────────────────────────────────────│
    │               │                 │                                     │              │
    │               │  JSON Response  │                   │                 │              │
    │               │  {answer, sources}                  │                 │              │
    │               │◄────────────────│                   │                 │              │
    │               │                 │                   │                 │              │
    │ Display Answer│                 │                   │                 │              │
    │◄──────────────│                 │                   │                 │              │
    │               │                 │                   │                 │              │
┌───┴────┐      ┌───┴────┐      ┌─────┴──────┐      ┌─────┴──────┐      ┌───┴────┐      ┌──┴──┐
│Visitor │      │ Widget │      │Edge Function│     │Embedding API│     │pgvector │      │ LLM │
└────────┘      └────────┘      └────────────┘      └────────────┘      └────────┘      └─────┘
`}
                </pre>
              </div>
              <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div className="p-3 border rounded-lg">
                  <strong className="text-frontend">Key Points:</strong>
                  <ul className="list-disc list-inside text-muted-foreground mt-1">
                    <li>Query is converted to embedding vector</li>
                    <li>Vector similarity search finds relevant chunks</li>
                    <li>Context + query sent to LLM</li>
                  </ul>
                </div>
                <div className="p-3 border rounded-lg">
                  <strong className="text-ai-layer">Performance:</strong>
                  <ul className="list-disc list-inside text-muted-foreground mt-1">
                    <li>Embedding: ~100ms</li>
                    <li>Vector search: ~50ms</li>
                    <li>LLM response: ~1-2s</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Human Handoff */}
        <TabsContent value="handoff">
          <Card>
            <CardHeader>
              <CardTitle>Sequence Diagram: Human Handoff Flow</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="bg-muted/30 p-4 rounded-lg overflow-x-auto">
                <pre className="text-[10px] md:text-xs font-mono whitespace-pre leading-relaxed">
{`
┌────────┐      ┌────────┐      ┌────────────┐      ┌───────────┐      ┌──────────┐      ┌───────┐
│Visitor │      │ Widget │      │Edge Function│     │ Sentiment │      │ Database │      │ Agent │
└───┬────┘      └───┬────┘      └─────┬──────┘      └─────┬─────┘      └────┬─────┘      └───┬───┘
    │               │                 │                   │                 │               │
    │ "I'm so       │                 │                   │                 │               │
    │ frustrated!"  │                 │                   │                 │               │
    │──────────────►│                 │                   │                 │               │
    │               │                 │                   │                 │               │
    │               │ POST /chat      │                   │                 │               │
    │               │────────────────►│                   │                 │               │
    │               │                 │                   │                 │               │
    │               │                 │ Analyze Sentiment │                 │               │
    │               │                 │──────────────────►│                 │               │
    │               │                 │                   │                 │               │
    │               │                 │  Score: 0.2       │                 │               │
    │               │                 │  (negative)       │                 │               │
    │               │                 │◄──────────────────│                 │               │
    │               │                 │                   │                 │               │
    │               │                 │   ┌─────────────────────────────┐   │               │
    │               │                 │   │ if score < 0.3 (threshold)  │   │               │
    │               │                 │   │   → trigger handoff         │   │               │
    │               │                 │   └─────────────────────────────┘   │               │
    │               │                 │                   │                 │               │
    │               │                 │ Create Handoff Record              │               │
    │               │                 │────────────────────────────────────►│               │
    │               │                 │                   │                 │               │
    │               │                 │              Handoff ID             │               │
    │               │                 │◄────────────────────────────────────│               │
    │               │                 │                   │                 │               │
    │               │                 │                   │    Notify       │               │
    │               │                 │                   │    Available    │               │
    │               │                 │                   │    Agents       │               │
    │               │                 │────────────────────────────────────────────────────►│
    │               │                 │                   │                 │               │
    │               │ {handoff: true} │                   │                 │               │
    │               │◄────────────────│                   │                 │               │
    │               │                 │                   │                 │               │
    │ "Connecting   │                 │                   │                 │               │
    │  to agent..." │                 │                   │                 │               │
    │◄──────────────│                 │                   │                 │               │
    │               │                 │                   │                 │               │
    │               │                 │                   │                 │  Agent Claims │
    │               │                 │                   │                 │◄──────────────│
    │               │                 │                   │                 │               │
    │               │ Live Chat with Agent                │                 │               │
    │◄──────────────────────────────────────────────────────────────────────────────────────│
    │               │                 │                   │                 │               │
┌───┴────┐      ┌───┴────┐      ┌─────┴──────┐      ┌─────┴─────┐      ┌────┴─────┐      ┌───┴───┐
│Visitor │      │ Widget │      │Edge Function│     │ Sentiment │      │ Database │      │ Agent │
└────────┘      └────────┘      └────────────┘      └───────────┘      └──────────┘      └───────┘
`}
                </pre>
              </div>
              <div className="mt-4 p-3 border rounded-lg text-sm">
                <strong className="text-storage">Trigger Conditions:</strong>
                <ul className="list-disc list-inside text-muted-foreground mt-1">
                  <li>Sentiment score below threshold (0.3)</li>
                  <li>Multiple failed responses (3+ "I don't know")</li>
                  <li>User explicitly requests human support</li>
                  <li>Keywords: "speak to human", "real person", "agent"</li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Document Upload */}
        <TabsContent value="document">
          <Card>
            <CardHeader>
              <CardTitle>Sequence Diagram: Document Processing Pipeline</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="bg-muted/30 p-4 rounded-lg overflow-x-auto">
                <pre className="text-[10px] md:text-xs font-mono whitespace-pre leading-relaxed">
{`
┌─────────┐      ┌───────────┐      ┌─────────┐      ┌────────────┐      ┌────────────┐      ┌────────┐
│Bot Owner│      │ Dashboard │      │ Storage │      │Edge Function│     │Embedding API│     │pgvector│
└────┬────┘      └─────┬─────┘      └────┬────┘      └─────┬──────┘      └─────┬──────┘      └───┬────┘
     │                 │                 │                 │                   │                 │
     │ Upload PDF      │                 │                 │                   │                 │
     │────────────────►│                 │                 │                   │                 │
     │                 │                 │                 │                   │                 │
     │                 │ Upload to       │                 │                   │                 │
     │                 │ Supabase Storage│                 │                   │                 │
     │                 │────────────────►│                 │                   │                 │
     │                 │                 │                 │                   │                 │
     │                 │  File URL       │                 │                   │                 │
     │                 │◄────────────────│                 │                   │                 │
     │                 │                 │                 │                   │                 │
     │                 │ Trigger Processing               │                   │                 │
     │                 │ POST /process-document           │                   │                 │
     │                 │─────────────────────────────────►│                   │                 │
     │                 │                 │                 │                   │                 │
     │ "Processing..." │                 │                 │                   │                 │
     │◄────────────────│                 │                 │                   │                 │
     │                 │                 │                 │                   │                 │
     │                 │                 │ Download File   │                   │                 │
     │                 │                 │◄────────────────│                   │                 │
     │                 │                 │                 │                   │                 │
     │                 │                 │   File Content  │                   │                 │
     │                 │                 │────────────────►│                   │                 │
     │                 │                 │                 │                   │                 │
     │                 │                 │                 │   ┌────────────────────────────┐   │
     │                 │                 │                 │   │ Parse PDF → Extract Text   │   │
     │                 │                 │                 │   │ Split into chunks (500ch)  │   │
     │                 │                 │                 │   │ with 100ch overlap         │   │
     │                 │                 │                 │   └────────────────────────────┘   │
     │                 │                 │                 │                   │                 │
     │                 │                 │                 │ Generate Embeddings               │
     │                 │                 │                 │ (batch of chunks)                 │
     │                 │                 │                 │──────────────────►│                 │
     │                 │                 │                 │                   │                 │
     │                 │                 │                 │ Vector Array      │                 │
     │                 │                 │                 │ [1536] per chunk  │                 │
     │                 │                 │                 │◄──────────────────│                 │
     │                 │                 │                 │                   │                 │
     │                 │                 │                 │ Store Embeddings                   │
     │                 │                 │                 │ (INSERT with vector)               │
     │                 │                 │                 │─────────────────────────────────────►
     │                 │                 │                 │                   │                 │
     │                 │                 │                 │                   │      Success    │
     │                 │                 │                 │◄─────────────────────────────────────
     │                 │                 │                 │                   │                 │
     │                 │ {status: done}  │                 │                   │                 │
     │                 │◄─────────────────────────────────│                   │                 │
     │                 │                 │                 │                   │                 │
     │ "Ready!"        │                 │                 │                   │                 │
     │◄────────────────│                 │                 │                   │                 │
     │                 │                 │                 │                   │                 │
┌────┴────┐      ┌─────┴─────┐      ┌────┴────┐      ┌─────┴──────┐      ┌─────┴──────┐      ┌───┴────┐
│Bot Owner│      │ Dashboard │      │ Storage │      │Edge Function│     │Embedding API│     │pgvector│
└─────────┘      └───────────┘      └─────────┘      └────────────┘      └────────────┘      └────────┘
`}
                </pre>
              </div>
              <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                <div className="p-3 border rounded-lg">
                  <strong className="text-frontend">Supported Formats:</strong>
                  <ul className="list-disc list-inside text-muted-foreground mt-1">
                    <li>PDF (pdf-parse)</li>
                    <li>TXT (plain text)</li>
                    <li>DOCX (mammoth)</li>
                    <li>URLs (fetch + parse)</li>
                  </ul>
                </div>
                <div className="p-3 border rounded-lg">
                  <strong className="text-backend">Chunking Strategy:</strong>
                  <ul className="list-disc list-inside text-muted-foreground mt-1">
                    <li>Chunk size: 500 chars</li>
                    <li>Overlap: 100 chars</li>
                    <li>Sentence-aware splits</li>
                  </ul>
                </div>
                <div className="p-3 border rounded-lg">
                  <strong className="text-ai-layer">Embedding Model:</strong>
                  <ul className="list-disc list-inside text-muted-foreground mt-1">
                    <li>text-embedding-3-small</li>
                    <li>1536 dimensions</li>
                    <li>~$0.02 per 1M tokens</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
