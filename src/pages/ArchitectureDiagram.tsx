import { SystemOverview } from "@/components/architecture/SystemOverview";
import { UserFlow } from "@/components/architecture/UserFlow";
import { DocumentPipeline } from "@/components/architecture/DocumentPipeline";
import { RAGFlow } from "@/components/architecture/RAGFlow";
import { WidgetArchitecture } from "@/components/architecture/WidgetArchitecture";
import { DatabaseSchema } from "@/components/architecture/DatabaseSchema";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Printer, Download, ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";

export default function ArchitectureDiagram() {
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-card/80 backdrop-blur-sm border-b no-print">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link to="/">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back
              </Button>
            </Link>
            <div>
              <h1 className="text-xl font-bold">AgentForge</h1>
              <p className="text-sm text-muted-foreground">System Architecture</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="secondary">MCA Final Year Project</Badge>
            <Button variant="outline" size="sm" onClick={handlePrint}>
              <Printer className="h-4 w-4 mr-2" />
              Print
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8 space-y-12">
        {/* Title Section */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold mb-4">AgentForge</h1>
          <p className="text-xl text-muted-foreground mb-6">
            AI-Powered Customer Support Chatbot Builder
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            <Badge className="bg-frontend text-frontend-foreground">React + Tailwind</Badge>
            <Badge className="bg-backend text-backend-foreground">Supabase + pgvector</Badge>
            <Badge className="bg-ai-layer text-ai-layer-foreground">OpenAI / Lovable AI</Badge>
            <Badge className="bg-storage text-storage-foreground">Edge Functions</Badge>
          </div>
        </div>

        {/* Legend */}
        <div className="flex flex-wrap justify-center gap-4 pb-8 border-b no-print">
          <div className="flex items-center gap-2">
            <div className="h-4 w-4 rounded bg-frontend"></div>
            <span className="text-sm">Frontend</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="h-4 w-4 rounded bg-backend"></div>
            <span className="text-sm">Backend</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="h-4 w-4 rounded bg-ai-layer"></div>
            <span className="text-sm">AI Layer</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="h-4 w-4 rounded bg-storage"></div>
            <span className="text-sm">Storage</span>
          </div>
        </div>

        {/* Sections */}
        <SystemOverview />
        <UserFlow />
        <DocumentPipeline />
        <RAGFlow />
        <WidgetArchitecture />
        <DatabaseSchema />

        {/* Footer */}
        <footer className="pt-8 border-t text-center text-sm text-muted-foreground">
          <p>AgentForge - MCA Final Year Project 2025</p>
          <p className="mt-1">Built with React, Supabase, and AI</p>
        </footer>
      </main>
    </div>
  );
}
