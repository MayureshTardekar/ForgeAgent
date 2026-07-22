import { ChatInput } from '@/components/chat/ChatInput';
import { ChatMessage } from '@/components/chat/ChatMessage';
import { ChatWidgetHeader } from '@/components/chat/ChatWidgetHeader';
import { ThemedChatWidget } from '@/components/chat/ThemedChatWidget';
import { supabase } from '@/integrations/supabase/client';
import { getThemeConfig, type WidgetTheme } from '@/components/chat/widget-themes';
import { casualFallbackMessage, isCasualOrLowSignalInput } from '@/lib/chatFallback';
import { useEffect, useRef, useState } from 'react';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  citations?: { chunk: number; filename?: string; document_id?: string; url?: string }[];
}

interface ChatWidgetProps {
  botId: string;
  botName?: string;
  welcomeMessage?: string;
  primaryColor?: string;
  theme?: WidgetTheme | string | null;
  suggestedMessages?: string[];
  quickReplies?: string[];
  avatarUrl?: string;
  ctaButtonLabel?: string | null;
  ctaButtonUrl?: string | null;
  contained?: boolean;
}

function readableTextColor(color?: string) {
  if (!color || !/^#[0-9a-f]{6}$/i.test(color)) return undefined;
  const red = Number.parseInt(color.slice(1, 3), 16);
  const green = Number.parseInt(color.slice(3, 5), 16);
  const blue = Number.parseInt(color.slice(5, 7), 16);
  const luminance = (0.2126 * red + 0.7152 * green + 0.0722 * blue) / 255;
  return luminance > 0.58 ? '#0b0d0f' : '#fffdf7';
}

async function friendlyFunctionError(error: unknown) {
  const status = typeof (error as { status?: unknown })?.status === 'number'
    ? (error as { status: number }).status
    : typeof (error as { context?: { status?: unknown } })?.context?.status === 'number'
      ? (error as { context: { status: number } }).context.status
      : undefined;
  const message = error instanceof Error ? error.message : String(error || '');
  const context = (error as { context?: unknown })?.context;
  let serverMsg: string | undefined;

  if (context instanceof Response) {
    const body = await context.clone().json().catch(() => null);
    serverMsg = typeof body?.error === 'string'
      ? body.error
      : typeof body?.answer === 'string'
        ? body.answer
        : undefined;
  }

  if (status === 429 || /rate limit/i.test(message)) {
    return serverMsg || 'The AI service is busy right now. Please try again in a moment.';
  }
  if (status === 401 || status === 403) {
    return serverMsg || 'This chat is not authorized from the current page.';
  }
  if (status === 404) {
    return serverMsg || 'I could not find this agent configuration.';
  }
  if (status === 503 || /temporarily unavailable|non-2xx|function invocation|edge function/i.test(message)) {
    return serverMsg || 'I hit a temporary issue while generating the answer. Please try once more.';
  }

  return 'Sorry, I encountered an issue. Please try again.';
}

export function ChatWidget({
  botId,
  botName = 'AI Assistant',
  welcomeMessage = 'Hello! How can I help you today?',
  primaryColor,
  theme,
  suggestedMessages = [],
  quickReplies = [],
  avatarUrl,
  ctaButtonLabel,
  ctaButtonUrl,
  contained = false,
}: ChatWidgetProps) {
  const storageKey = `forgeagent_conv_${botId}`;
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const [conversationId, setConversationId] = useState<string | null>(
    () => localStorage.getItem(storageKey)
  );
  const conversationIdRef = useRef<string | null>(conversationId);
  useEffect(() => {
    conversationIdRef.current = conversationId;
  }, [conversationId]);
  const scrollRef = useRef<HTMLDivElement>(null);
  /** Serializes chat requests so rapid clicks / quick-replies don’t spike provider RPM (Gemini free tier). */
  const sendLockRef = useRef(false);
  const queuedSendsRef = useRef<string[]>([]);
  const MAX_QUEUED_SENDS = 5;
  const themeConfig = theme ? getThemeConfig(theme) : undefined;
  const themedLauncher = themeConfig?.vars['--wt-user-bubble'];
  const themedLauncherText = themeConfig?.vars['--wt-user-text'];

  useEffect(() => {
    if (isOpen && messages.length === 0) {
      setMessages([
        {
          id: 'welcome',
          role: 'assistant',
          content: welcomeMessage,
          timestamp: new Date().toISOString(),
        },
      ]);
    }
  }, [isOpen, welcomeMessage, messages.length]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  // Persist conversation ID to localStorage
  useEffect(() => {
    if (conversationId) {
      localStorage.setItem(storageKey, conversationId);
    }
  }, [conversationId, storageKey]);

  const handleSend = (content: string) => {
    const text = content.trim();
    if (!text) return;

    if (sendLockRef.current) {
      if (queuedSendsRef.current.length < MAX_QUEUED_SENDS) {
        queuedSendsRef.current.push(text);
      }
      return;
    }

    void runSendPipeline(text);
  };

  const runSendPipeline = async (content: string) => {
    sendLockRef.current = true;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content,
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setIsTyping(true);

    try {
      const { data, error } = await supabase.functions.invoke('chat-response', {
        body: {
          bot_id: botId,
          query: content,
          conversation_id: conversationIdRef.current,
          stream: false,
          widget: true,
        },
      });

      if (error) {
        if (isCasualOrLowSignalInput(content)) {
          setMessages((prev) => [
            ...prev,
            {
              id: (Date.now() + 1).toString(),
              role: 'assistant',
              content: casualFallbackMessage(content, botName ? `${botName}'s docs` : 'the uploaded docs'),
              timestamp: new Date().toISOString(),
            },
          ]);
          return;
        }
        throw new Error(await friendlyFunctionError(error));
      }

      // Check if it's a Response object (streaming) or parsed data
      const res = data instanceof Response ? data : null;
      if (!res && !data) throw new Error('No response from function');

      // If we got parsed JSON data instead of a stream
      if (!res && data) {
        const payload = data as any;
        if (payload.conversation_id && !conversationIdRef.current) {
          conversationIdRef.current = payload.conversation_id;
          setConversationId(payload.conversation_id);
        }

        setMessages((prev) => [
          ...prev,
          {
            id: (Date.now() + 1).toString(),
            role: 'assistant',
            content: payload.answer || 'Sorry, I encountered an error processing your request.',
            timestamp: new Date().toISOString(),
            citations: payload.citations,
          },
        ]);
        return;
      }

      // At this point res must be defined
      if (!res) throw new Error('Unexpected non-response data');

      const contentType = res.headers.get('Content-Type') || '';

      // ── Streaming SSE response ──
      if (contentType.includes('text/event-stream') && res.body) {
        const assistantId = (Date.now() + 1).toString();
        // Add empty assistant message that will be filled token-by-token
        setMessages((prev) => [
          ...prev,
          { id: assistantId, role: 'assistant', content: '', timestamp: new Date().toISOString() },
        ]);
        setIsTyping(false);

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n');
          // Keep the last potentially incomplete line in the buffer
          buffer = lines.pop() || '';

          for (const line of lines) {
            if (!line.startsWith('data: ')) continue;
            try {
              const payload = JSON.parse(line.slice(6));

              if (payload.token) {
                setMessages((prev) =>
                  prev.map((msg) =>
                    msg.id === assistantId
                      ? { ...msg, content: msg.content + payload.token }
                      : msg,
                  ),
                );
              }

              if (payload.done && payload.conversation_id && !conversationIdRef.current) {
                conversationIdRef.current = payload.conversation_id;
                setConversationId(payload.conversation_id);
              }

              if (payload.done && payload.citations) {
                setMessages((prev) =>
                  prev.map((msg) =>
                    msg.id === assistantId
                      ? { ...msg, citations: payload.citations }
                      : msg,
                  ),
                );
              }
            } catch {
              // skip malformed SSE lines
            }
          }
        }
        return; // streaming done
      }

      // ── Fallback: non-streaming JSON response ──
      const json = await res.json();

      if (json.conversation_id && !conversationIdRef.current) {
        conversationIdRef.current = json.conversation_id;
        setConversationId(json.conversation_id);
      }

      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: json.answer || 'Sorry, I encountered an error processing your request.',
          timestamp: new Date().toISOString(),
          citations: json.citations,
        },
      ]);
    } catch (err) {
      const detail = await friendlyFunctionError(err);
      const contentForError = isCasualOrLowSignalInput(content)
        ? casualFallbackMessage(content, botName ? `${botName}'s docs` : 'the uploaded docs')
        : detail;
      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: contentForError,
          timestamp: new Date().toISOString(),
        },
      ]);
    } finally {
      setIsTyping(false);
      sendLockRef.current = false;
      const next = queuedSendsRef.current.shift();
      if (next) void runSendPipeline(next);
    }
  };

  if (!isOpen) {
    return (
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className={
          avatarUrl
            ? `${contained ? 'absolute' : 'fixed'} bottom-4 right-4 z-50 h-14 w-14 overflow-visible rounded-full border-0 bg-transparent p-0 shadow-none transition-transform duration-300 hover:scale-105`
            : `${contained ? 'absolute' : 'fixed'} bottom-4 right-4 z-50 grid h-14 w-14 place-items-center rounded-full border-0 shadow-lg transition-all duration-300 hover:scale-105 hover:shadow-xl`
        }
        style={
          !avatarUrl
            ? {
                background: primaryColor || themedLauncher || 'var(--md-sys-color-primary, #c53628)',
                color: themedLauncherText || readableTextColor(primaryColor) || 'var(--md-sys-color-on-primary, #fff8f6)',
              }
            : undefined
        }
        title={`Open ${botName}`}
        aria-label={`Open ${botName}`}
      >
        {avatarUrl ? (
          <img
            src={avatarUrl}
            alt={botName}
            className="h-full w-full object-contain"
            draggable={false}
          />
        ) : (
          <md-icon style={{ fontSize: '1.5rem' }}>chat</md-icon>
        )}
      </button>
    );
  }

  return (
    <ThemedChatWidget
      theme={theme}
      isOpen={isOpen}
      onClose={() => setIsOpen(false)}
      sizeStorageKey={`forgeagent_widget_size_${botId}`}
      contained={contained}
    >
      <ChatWidgetHeader
        botName={botName}
        onMinimize={() => setIsOpen(false)}
        primaryColor={!theme ? primaryColor : undefined}
        themed={!!theme}
        avatarUrl={avatarUrl}
        subtitle="Business assistant"
      />

      <div
        ref={scrollRef}
        className="forgeagent-scrollbar-hidden flex-1 overflow-y-auto p-4 scroll-smooth wt-body"
      >
        {messages.map((msg) => (
          <ChatMessage
            key={msg.id}
            role={msg.role}
            content={msg.content}
            timestamp={msg.timestamp}
            themed={!!theme}
            citations={msg.citations}
            avatarUrl={avatarUrl}
            isWelcome={msg.id === 'welcome'}
            ctaButtonLabel={ctaButtonLabel || undefined}
            ctaButtonUrl={ctaButtonUrl || undefined}
            showAvatar={msg.role === 'assistant'}
          />
        ))}
        {isTyping && (
          <div className="flex gap-2 mb-4 animate-pulse">
            <div className="h-8 w-8 rounded-full" style={{ background: 'var(--wt-bot-bubble, hsl(var(--muted)))' }} />
            <div className="h-10 w-24 rounded-lg" style={{ background: 'var(--wt-bot-bubble, hsl(var(--muted)))' }} />
          </div>
        )}
      </div>

      {/* Quick reply pills — only show before user sends first message */}
      {messages.length === 1 && suggestedMessages.length > 0 && !isTyping && (
        <div className="flex flex-wrap gap-2 px-4 pb-3">
          {suggestedMessages.map((msg) => (
            <button
              key={msg}
              type="button"
              onClick={() => handleSend(msg)}
              className="cursor-pointer rounded-full border px-3 py-1.5 text-xs transition-colors"
              style={{
                borderColor: 'var(--wt-user-bubble, var(--md-sys-color-primary, #c53628))',
                color: 'var(--wt-user-bubble, var(--md-sys-color-primary, #c53628))',
                background: 'transparent',
              }}
            >
              {msg}
            </button>
          ))}
        </div>
      )}

      {(() => {
        const lastAssistant = [...messages].reverse().find((msg) => msg.role === 'assistant');
        const hasSuggestedIntro = messages.length === 1 && suggestedMessages.length > 0;
        if (!lastAssistant || quickReplies.length === 0 || isTyping || hasSuggestedIntro) return null;
        return (
          <div className="flex flex-wrap gap-2 px-4 pb-3">
            {quickReplies.map((reply) => (
              <button
                key={reply}
                type="button"
                onClick={() => handleSend(reply)}
                className="max-w-full rounded-full border px-3 py-1.5 text-xs font-medium transition-colors"
                style={{
                  borderColor: 'var(--wt-user-bubble, var(--md-sys-color-primary, #c53628))',
                  color: 'var(--wt-user-bubble, var(--md-sys-color-primary, #c53628))',
                  background: 'transparent',
                }}
              >
                <span className="block truncate">{reply}</span>
              </button>
            ))}
          </div>
        );
      })()}

      <ChatInput onSend={handleSend} disabled={isTyping} themed={!!theme} />
    </ThemedChatWidget>
  );
}
