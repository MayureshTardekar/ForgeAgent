import { Button } from '@/components/ui/button';
import { Bot, Minus, X } from 'lucide-react';

interface ChatWidgetHeaderProps {
  botName: string;
  onMinimize?: () => void;
  onClose?: () => void;
  primaryColor?: string;
  themed?: boolean;
}

export function ChatWidgetHeader({ botName, onMinimize, onClose, primaryColor, themed }: ChatWidgetHeaderProps) {
  return (
    <div
      className={`flex items-center justify-between p-4 rounded-t-[var(--wt-radius,0.75rem)] shadow-sm ${themed ? 'wt-header' : 'bg-primary text-primary-foreground'}`}
      style={!themed && primaryColor ? { backgroundColor: primaryColor } : undefined}
    >
      <div className="flex items-center gap-2">
        <div className="bg-white/20 p-1.5 rounded-full backdrop-blur-sm">
          <Bot className="h-4 w-4" />
        </div>
        <span className="font-semibold text-sm tracking-wide">{botName}</span>
      </div>

      <div className="flex items-center gap-1">
        {onMinimize && (
          <Button
            variant="ghost"
            size="icon"
            className="h-6 w-6 hover:bg-white/20 text-inherit"
            onClick={onMinimize}
          >
            <Minus className="h-4 w-4" />
          </Button>
        )}
        {onClose && (
          <Button
            variant="ghost"
            size="icon"
            className="h-6 w-6 hover:bg-white/20 text-inherit"
            onClick={onClose}
          >
            <X className="h-4 w-4" />
          </Button>
        )}
      </div>
    </div>
  );
}
