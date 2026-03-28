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
  const scrollRef = useRef<HTMLDivElement>(null);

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

  const handleSend = async (content: string) => {
    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content,
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setIsTyping(true);

    try {
      // Safely fetch session — browser extensions (e.g. MetaMask SES lockdown)
      // can throw a SecurityError when Supabase accesses navigator.locks/crypto.subtle
      let sessionToken: string | undefined;
      try {
        const { data } = await supabase.auth.getSession();
        sessionToken = data.session?.access_token;
      } catch {
        // SecurityError or similar — proceed with anon key
        sessionToken = undefined;
      }

      const baseUrl = (supabase as any).supabaseUrl as string;
      const apiKey = (supabase as any).supabaseKey as string;

      const res = await fetch(`${baseUrl}/functions/v1/chat-response`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          // Use session token when available; fall back to anon key
          'Authorization': `Bearer ${sessionToken ?? apiKey}`,
          'apikey': apiKey,
        },
        body: JSON.stringify({
          bot_id: botId,
          query: content,
          conversation_id: conversationId,
          stream: true,
        }),
      });

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error((body as any)?.error || res.statusText);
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

              if (payload.done && payload.conversation_id && !conversationId) {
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

      if (data.conversation_id && !conversationId) {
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
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: 'Sorry, I encountered an issue. Please try again or contact support if the problem persists.',
          timestamp: new Date().toISOString(),
        },
      ]);
    } finally {
      setIsTyping(false);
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
