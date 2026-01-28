import { DiagramBox } from "./DiagramBox";
import { FlowArrow } from "./FlowArrow";
import { SectionTitle } from "./SectionTitle";
import {
  MessageCircle,
  Binary,
  Search,
  FileText,
  Brain,
  Send,
  History,
} from "lucide-react";

export function RAGFlow() {
  return (
    <div className="space-y-6 print-break">
      <SectionTitle
        number={4}
        title="RAG (Retrieval Augmented Generation) Flow"
        subtitle="How the chatbot generates intelligent responses"
      />

      <div className="bg-card rounded-xl p-6 border shadow-sm">
        {/* Main RAG Flow */}
        <div className="relative">
          {/* Flow Steps */}
          <div className="grid grid-cols-1 lg:grid-cols-7 gap-4 items-start">
            {/* Step 1: User Question */}
            <div className="space-y-2">
              <div className="text-center text-xs font-semibold text-muted-foreground mb-2">
                1. INPUT
              </div>
              <DiagramBox
                title="User Query"
                subtitle="'How do I reset my password?'"
                icon={MessageCircle}
                variant="frontend"
                tooltip="Visitor types question in the chat widget on the website"
              />
            </div>

            <FlowArrow direction="right" className="hidden lg:flex self-center" />

            {/* Step 2: Embed Query */}
            <div className="space-y-2">
              <div className="text-center text-xs font-semibold text-muted-foreground mb-2">
                2. EMBED
              </div>
              <DiagramBox
                title="Query → Vector"
                subtitle="1536 dimensions"
                icon={Binary}
                variant="ai"
                tooltip="Question converted to embedding vector using same model as documents"
              />
            </div>

            <FlowArrow direction="right" className="hidden lg:flex self-center" />

            {/* Step 3: Vector Search */}
            <div className="space-y-2">
              <div className="text-center text-xs font-semibold text-muted-foreground mb-2">
                3. SEARCH
              </div>
              <DiagramBox
                title="Similarity Search"
                subtitle="Top 5 matches"
                icon={Search}
                variant="backend"
                tooltip="pgvector finds most similar document chunks using cosine similarity"
              />
            </div>

            <FlowArrow direction="right" className="hidden lg:flex self-center" />

            {/* Step 4: Context Retrieval */}
            <div className="space-y-2">
              <div className="text-center text-xs font-semibold text-muted-foreground mb-2">
                4. CONTEXT
              </div>
              <DiagramBox
                title="Retrieved Chunks"
                subtitle="Relevant docs"
                icon={FileText}
                variant="backend"
                tooltip="Top matching chunks retrieved with their original text content"
              />
            </div>

            <FlowArrow direction="right" className="hidden lg:flex self-center" />

            {/* Step 5: LLM Generation */}
            <div className="space-y-2">
              <div className="text-center text-xs font-semibold text-muted-foreground mb-2">
                5. GENERATE
              </div>
              <DiagramBox
                title="LLM Response"
                subtitle="GPT-4o-mini"
                icon={Brain}
                variant="ai"
                tooltip="LLM generates response using: System Prompt + Retrieved Context + Chat History + User Question"
              />
            </div>

            <FlowArrow direction="right" className="hidden lg:flex self-center" />

            {/* Step 6: Stream Response */}
            <div className="space-y-2">
              <div className="text-center text-xs font-semibold text-muted-foreground mb-2">
                6. RESPOND
              </div>
              <DiagramBox
                title="Stream Response"
                subtitle="Real-time typing"
                icon={Send}
                variant="frontend"
                tooltip="Response streamed back to widget with typing effect for better UX"
              />
            </div>
          </div>

          {/* Context Assembly Box */}
          <div className="mt-8 p-4 rounded-lg border-2 border-dashed border-ai-layer/30 bg-ai-layer-muted/50">
            <div className="text-sm font-semibold text-ai-layer mb-3 flex items-center gap-2">
              <Brain className="h-4 w-4" />
              LLM Prompt Assembly
            </div>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
              <div className="p-2 rounded bg-card border">
                <div className="font-semibold mb-1">System Prompt</div>
                <div className="text-muted-foreground">
                  "You are a helpful customer support agent for [Company]. Use only the provided context..."
                </div>
              </div>
              <div className="p-2 rounded bg-card border">
                <div className="font-semibold mb-1">Retrieved Context</div>
                <div className="text-muted-foreground">
                  [Chunk 1: Password reset instructions...]
                  [Chunk 2: Account settings page...]
                </div>
              </div>
              <div className="p-2 rounded bg-card border">
                <div className="font-semibold mb-1 flex items-center gap-1">
                  <History className="h-3 w-3" />
                  Chat History
                </div>
                <div className="text-muted-foreground">
                  Previous messages in the conversation for context continuity
                </div>
              </div>
              <div className="p-2 rounded bg-card border">
                <div className="font-semibold mb-1">User Question</div>
                <div className="text-muted-foreground">
                  "How do I reset my password?"
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Key Metrics */}
        <div className="mt-6 pt-4 border-t grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
          <div>
            <div className="text-2xl font-bold text-frontend">~1.5s</div>
            <div className="text-xs text-muted-foreground">Avg response time</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-backend">5</div>
            <div className="text-xs text-muted-foreground">Context chunks</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-ai-layer">8K</div>
            <div className="text-xs text-muted-foreground">Max tokens</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-storage">10</div>
            <div className="text-xs text-muted-foreground">History messages</div>
          </div>
        </div>
      </div>
    </div>
  );
}
