import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { linkifyBareUrls } from '@/lib/markdown';
import { cn } from '@/lib/utils';
import { UserCheck } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

interface ChatMessageProps {
  role: 'user' | 'assistant';
  content: string;
  timestamp?: string;
  themed?: boolean;
  citations?: Citation[];
  avatarUrl?: string;
  isWelcome?: boolean;
  ctaButtonLabel?: string;
  ctaButtonUrl?: string;
  showAvatar?: boolean;
}

interface Citation {
  chunk: number;
  filename?: string;
  document_id?: string;
  url?: string;
}

export function ChatMessage({
  role,
  content,
  timestamp,
  themed,
  avatarUrl,
  isWelcome,
  ctaButtonLabel,
  ctaButtonUrl,
  showAvatar = false,
}: ChatMessageProps) {
  const isUser = role === 'user';

  // Handoff notification — show as banner instead of chat bubble
  if (!isUser && content.includes("notified a human agent")) {
    return (
      <div className="flex items-center gap-2 mx-2 mb-4 px-3 py-2 rounded-lg bg-blue-500/10 border border-blue-500/20 text-blue-600 dark:text-blue-400">
        <UserCheck className="h-4 w-4 shrink-0" />
        <p className="text-xs font-medium">A human agent has been notified and will join shortly.</p>
      </div>
    );
  }

  return (
    <div className={cn('flex w-full gap-2 mb-4', isUser ? 'justify-end' : 'justify-start')}>
      {!isUser && showAvatar && avatarUrl && (
        <img
          src={avatarUrl}
          alt=""
          className="h-8 w-8 shrink-0 object-contain"
          draggable={false}
        />
      )}
      {!isUser && showAvatar && !avatarUrl && (
        <Avatar className="h-8 w-8 shrink-0 bg-transparent">
          <AvatarImage src="/bot-avatar.png" className="object-contain p-0.5" />
          <AvatarFallback className="bg-muted" />
        </Avatar>
      )}

      <div
        className={cn(
          'max-w-[82%] px-4 py-2.5 shadow-sm',
          themed
            ? isUser ? 'wt-bubble-user' : 'wt-bubble-bot'
            : isUser ? 'bg-primary text-primary-foreground' : 'bg-muted text-foreground'
        )}
        style={{ borderRadius: 'var(--wt-bubble-radius, 1rem)' }}
      >
        <div className="text-sm leading-relaxed prose prose-sm dark:prose-invert max-w-none [&>p]:m-0 [&>ul]:my-1 [&>ol]:my-1 [&>pre]:my-1 [&>pre]:rounded [&>pre]:bg-black/10 [&>pre]:p-2 [&_a]:font-medium [&_a]:text-blue-600 [&_a]:underline [&_a]:underline-offset-2 dark:[&_a]:text-blue-400">
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            components={{
              a: ({ href, children }) => (
                <a href={href} target="_blank" rel="noopener noreferrer">
                  {children}
                </a>
              ),
            }}
          >
            {linkifyBareUrls(content)}
          </ReactMarkdown>
        </div>

        {isWelcome && ctaButtonLabel && ctaButtonUrl && (
          <a
            href={ctaButtonUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-flex max-w-full items-center justify-center rounded-full px-3 py-1.5 text-xs font-semibold no-underline transition-transform hover:scale-[1.02]"
            style={{
              background: 'var(--wt-user-bubble, hsl(var(--primary)))',
              color: 'var(--wt-user-text, hsl(var(--primary-foreground)))',
            }}
          >
            <span className="truncate">{ctaButtonLabel}</span>
          </a>
        )}
        
        {timestamp && (
          <span className="text-[10px] mt-1 block opacity-70">
            {new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
        )}

      </div>

    </div>
  );
}
