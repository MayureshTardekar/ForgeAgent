import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';
import { Bot, User } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

interface ChatMessageProps {
  role: 'user' | 'assistant';
  content: string;
  timestamp?: string;
  themed?: boolean;
}

export function ChatMessage({ role, content, timestamp, themed }: ChatMessageProps) {
  const isUser = role === 'user';

  return (
    <div className={cn('flex w-full gap-2 mb-4', isUser ? 'justify-end' : 'justify-start')}>
      {!isUser && (
        <Avatar className="h-8 w-8">
          <AvatarImage src="/bot-avatar.png" />
          <AvatarFallback className="bg-primary/10">
            <Bot className="h-4 w-4" />
          </AvatarFallback>
        </Avatar>
      )}

      <div
        className={cn(
          'max-w-[75%] px-4 py-2.5',
          themed
            ? isUser ? 'wt-bubble-user' : 'wt-bubble-bot'
            : isUser ? 'bg-primary text-primary-foreground' : 'bg-muted text-foreground'
        )}
        style={{ borderRadius: 'var(--wt-bubble-radius, 1rem)' }}
      >
        <div className="text-sm leading-relaxed prose prose-sm dark:prose-invert max-w-none [&>p]:m-0 [&>ul]:my-1 [&>ol]:my-1 [&>pre]:my-1 [&>pre]:rounded [&>pre]:bg-black/10 [&>pre]:p-2">
          <ReactMarkdown>{content}</ReactMarkdown>
        </div>
        
        {timestamp && (
          <span className="text-[10px] mt-1 block opacity-70">
            {new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
        )}
      </div>

      {isUser && (
        <Avatar className="h-8 w-8">
          <AvatarFallback className="bg-muted">
            <User className="h-4 w-4" />
          </AvatarFallback>
        </Avatar>
      )}
    </div>
  );
}
