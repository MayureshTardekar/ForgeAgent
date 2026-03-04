import { themeConfigs, type WidgetThemeConfig } from '@/components/chat/widget-themes';
import { supabase } from '@/integrations/supabase/client';
import { useCallback, useEffect, useRef, useState } from 'react';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { useParams } from 'react-router-dom';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  error?: boolean;
  retryQuery?: string;
}

interface BotConfig {
  name: string;
  welcome_message: string;
  theme: WidgetThemeConfig;
  primaryColor: string;
  avatarUrl?: string;
}

// ─── Error messages per HTTP status ──────────────────────────

function errorMessageForStatus(status: number, serverMsg?: string): string {
  switch (status) {
    case 429:
      return serverMsg || 'You\'re sending messages too fast. Please wait a moment.';
    case 503:
      return 'AI service is temporarily unavailable. Please try again in a few seconds.';
    case 403:
      return 'This domain is not authorized to use this bot.';
    case 404:
      return 'Bot not found. Please check the configuration.';
    default:
      return serverMsg || 'Something went wrong. Please try again.';
  }
}

export default function Embed() {
  const { botId } = useParams<{ botId: string }>();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [handoffPending, setHandoffPending] = useState(false);
  const [conversationId, setConversationId] = useState<string | null>(() => {
    if (botId) {
      return localStorage.getItem(`fa_conv_${botId}`) || null;
    }
    return null;
  });
  const [botConfig, setBotConfig] = useState<BotConfig | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  // Track message IDs we've already rendered (to deduplicate realtime events)
  const renderedIdsRef = useRef<Set<string>>(new Set());

  // Persist conversationId to localStorage
  useEffect(() => {
    if (conversationId && botId) {
      localStorage.setItem(`fa_conv_${botId}`, conversationId);
    }
  }, [conversationId, botId]);

  // Fetch bot config + conversation history on mount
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
        .select('welcome_message, widget_theme, primary_color, avatar_url')
        .eq('bot_id', botId)
        .single();

      const name = bot?.name || 'AI Assistant';
      const welcome = config?.welcome_message || 'Hello! How can I help you today?';
      const themeId = (config as any)?.widget_theme || 'classic';
      const primaryColor = config?.primary_color || '#6366f1';
      const avatarUrl = (config as any)?.avatar_url || '';
      const theme = (themeId in themeConfigs)
        ? themeConfigs[themeId as keyof typeof themeConfigs]
        : themeConfigs.classic;

      setBotConfig({ name, welcome_message: welcome, theme, primaryColor, avatarUrl });

      const savedConvId = localStorage.getItem(`fa_conv_${botId}`);
      if (savedConvId) {
        const { data: history } = await supabase
          .from('messages')
          .select('id, role, content')
          .eq('conversation_id', savedConvId)
          .order('created_at', { ascending: true });

        if (history && history.length > 0) {
          const restored: Message[] = history.map((m: any) => ({
            id: m.id,
            role: m.role === 'user' ? 'user' : 'assistant',
            content: m.content,
          }));
          restored.forEach((m) => renderedIdsRef.current.add(m.id));
          setMessages(restored);

          // Check if handoff is already pending for this conversation
          const { data: handoff } = await supabase
            .from('human_handoffs')
            .select('id')
            .eq('conversation_id', savedConvId)
            .in('status', ['pending', 'in_progress'])
            .limit(1);
          if (handoff && handoff.length > 0) setHandoffPending(true);

          return;
        }
      }

      setMessages([{ id: 'welcome', role: 'assistant', content: welcome }]);
    };

    fetchConfig();
  }, [botId]);

  // Supabase Realtime: listen for agent replies
  useEffect(() => {
    if (!conversationId) return;

    const channel = supabase
      .channel(`widget-realtime-${conversationId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `conversation_id=eq.${conversationId}`,
        },
        (payload) => {
          const newId = payload.new.id as string;
          // Only add if we haven't already rendered this message
          if (renderedIdsRef.current.has(newId)) return;
          renderedIdsRef.current.add(newId);

          const newMsg: Message = {
            id: newId,
            role: payload.new.role === 'user' ? 'user' : 'assistant',
            content: payload.new.content,
          };
          setMessages((prev) => [...prev, newMsg]);
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [conversationId]);

  // Auto-scroll on new messages
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const sendMessage = useCallback(async (text: string) => {
    if (!text || isTyping || !botId) return;

    setInput('');
    const userMsgId = Date.now().toString();
    renderedIdsRef.current.add(userMsgId);
    setMessages((prev) => [...prev, { id: userMsgId, role: 'user', content: text }]);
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
        const errorMsg = errorMessageForStatus(res.status, (body as any)?.error);
        setMessages((prev) => [
          ...prev,
          { id: (Date.now() + 1).toString(), role: 'assistant', content: errorMsg, error: true, retryQuery: text },
        ]);
        setIsTyping(false);
        return;
      }

      const contentType = res.headers.get('Content-Type') || '';

      if (contentType.includes('text/event-stream') && res.body) {
        const assistantId = (Date.now() + 1).toString();
        renderedIdsRef.current.add(assistantId);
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
              if (payload.done) {
                if (payload.conversation_id && !conversationId) {
                  setConversationId(payload.conversation_id);
                }
                if (payload.handoff_requested) {
                  setHandoffPending(true);
                }
              }
            } catch { /* skip malformed SSE lines */ }
          }
        }
        return;
      }

      // Fallback: non-streaming
      const data = await res.json();
      if (data.conversation_id && !conversationId) setConversationId(data.conversation_id);
      if (data.handoff_requested) setHandoffPending(true);
      setMessages((prev) => [
        ...prev,
        { id: (Date.now() + 1).toString(), role: 'assistant', content: data.answer || 'Sorry, something went wrong.' },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { id: (Date.now() + 1).toString(), role: 'assistant', content: 'Network error. Check your connection and try again.', error: true, retryQuery: text },
      ]);
    } finally {
      setIsTyping(false);
    }
  }, [botId, conversationId, isTyping]);

  const handleSend = () => sendMessage(input.trim());

  const handleRetry = (retryQuery: string, errorMsgId: string) => {
    setMessages((prev) => {
      const errorIdx = prev.findIndex((m) => m.id === errorMsgId);
      if (errorIdx < 0) return prev;
      const filtered = prev.filter((_, i) => i !== errorIdx && i !== errorIdx - 1);
      return filtered;
    });
    sendMessage(retryQuery);
  };

  const handleRequestHuman = () => {
    sendMessage('__REQUEST_HUMAN_HANDOFF__');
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
        <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, overflow: 'hidden', flexShrink: 0 }}>
          {botConfig.avatarUrl
            ? <img src={botConfig.avatarUrl} alt="Bot" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            : <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 8V4H8"/><rect width="16" height="12" x="4" y="8" rx="2"/><path d="M2 14h2"/><path d="M20 14h2"/><path d="M15 13v2"/><path d="M9 13v2"/>
              </svg>
          }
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
                background: msg.error
                  ? 'hsl(0 84% 95%)'
                  : msg.role === 'user'
                    ? (t['--wt-user-bubble'] || botConfig.primaryColor)
                    : (t['--wt-bot-bubble'] || '#f1f1f4'),
                color: msg.error
                  ? 'hsl(0 72% 30%)'
                  : msg.role === 'user'
                    ? (t['--wt-user-text'] || '#fff')
                    : (t['--wt-bot-text'] || '#1a1a2e'),
                fontSize: 14,
                lineHeight: 1.5,
                wordBreak: 'break-word',
                border: msg.error ? '1px solid hsl(0 72% 80%)' : undefined,
              }}
            >
              {msg.role === 'assistant' && !msg.error ? (
                <div className="embed-markdown">
                  <Markdown remarkPlugins={[remarkGfm]}>{msg.content}</Markdown>
                </div>
              ) : (
                <span style={{ whiteSpace: 'pre-wrap' }}>{msg.content}</span>
              )}
              {msg.error && msg.retryQuery && (
                <button
                  onClick={() => handleRetry(msg.retryQuery!, msg.id)}
                  style={{
                    display: 'block',
                    marginTop: 8,
                    padding: '4px 12px',
                    borderRadius: 6,
                    border: '1px solid hsl(0 72% 60%)',
                    background: 'transparent',
                    color: 'hsl(0 72% 40%)',
                    fontSize: 12,
                    cursor: 'pointer',
                    fontWeight: 500,
                  }}
                >
                  Retry
                </button>
              )}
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

      {/* Markdown styles */}
      <style>{`
        .embed-markdown p { margin: 0 0 8px 0; }
        .embed-markdown p:last-child { margin-bottom: 0; }
        .embed-markdown strong { font-weight: 700; }
        .embed-markdown em { font-style: italic; }
        .embed-markdown ul, .embed-markdown ol { margin: 4px 0 8px 0; padding-left: 20px; }
        .embed-markdown li { margin: 2px 0; }
        .embed-markdown code {
          background: rgba(0,0,0,0.08);
          padding: 1px 5px;
          border-radius: 4px;
          font-family: 'Fira Code', 'Courier New', monospace;
          font-size: 13px;
        }
        .embed-markdown pre {
          background: rgba(0,0,0,0.06);
          padding: 10px 12px;
          border-radius: 8px;
          overflow-x: auto;
          margin: 6px 0;
        }
        .embed-markdown pre code { background: transparent; padding: 0; }
        .embed-markdown a { color: #6366f1; text-decoration: underline; }
        .embed-markdown blockquote {
          border-left: 3px solid rgba(0,0,0,0.2);
          margin: 6px 0;
          padding: 2px 12px;
          opacity: 0.85;
        }
        .embed-markdown table { border-collapse: collapse; margin: 6px 0; font-size: 13px; }
        .embed-markdown th, .embed-markdown td { border: 1px solid rgba(0,0,0,0.15); padding: 4px 8px; }
        .embed-markdown th { font-weight: 600; }
        .embed-markdown h1, .embed-markdown h2, .embed-markdown h3 { font-weight: 700; margin: 8px 0 4px 0; }
        .embed-markdown h1 { font-size: 1.3em; }
        .embed-markdown h2 { font-size: 1.15em; }
        .embed-markdown h3 { font-size: 1.05em; }
        @keyframes pulse-dot { 0%,100% { opacity: 1; } 50% { opacity: 0.4; } }
      `}</style>

      {/* Handoff banner + Talk to human + Input */}
      <div style={{ borderTop: `1px solid ${t['--wt-input-border'] || '#e5e7eb'}`, background: t['--wt-body-bg'] || '#fff' }}>
        {/* Handoff pending banner */}
        {handoffPending && (
          <div style={{
            padding: '6px 16px',
            background: 'hsl(210 100% 95%)',
            color: 'hsl(210 80% 35%)',
            fontSize: 12,
            display: 'flex',
            alignItems: 'center',
            gap: 6,
          }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'hsl(120 60% 50%)', animation: 'pulse-dot 1.5s ease-in-out infinite' }} />
            Waiting for a human agent...
          </div>
        )}

        {/* Talk to human link */}
        {!handoffPending && (
          <div style={{ padding: '4px 16px 0', textAlign: 'center' }}>
            <button
              onClick={handleRequestHuman}
              disabled={isTyping}
              style={{
                background: 'none',
                border: 'none',
                color: t['--wt-body-text'] || '#888',
                fontSize: 11,
                cursor: 'pointer',
                opacity: 0.6,
                textDecoration: 'underline',
                padding: 0,
              }}
            >
              Talk to a human
            </button>
          </div>
        )}

        {/* Input */}
        <div style={{ padding: '8px 16px 12px', display: 'flex', gap: 8 }}>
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
    </div>
  );
}
