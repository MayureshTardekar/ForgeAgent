import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Bot, Minus, X } from 'lucide-react';

interface ChatWidgetHeaderProps {
  botName: string;
  onMinimize?: () => void;
  onClose?: () => void;
  primaryColor?: string;
  themed?: boolean;
  avatarUrl?: string;
  subtitle?: string;
  brandLabel?: string;
  brandUrl?: string;
}

export function ChatWidgetHeader({
  botName,
  onMinimize,
  onClose,
  primaryColor,
  themed,
  avatarUrl,
  subtitle = 'AI assistant',
  brandLabel = 'ForgeAgent.in',
  brandUrl = 'https://forgeagent.in',
}: ChatWidgetHeaderProps) {
  return (
    <div
      className={`flex items-center justify-between p-4 rounded-t-[var(--wt-radius,0.75rem)] shadow-sm ${themed ? 'wt-header' : 'bg-primary text-primary-foreground'}`}
      style={!themed && primaryColor ? { backgroundColor: primaryColor } : undefined}
    >
      <div className="flex min-w-0 items-center gap-2">
        <Avatar className="h-8 w-8 shrink-0 border border-white/20 bg-white/15">
          <AvatarImage src={avatarUrl} alt={botName} className="object-contain" />
          <AvatarFallback className="bg-white/20 text-inherit">
            <Bot className="h-4 w-4" />
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0">
          <span className="block truncate text-sm font-semibold tracking-wide">{botName}</span>
          <span className="flex min-w-0 items-center gap-1.5 text-[11px]">
            <span className="truncate opacity-75">{subtitle}</span>
            <a
              href={brandUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="shrink-0 font-medium text-inherit opacity-55 no-underline hover:opacity-90"
            >
              by {brandLabel}
            </a>
          </span>
        </div>
      </div>

      <div className="flex items-center gap-1">
          {onMinimize && (
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6 text-inherit hover:bg-white/20"
              onClick={onMinimize}
              title="Minimize"
            >
              <Minus className="h-4 w-4" />
            </Button>
          )}
          {onClose && (
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6 text-inherit hover:bg-white/20"
              onClick={onClose}
              title="Close"
            >
              <X className="h-4 w-4" />
            </Button>
          )}
      </div>
    </div>
  );
}
