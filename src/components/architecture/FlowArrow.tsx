import { cn } from "@/lib/utils";
import { ArrowRight, ArrowDown, ArrowUp, ArrowLeft } from "lucide-react";

interface FlowArrowProps {
  direction: "right" | "down" | "up" | "left";
  label?: string;
  className?: string;
  animated?: boolean;
}

export function FlowArrow({ direction, label, className, animated = true }: FlowArrowProps) {
  const ArrowIcon = {
    right: ArrowRight,
    down: ArrowDown,
    up: ArrowUp,
    left: ArrowLeft,
  }[direction];

  const animationClass = animated
    ? direction === "right" || direction === "left"
      ? "animate-flow-right"
      : "animate-flow-down"
    : "";

  return (
    <div
      className={cn(
        "flex items-center justify-center gap-1",
        direction === "down" || direction === "up" ? "flex-col" : "flex-row",
        className
      )}
    >
      {label && (
        <span className="text-[10px] text-muted-foreground font-medium whitespace-nowrap">
          {label}
        </span>
      )}
      <ArrowIcon
        className={cn("h-5 w-5 text-muted-foreground", animationClass)}
      />
    </div>
  );
}
