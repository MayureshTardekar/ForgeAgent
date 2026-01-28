import { DiagramBox } from "./DiagramBox";
import { FlowArrow } from "./FlowArrow";
import { SectionTitle } from "./SectionTitle";
import {
  Upload,
  FileText,
  Scissors,
  Binary,
  Database,
  Zap,
} from "lucide-react";

export function DocumentPipeline() {
  return (
    <div className="space-y-6">
      <SectionTitle
        number={3}
        title="Document Processing Pipeline"
        subtitle="How uploaded documents become searchable knowledge"
      />

      <div className="bg-card rounded-xl p-6 border shadow-sm">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4 items-center">
          {/* Step 1: Upload */}
          <div className="text-center">
            <DiagramBox
              title="Upload"
              subtitle="PDF, TXT, DOCX"
              icon={Upload}
              variant="frontend"
              tooltip="User uploads document through dashboard. Supported: PDF, TXT, DOCX, URLs"
            />
            <div className="mt-2 text-[10px] text-muted-foreground">
              Max 10MB per file
            </div>
          </div>

          <FlowArrow direction="right" className="hidden lg:flex" />

          {/* Step 2: Store */}
          <div className="text-center">
            <DiagramBox
              title="Store"
              subtitle="Supabase Storage"
              icon={FileText}
              variant="storage"
              tooltip="Raw file stored in Supabase Storage bucket for reference and reprocessing"
            />
            <div className="mt-2 text-[10px] text-muted-foreground">
              Secure file storage
            </div>
          </div>

          <FlowArrow direction="right" className="hidden lg:flex" />

          {/* Step 3: Parse */}
          <div className="text-center">
            <DiagramBox
              title="Parse"
              subtitle="Edge Function"
              icon={Zap}
              variant="backend"
              tooltip="Edge function extracts text content. Uses pdf-parse for PDFs, handles encoding for text files."
            />
            <div className="mt-2 text-[10px] text-muted-foreground">
              Extract raw text
            </div>
          </div>

          <FlowArrow direction="right" className="hidden lg:flex" />

          {/* Step 4: Chunk */}
          <div className="text-center">
            <DiagramBox
              title="Chunk"
              subtitle="500-1000 chars"
              icon={Scissors}
              variant="backend"
              tooltip="Text split into overlapping chunks (500-1000 chars with 100 char overlap) for optimal retrieval"
            />
            <div className="mt-2 text-[10px] text-muted-foreground">
              Semantic splitting
            </div>
          </div>

          <FlowArrow direction="right" className="hidden lg:flex" />

          {/* Step 5: Embed */}
          <div className="text-center">
            <DiagramBox
              title="Embed"
              subtitle="1536-dim vectors"
              icon={Binary}
              variant="ai"
              tooltip="Each chunk converted to 1536-dimensional vector using OpenAI's text-embedding-3-small model"
            />
            <div className="mt-2 text-[10px] text-muted-foreground">
              AI Gateway call
            </div>
          </div>

          <FlowArrow direction="right" className="hidden lg:flex" />

          {/* Step 6: Store Vectors */}
          <div className="text-center">
            <DiagramBox
              title="Vector DB"
              subtitle="pgvector"
              icon={Database}
              variant="backend"
              tooltip="Embeddings stored in PostgreSQL with pgvector extension. Indexed with IVFFlat for fast similarity search."
            />
            <div className="mt-2 text-[10px] text-muted-foreground">
              Ready for search
            </div>
          </div>
        </div>

        {/* Processing Stats */}
        <div className="mt-6 pt-4 border-t grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
          <div>
            <div className="text-2xl font-bold text-frontend">~2s</div>
            <div className="text-xs text-muted-foreground">Avg processing time</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-backend">500</div>
            <div className="text-xs text-muted-foreground">Chars per chunk</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-ai-layer">1536</div>
            <div className="text-xs text-muted-foreground">Vector dimensions</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-storage">100</div>
            <div className="text-xs text-muted-foreground">Chunk overlap</div>
          </div>
        </div>
      </div>
    </div>
  );
}
