import { useConversationMessages, type Message } from '@/hooks/useConversations';
import { Handoff, useAgentReply, useHandoffs } from '@/hooks/useHandoffs';
import { supabase } from '@/integrations/supabase/client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { PageHeader } from '@/components/layout/PageHeader';

type TabKey = 'pending' | 'active' | 'resolved';

export default function Handoffs() {
  const { handoffs, isLoading, updateStatus } = useHandoffs();
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [tab, setTab] = useState<TabKey>('pending');
  const tabsRef = useRef<HTMLElement>(null);

  const pendingHandoffs = handoffs?.filter((h) => h.status === 'pending') || [];
  const inProgressHandoffs = handoffs?.filter((h) => h.status === 'in_progress') || [];
  const resolvedHandoffs = handoffs?.filter((h) => h.status === 'resolved') || [];

  useEffect(() => {
    const el = tabsRef.current as (HTMLElement & { activeTabIndex?: number }) | null;
    if (!el) return;
    const index = tab === 'pending' ? 0 : tab === 'active' ? 1 : 2;
    el.activeTabIndex = index;
    const onChange = () => {
      const i = el.activeTabIndex ?? 0;
      setTab(i === 0 ? 'pending' : i === 1 ? 'active' : 'resolved');
    };
    el.addEventListener('change', onChange);
    return () => el.removeEventListener('change', onChange);
  }, [tab, isLoading]);

  if (isLoading) {
    return (
      <div className="grid min-h-[40vh] place-items-center">
        <md-circular-progress indeterminate aria-label="Loading handoffs" />
      </div>
    );
  }

  const list =
    tab === 'pending' ? pendingHandoffs : tab === 'active' ? inProgressHandoffs : resolvedHandoffs;

  return (
    <div className="mx-auto max-w-6xl md-stack-lg pb-20">
      <PageHeader
        eyebrow="Inbox"
        title="Needs a human"
        description="Your ops inbox — take over sessions that need judgement, context, or a human touch."
        aside={
          <div className="flex gap-2">
            <div className="md-metric min-w-[6.5rem] !gap-1 !p-3 text-center">
              <p className="md-metric__value !text-xl" style={{ color: 'var(--md-sys-color-error)' }}>
                {pendingHandoffs.length}
              </p>
              <p className="md-typescale-label-medium m-0" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
                Pending
              </p>
            </div>
            <div
              className="md-metric min-w-[6.5rem] !gap-1 !p-3 text-center"
              style={{ background: 'var(--md-sys-color-primary)', color: 'var(--md-sys-color-on-primary)' }}
            >
              <p className="md-metric__value !text-xl" style={{ color: 'inherit' }}>
                {inProgressHandoffs.length}
              </p>
              <p className="md-typescale-label-medium m-0 opacity-80">Active</p>
            </div>
          </div>
        }
      />

      <md-tabs ref={tabsRef as never}>
        <md-primary-tab>Pending ({pendingHandoffs.length})</md-primary-tab>
        <md-primary-tab>Active ({inProgressHandoffs.length})</md-primary-tab>
        <md-primary-tab>Resolved ({resolvedHandoffs.length})</md-primary-tab>
      </md-tabs>

      {list.length === 0 ? (
        <div className="grid place-items-center gap-2 py-16" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
          <md-icon style={{ fontSize: 40, opacity: 0.35 }}>
            {tab === 'active' ? 'schedule' : 'check_circle'}
          </md-icon>
          <p className="md-typescale-body-large m-0">
            {tab === 'pending' && 'No pending handoff requests'}
            {tab === 'active' && 'No active conversations'}
            {tab === 'resolved' && 'No resolved handoffs yet'}
          </p>
        </div>
      ) : (
        <div className="md-stack">
          {list.map((handoff) => (
            <HandoffCard
              key={handoff.id}
              handoff={handoff}
              onView={() => setActiveConversationId(handoff.conversation_id)}
              onTakeOver={() => {
                updateStatus.mutate({ id: handoff.id, status: 'in_progress' });
                setActiveConversationId(handoff.conversation_id);
              }}
              onResolve={() => updateStatus.mutate({ id: handoff.id, status: 'resolved' })}
            />
          ))}
        </div>
      )}

      <ConversationDialog
        conversationId={activeConversationId}
        onClose={() => setActiveConversationId(null)}
      />
    </div>
  );
}

function HandoffCard({
  handoff,
  onView,
  onTakeOver,
  onResolve,
}: {
  handoff: Handoff;
  onView: () => void;
  onTakeOver: () => void;
  onResolve: () => void;
}) {
  const chipClass =
    handoff.status === 'pending'
      ? 'md-chip md-chip--error'
      : handoff.status === 'in_progress'
        ? 'md-chip md-chip--warning'
        : 'md-chip md-chip--success';

  return (
    <article className="md-card">
      <div className="md-card__header">
        <div>
          <h3 className="md-typescale-title-medium m-0 flex items-center gap-2">
            <md-icon style={{ fontSize: 20 }}>support_agent</md-icon>
            {handoff.bot_name || 'Unknown agent'}
          </h3>
          <p className="md-typescale-body-medium m-0 mt-1" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
            Requested {new Date(handoff.created_at).toLocaleString()}
          </p>
        </div>
        <span className={chipClass}>{handoff.status.replace('_', ' ')}</span>
      </div>
      <div className="md-card__body md-stack">
        <div
          className="rounded-2xl p-4 md-typescale-body-large"
          style={{ background: 'var(--md-sys-color-surface-container-high)' }}
        >
          <span className="md-typescale-label-medium mb-1 block" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
            Reason
          </span>
          {handoff.reason || 'No reason provided'}
        </div>
        <div className="flex flex-wrap justify-end gap-2">
          <md-outlined-button type="button" onClick={onView}>
            <md-icon slot="icon">forum</md-icon>
            View
          </md-outlined-button>
          {handoff.status === 'pending' && (
            <md-filled-button type="button" onClick={onTakeOver}>
              Take over
            </md-filled-button>
          )}
          {handoff.status === 'in_progress' && (
            <md-filled-tonal-button type="button" onClick={onResolve}>
              <md-icon slot="icon">check_circle</md-icon>
              Mark resolved
            </md-filled-tonal-button>
          )}
        </div>
      </div>
    </article>
  );
}

