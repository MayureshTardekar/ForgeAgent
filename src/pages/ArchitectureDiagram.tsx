import { UnifiedSystemDiagram } from "@/components/architecture/UnifiedSystemDiagram";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Printer, ArrowLeft } from "lucide-react";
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
      <main className="container mx-auto px-4 py-8">
        {/* Title Section */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-2">System Design Diagram</h1>
          <p className="text-muted-foreground">
            Complete architecture overview of AgentForge
          </p>
        </div>

        {/* Single Unified Diagram */}
        <UnifiedSystemDiagram />

        {/* Footer */}
        <footer className="pt-8 mt-8 border-t text-center text-sm text-muted-foreground">
          <p>AgentForge - MCA Final Year Project 2025</p>
          <p className="mt-1">Built with React, Supabase, and AI</p>
        </footer>
      </main>
    </div>
  );
}
