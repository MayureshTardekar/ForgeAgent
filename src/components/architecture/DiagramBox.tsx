import { cn } from "@/lib/utils";
import { LucideIcon } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface DiagramBoxProps {
  title: string;
  subtitle?: string;
  icon: LucideIcon;
  variant: "frontend" | "backend" | "ai" | "storage";
  tooltip?: string;
  className?: string;
  children?: React.ReactNode;
  small?: boolean;
}

const variantStyles = {
  frontend: "bg-frontend-muted border-frontend text-frontend hover:bg-frontend hover:text-frontend-foreground",
  backend: "bg-backend-muted border-backend text-backend hover:bg-backend hover:text-backend-foreground",
  ai: "bg-ai-layer-muted border-ai-layer text-ai-layer hover:bg-ai-layer hover:text-ai-layer-foreground",
  storage: "bg-storage-muted border-storage text-storage hover:bg-storage hover:text-storage-foreground",
};

export function DiagramBox({
  title,
  subtitle,
  icon: Icon,
  variant,
  tooltip,
  className,
  children,
  small = false,
}: DiagramBoxProps) {
  const content = (
    <div
      className={cn(
        "rounded-lg border-2 transition-all duration-300 cursor-pointer",
        small ? "p-3" : "p-4",
        variantStyles[variant],
        className
      )}
    >
      <div className="flex items-center gap-2">
        <Icon className={cn(small ? "h-4 w-4" : "h-5 w-5")} />
        <div>
          <h4 className={cn("font-semibold", small ? "text-xs" : "text-sm")}>{title}</h4>
          {subtitle && (
            <p className={cn("opacity-80", small ? "text-[10px]" : "text-xs")}>{subtitle}</p>
          )}
        </div>
      </div>
      {children}
    </div>
  );

  if (tooltip) {
    return (
      <Tooltip>
        <TooltipTrigger asChild>{content}</TooltipTrigger>
        <TooltipContent className="max-w-xs">
          <p className="text-sm">{tooltip}</p>
        </TooltipContent>
      </Tooltip>
    );
  }

  return content;
}