function ConversationDialog({
  conversationId,
  onClose,
}: {
  conversationId: string | null;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLElement & { open: boolean }>(null);
  const { data: messages, isLoading } = useConversationMessages(conversationId);
  const { sendReply } = useAgentReply();
  const [replyText, setReplyText] = useState('');
  const [realtimeMessages, setRealtimeMessages] = useState<Message[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);

  const allMessages = (() => {
    const dbMsgs = messages ?? [];
    const dbIds = new Set(dbMsgs.map((m) => m.id));
    const newMsgs = realtimeMessages.filter((m) => !dbIds.has(m.id));
    return [...dbMsgs, ...newMsgs];
  })();

  useEffect(() => {
    const el = dialogRef.current;
    if (!el) return;
    el.open = !!conversationId;
  }, [conversationId]);

  useEffect(() => {
    const el = dialogRef.current;
    if (!el) return;
    const handleClose = () => onClose();
    el.addEventListener('close', handleClose);
    el.addEventListener('cancel', handleClose);
    return () => {
      el.removeEventListener('close', handleClose);
      el.removeEventListener('cancel', handleClose);
    };
  }, [onClose]);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [allMessages.length]);

  useEffect(() => {
    setRealtimeMessages([]);
    setReplyText('');
  }, [conversationId]);

  useEffect(() => {
    if (!conversationId) return;
    const channel = supabase
      .channel(`handoff-chat-${conversationId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `conversation_id=eq.${conversationId}`,
        },
        (payload) => {
          const newMsg: Message = {
            id: payload.new.id,
            conversation_id: payload.new.conversation_id,
            role: payload.new.role,
            content: payload.new.content,
            created_at: payload.new.created_at,
          };
          setRealtimeMessages((prev) => [...prev, newMsg]);
        },
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [conversationId]);

  const handleSend = useCallback(() => {
    if (!replyText.trim() || !conversationId || sendReply.isPending) return;
    sendReply.mutate(
      { conversationId, message: replyText.trim() },
      { onSuccess: () => setReplyText('') },
    );
  }, [replyText, conversationId, sendReply]);

  return (
    <md-dialog ref={dialogRef as never} style={{ maxWidth: 'min(96vw, 32rem)', minHeight: '70vh' }}>
      <div slot="headline" className="md-typescale-headline-small">Conversation</div>
      <div slot="content" className="grid gap-3" style={{ minWidth: 'min(100%, 28rem)' }}>
        <div ref={scrollRef} className="max-h-[50vh] min-h-[16rem] space-y-3 overflow-y-auto pr-1">
          {isLoading ? (
            <div className="grid place-items-center py-12">
              <md-circular-progress indeterminate />
            </div>
          ) : allMessages.length === 0 ? (
            <p className="md-typescale-body-large py-12 text-center" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
              No messages yet
            </p>
          ) : (
            allMessages.map((msg) => (
              <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-start' : 'justify-end'}`}>
                <div
                  className="max-w-[85%] rounded-2xl px-3 py-2 md-typescale-body-medium"
                  style={{
                    background: msg.role === 'user'
                      ? 'var(--md-sys-color-surface-container-highest)'
                      : 'var(--md-sys-color-primary)',
                    color: msg.role === 'user'
                      ? 'var(--md-sys-color-on-surface)'
                      : 'var(--md-sys-color-on-primary)',
                  }}
                >
                  <div className="md-typescale-label-small mb-1 opacity-70">
                    {msg.role === 'user' ? 'Visitor' : 'Agent'}
                  </div>
                  <p className="m-0 whitespace-pre-wrap">{msg.content}</p>
                </div>
              </div>
            ))
          )}
        </div>
        <div className="flex items-end gap-2">
          <md-filled-text-field
            label="Reply"
            style={{ flex: 1, width: '100%' }}
            value={replyText}
            disabled={sendReply.isPending || undefined}
            onInput={(event) => setReplyText((event.target as HTMLInputElement).value)}
          />
          <md-filled-icon-button
            type="button"
            onClick={handleSend}
            disabled={!replyText.trim() || sendReply.isPending || undefined}
            aria-label="Send reply"
          >
            <md-icon>send</md-icon>
          </md-filled-icon-button>
        </div>
      </div>
      <div slot="actions">
        <md-text-button type="button" onClick={onClose}>Close</md-text-button>
      </div>
    </md-dialog>
  );
}
