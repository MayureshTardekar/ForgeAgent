import { ChatInput } from '@/components/chat/ChatInput';
import { ChatMessage } from '@/components/chat/ChatMessage';
import { ChatWidgetHeader } from '@/components/chat/ChatWidgetHeader';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { supabase } from '@/integrations/supabase/client';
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
}

export function ChatWidget({
  botId,
  botName = 'AI Assistant',
  welcomeMessage = 'Hello! How can I help you today?',
  primaryColor,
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
      // Call the real chat-response edge function
      const { data, error } = await supabase.functions.invoke('chat-response', {
        body: {
          bot_id: botId,
          query: content,
          conversation_id: conversationId,
        },
      });

      if (error) throw error;

      // Track conversation ID for multi-turn context
      if (data.conversation_id && !conversationId) {
        setConversationId(data.conversation_id);
      }

      const responseMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: data.answer || 'Sorry, I encountered an error processing your request.',
        timestamp: new Date().toISOString(),
      };
      
      setMessages((prev) => [...prev, responseMessage]);
    } catch (error) {
      console.error('Chat error:', error);
      
      // Fallback error message
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: 'Sorry, I\'m having trouble connecting right now. Please try again later.',
        timestamp: new Date().toISOString(),
      };
      
      setMessages((prev) => [...prev, errorMessage]);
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
    <Card className="fixed bottom-4 right-4 w-[380px] h-[600px] flex flex-col shadow-2xl border-0 z-50 animate-in slide-in-from-bottom-5 duration-300">
      <ChatWidgetHeader
        botName={botName}
        onMinimize={() => setIsOpen(false)}
        primaryColor={primaryColor}
      />

      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-4 bg-muted/30 scroll-smooth"
      >
        {messages.map((msg) => (
          <ChatMessage
            key={msg.id}
            role={msg.role}
            content={msg.content}
            timestamp={msg.timestamp}
          />
        ))}
        {isTyping && (
          <div className="flex gap-2 mb-4 animate-pulse">
            <div className="bg-muted h-8 w-8 rounded-full" />
            <div className="bg-muted h-10 w-24 rounded-lg" />
          </div>
        )}
      </div>

      <ChatInput onSend={handleSend} disabled={isTyping} />
    </Card>
  );
}
