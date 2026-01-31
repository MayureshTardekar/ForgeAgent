import { cn } from "@/lib/utils";

interface TableOfContentsProps {
  activeSection: string;
  onSectionChange: (section: string) => void;
}

const sections = [
  { id: "srs", label: "Software Requirements Specification", number: 1 },
  { id: "usecase", label: "Use Case Diagram", number: 2 },
  { id: "dfd0", label: "DFD Level 0 (Context)", number: 3 },
  { id: "dfd1", label: "DFD Level 1 (Detailed)", number: 4 },
  { id: "er", label: "Entity Relationship Diagram", number: 5 },
  { id: "sequence", label: "Sequence Diagrams", number: 6 },
];

export function TableOfContents({ activeSection, onSectionChange }: TableOfContentsProps) {
  return (
    <nav className="space-y-1">
      <h3 className="font-semibold text-sm mb-3 text-muted-foreground uppercase tracking-wider">
        Table of Contents
      </h3>
      {sections.map((section) => (
        <button
          key={section.id}
          onClick={() => onSectionChange(section.id)}
          className={cn(
            "w-full flex items-center gap-3 px-3 py-2 text-sm rounded-lg transition-colors text-left",
            activeSection === section.id
              ? "bg-primary text-primary-foreground"
              : "hover:bg-muted text-muted-foreground hover:text-foreground"
          )}
        >
          <span
            className={cn(
              "flex items-center justify-center h-6 w-6 rounded-full text-xs font-bold",
              activeSection === section.id
                ? "bg-primary-foreground text-primary"
                : "bg-muted-foreground/20 text-muted-foreground"
            )}
          >
            {section.number}
          </span>
          <span className="truncate">{section.label}</span>
        </button>
      ))}
    </nav>
  );
}
