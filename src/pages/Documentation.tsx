import { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Printer, FileText } from "lucide-react";
import { TableOfContents } from "@/components/docs/TableOfContents";
import { SRSDocument } from "@/components/docs/SRSDocument";
import { UseCaseDiagram } from "@/components/docs/UseCaseDiagram";
import { DFDLevel0 } from "@/components/docs/DFDLevel0";
import { DFDLevel1 } from "@/components/docs/DFDLevel1";
import { ERDiagram } from "@/components/docs/ERDiagram";
import { SequenceDiagrams } from "@/components/docs/SequenceDiagrams";

export default function Documentation() {
  const [activeSection, setActiveSection] = useState("srs");

  const handlePrint = () => {
    window.print();
  };

  const renderSection = () => {
    switch (activeSection) {
      case "srs":
        return <SRSDocument />;
      case "usecase":
        return <UseCaseDiagram />;
      case "dfd0":
        return <DFDLevel0 />;
      case "dfd1":
        return <DFDLevel1 />;
      case "er":
        return <ERDiagram />;
      case "sequence":
        return <SequenceDiagrams />;
      default:
        return <SRSDocument />;
    }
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
              <h1 className="text-xl font-bold flex items-center gap-2">
                <FileText className="h-5 w-5" />
                AgentForge Documentation
              </h1>
              <p className="text-sm text-muted-foreground">Software Engineering Documentation</p>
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
      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar - Table of Contents */}
          <aside className="lg:w-64 lg:flex-shrink-0 no-print">
            <div className="lg:sticky lg:top-24 p-4 bg-card rounded-lg border">
              <TableOfContents
                activeSection={activeSection}
                onSectionChange={setActiveSection}
              />
            </div>
          </aside>

          {/* Main Content Area */}
          <main className="flex-1 min-w-0">
            {renderSection()}
          </main>
        </div>

        {/* Footer */}
        <footer className="pt-8 mt-8 border-t text-center text-sm text-muted-foreground no-print">
          <p>AgentForge - MCA Final Year Project 2025</p>
          <p className="mt-1">Build in Public | Professional Software Engineering Documentation</p>
        </footer>
      </div>
    </div>
  );
}
