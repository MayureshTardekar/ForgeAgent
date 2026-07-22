import { useBots } from '@/hooks/useBots';
import {
  useConversationMessages,
  useConversations,
  type Conversation,
  type Message,
} from '@/hooks/useConversations';
import { formatDistanceToNow } from 'date-fns';
import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { exportConversationToTxt, exportConversationToJson } from '@/lib/export-utils';
import { PageHeader, PageLoadingState } from '@/components/layout/PageHeader';

function MessageBubble({ message }: { message: Message }) {
  const isUser = message.role === 'user';
  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div
        className="max-w-[80%] rounded-2xl px-4 py-3 md-typescale-body-large"
        style={{
          background: isUser ? 'var(--md-sys-color-primary)' : 'var(--md-sys-color-surface-container-highest)',
          color: isUser ? 'var(--md-sys-color-on-primary)' : 'var(--md-sys-color-on-surface)',
        }}
      >
        {message.content}
        {message.created_at && (
          <p className="md-typescale-label-small m-0 mt-2 opacity-70">
            {formatDistanceToNow(new Date(message.created_at), { addSuffix: true })}
          </p>
        )}
      </div>
    </div>
  );
}

export default function Conversations() {
  const { pathname } = useLocation();
  const embedded = pathname.includes('/insights');
  const [botFilter, setBotFilter] = useState('all');
  const [selected, setSelected] = useState<Conversation | null>(null);
  const { data: bots = [] } = useBots();
  const { data: conversations = [], isLoading } = useConversations(
    botFilter === 'all' ? undefined : botFilter,
  );
  const { data: messages = [], isLoading: messagesLoading } = useConversationMessages(selected?.id ?? null);

  if (isLoading) return <PageLoadingState label="Loading conversations" />;

  if (selected) {
    return (
      <div className="md-stack-lg pb-20">
        <md-text-button type="button" onClick={() => setSelected(null)}>
          <md-icon slot="icon">arrow_back</md-icon>
          All conversations
        </md-text-button>
        <section className="md-card">
          <div className="md-card__body md-stack">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h1 className="md-typescale-title-large m-0">{selected.bot_name}</h1>
                <p className="md-typescale-body-medium m-0 mt-1" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
                  {selected.message_count} messages
                  {selected.started_at && (
                    <> · {formatDistanceToNow(new Date(selected.started_at), { addSuffix: true })}</>
                  )}
                </p>
              </div>
              <div className="flex gap-2">
                <md-outlined-button
                  type="button"
                  disabled={!messages.length || undefined}
                  onClick={() => exportConversationToTxt(selected, messages)}
                >
                  Export TXT
                </md-outlined-button>
                <md-outlined-button
                  type="button"
                  disabled={!messages.length || undefined}
                  onClick={() => exportConversationToJson(selected, messages)}
                >
                  Export JSON
                </md-outlined-button>
              </div>
            </div>
            <div className="min-h-[20rem] space-y-3">
              {messagesLoading ? (
                <div className="grid place-items-center py-16">
                  <md-circular-progress indeterminate />
                </div>
              ) : messages.length === 0 ? (
                <p className="md-typescale-body-large py-12 text-center" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
                  No messages found
                </p>
              ) : (
                messages.map((msg) => <MessageBubble key={msg.id} message={msg} />)
              )}
            </div>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className={embedded ? 'md-stack pb-8' : 'md-stack-lg pb-20'}>
      {!embedded && (
        <PageHeader
          eyebrow="Conversations"
          title="Visitor threads"
          description="Review what people ask and where knowledge needs work."
        />
      )}
      <div className="flex flex-wrap items-center gap-2">
        <span className="md-chip">{conversations.length} total</span>
        <md-outlined-select
          label="Agent"
          value={botFilter}
          style={{ minWidth: '11rem' }}
          onChange={(event) => {
            const value = (event.target as HTMLElement & { value?: string }).value;
            if (value) setBotFilter(value);
          }}
        >
          <md-select-option value="all">
            <div slot="headline">All agents</div>
          </md-select-option>
          {bots.map((bot) => (
            <md-select-option key={bot.id} value={bot.id}>
              <div slot="headline">{bot.name}</div>
            </md-select-option>
          ))}
        </md-outlined-select>
      </div>

      {conversations.length === 0 ? (
        <section className="md-card">
          <div className="grid min-h-[18rem] place-items-center gap-2 p-10 text-center">
            <span className="md-metric__icon"><md-icon>forum</md-icon></span>
            <h3 className="md-typescale-title-large m-0">No conversations yet</h3>
            <p className="md-typescale-body-large m-0 max-w-md" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
              Threads appear here when an embedded agent receives its first message.
            </p>
          </div>
        </section>
      ) : (
        <section className="md-card">
          <div className="md-list">
            {conversations.map((conv) => (
              <button key={conv.id} type="button" className="md-list-item" onClick={() => setSelected(conv)}>
                <span className="md-list-item__icon"><md-icon>chat</md-icon></span>
                <span className="min-w-0">
                  <span className="md-list-item__title">{conv.bot_name}</span>
                  <span className="md-list-item__support block truncate">
                    {conv.last_message || `${conv.message_count} messages`}
                  </span>
                </span>
                <span className="md-typescale-label-medium whitespace-nowrap" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
                  {conv.last_message_at
                    ? formatDistanceToNow(new Date(conv.last_message_at), { addSuffix: true })
                    : ''}
                </span>
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
