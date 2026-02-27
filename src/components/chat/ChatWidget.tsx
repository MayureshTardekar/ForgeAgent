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
}

export function ChatWidget({
  botId,
  botName = 'AI Assistant',
  welcomeMessage = 'Hello! How can I help you today?',
  primaryColor,
  theme,
}: ChatWidgetProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const [conversationId, setConversationId] = useState<string | null>(null);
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
      // Direct fetch bypasses supabase.functions.invoke issues
      const { data: { session } } = await supabase.auth.getSession();
      const baseUrl = (supabase as any).supabaseUrl as string;
      const apiKey = (supabase as any).supabaseKey as string;

      const res = await fetch(`${baseUrl}/functions/v1/chat-response`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session?.access_token}`,
          'apikey': apiKey,
        },
        body: JSON.stringify({ bot_id: botId, query: content, conversation_id: conversationId }),
      });

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error((body as any)?.error || res.statusText);
      }

      const data = await res.json();

      // Debug: log RAG pipeline info
      if (data._debug) {
        console.log('[ChatWidget] RAG debug:', data._debug);
      }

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

      <ChatInput onSend={handleSend} disabled={isTyping} themed={!!theme} />
    </ThemedChatWidget>
  );
}
