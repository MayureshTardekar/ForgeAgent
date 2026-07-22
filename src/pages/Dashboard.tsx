import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Joyride from 'react-joyride';
import { CreateBotDialog } from '@/components/dashboard/CreateBotDialog';
import { PageHeader, PageLoadingState } from '@/components/layout/PageHeader';
import { useBots, useCreateBot } from '@/hooks/useBots';
import { useDashboardStats } from '@/hooks/useDashboardStats';
import { useDashboardTour } from '@/hooks/useDashboardTour';
import type { TemplateType } from '@/lib/templates';

export default function Dashboard() {
  const navigate = useNavigate();
  const { data: bots = [], isLoading } = useBots();
  const { data: stats } = useDashboardStats();
  const createMutation = useCreateBot();
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const { run, steps, handleCallback, restart } = useDashboardTour();

  const activeBots = bots.filter((bot) => bot.is_active).length;
  const inactiveBots = bots.length - activeBots;
  const pendingHandoffs = stats?.pendingHandoffs ?? 0;
  const totalDocuments = stats?.totalDocuments ?? 0;
  const totalConversations = stats?.totalConversations ?? 0;
  const attentionCount =
    Number(pendingHandoffs > 0) +
    Number(inactiveBots > 0) +
    Number(bots.length > 0 && totalDocuments === 0);

  const recommendation = useMemo(() => {
    if (!bots.length) {
      return {
        title: 'Create your first agent',
        copy: 'Start with one focused use case, then connect the smallest useful set of sources.',
        action: 'Create agent',
        onClick: () => setCreateDialogOpen(true),
      };
    }
    if (!totalDocuments) {
      return {
        title: 'Ground your agents',
        copy: 'No indexed knowledge is available yet. Add a source before testing or publishing.',
        action: 'Add knowledge',
        onClick: () => navigate('/dashboard/documents'),
      };
    }
    if (pendingHandoffs) {
      return {
        title: 'Review handoff patterns',
        copy: `${pendingHandoffs} conversation${pendingHandoffs === 1 ? '' : 's'} needed a human. Review the reasons before changing prompts.`,
        action: 'Open handoffs',
        onClick: () => navigate('/dashboard/handoffs'),
      };
    }
    return {
      title: 'Run a focused test',
      copy: 'Your workspace is healthy. Test a high-value question and inspect the retrieved evidence before publishing.',
      action: 'Test agent',
      onClick: () => navigate(`/dashboard/bots/${bots[0].id}/preview`),
    };
  }, [bots, navigate, pendingHandoffs, totalDocuments]);

  const createAgent = (data: {
    name: string;
    template_type: TemplateType;
    welcome_message: string;
    personality: string;
    primary_color: string;
  }) => createMutation.mutate(data, { onSuccess: () => setCreateDialogOpen(false) });

  if (isLoading) return <PageLoadingState label="Loading overview" />;

  return (
    <div className="md-stack-lg pb-20">
      <Joyride
        steps={steps}
        run={run}
        callback={handleCallback}
        continuous
        showSkipButton
        scrollToFirstStep
        styles={{ options: { zIndex: 10000, primaryColor: '#9b2b1f' }, spotlight: { borderRadius: 16 } }}
      />

      <PageHeader
        eyebrow="Home"
        title="What needs attention?"
        description="Operate agents and clear blockers before you publish."
        aside={
          <span className={attentionCount ? 'md-chip md-chip--warning' : 'md-chip md-chip--success'}>
            {attentionCount
              ? `${attentionCount} item${attentionCount === 1 ? '' : 's'} need review`
              : 'Workspace healthy'}
          </span>
        }
        actions={
          <>
            <md-icon-button type="button" onClick={restart} aria-label="Replay workspace tour">
              <md-icon>help</md-icon>
            </md-icon-button>
            <md-filled-button type="button" data-tour="create-bot" onClick={() => setCreateDialogOpen(true)}>
              <md-icon slot="icon">add</md-icon>
              Create agent
            </md-filled-button>
          </>
        }
      />

      <section className="md-metric-grid" aria-label="Workspace metrics" data-tour="stats-grid">
        <article className="md-metric">
          <span className="md-metric__icon"><md-icon>smart_toy</md-icon></span>
          <div>
            <p className="md-metric__value">{activeBots}/{bots.length}</p>
            <p className="md-metric__label">Active agents</p>
            <p className="md-metric__meta">{inactiveBots ? `${inactiveBots} inactive` : 'All available'}</p>
          </div>
        </article>
        <article className="md-metric">
          <span className="md-metric__icon"><md-icon>forum</md-icon></span>
          <div>
            <p className="md-metric__value">{totalConversations.toLocaleString()}</p>
            <p className="md-metric__label">Conversations</p>
            <p className="md-metric__meta">All-time visitor sessions</p>
          </div>
        </article>
        <article className="md-metric">
          <span className="md-metric__icon"><md-icon>menu_book</md-icon></span>
          <div>
            <p className="md-metric__value">{totalDocuments.toLocaleString()}</p>
            <p className="md-metric__label">Knowledge sources</p>
            <p className="md-metric__meta">Across every agent</p>
          </div>
        </article>
        <article className="md-metric">
          <span className="md-metric__icon"><md-icon>support_agent</md-icon></span>
          <div>
            <p className="md-metric__value">{pendingHandoffs.toLocaleString()}</p>
            <p className="md-metric__label">Human handoffs</p>
            <p className="md-metric__meta">{pendingHandoffs ? 'Waiting for action' : 'Inbox clear'}</p>
          </div>
        </article>
      </section>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="md-card">
          <div className="md-card__header">
            <div>
              <h2 className="md-typescale-title-medium m-0">Attention</h2>
              <p className="md-typescale-body-medium m-0 mt-1" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
                Issues ordered by impact on answer quality.
              </p>
            </div>
            <md-text-button href="/dashboard/analytics">Signals</md-text-button>
          </div>
          <div className="md-list">
            {pendingHandoffs > 0 && (
              <button type="button" className="md-list-item" onClick={() => navigate('/dashboard/handoffs')}>
                <span className="md-list-item__icon md-list-item__icon--danger"><md-icon>support_agent</md-icon></span>
                <span>
                  <span className="md-list-item__title">{pendingHandoffs} handoff{pendingHandoffs === 1 ? '' : 's'} waiting</span>
                  <span className="md-list-item__support block">Visitors need a human</span>
                </span>
                <md-icon>chevron_right</md-icon>
              </button>
            )}
            {bots.length > 0 && totalDocuments === 0 && (
              <button type="button" className="md-list-item" onClick={() => navigate('/dashboard/documents')}>
                <span className="md-list-item__icon md-list-item__icon--warning"><md-icon>warning</md-icon></span>
                <span>
                  <span className="md-list-item__title">No indexed knowledge</span>
                  <span className="md-list-item__support block">Add a source before trusting answers</span>
                </span>
                <md-icon>chevron_right</md-icon>
              </button>
            )}
            {inactiveBots > 0 && (
              <button type="button" className="md-list-item" onClick={() => navigate('/dashboard/bots')}>
                <span className="md-list-item__icon md-list-item__icon--warning"><md-icon>pause_circle</md-icon></span>
                <span>
                  <span className="md-list-item__title">{inactiveBots} inactive agent{inactiveBots === 1 ? '' : 's'}</span>
                  <span className="md-list-item__support block">Review before enabling</span>
                </span>
                <md-icon>chevron_right</md-icon>
              </button>
            )}
            {!attentionCount && (
              <button type="button" className="md-list-item" onClick={() => navigate('/dashboard/analytics')}>
                <span className="md-list-item__icon"><md-icon>check_circle</md-icon></span>
                <span>
                  <span className="md-list-item__title">No blocking issues</span>
                  <span className="md-list-item__support block">Sources ready and handoff queue clear</span>
                </span>
                <md-icon>chevron_right</md-icon>
              </button>
            )}
          </div>
        </section>

        <section className="md-card">
          <div className="md-card__body md-stack">
            <h2 className="md-typescale-title-medium m-0">Suggested next action</h2>
            <p className="md-typescale-body-large m-0" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
              {recommendation.copy}
            </p>
            <p className="md-typescale-title-small m-0">{recommendation.title}</p>
            <md-filled-tonal-button type="button" onClick={recommendation.onClick}>
              {recommendation.action}
            </md-filled-tonal-button>
          </div>
        </section>
      </div>

      <section data-tour="bots-section" className="md-stack">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="md-typescale-title-large m-0">Agents</h2>
            <p className="md-typescale-body-medium m-0 mt-1" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
              Configure, ground, test, and embed.
            </p>
          </div>
          <md-text-button href="/dashboard/bots">View all</md-text-button>
        </div>

        {bots.length ? (
          <div className="grid gap-3 sm:grid-cols-2">
            {bots.slice(0, 4).map((bot) => (
              <button
                key={bot.id}
                type="button"
                className="md-card md-card__body text-left"
                onClick={() => navigate(`/dashboard/bots/${bot.id}`)}
              >
                <p className="md-typescale-title-medium m-0">{bot.name}</p>
                <p className="md-typescale-body-medium m-0 mt-1" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
                  {bot.template_type.replace('_', ' ')} · {bot.is_active ? 'active' : 'inactive'}
                </p>
                <span className={`md-chip mt-3 ${bot.is_active ? 'md-chip--success' : ''}`}>
                  {bot.is_active ? 'active' : 'inactive'}
                </span>
              </button>
            ))}
          </div>
        ) : (
          <div className="md-card">
            <div className="md-card__body grid place-items-center gap-3 py-12 text-center">
              <span className="md-metric__icon"><md-icon>smart_toy</md-icon></span>
              <h3 className="md-typescale-title-large m-0">No agents yet</h3>
              <p className="md-typescale-body-large m-0 max-w-md" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
                Create an agent to begin the deploy loop: ground, test, then embed.
              </p>
              <md-filled-button type="button" onClick={() => setCreateDialogOpen(true)}>
                <md-icon slot="icon">add</md-icon>
                Create your first agent
              </md-filled-button>
            </div>
          </div>
        )}
      </section>

      <CreateBotDialog open={createDialogOpen} onOpenChange={setCreateDialogOpen} onCreateBot={createAgent} />
    </div>
  );
}
