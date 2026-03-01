import { themeConfigs, type WidgetThemeConfig } from '@/components/chat/widget-themes';
import { supabase } from '@/integrations/supabase/client';
import { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

interface BotConfig {
  name: string;
  welcome_message: string;
  theme: WidgetThemeConfig;
  primaryColor: string;
}

export default function Embed() {
  const { botId } = useParams<{ botId: string }>();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [botConfig, setBotConfig] = useState<BotConfig | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Fetch bot config on mount
  useEffect(() => {
    if (!botId) return;

    const fetchConfig = async () => {
      const { data: bot } = await supabase
        .from('bots')
        .select('name')
        .eq('id', botId)
        .single();

      const { data: config } = await supabase
        .from('bot_configs')
        .select('welcome_message, widget_theme, primary_color')
        .eq('bot_id', botId)
        .single();

      const name = bot?.name || 'AI Assistant';
      const welcome = config?.welcome_message || 'Hello! How can I help you today?';
      const themeId = (config as any)?.widget_theme || 'classic';
      const primaryColor = config?.primary_color || '#6366f1';
      const theme = (themeId in themeConfigs)
        ? themeConfigs[themeId as keyof typeof themeConfigs]
        : themeConfigs.classic;

      setBotConfig({ name, welcome_message: welcome, theme, primaryColor });
      setMessages([{ id: 'welcome', role: 'assistant', content: welcome }]);
    };

    fetchConfig();
  }, [botId]);

  // Auto-scroll on new messages
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const handleSend = async () => {
    const text = input.trim();
    if (!text || isTyping || !botId) return;

    setInput('');
    setMessages((prev) => [...prev, { id: Date.now().toString(), role: 'user', content: text }]);
    setIsTyping(true);

    try {
      const baseUrl = (supabase as any).supabaseUrl as string;
      const apiKey = (supabase as any).supabaseKey as string;

      const res = await fetch(`${baseUrl}/functions/v1/chat-response`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`,
          'apikey': apiKey,
        },
        body: JSON.stringify({
          bot_id: botId,
          query: text,
          conversation_id: conversationId,
          stream: true,
          widget: true,
        }),
      });

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error((body as any)?.error || res.statusText);
      }

      const contentType = res.headers.get('Content-Type') || '';

      if (contentType.includes('text/event-stream') && res.body) {
        const assistantId = (Date.now() + 1).toString();
        setMessages((prev) => [...prev, { id: assistantId, role: 'assistant', content: '' }]);
        setIsTyping(false);

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n');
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
            } catch { /* skip */ }
          }
        }
        return;
      }

      // Fallback: non-streaming
      const data = await res.json();
      if (data.conversation_id && !conversationId) setConversationId(data.conversation_id);
      setMessages((prev) => [
        ...prev,
        { id: (Date.now() + 1).toString(), role: 'assistant', content: data.answer || 'Sorry, something went wrong.' },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { id: (Date.now() + 1).toString(), role: 'assistant', content: 'Sorry, I encountered an issue. Please try again.' },
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  if (!botConfig) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', background: '#fafafa' }}>
        <div style={{ width: 28, height: 28, border: '3px solid #6366f1', borderTop: '3px solid transparent', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
        <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
      </div>
    );
  }

  const t = botConfig.theme.vars;
  const fontFamily = botConfig.theme.fontFamily || '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
  const radius = t['--wt-radius'] || '0.75rem';
  const bubbleRadius = t['--wt-bubble-radius'] || '1rem';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', fontFamily, background: t['--wt-body-bg'] || '#fff' }}>
      {/* Header */}
      <div style={{ padding: '14px 16px', background: t['--wt-header-bg'] || botConfig.primaryColor, color: t['--wt-header-text'] || '#fff', display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14 }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 8V4H8"/><rect width="16" height="12" x="4" y="8" rx="2"/><path d="M2 14h2"/><path d="M20 14h2"/><path d="M15 13v2"/><path d="M9 13v2"/>
          </svg>
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 600, fontSize: 14 }}>{botConfig.name}</div>
          <div style={{ fontSize: 11, opacity: 0.8 }}>Powered by ForgeAgent</div>
        </div>
        <button
          onClick={() => window.parent.postMessage('forgeagent:close', '*')}
          style={{ background: 'none', border: 'none', color: t['--wt-header-text'] || '#fff', cursor: 'pointer', padding: 4 }}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        </button>
      </div>

      {/* Messages */}
      <div ref={scrollRef} style={{ flex: 1, overflowY: 'auto', padding: 16, display: 'flex', flexDirection: 'column', gap: 12, background: t['--wt-body-bg'] || '#fff', color: t['--wt-body-text'] || '#1a1a2e' }}>
        {messages.map((msg) => (
          <div
            key={msg.id}
            style={{
              display: 'flex',
              justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start',
            }}
          >
            <div
              style={{
                maxWidth: '80%',
                padding: '10px 14px',
                borderRadius: msg.role === 'user' ? `${bubbleRadius} ${bubbleRadius} 4px ${bubbleRadius}` : `${bubbleRadius} ${bubbleRadius} ${bubbleRadius} 4px`,
                background: msg.role === 'user' ? (t['--wt-user-bubble'] || botConfig.primaryColor) : (t['--wt-bot-bubble'] || '#f1f1f4'),
                color: msg.role === 'user' ? (t['--wt-user-text'] || '#fff') : (t['--wt-bot-text'] || '#1a1a2e'),
                fontSize: 14,
                lineHeight: 1.5,
                whiteSpace: 'pre-wrap',
                wordBreak: 'break-word',
              }}
            >
              {msg.content}
            </div>
          </div>
        ))}
        {isTyping && (
          <div style={{ display: 'flex', gap: 4, padding: '10px 14px', background: t['--wt-bot-bubble'] || '#f1f1f4', borderRadius: bubbleRadius, width: 'fit-content' }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: t['--wt-body-text'] || '#999', opacity: 0.5, animation: 'bounce 1.4s infinite ease-in-out', animationDelay: '0s' }} />
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: t['--wt-body-text'] || '#999', opacity: 0.5, animation: 'bounce 1.4s infinite ease-in-out', animationDelay: '0.2s' }} />
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: t['--wt-body-text'] || '#999', opacity: 0.5, animation: 'bounce 1.4s infinite ease-in-out', animationDelay: '0.4s' }} />
            <style>{`@keyframes bounce { 0%,80%,100% { transform:scale(0) } 40% { transform:scale(1) } }`}</style>
          </div>
        )}
      </div>

      {/* Input */}
      <div style={{ padding: '12px 16px', borderTop: `1px solid ${t['--wt-input-border'] || '#e5e7eb'}`, display: 'flex', gap: 8, background: t['--wt-body-bg'] || '#fff' }}>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder="Type a message..."
          disabled={isTyping}
          style={{
            flex: 1,
            padding: '10px 14px',
            borderRadius: radius,
            border: `1px solid ${t['--wt-input-border'] || '#e5e7eb'}`,
            outline: 'none',
            fontSize: 14,
            background: t['--wt-input-bg'] || '#fafafa',
            color: t['--wt-body-text'] || '#1a1a2e',
          }}
        />
        <button
          onClick={handleSend}
          disabled={isTyping || !input.trim()}
          style={{
            width: 40,
            height: 40,
            borderRadius: '50%',
            border: 'none',
            background: input.trim() ? (t['--wt-user-bubble'] || botConfig.primaryColor) : '#d1d5db',
            color: t['--wt-user-text'] || '#fff',
            cursor: input.trim() ? 'pointer' : 'default',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>
          </svg>
        </button>
      </div>
    </div>
  );
}
