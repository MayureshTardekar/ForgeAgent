import { linkifyBareUrls } from '@/lib/markdown';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

interface Citation {
  chunk: number;
  filename?: string;
  document_id?: string;
  url?: string;
}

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

  if (!isUser && content.includes('notified a human agent')) {
    return (
      <div
        className="mx-2 mb-4 flex items-center gap-2 rounded-xl px-3 py-2"
        style={{
          background: 'var(--md-sys-color-secondary-container, #f4d3ce)',
          color: 'var(--md-sys-color-on-secondary-container, #3d1a15)',
        }}
      >
        <md-icon style={{ fontSize: '1rem' }}>support_agent</md-icon>
        <p className="m-0 text-xs font-medium">
          A human agent has been notified and will join shortly.
        </p>
      </div>
    );
  }

  const bubbleStyle = themed
    ? undefined
    : isUser
      ? {
          background: 'var(--md-sys-color-primary, #c53628)',
          color: 'var(--md-sys-color-on-primary, #fff8f6)',
        }
      : {
          background: 'var(--md-sys-color-surface-container-highest, #f3edeb)',
          color: 'var(--md-sys-color-on-surface, #231917)',
        };

  return (
    <div className={`mb-4 flex w-full gap-2 ${isUser ? 'justify-end' : 'justify-start'}`}>
      {!isUser && showAvatar && (
        <div
          className="grid h-8 w-8 shrink-0 place-items-center overflow-hidden rounded-full"
          style={{
            background: 'var(--md-sys-color-secondary-container, #f4d3ce)',
            color: 'var(--md-sys-color-on-secondary-container, #3d1a15)',
          }}
        >
          {avatarUrl ? (
            <img src={avatarUrl} alt="" className="h-full w-full object-contain" draggable={false} />
          ) : (
            <img src="/bot-avatar.png" alt="" className="h-full w-full object-contain p-0.5" draggable={false} />
          )}
        </div>
      )}

      <div
        className={`max-w-[82%] px-4 py-2.5 shadow-sm ${
          themed ? (isUser ? 'wt-bubble-user' : 'wt-bubble-bot') : ''
        }`}
        style={{
          borderRadius: 'var(--wt-bubble-radius, 1rem)',
          ...bubbleStyle,
        }}
      >
        <div className="prose prose-sm max-w-none text-sm leading-relaxed dark:prose-invert [&>p]:m-0 [&>ul]:my-1 [&>ol]:my-1 [&>pre]:my-1 [&>pre]:rounded [&>pre]:bg-black/10 [&>pre]:p-2 [&_a]:font-medium [&_a]:underline [&_a]:underline-offset-2">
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
              background: 'var(--wt-user-bubble, var(--md-sys-color-primary, #c53628))',
              color: 'var(--wt-user-text, var(--md-sys-color-on-primary, #fff8f6))',
            }}
          >
            <span className="truncate">{ctaButtonLabel}</span>
          </a>
        )}

        {timestamp && (
          <span className="mt-1 block text-[10px] opacity-70">
            {new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
        )}
      </div>
    </div>
  );
}
