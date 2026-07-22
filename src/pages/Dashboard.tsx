import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CreateBotDialog } from '@/components/dashboard/CreateBotDialog';
import { PageLoadingState } from '@/components/layout/PageHeader';
import { useBots, useCreateBot } from '@/hooks/useBots';
import { useDashboardStats } from '@/hooks/useDashboardStats';
import { useDocuments } from '@/hooks/useDocuments';
import type { TemplateType } from '@/lib/templates';

const DEPLOY_STEPS = [
  { n: 1, title: 'Create', body: 'Pick a template and name your agent' },
  { n: 2, title: 'Ground', body: 'Upload docs or import a public URL' },
  { n: 3, title: 'Test', body: 'Ask a real visitor question' },
  { n: 4, title: 'Share', body: 'Copy the embed snippet to your site' },
] as const;

function AgentProgressRow({
  botId,
  botName,
  isActive,
  onOpen,
}: {
  botId: string;
  botName: string;
  isActive: boolean;
  onOpen: (step: string) => void;
}) {
  const { data: documents = [] } = useDocuments(botId);
  const ready = documents.filter((d) => d.status === 'ready').length;
  const failed = documents.filter((d) => d.status === 'failed').length;
  const hasKnowledge = ready > 0;

  return (
    <button
      type="button"
      className="md-card md-card__body flex w-full flex-wrap items-center justify-between gap-3 text-left"
      onClick={() => onOpen(hasKnowledge ? 'play' : 'knowledge')}
      style={{ border: 0, cursor: 'pointer', font: 'inherit', color: 'inherit' }}
    >
      <div className="min-w-0">
        <p className="md-typescale-title-medium m-0">{botName}</p>
        <p className="md-typescale-body-medium m-0 mt-1" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
          {ready} ready source{ready === 1 ? '' : 's'}
          {failed ? ` · ${failed} failed` : ''}
        </p>
        <div className="mt-3 flex flex-wrap gap-1.5">
          <span className="md-chip md-chip--success">Setup</span>
          <span className={`md-chip ${hasKnowledge ? 'md-chip--success' : 'md-chip--warning'}`}>
            Knowledge
          </span>
          <span className="md-chip">Test</span>
          <span className={`md-chip ${isActive ? 'md-chip--success' : ''}`}>
            {isActive ? 'Live' : 'Share'}
          </span>
        </div>
      </div>
      <md-icon>chevron_right</md-icon>
    </button>
  );
}

