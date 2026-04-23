import { ChatInput } from '@/components/chat/ChatInput';
import { ChatMessage } from '@/components/chat/ChatMessage';
import { ChatWidgetHeader } from '@/components/chat/ChatWidgetHeader';
import { ThemedChatWidget } from '@/components/chat/ThemedChatWidget';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import type { WidgetTheme } from '@/components/chat/widget-themes';
import { MessageCircle } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

interface ChatWidgetProps {
  botId: string;
  botName?: string;
  welcomeMessage?: string;
  primaryColor?: string;
  theme?: WidgetTheme | string | null;
  suggestedMessages?: string[];
}

export function ChatWidget({
  botId,
  botName = 'AI Assistant',
  welcomeMessage = 'Hello! How can I help you today?',
  primaryColor,
  theme,
  suggestedMessages = [],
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
      // Same contract as Embed.tsx: widget mode uses the bot owner's quota and
      // accepts the anon key. Dashboard-only mode (no `widget`) requires a user
      // JWT — that breaks preview when session is missing or extensions block auth APIs.
      const baseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://spmxctqgsgrjntbjeaxa.supabase.co';
      const apiKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNwbXhjdHFnc2dyam50YmplYXhhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njk5NTE4MDgsImV4cCI6MjA4NTUyNzgwOH0.qVGGZmNujnbmBLBD1W6u4iTeFGwW_Zyb5dnbPN2z_JQ';

      const res = await fetch(`${baseUrl}/functions/v1/chat-response`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`,
          'apikey': apiKey,
        },
        body: JSON.stringify({
          bot_id: botId,
          query: content,
          conversation_id: conversationIdRef.current,
          stream: true,
          widget: true,
        }),
      });

      if (!res.ok) {
        const raw = await res.text();
        let parsed: Record<string, unknown> = {};
        try {
          if (raw) parsed = JSON.parse(raw) as Record<string, unknown>;
        } catch {
          /* not JSON — use raw/status below */
        }
        const fromBody =
          (typeof parsed.error === 'string' && parsed.error.trim()) ||
          (typeof parsed.message === 'string' && parsed.message.trim()) ||
          (raw && !raw.startsWith('{') ? raw.trim() : '');
        const msg =
          fromBody ||
          (res.statusText?.trim() ? res.statusText.trim() : '') ||
          `Request failed (HTTP ${res.status})`;
        throw new Error(msg);
      }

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
            } catch {
              // skip malformed SSE lines
            }
          }
        }
        return; // streaming done
      }

      // ── Fallback: non-streaming JSON response ──
      const data = await res.json();

      if (data.conversation_id && !conversationIdRef.current) {
        conversationIdRef.current = data.conversation_id;
        setConversationId(data.conversation_id);
      }

      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: data.answer || 'Sorry, I encountered an error processing your request.',
          timestamp: new Date().toISOString(),
        },
      ]);
    } catch (err) {
      const fallback =
        'Sorry, I encountered an issue. Please try again or contact support if the problem persists.';
      const detail =
        err instanceof Error && err.message.trim().length > 0
          ? err.message
          : typeof err === 'string' && err.trim()
            ? err
            : fallback;
      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: detail,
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
      <Button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-4 right-4 h-14 w-14 rounded-full shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 z-50"
        style={primaryColor ? { backgroundColor: primaryColor } : undefined}
      >
        <MessageCircle className="h-6 w-6 text-white" />
      </Button>
    );
  }

  return (
    <ThemedChatWidget theme={theme} isOpen={isOpen} onClose={() => setIsOpen(false)}>
      <ChatWidgetHeader
        botName={botName}
        onMinimize={() => setIsOpen(false)}
        primaryColor={!theme ? primaryColor : undefined}
        themed={!!theme}
      />

      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-4 scroll-smooth wt-body"
      >
        {messages.map((msg) => (
          <ChatMessage
            key={msg.id}
            role={msg.role}
            content={msg.content}
            timestamp={msg.timestamp}
            themed={!!theme}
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
              onClick={() => handleSend(msg)}
              className="text-xs px-3 py-1.5 rounded-full border border-primary/40 text-primary hover:bg-primary/10 transition-colors cursor-pointer"
            >
              {msg}
            </button>
          ))}
        </div>
      )}

      <ChatInput onSend={handleSend} disabled={isTyping} themed={!!theme} />
    </ThemedChatWidget>
  );
}
