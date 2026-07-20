import { themeConfigs, type WidgetThemeConfig } from '@/components/chat/widget-themes';
import '@/components/chat/widget-effects.css';
import { supabase } from '@/integrations/supabase/client';
import { casualFallbackMessage, isCasualOrLowSignalInput } from '@/lib/chatFallback';
import { linkifyBareUrls } from '@/lib/markdown';
import { useCallback, useEffect, useRef, useState } from 'react';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { useParams, useSearchParams } from 'react-router-dom';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  error?: boolean;
  retryQuery?: string;
  citations?: Citation[];
  /** Set for server-backed rows (used for embed-context polling cursor). */
  created_at?: string;
}

interface Citation {
  chunk: number;
  filename?: string;
  document_id?: string;
  url?: string;
}

function sourceLabel(citation: Citation) {
  const raw = citation.filename || 'Source';
  const cleaned = raw
    .replace(/^.*docs\.stripe\.com_?/i, '')
    .replace(/^.*docs\.aws\.amazon\.com_?/i, '')
    .replace(/^.*[\\\/]/, '')
    .replace(/\.(md|html?|txt|pdf)$/i, '')
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (/checkout/i.test(cleaned)) return 'Checkout docs';
  if (/webhook/i.test(cleaned)) return 'Webhook docs';
  if (/auth/i.test(cleaned)) return 'Auth docs';
  if (/testing/i.test(cleaned)) return 'Testing docs';
  if (/development|environment|get started/i.test(cleaned)) return 'Getting started docs';
  return cleaned.length > 28 ? `${cleaned.slice(0, 25)}...` : `${cleaned || 'Source'} docs`;
}

function uniqueSources(citations?: Citation[]) {
  const sources = new Map<string, Citation>();
  for (const citation of citations ?? []) {
    const key = citation.url || citation.document_id || citation.filename || String(citation.chunk);
    if (!sources.has(key)) sources.set(key, citation);
  }
  return [...sources.values()].slice(0, 3);
}

interface BotConfig {
  name: string;
  welcome_message: string;
  theme: WidgetThemeConfig;
  primaryColor: string;
  avatarUrl?: string;
  quickReplies: string[];
  ctaButtonLabel?: string;
  ctaButtonUrl?: string;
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

  if (status) return errorMessageForStatus(status, serverMsg);
  if (/rate limit/i.test(message)) return errorMessageForStatus(429);
  if (/temporarily unavailable|non-2xx|function invocation|edge function/i.test(message)) {
    return 'I hit a temporary issue while generating the answer. Please try once more.';
  }
  return 'Network error. Check your connection and try again.';
}

interface EmbedContextResponse {
  bot: { name: string };
  config: {
    welcome_message: string;
    widget_theme: string;
    primary_color: string;
    avatar_url: string | null;
    quick_replies: unknown;
    cta_button_label: string | null;
    cta_button_url: string | null;
  };
  messages: { id: string; role: string; content: string; created_at: string }[];
  handoff_pending: boolean;
}

async function postEmbedContext(
  botId: string,
  opts: {
    conversationId?: string | null;
    afterCreatedAt?: string | null;
    widgetSecret?: string | null;
  },
): Promise<{ res: Response; data: EmbedContextResponse | null }> {
  const { data, error } = await supabase.functions.invoke('embed-context', {
    body: { bot_id: botId, conversation_id: opts.conversationId, after_created_at: opts.afterCreatedAt, widget_secret: opts.widgetSecret },
  });

  if (error) {
    return { res: new Response(error.message, { status: 500 }), data: null };
  }

  const res = data instanceof Response ? data : new Response(JSON.stringify(data), { status: 200 });
  const parsedData = data instanceof Response ? await data.json() : data;
  
  return { res, data: parsedData as EmbedContextResponse };
}

