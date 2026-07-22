import { ActionsManager } from '@/components/bot/ActionsManager';
import { BotConfigForm, type BotConfigData } from '@/components/bot/BotConfigForm';
import { BotInfoCard } from '@/components/bot/BotInfoCard';
import { DomainWhitelist } from '@/components/bot/DomainWhitelist';
import { EmbedCodeGenerator } from '@/components/bot/EmbedCodeGenerator';
import { ChatWidget } from '@/components/chat/ChatWidget';
import { BotPreviewConfig } from '@/components/chat/BotPreviewConfig';
import { DocumentList } from '@/components/documents/DocumentList';
import { DocumentUploader } from '@/components/documents/DocumentUploader';
import { PageLoadingState } from '@/components/layout/PageHeader';
import { useUpdateBotConfig } from '@/hooks/useBots';
import {
  useConversationMessages,
  useConversations,
  type Conversation,
  type Message,
} from '@/hooks/useConversations';
import { useDeleteDocument, useDocuments, useScrapeUrl, useUploadDocument } from '@/hooks/useDocuments';
import { supabase } from '@/integrations/supabase/client';
import { exportConversationToJson, exportConversationToTxt } from '@/lib/export-utils';
import { useQuery } from '@tanstack/react-query';
import { formatDistanceToNow } from 'date-fns';
import { useMemo, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';

const STEPS = [
  { id: 'setup', label: 'Setup', icon: 'tune' },
  { id: 'knowledge', label: 'Knowledge', icon: 'menu_book' },
  { id: 'play', label: 'Play', icon: 'play_arrow' },
  { id: 'share', label: 'Share', icon: 'code' },
  { id: 'activity', label: 'Activity', icon: 'forum' },
] as const;

type StepId = (typeof STEPS)[number]['id'];

function isStep(value: string | null): value is StepId {
  return STEPS.some((s) => s.id === value);
}

export default function AgentStudio() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const stepParam = searchParams.get('step');
  const step: StepId = isStep(stepParam) ? stepParam : 'setup';
  const updateBotConfig = useUpdateBotConfig();
  const [setupSub, setSetupSub] = useState<'basics' | 'advanced'>('basics');
  const [urlInput, setUrlInput] = useState('');
  const [selectedThread, setSelectedThread] = useState<Conversation | null>(null);

  const { data: bot, isLoading } = useQuery({
    queryKey: ['bot', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('bots')
        .select(`*, bot_configs (*)`)
        .eq('id', id!)
        .single();
      if (error) throw error;
      return data;
    },
    enabled: !!id,
  });

  const { data: documents = [] } = useDocuments(id);
  const uploadMutation = useUploadDocument();
  const deleteMutation = useDeleteDocument();
  const scrapeMutation = useScrapeUrl();
  const { data: conversations = [], isLoading: convLoading } = useConversations(id);
  const { data: messages = [], isLoading: msgLoading } = useConversationMessages(selectedThread?.id ?? null);

  const setStep = (next: StepId) => {
    setSelectedThread(null);
    setSearchParams({ step: next }, { replace: true });
  };

  const readyCount = useMemo(
    () => documents.filter((d) => d.status === 'ready').length,
    [documents],
  );

  const handleSaveConfig = (data: BotConfigData) => {
    if (!id) return;
    updateBotConfig.mutate({ botId: id, config: data });
  };

  if (isLoading) return <PageLoadingState label="Opening studio" />;

  if (!bot) {
    return (
      <div className="grid min-h-[40vh] place-items-center gap-3">
        <p className="md-typescale-body-large" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
          Agent not found
        </p>
        <md-filled-button type="button" onClick={() => navigate('/dashboard/agents')}>
          Back to agents
        </md-filled-button>
      </div>
    );
  }

  const config = bot.bot_configs as {
    welcome_message?: string;
    primary_color?: string;
    widget_theme?: string;
    suggested_messages?: string[];
    quick_replies?: string[];
    avatar_url?: string;
    cta_button_label?: string;
    cta_button_url?: string;
  } | null;

  return (
    <div className="md-stack-lg pb-24">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <md-text-button type="button" onClick={() => navigate('/dashboard/agents')}>
            <md-icon slot="icon">arrow_back</md-icon>
            Agents
          </md-text-button>
          <h1 className="md-typescale-headline-small m-0 mt-2">{bot.name}</h1>
          <p className="md-typescale-body-medium m-0 mt-1" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
            Agent studio · {readyCount} ready source{readyCount === 1 ? '' : 's'}
          </p>
        </div>
        <span className={bot.is_active ? 'md-chip md-chip--success' : 'md-chip'}>
          {bot.is_active ? 'Live' : 'Draft'}
        </span>
      </header>

      {/* Deploy step rail — the product spine */}
      <nav
        className="flex gap-1 overflow-x-auto rounded-2xl p-1"
        style={{ background: 'var(--md-sys-color-surface-container)' }}
        aria-label="Studio steps"
      >
        {STEPS.map((s, index) => {
          const active = step === s.id;
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => setStep(s.id)}
              className="flex min-w-[6.5rem] flex-1 flex-col items-center gap-1 rounded-xl px-2 py-2.5 transition-colors"
              style={{
                border: 0,
                cursor: 'pointer',
                font: 'inherit',
                background: active ? 'var(--md-sys-color-primary)' : 'transparent',
                color: active ? 'var(--md-sys-color-on-primary)' : 'var(--md-sys-color-on-surface)',
              }}
              aria-current={active ? 'step' : undefined}
            >
              <span className="flex items-center gap-1">
                <span className="md-typescale-label-small opacity-80">{index + 1}</span>
                <md-icon style={{ fontSize: '1.15rem' }}>{s.icon}</md-icon>
              </span>
              <span className="md-typescale-label-large">{s.label}</span>
            </button>
          );
        })}
      </nav>

      {step === 'setup' && (
        <div className="md-stack">
          <div className="flex flex-wrap gap-2">
            <md-filter-chip
              label="Basics"
              selected={setupSub === 'basics' || undefined}
              onClick={() => setSetupSub('basics')}
            />
            <md-filter-chip
              label="Advanced"
              selected={setupSub === 'advanced' || undefined}
              onClick={() => setSetupSub('advanced')}
            />
          </div>
          {setupSub === 'basics' ? (
            <div className="grid gap-4 lg:grid-cols-2">
              <BotInfoCard bot={bot} />
              <BotConfigForm
                bot={bot}
                onSave={handleSaveConfig}
                isSaving={updateBotConfig.isPending}
              />
            </div>
          ) : (
            <div className="md-stack">
              <ActionsManager botId={bot.id} />
              <DomainWhitelist botId={bot.id} />
            </div>
          )}
          <div className="flex justify-end">
            <md-filled-button type="button" onClick={() => setStep('knowledge')}>
              Next: Knowledge
              <md-icon slot="icon">arrow_forward</md-icon>
            </md-filled-button>
          </div>
        </div>
      )}

      {step === 'knowledge' && (
        <div className="md-stack">
          <p className="md-typescale-body-large m-0" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
            Sources must be <strong>Ready</strong> before you trust playground answers.
          </p>
          <div className="grid gap-4 lg:grid-cols-2">
            <div className="md-stack">
              <section className="md-card">
                <div className="md-card__header">
                  <h2 className="md-typescale-title-medium m-0">Upload</h2>
                </div>
                <div className="md-card__body">
                  <DocumentUploader
                    onUpload={(file) => id && uploadMutation.mutate({ botId: id, file })}
                    isUploading={uploadMutation.isPending}
                  />
                </div>
              </section>
              <section className="md-card">
                <div className="md-card__header">
                  <h2 className="md-typescale-title-medium m-0">Import URL</h2>
                </div>
                <div className="md-card__body md-stack">
                  <md-filled-text-field
                    label="Page URL"
                    type="url"
                    style={{ width: '100%' }}
                    value={urlInput}
                    onInput={(e) => setUrlInput((e.target as HTMLInputElement).value)}
                  />
                  <md-filled-button
                    type="button"
                    disabled={!urlInput.trim() || scrapeMutation.isPending || undefined}
                    onClick={() => {
                      if (!id || !urlInput.trim()) return;
                      scrapeMutation.mutate({ botId: id, url: urlInput.trim() });
                      setUrlInput('');
                    }}
                  >
                    {scrapeMutation.isPending ? 'Importing…' : 'Import'}
                  </md-filled-button>
                </div>
              </section>
            </div>
            <section className="md-card">
              <div className="md-card__header">
                <h2 className="md-typescale-title-medium m-0">Sources</h2>
              </div>
              <div className="md-card__body">
                <DocumentList
                  documents={documents}
                  onDelete={(documentId, filePath) =>
                    id && deleteMutation.mutate({ documentId, filePath, botId: id })
                  }
                  isDeleting={deleteMutation.isPending}
                />
              </div>
            </section>
          </div>
          <div className="flex flex-wrap justify-between gap-2">
            <md-text-button type="button" onClick={() => setStep('setup')}>Back</md-text-button>
            <md-filled-button type="button" onClick={() => setStep('play')}>
              Next: Play
              <md-icon slot="icon">arrow_forward</md-icon>
            </md-filled-button>
          </div>
        </div>
      )}

      {step === 'play' && (
        <div className="md-stack">
          {readyCount === 0 && (
            <div
              className="rounded-xl p-4"
              style={{
                background: 'var(--md-sys-color-tertiary-container)',
                color: 'var(--md-sys-color-on-tertiary-container)',
              }}
            >
              <p className="md-typescale-body-large m-0">
                No ready sources yet — answers may be weak. Add knowledge first.
              </p>
              <md-text-button type="button" onClick={() => setStep('knowledge')} className="mt-2">
                Go to Knowledge
              </md-text-button>
            </div>
          )}
          <div className="grid gap-4 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
            <BotPreviewConfig bot={bot} />
            <div
              className="relative flex min-h-[28rem] items-center justify-center overflow-hidden rounded-3xl sm:min-h-[36rem]"
              style={{
                background: 'var(--md-sys-color-surface-container-low)',
                boxShadow: 'inset 0 0 0 1px var(--md-sys-color-outline-variant)',
              }}
            >
              <p className="md-typescale-label-medium absolute left-4 top-4 m-0" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
                Visitor canvas
              </p>
              <ChatWidget
                botId={bot.id}
                botName={bot.name}
                welcomeMessage={config?.welcome_message || undefined}
                primaryColor={config?.primary_color || undefined}
                theme={config?.widget_theme || undefined}
                suggestedMessages={config?.suggested_messages ?? []}
                quickReplies={Array.isArray(config?.quick_replies) ? config.quick_replies : []}
                avatarUrl={config?.avatar_url || undefined}
                ctaButtonLabel={config?.cta_button_label || undefined}
                ctaButtonUrl={config?.cta_button_url || undefined}
                contained
              />
            </div>
          </div>
          <div className="flex flex-wrap justify-between gap-2">
            <md-text-button type="button" onClick={() => setStep('knowledge')}>Back</md-text-button>
            <md-filled-button type="button" onClick={() => setStep('share')}>
              Next: Share
              <md-icon slot="icon">arrow_forward</md-icon>
            </md-filled-button>
          </div>
        </div>
      )}

      {step === 'share' && (
        <div className="md-stack">
          <p className="md-typescale-body-large m-0" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
            Paste the snippet before <code>&lt;/body&gt;</code>. Activate the agent when you are ready for traffic.
          </p>
          <EmbedCodeGenerator botId={bot.id} avatarUrl={config?.avatar_url || null} />
          <div className="flex flex-wrap justify-between gap-2">
            <md-text-button type="button" onClick={() => setStep('play')}>Back</md-text-button>
            <md-filled-tonal-button type="button" onClick={() => setStep('activity')}>
              View activity
            </md-filled-tonal-button>
          </div>
        </div>
      )}

      {step === 'activity' && (
        <div className="md-stack">
          {selectedThread ? (
            <>
              <md-text-button type="button" onClick={() => setSelectedThread(null)}>
                <md-icon slot="icon">arrow_back</md-icon>
                All threads
              </md-text-button>
              <section className="md-card">
                <div className="md-card__body md-stack">
                  <div className="flex flex-wrap justify-between gap-2">
                    <div>
                      <h2 className="md-typescale-title-large m-0">{selectedThread.bot_name}</h2>
                      <p className="md-typescale-body-medium m-0" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
                        {selectedThread.message_count} messages
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <md-outlined-button
                        type="button"
                        disabled={!messages.length || undefined}
                        onClick={() => exportConversationToTxt(selectedThread, messages)}
                      >
                        Export TXT
                      </md-outlined-button>
                      <md-outlined-button
                        type="button"
                        disabled={!messages.length || undefined}
                        onClick={() => exportConversationToJson(selectedThread, messages)}
                      >
                        Export JSON
                      </md-outlined-button>
                    </div>
                  </div>
                  {msgLoading ? (
                    <div className="grid place-items-center py-12"><md-circular-progress indeterminate /></div>
                  ) : (
                    <div className="space-y-3">
                      {messages.map((msg: Message) => {
                        const isUser = msg.role === 'user';
                        return (
                          <div key={msg.id} className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
                            <div
                              className="max-w-[80%] rounded-2xl px-4 py-3 md-typescale-body-large"
                              style={{
                                background: isUser ? 'var(--md-sys-color-primary)' : 'var(--md-sys-color-surface-container-highest)',
                                color: isUser ? 'var(--md-sys-color-on-primary)' : 'var(--md-sys-color-on-surface)',
                              }}
                            >
                              {msg.content}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </section>
            </>
          ) : convLoading ? (
            <div className="grid place-items-center py-16"><md-circular-progress indeterminate /></div>
          ) : conversations.length === 0 ? (
            <section className="md-card">
              <div className="md-card__body grid place-items-center gap-2 py-14 text-center">
                <md-icon style={{ opacity: 0.4 }}>forum</md-icon>
                <p className="md-typescale-title-medium m-0">No visitor threads yet</p>
                <p className="md-typescale-body-medium m-0" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
                  Threads appear after someone chats with the embedded agent.
                </p>
              </div>
            </section>
          ) : (
            <section className="md-card">
              <div className="md-list">
                {conversations.map((conv) => (
                  <button key={conv.id} type="button" className="md-list-item" onClick={() => setSelectedThread(conv)}>
                    <span className="md-list-item__icon"><md-icon>chat</md-icon></span>
                    <span className="min-w-0">
                      <span className="md-list-item__title block truncate">{conv.last_message || 'Thread'}</span>
                      <span className="md-list-item__support block">
                        {conv.message_count} messages
                        {conv.last_message_at
                          ? ` · ${formatDistanceToNow(new Date(conv.last_message_at), { addSuffix: true })}`
                          : ''}
                      </span>
                    </span>
                    <md-icon>chevron_right</md-icon>
                  </button>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
