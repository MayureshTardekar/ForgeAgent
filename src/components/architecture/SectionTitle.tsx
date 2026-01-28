import { cn } from "@/lib/utils";

interface SectionTitleProps {
  number: number;
  title: string;
  subtitle?: string;
  className?: string;
}

export function SectionTitle({ number, title, subtitle, className }: SectionTitleProps) {
  return (
    <div className={cn("mb-6", className)}>
      <div className="flex items-center gap-3 mb-1">
        <span className="flex items-center justify-center h-8 w-8 rounded-full bg-primary text-primary-foreground text-sm font-bold">
          {number}
        </span>
        <h2 className="text-xl font-bold text-foreground">{title}</h2>
      </div>
      {subtitle && (
        <p className="text-sm text-muted-foreground ml-11">{subtitle}</p>
      )}
    </div>
  );
}