export default function Dashboard() {
  const navigate = useNavigate();
  const { data: bots = [], isLoading } = useBots();
  const { data: stats } = useDashboardStats();
  const createMutation = useCreateBot();
  const [createDialogOpen, setCreateDialogOpen] = useState(false);

  const pendingHandoffs = stats?.pendingHandoffs ?? 0;
  const totalDocuments = stats?.totalDocuments ?? 0;
  const inactiveBots = bots.filter((b) => !b.is_active).length;

  const upNext = useMemo(() => {
    if (!bots.length) {
      return {
        title: 'Create your first agent',
        copy: 'Ship a source-grounded agent in about 15 minutes: create → ground → test → embed.',
        action: 'Create agent',
        onClick: () => setCreateDialogOpen(true),
        icon: 'add_circle',
      };
    }
    if (!totalDocuments) {
      return {
        title: 'Ground your agent',
        copy: 'No ready knowledge yet. Add a PDF, markdown file, or public URL before trusting answers.',
        action: 'Add knowledge',
        onClick: () => navigate(`/dashboard/agents/${bots[0].id}?step=knowledge`),
        icon: 'menu_book',
      };
    }
    if (pendingHandoffs > 0) {
      return {
        title: `${pendingHandoffs} visitor${pendingHandoffs === 1 ? '' : 's'} need a human`,
        copy: 'Take over handoffs that need judgement, billing context, or a real person.',
        action: 'Open inbox',
        onClick: () => navigate('/dashboard/inbox'),
        icon: 'inbox',
      };
    }
    return {
      title: 'Run a focused test',
      copy: 'Ask a high-value question and confirm the answer is grounded before you embed.',
      action: 'Open playground',
      onClick: () => navigate(`/dashboard/agents/${bots[0].id}?step=play`),
      icon: 'play_arrow',
    };
  }, [bots, navigate, pendingHandoffs, totalDocuments]);

  const createAgent = (data: {
    name: string;
    template_type: TemplateType;
    welcome_message: string;
    personality: string;
    primary_color: string;
  }) =>
    createMutation.mutate(data, {
      onSuccess: (bot) => {
        setCreateDialogOpen(false);
        if (bot?.id) navigate(`/dashboard/agents/${bot.id}?step=knowledge`);
      },
    });

  if (isLoading) return <PageLoadingState label="Loading today" />;

  // First-run deploy path
  if (!bots.length) {
    return (
      <div className="mx-auto max-w-3xl pb-24 pt-4 md-stack-lg">
        <div className="md-stack" style={{ gap: '0.5rem' }}>
          <p className="md-page-header__eyebrow m-0">Today</p>
          <h1 className="md-typescale-headline-medium m-0">Ship your first grounded agent</h1>
          <p className="md-typescale-body-large m-0" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
            Turn your docs into an embeddable agent that cites sources — without building RAG yourself.
          </p>
        </div>

        <section className="md-card">
          <div className="md-card__body md-stack">
            <p className="md-typescale-title-medium m-0">The deploy loop</p>
            <ol className="m-0 grid list-none gap-3 p-0 sm:grid-cols-2">
              {DEPLOY_STEPS.map((step) => (
                <li
                  key={step.n}
                  className="flex gap-3 rounded-xl p-3"
                  style={{ background: 'var(--md-sys-color-surface-container)' }}
                >
                  <span
                    className="grid h-8 w-8 shrink-0 place-items-center rounded-full md-typescale-label-large"
                    style={{
                      background: 'var(--md-sys-color-primary)',
                      color: 'var(--md-sys-color-on-primary)',
                    }}
                  >
                    {step.n}
                  </span>
                  <span>
                    <span className="md-typescale-title-small block">{step.title}</span>
                    <span className="md-typescale-body-medium" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
                      {step.body}
                    </span>
                  </span>
                </li>
              ))}
            </ol>
            <md-filled-button type="button" onClick={() => setCreateDialogOpen(true)} style={{ width: '100%' }}>
              <md-icon slot="icon">add</md-icon>
              Create agent — start step 1
            </md-filled-button>
          </div>
        </section>

        <CreateBotDialog
          open={createDialogOpen}
          onOpenChange={setCreateDialogOpen}
          onCreateBot={createAgent}
        />
      </div>
    );
  }

  return (
    <div className="md-stack-lg pb-24">
      <header className="md-page-header">
        <div className="md-page-header__copy">
          <p className="md-page-header__eyebrow">Today</p>
          <h1 className="md-typescale-headline-small m-0">What should you ship next?</h1>
          <p className="md-typescale-body-large m-0" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
            Clear the queue, then move the deploy loop forward.
          </p>
        </div>
        <div className="md-page-header__actions">
          <md-filled-button type="button" onClick={() => setCreateDialogOpen(true)}>
            <md-icon slot="icon">add</md-icon>
            New agent
          </md-filled-button>
        </div>
      </header>

      {/* Single primary next action */}
      <section
        className="md-card"
        style={{
          background: 'var(--md-sys-color-primary-container)',
          color: 'var(--md-sys-color-on-primary-container)',
        }}
      >
        <div className="md-card__body flex flex-wrap items-center justify-between gap-4">
          <div className="flex min-w-0 items-start gap-3">
            <span
              className="grid h-12 w-12 shrink-0 place-items-center rounded-full"
              style={{
                background: 'var(--md-sys-color-primary)',
                color: 'var(--md-sys-color-on-primary)',
              }}
            >
              <md-icon>{upNext.icon}</md-icon>
            </span>
            <div className="min-w-0">
              <p className="md-typescale-label-large m-0 opacity-80">Up next</p>
              <h2 className="md-typescale-headline-small m-0 mt-1">{upNext.title}</h2>
              <p className="md-typescale-body-large m-0 mt-2 opacity-90">{upNext.copy}</p>
            </div>
          </div>
          <md-filled-button type="button" onClick={upNext.onClick}>
            {upNext.action}
            <md-icon slot="icon">arrow_forward</md-icon>
          </md-filled-button>
        </div>
      </section>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="md-card">
          <div className="md-card__header">
            <h2 className="md-typescale-title-medium m-0">Queue</h2>
          </div>
          <div className="md-list">
            {pendingHandoffs > 0 && (
              <button type="button" className="md-list-item" onClick={() => navigate('/dashboard/inbox')}>
                <span className="md-list-item__icon md-list-item__icon--danger"><md-icon>inbox</md-icon></span>
                <span>
                  <span className="md-list-item__title">{pendingHandoffs} handoff{pendingHandoffs === 1 ? '' : 's'} waiting</span>
                  <span className="md-list-item__support block">Visitors need a human</span>
                </span>
                <md-icon>chevron_right</md-icon>
              </button>
            )}
            {inactiveBots > 0 && (
              <button type="button" className="md-list-item" onClick={() => navigate('/dashboard/agents')}>
                <span className="md-list-item__icon md-list-item__icon--warning"><md-icon>pause_circle</md-icon></span>
                <span>
                  <span className="md-list-item__title">{inactiveBots} inactive agent{inactiveBots === 1 ? '' : 's'}</span>
                  <span className="md-list-item__support block">Activate when ready to embed</span>
                </span>
                <md-icon>chevron_right</md-icon>
              </button>
            )}
            {!pendingHandoffs && !inactiveBots && (
              <div className="md-list-item" style={{ cursor: 'default' }}>
                <span className="md-list-item__icon"><md-icon>check_circle</md-icon></span>
                <span>
                  <span className="md-list-item__title">Queue clear</span>
                  <span className="md-list-item__support block">No urgent handoffs or inactive blockers</span>
                </span>
              </div>
            )}
          </div>
        </section>

        <section className="md-card">
          <div className="md-card__header">
            <div>
              <h2 className="md-typescale-title-medium m-0">Agents in progress</h2>
              <p className="md-typescale-body-medium m-0 mt-1" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
                Deploy status for each agent
              </p>
            </div>
            <md-text-button type="button" onClick={() => navigate('/dashboard/agents')}>
              View all
            </md-text-button>
          </div>
          <div className="md-card__body md-stack">
            {bots.slice(0, 4).map((bot) => (
              <AgentProgressRow
                key={bot.id}
                botId={bot.id}
                botName={bot.name}
                isActive={!!bot.is_active}
                onOpen={(step) => navigate(`/dashboard/agents/${bot.id}?step=${step}`)}
              />
            ))}
          </div>
        </section>
      </div>

      <CreateBotDialog
        open={createDialogOpen}
        onOpenChange={setCreateDialogOpen}
        onCreateBot={createAgent}
      />
    </div>
  );
}
