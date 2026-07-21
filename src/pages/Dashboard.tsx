import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import Joyride from 'react-joyride';
import {
  AlertTriangle,
  Bot,
  CheckCircle2,
  FileWarning,
  HelpCircle,
  Plus,
  Sparkles,
  Users,
} from 'lucide-react';
import { BotCard } from '@/components/dashboard/BotCard';
import { CreateBotDialog } from '@/components/dashboard/CreateBotDialog';
import { AttentionItem, ForgeStatus, MetricCell, Panel } from '@/components/forge/ProductSystem';
import { PageHeader, PageLoadingState } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/useAuth';
import { useBots, useCreateBot, useDeleteBot, useToggleBotActive } from '@/hooks/useBots';
import { useDashboardStats } from '@/hooks/useDashboardStats';
import { useDashboardTour } from '@/hooks/useDashboardTour';
import type { TemplateType } from '@/lib/templates';

export default function Dashboard() {
  const { user } = useAuth();
  const { data: bots = [], isLoading } = useBots();
  const { data: stats } = useDashboardStats();
  const createMutation = useCreateBot();
  const toggleMutation = useToggleBotActive();
  const deleteMutation = useDeleteBot();
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const { run, steps, handleCallback, restart } = useDashboardTour();

  const activeBots = bots.filter((bot) => bot.is_active).length;
  const inactiveBots = bots.length - activeBots;
  const pendingHandoffs = stats?.pendingHandoffs ?? 0;
  const totalDocuments = stats?.totalDocuments ?? 0;
  const totalConversations = stats?.totalConversations ?? 0;
  const attentionCount = Number(pendingHandoffs > 0)
    + Number(inactiveBots > 0)
    + Number(bots.length > 0 && totalDocuments === 0);

  const displayName = String(user?.user_metadata?.full_name ?? user?.email?.split('@')[0] ?? '').trim();

  const recommendation = useMemo(() => {
    if (!bots.length) {
      return {
        title: 'Create your first agent',
        copy: 'Start with one focused use case, then connect the smallest useful set of sources.',
        path: '/dashboard/bots?create=1',
      };
    }
    if (!totalDocuments) {
      return {
        title: 'Add trusted knowledge',
        copy: 'Your agents need an indexed source before answers can be grounded and verified.',
        path: '/dashboard/documents',
      };
    }
    if (pendingHandoffs) {
      return {
        title: 'Review handoff patterns',
        copy: pendingHandoffs + (pendingHandoffs === 1 ? ' conversation needs' : ' conversations need') + ' a human decision.',
        path: '/dashboard/handoffs',
      };
    }
    return {
      title: 'Run a focused test',
      copy: 'Your workspace is healthy. Test a high-value question and inspect the retrieved evidence.',
      path: '/dashboard/bots/' + bots[0].id + '/preview',
    };
  }, [bots, pendingHandoffs, totalDocuments]);

  const createAgent = (data: {
    name: string;
    template_type: TemplateType;
    welcome_message: string;
    personality: string;
    primary_color: string;
  }) => createMutation.mutate(data, { onSuccess: () => setCreateDialogOpen(false) });

  if (isLoading) return <PageLoadingState label="Loading overview" />;

  return (
    <div className="space-y-6">
      <Joyride
        steps={steps}
        run={run}
        callback={handleCallback}
        continuous
        showSkipButton
        scrollToFirstStep
        styles={{
          options: { zIndex: 10000, primaryColor: '#1868db', textColor: '#292a2e' },
          spotlight: { borderRadius: 6 },
        }}
      />

      <PageHeader
        eyebrow="Overview"
        title="Overview"
        description={displayName
          ? 'Welcome back, ' + displayName + '. Here is what is happening across your workspace.'
          : 'Monitor your agents, knowledge, conversations, and work that needs attention.'}
        aside={
          <ForgeStatus tone={attentionCount ? 'warning' : 'success'}>
            {attentionCount ? attentionCount + (attentionCount === 1 ? ' item to review' : ' items to review') : 'Workspace healthy'}
          </ForgeStatus>
        }
        actions={
          <>
            <Button variant="ghost" size="icon" onClick={restart} aria-label="Replay workspace tour">
              <HelpCircle className="h-4 w-4" />
            </Button>
            <Button data-tour="create-bot" onClick={() => setCreateDialogOpen(true)}>
              <Plus className="h-4 w-4" />
              Create agent
            </Button>
          </>
        }
      />

      <section className="fa-metric-strip" aria-label="Workspace summary" data-tour="stats-grid">
        <MetricCell
          label="Active agents"
          value={activeBots + '/' + bots.length}
          meta={inactiveBots ? inactiveBots + ' currently inactive' : bots.length ? 'All agents available' : 'Create an agent to start'}
        />
        <MetricCell label="Conversations" value={totalConversations.toLocaleString()} meta="All-time visitor sessions" />
        <MetricCell label="Knowledge sources" value={totalDocuments.toLocaleString()} meta="Indexed across your agents" />
        <MetricCell
          label="Human handoffs"
          value={pendingHandoffs.toLocaleString()}
          meta={pendingHandoffs ? 'Waiting for action' : 'Queue is clear'}
        />
      </section>

      <div className="fa-work-grid">
        <Panel
          title="Your work"
          description="Items are ordered by their impact on answer quality."
          action={<Link className="text-xs font-medium text-primary hover:underline" to="/dashboard/analytics">View analytics</Link>}
          flush
        >
          <div className="fa-attention-list">
            {pendingHandoffs > 0 && (
              <AttentionItem
                icon={Users}
                tone="danger"
                title={pendingHandoffs + (pendingHandoffs === 1 ? ' handoff is waiting' : ' handoffs are waiting')}
                description="A visitor needs context or judgement from your team."
                href="/dashboard/handoffs"
                action="Open queue"
              />
            )}
            {bots.length > 0 && totalDocuments === 0 && (
              <AttentionItem
                icon={FileWarning}
                tone="warning"
                title="Agents have no indexed knowledge"
                description="Answers cannot be grounded until at least one source is ready."
                href="/dashboard/documents"
                action="Add sources"
              />
            )}
            {inactiveBots > 0 && (
              <AttentionItem
                icon={AlertTriangle}
                tone="warning"
                title={inactiveBots + (inactiveBots === 1 ? ' agent is inactive' : ' agents are inactive')}
                description="Review configuration and testing status before enabling them."
                href="/dashboard/bots"
                action="Review agents"
              />
            )}
            {!attentionCount && (
              <AttentionItem
                icon={CheckCircle2}
                title="No blocking issues"
                description="Sources are available and the human handoff queue is clear."
                href="/dashboard/analytics"
                action="Inspect quality"
              />
            )}
          </div>
        </Panel>

        <Panel title="Recommended next" description="Based on current workspace signals." ai>
          <div className="space-y-4">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-[var(--fa-ai-soft)] text-[var(--fa-ai)]">
              <Sparkles className="h-4 w-4" />
            </span>
            <div>
              <p className="mb-1 text-[11px] font-semibold uppercase tracking-[0.04em] text-[var(--fa-ai)]">Forge intelligence</p>
              <h3 className="text-sm font-semibold">{recommendation.title}</h3>
              <p className="mt-1 text-sm leading-5 text-muted-foreground">{recommendation.copy}</p>
            </div>
            <Button variant="outline" asChild className="w-full">
              <Link to={recommendation.path}>Take recommended action</Link>
            </Button>
          </div>
        </Panel>
      </div>

      <section data-tour="bots-section">
        <div className="mb-3 flex items-end justify-between gap-3">
          <div>
            <h2 className="fa-section-heading">Recently configured agents</h2>
            <p className="fa-section-copy">Open an agent to configure, test, or inspect its knowledge.</p>
          </div>
          <Link className="shrink-0 text-xs font-medium text-primary hover:underline" to="/dashboard/bots">View all</Link>
        </div>
        {bots.length ? (
          <div className="app-card-grid grid gap-4">
            {bots.slice(0, 3).map((bot) => (
              <BotCard
                key={bot.id}
                bot={bot}
                onToggleActive={(botId, isActive) => toggleMutation.mutate({ botId, isActive })}
                onDelete={(botId) => deleteMutation.mutate(botId)}
              />
            ))}
          </div>
        ) : (
          <Panel title="No agents yet" description="Create an agent to begin building a grounded support workflow.">
            <Button onClick={() => setCreateDialogOpen(true)}><Bot className="h-4 w-4" />Create your first agent</Button>
          </Panel>
        )}
      </section>

      <CreateBotDialog
        open={createDialogOpen}
        onOpenChange={setCreateDialogOpen}
        onCreateBot={createAgent}
      />
    </div>
  );
}