export default function Embed() {
  const { botId } = useParams<{ botId: string }>();
  const [searchParams] = useSearchParams();
  const widgetSecret =
    searchParams.get('ws')?.trim() ||
    searchParams.get('secret')?.trim() ||
    null;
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
  const [quickRepliesVisible, setQuickRepliesVisible] = useState(true);
  const scrollRef = useRef<HTMLDivElement>(null);
  // Track message IDs we've already rendered (to deduplicate realtime events)
  const renderedIdsRef = useRef<Set<string>>(new Set());
  const pollCursorRef = useRef<string | null>(null);
  const conversationIdRef = useRef<string | null>(conversationId);
  useEffect(() => {
    conversationIdRef.current = conversationId;
  }, [conversationId]);
  /** One in-flight chat-request + short queue to avoid Gemini free-tier RPM spikes */
  const sendLockRef = useRef(false);
  const queuedSendsRef = useRef<string[]>([]);
  const MAX_QUEUED_SENDS = 5;

  const reconcileConversationFromServer = useCallback(async () => {
    const cid = conversationIdRef.current;
    if (!botId || !cid) return;
    const { res, data } = await postEmbedContext(botId, {
      conversationId: cid,
      widgetSecret,
    });
    if (!res.ok || !data?.messages?.length) return;
    const restored: Message[] = data.messages.map((m) => ({
      id: m.id,
      role: m.role === 'user' ? 'user' : 'assistant',
      content: m.content,
      created_at: m.created_at,
    }));
    renderedIdsRef.current = new Set(restored.map((m) => m.id));
    const maxTs = restored.reduce(
      (acc, m) => (m.created_at && (!acc || m.created_at > acc) ? m.created_at : acc),
      '' as string,
    );
    pollCursorRef.current = maxTs || null;
    setMessages(restored);
    if (data.handoff_pending !== undefined) setHandoffPending(data.handoff_pending);
  }, [botId, widgetSecret]);

  // Persist conversationId to localStorage
  useEffect(() => {
    if (conversationId && botId) {
      localStorage.setItem(`fa_conv_${botId}`, conversationId);
    }
  }, [conversationId, botId]);

  // Fetch bot config + conversation history (Edge Function + service role; RLS blocks direct anon reads)
  useEffect(() => {
    if (!botId) return;

    const fetchConfig = async () => {
      const savedConvId = localStorage.getItem(`fa_conv_${botId}`);

      const run = async (conversationIdArg: string | null) => {
        const { res, data } = await postEmbedContext(botId, {
          conversationId: conversationIdArg,
          widgetSecret,
        });
        return { res, data };
      };

      let { res, data } = await run(savedConvId);

      if (res.status === 404 && savedConvId) {
        localStorage.removeItem(`fa_conv_${botId}`);
        setConversationId(null);
        conversationIdRef.current = null;
        ({ res, data } = await run(null));
      }

      if (!data) {
        const msg =
          res.status === 403
            ? errorMessageForStatus(403)
            : res.status === 404
              ? errorMessageForStatus(404)
              : 'Unable to load the chat widget.';
        setBotConfig({
          name: 'Chat',
          welcome_message: msg,
          theme: themeConfigs.classic,
          primaryColor: '#dfff68',
          avatarUrl: '',
          quickReplies: [],
        });
        setMessages([{ id: 'welcome', role: 'assistant', content: msg, error: true }]);
        return;
      }

      const welcome = data.config.welcome_message || 'Hello! How can I help you today?';
      const themeId = data.config.widget_theme || 'classic';
      const primaryColor = data.config.primary_color || '#dfff68';
      const avatarUrl = data.config.avatar_url || '';
      const quickReplies: string[] = Array.isArray(data.config.quick_replies)
        ? (data.config.quick_replies as string[])
        : [];
      const theme = themeId in themeConfigs
        ? themeConfigs[themeId as keyof typeof themeConfigs]
        : themeConfigs.classic;

      setBotConfig({
        name: data.bot?.name || 'AI Assistant',
        welcome_message: welcome,
        theme,
        primaryColor,
        avatarUrl,
        quickReplies,
        ctaButtonLabel: data.config.cta_button_label || undefined,
        ctaButtonUrl: data.config.cta_button_url || undefined,
      });
      window.parent?.postMessage(
        {
          type: 'forgeagent:config',
          botId,
          name: data.bot?.name || 'AI Assistant',
          avatarUrl,
          primaryColor,
        },
        '*',
      );

      if (data.messages.length > 0) {
        const restored: Message[] = data.messages.map((m) => ({
          id: m.id,
          role: m.role === 'user' ? 'user' : 'assistant',
          content: m.content,
          created_at: m.created_at,
        }));
        restored.forEach((m) => renderedIdsRef.current.add(m.id));
        const maxTs = restored.reduce(
          (acc, m) => (m.created_at && (!acc || m.created_at > acc) ? m.created_at : acc),
          '' as string,
        );
        pollCursorRef.current = maxTs || null;
        setMessages(restored);
        setHandoffPending(data.handoff_pending);
      } else {
        setMessages([{ id: 'welcome', role: 'assistant', content: welcome }]);
        pollCursorRef.current = null;
        setHandoffPending(false);
      }
    };

    void fetchConfig();
  }, [botId, widgetSecret]);

  // Poll for human/agent messages (no direct Realtime; RLS blocks anon on messages)
  useEffect(() => {
    if (!conversationId || !botId) return;

    const tick = async () => {
      if (document.visibilityState === 'hidden') return;
      const after = pollCursorRef.current;
      if (!after) return;

      const { res, data } = await postEmbedContext(botId, {
        conversationId,
        afterCreatedAt: after,
        widgetSecret,
      });

      if (!res.ok || !data) return;

      if (data.handoff_pending !== undefined) {
        setHandoffPending(data.handoff_pending);
      }

      for (const m of data.messages) {
        if (renderedIdsRef.current.has(m.id)) continue;
        renderedIdsRef.current.add(m.id);
        const newMsg: Message = {
          id: m.id,
          role: m.role === 'user' ? 'user' : 'assistant',
          content: m.content,
          created_at: m.created_at,
        };
        setMessages((prev) => [...prev, newMsg]);
        if (m.created_at && (!pollCursorRef.current || m.created_at > pollCursorRef.current)) {
          pollCursorRef.current = m.created_at;
        }
      }
    };

    const id = window.setInterval(() => void tick(), 4000);
    return () => window.clearInterval(id);
  }, [conversationId, botId, widgetSecret]);

  // Auto-scroll on new messages
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const sendMessage = useCallback(async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || !botId) return;

    if (sendLockRef.current) {
      if (queuedSendsRef.current.length < MAX_QUEUED_SENDS) {
        queuedSendsRef.current.push(trimmed);
      }
      return;
    }

    sendLockRef.current = true;
    setInput('');
    setQuickRepliesVisible(false);
    const userMsgId = Date.now().toString();
    renderedIdsRef.current.add(userMsgId);
    setMessages((prev) => [...prev, { id: userMsgId, role: 'user', content: trimmed }]);
    setIsTyping(true);

    try {
      const { data, error } = await supabase.functions.invoke('chat-response', {
        body: {
          bot_id: botId,
          query: trimmed,
          conversation_id: conversationIdRef.current,
          stream: false,
          widget: true,
          ...(widgetSecret ? { widget_secret: widgetSecret } : {}),
        },
      });

      if (error) {
        const canUseCasualFallback = isCasualOrLowSignalInput(trimmed);
        const errorText = canUseCasualFallback
          ? casualFallbackMessage(trimmed, botConfig?.name ? `${botConfig.name}'s docs` : 'the uploaded docs')
          : await friendlyFunctionError(error);
        setMessages((prev) => [
          ...prev,
          {
            id: (Date.now() + 1).toString(),
            role: 'assistant',
            content: errorText,
            error: canUseCasualFallback ? undefined : true,
            retryQuery: canUseCasualFallback ? undefined : trimmed,
          },
        ]);
        setIsTyping(false);
        sendLockRef.current = false;
        return;
      }

      const res = data instanceof Response ? data : null;
      if (!res && !data) throw new Error('No response from function');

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
            citations: payload.citations,
          },
        ]);
        setIsTyping(false);
        sendLockRef.current = false;
        return;
      }

      if (!res) throw new Error('Unexpected non-response data');

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        const errorMsg = errorMessageForStatus(res.status, (body as any)?.error);
        setMessages((prev) => [
          ...prev,
          { id: (Date.now() + 1).toString(), role: 'assistant', content: errorMsg, error: true, retryQuery: trimmed },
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
                if (payload.conversation_id && !conversationIdRef.current) {
                  conversationIdRef.current = payload.conversation_id;
                  setConversationId(payload.conversation_id);
                }
                if (payload.handoff_requested) {
                  setHandoffPending(true);
                }
                if (payload.citations) {
                  setMessages((prev) =>
                    prev.map((msg) =>
                      msg.id === assistantId
                        ? { ...msg, citations: payload.citations }
                        : msg,
                    ),
                  );
                }
                void reconcileConversationFromServer();
              }
            } catch { /* skip malformed SSE lines */ }
          }
        }
        return;
      }

      // Fallback: non-streaming
      const json = await res.json();
      if (json.conversation_id && !conversationIdRef.current) {
        conversationIdRef.current = json.conversation_id;
        setConversationId(json.conversation_id);
      }
      if (json.handoff_requested) setHandoffPending(true);
      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: json.answer || 'Sorry, something went wrong.',
          citations: json.citations,
        },
      ]);
      void reconcileConversationFromServer();
    } catch (err) {
      const canUseCasualFallback = isCasualOrLowSignalInput(trimmed);
      const errorText = canUseCasualFallback
        ? casualFallbackMessage(trimmed, botConfig?.name ? `${botConfig.name}'s docs` : 'the uploaded docs')
        : await friendlyFunctionError(err);
      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: errorText,
          error: canUseCasualFallback ? undefined : true,
          retryQuery: canUseCasualFallback ? undefined : trimmed,
        },
      ]);
    } finally {
      setIsTyping(false);
      sendLockRef.current = false;
      const next = queuedSendsRef.current.shift();
      if (next) void sendMessage(next);
    }
  }, [botConfig?.name, botId, widgetSecret, reconcileConversationFromServer]);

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
        <div style={{ width: 28, height: 28, border: '3px solid #dfff68', borderTop: '3px solid transparent', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
        <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
      </div>
    );
  }

  const t = botConfig.theme.vars;
  const fontFamily = botConfig.theme.fontFamily || '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
  const radius = t['--wt-radius'] || '0.75rem';
  const bubbleRadius = t['--wt-bubble-radius'] || '1rem';
  const lastBotMsgId = [...messages].reverse().find(m => m.role === 'assistant' && !m.error)?.id;

  return (
    <div
      className={botConfig.theme.effectClass}
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100vh',
        fontFamily,
        background: t['--wt-body-bg'] || '#fff',
        color: t['--wt-body-text'] || '#1a1a2e',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Header */}
      <div style={{ padding: '14px 16px', background: t['--wt-header-bg'] || botConfig.primaryColor, color: t['--wt-header-text'] || '#fff', display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={{
          width: 32,
          height: 32,
          borderRadius: botConfig.avatarUrl ? 0 : '50%',
          background: botConfig.avatarUrl ? 'transparent' : 'rgba(255,255,255,0.2)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: 14,
          overflow: botConfig.avatarUrl ? 'visible' : 'hidden',
          flexShrink: 0,
        }}>
          {botConfig.avatarUrl
            ? <img src={botConfig.avatarUrl} alt="Bot" style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block' }} />
            : <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 8V4H8"/><rect width="16" height="12" x="4" y="8" rx="2"/><path d="M2 14h2"/><path d="M20 14h2"/><path d="M15 13v2"/><path d="M9 13v2"/>
              </svg>
          }
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 600, fontSize: 14 }}>{botConfig.name}</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, minWidth: 0 }}>
            <span style={{ opacity: 0.76, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>Business assistant</span>
            <a
              href="https://forgeagent.in"
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: 'inherit', opacity: 0.55, fontWeight: 600, textDecoration: 'none', whiteSpace: 'nowrap' }}
            >
              by ForgeAgent.in
            </a>
          </div>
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
      <div ref={scrollRef} className="forgeagent-scrollbar-hidden" style={{ flex: 1, overflowY: 'auto', padding: 16, display: 'flex', flexDirection: 'column', gap: 12, background: t['--wt-body-bg'] || '#fff', color: t['--wt-body-text'] || '#1a1a2e' }}>
        {messages.map((msg) => (
          <div
            key={msg.id}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: msg.role === 'user' ? 'flex-end' : 'flex-start',
            }}
          >
            {/* Row: avatar + bubble */}
            <div
              style={{
                display: 'flex',
                alignItems: 'flex-end',
                gap: msg.role === 'user' ? 0 : 8,
                width: '100%',
                justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start',
              }}
            >
              {msg.role === 'assistant' && !msg.error && (
                <div style={{
                  width: 28,
                  height: 28,
                  borderRadius: botConfig.avatarUrl ? 0 : '50%',
                  background: botConfig.avatarUrl ? 'transparent' : (t['--wt-bot-bubble'] || 'rgba(0,0,0,0.08)'),
                  border: botConfig.avatarUrl ? 'none' : `1px solid ${t['--wt-input-border'] || '#e5e7eb'}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  overflow: botConfig.avatarUrl ? 'visible' : 'hidden',
                }}>
                  {botConfig.avatarUrl
                    ? <img src={botConfig.avatarUrl} alt="Bot" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                    : <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={t['--wt-bot-text'] || '#999'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M12 8V4H8"/><rect width="16" height="12" x="4" y="8" rx="2"/><path d="M2 14h2"/><path d="M20 14h2"/><path d="M15 13v2"/><path d="M9 13v2"/>
                      </svg>
                  }
                </div>
              )}
              {/* Bubble */}
              <div
                style={{
                  maxWidth: '82%',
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
                    <Markdown
                      remarkPlugins={[remarkGfm]}
                      components={{
                        a: ({ href, children }) => (
                          <a href={href} target="_blank" rel="noopener noreferrer">
                            {children}
                          </a>
                        ),
                      }}
                    >
                      {linkifyBareUrls(msg.content)}
                    </Markdown>
                  </div>
                ) : (
                  <span style={{ whiteSpace: 'pre-wrap' }}>{msg.content}</span>
                )}

                {uniqueSources(msg.citations).length > 0 && (
                  <div style={{ display: 'none', flexWrap: 'wrap', alignItems: 'center', gap: 4, marginTop: 10, paddingTop: 8, fontSize: 10, color: t['--wt-bot-text'] || '#1a1a2e', opacity: 0.68 }}>
                    <span style={{ fontWeight: 700 }}>{uniqueSources(msg.citations).length > 1 ? 'Sources:' : 'Source:'}</span>
                    {uniqueSources(msg.citations).map((source, i) => {
                      const commonStyle = {
                        display: 'inline',
                        maxWidth: 140,
                        padding: 0,
                        fontSize: 10,
                        fontWeight: 700,
                        color: t['--wt-bot-text'] || '#1a1a2e',
                        background: 'transparent',
                        border: 'none',
                        textDecoration: source.url ? 'underline' : 'none',
                        textUnderlineOffset: 2,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap' as const,
                      };
                      return source.url ? (
                        <a
                          key={`${source.chunk}-${i}`}
                          href={source.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          title={source.filename || 'Source Document'}
                          style={commonStyle}
                        >
                          {sourceLabel(source)}
                        </a>
                      ) : (
                        <span
                          key={`${source.chunk}-${i}`}
                          title={source.filename || 'Source Document'}
                          style={commonStyle}
                        >
                          {sourceLabel(source)}
                        </span>
                      );
                    })}
                  </div>
                )}

                {/* CTA button — welcome message only */}
                {msg.id === 'welcome' && botConfig.ctaButtonLabel && botConfig.ctaButtonUrl && (
                  <a
                    href={botConfig.ctaButtonUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      display: 'inline-block',
                      marginTop: 10,
                      padding: '7px 16px',
                      borderRadius: bubbleRadius,
                      background: t['--wt-body-text'] || '#1a1a2e',
                      color: t['--wt-body-bg'] || '#ffffff',
                      fontSize: 13,
                      fontWeight: 600,
                      textDecoration: 'none',
                      letterSpacing: '0.01em',
                    }}
                  >
                    {botConfig.ctaButtonLabel}
                  </a>
                )}

                {/* Retry button */}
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

            {/* Quick reply pills — below last bot message only */}
            {msg.id === lastBotMsgId && quickRepliesVisible && botConfig.quickReplies.length > 0 && !isTyping && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 6, paddingLeft: 36 }}>
                {botConfig.quickReplies.map((reply, idx) => (
                  <button
                    key={idx}
                    onClick={() => sendMessage(reply)}
                    style={{
                      padding: '5px 12px',
                      borderRadius: 999,
                      border: `1.5px solid ${t['--wt-user-bubble'] || botConfig.primaryColor}`,
                      background: 'transparent',
                      color: t['--wt-user-bubble'] || botConfig.primaryColor,
                      fontSize: 12,
                      fontWeight: 500,
                      cursor: 'pointer',
                      whiteSpace: 'nowrap',
                      fontFamily,
                      lineHeight: 1.4,
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = t['--wt-user-bubble'] || botConfig.primaryColor;
                      e.currentTarget.style.color = t['--wt-user-text'] || '#fff';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = 'transparent';
                      e.currentTarget.style.color = t['--wt-user-bubble'] || botConfig.primaryColor;
                    }}
                  >
                    {reply}
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}
        {isTyping && (
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8 }}>
            <div style={{
              width: 28,
              height: 28,
              borderRadius: botConfig.avatarUrl ? 0 : '50%',
              background: botConfig.avatarUrl ? 'transparent' : (t['--wt-bot-bubble'] || 'rgba(0,0,0,0.08)'),
              border: botConfig.avatarUrl ? 'none' : `1px solid ${t['--wt-input-border'] || '#e5e7eb'}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
              overflow: botConfig.avatarUrl ? 'visible' : 'hidden',
            }}>
              {botConfig.avatarUrl
                ? <img src={botConfig.avatarUrl} alt="Bot" style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block' }} />
                : <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={t['--wt-bot-text'] || '#999'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 8V4H8"/><rect width="16" height="12" x="4" y="8" rx="2"/><path d="M2 14h2"/><path d="M20 14h2"/><path d="M15 13v2"/><path d="M9 13v2"/>
                  </svg>
              }
            </div>
            <div style={{ display: 'flex', gap: 4, padding: '10px 14px', background: t['--wt-bot-bubble'] || '#f1f1f4', borderRadius: bubbleRadius, width: 'fit-content' }}>
              <span style={{ width: 6, height: 6, borderRadius: '50%', background: t['--wt-body-text'] || '#999', opacity: 0.5, animation: 'bounce 1.4s infinite ease-in-out', animationDelay: '0s' }} />
              <span style={{ width: 6, height: 6, borderRadius: '50%', background: t['--wt-body-text'] || '#999', opacity: 0.5, animation: 'bounce 1.4s infinite ease-in-out', animationDelay: '0.2s' }} />
              <span style={{ width: 6, height: 6, borderRadius: '50%', background: t['--wt-body-text'] || '#999', opacity: 0.5, animation: 'bounce 1.4s infinite ease-in-out', animationDelay: '0.4s' }} />
              <style>{`@keyframes bounce { 0%,80%,100% { transform:scale(0) } 40% { transform:scale(1) } }`}</style>
            </div>
          </div>
        )}
      </div>

      {/* Markdown styles */}
      <style>{`
        html, body, #root { width: 100%; height: 100%; overflow: hidden; scrollbar-width: none; }
        html::-webkit-scrollbar, body::-webkit-scrollbar { width: 0; height: 0; display: none; }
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
        .embed-markdown a { color: #2563eb !important; text-decoration: underline; text-underline-offset: 2px; font-weight: 600; }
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
