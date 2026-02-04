import { Button } from '@/components/ui/button';
import { Bot, Minus, X } from 'lucide-react';

interface ChatWidgetHeaderProps {
  botName: string;
  onMinimize?: () => void;
  onClose?: () => void;
  primaryColor?: string;
}

export function ChatWidgetHeader({ botName, onMinimize, onClose, primaryColor }: ChatWidgetHeaderProps) {
  return (
    <div
      className="flex items-center justify-between p-4 rounded-t-lg bg-primary text-primary-foreground shadow-sm"
      style={primaryColor ? { backgroundColor: primaryColor } : undefined}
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
            className="h-6 w-6 text-white hover:bg-white/20 hover:text-white"
            onClick={onMinimize}
          >
            <Minus className="h-4 w-4" />
          </Button>
        )}
        {onClose && (
          <Button
            variant="ghost"
            size="icon"
            className="h-6 w-6 text-white hover:bg-white/20 hover:text-white"
            onClick={onClose}
          >
            <X className="h-4 w-4" />
          </Button>
        )}
      </div>
    </div>
  );
}
