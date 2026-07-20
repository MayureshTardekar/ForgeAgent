import { BotCard } from '@/components/dashboard/BotCard';
import { CreateBotDialog } from '@/components/dashboard/CreateBotDialog';
import { EmptyState } from '@/components/dashboard/EmptyState';
import { StatsCard } from '@/components/dashboard/StatsCard';
import { Button } from '@/components/ui/button';
import { useBots, useCreateBot, useDeleteBot, useToggleBotActive, type Bot as BotType } from '@/hooks/useBots';
import { useDashboardStats } from '@/hooks/useDashboardStats';
import type { TemplateType } from '@/lib/templates';
import { useDashboardTour } from '@/hooks/useDashboardTour';
import { Bot, FileText, HelpCircle, MessageSquare, Plus, Users } from 'lucide-react';
import { useState } from 'react';
import Joyride from 'react-joyride';
import type { TooltipRenderProps } from 'react-joyride';
import { PageHeader, PageLoadingState } from '@/components/layout/PageHeader';

function TourTooltip({
  continuous,
  index,
  step,
  size,
  backProps,
  closeProps,
  primaryProps,
  skipProps,
  isLastStep,
}: TooltipRenderProps) {
  return (
    <div className="w-[300px] rounded-xl border border-border bg-card p-4 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
      {/* Progress dots */}
      <div className="flex items-center gap-1.5 mb-3">
        {Array.from({ length: size }, (_, i) => (
          <div
            key={i}
            className={`h-1.5 rounded-full transition-all duration-300 ${
              i <= index ? 'w-4 bg-primary' : 'w-1.5 bg-muted'
            }`}
          />
        ))}
      </div>

      {/* Content */}
      {step.title && (
        <h3 className="text-sm font-semibold text-foreground mb-1">{step.title}</h3>
      )}
      <p className="text-xs text-muted-foreground leading-relaxed">{step.content}</p>

      {/* Actions */}
      <div className="flex items-center justify-between mt-4">
        <button
          {...skipProps}
          className="text-[11px] text-muted-foreground hover:text-foreground transition-colors"
        >
          Skip tour
        </button>
        <div className="flex items-center gap-2">
          {index > 0 && (
            <button
              {...backProps}
              className="rounded-lg px-3 py-1.5 text-[11px] font-medium text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
            >
              Back
            </button>
          )}
          {continuous && (
            <button
              {...primaryProps}
              className="rounded-lg bg-primary px-3 py-1.5 text-[11px] font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
            >
              {isLastStep ? 'Done' : 'Next'}
            </button>
          )}
          {!continuous && (
            <button
              {...closeProps}
              className="rounded-lg bg-primary px-3 py-1.5 text-[11px] font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
            >
              Got it
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

// Helper function to calculate bot creation trend
function calculateBotTrend(bots: BotType[]) {
  if (bots.length === 0) return undefined;

  const now = new Date();
  const lastWeek = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const twoWeeksAgo = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000);

  const thisWeekBots = bots.filter(
    (bot) => bot.created_at && new Date(bot.created_at) >= lastWeek
  ).length;

  const lastWeekBots = bots.filter(
    (bot) => bot.created_at && new Date(bot.created_at) >= twoWeeksAgo && new Date(bot.created_at) < lastWeek
  ).length;

  if (lastWeekBots === 0) {
    return thisWeekBots > 0 ? { value: 100, isPositive: true } : undefined;
  }

  const percentChange = Math.round(((thisWeekBots - lastWeekBots) / lastWeekBots) * 100);
  
  return {
    value: Math.abs(percentChange),
    isPositive: percentChange >= 0,
  };
}

export default function Dashboard() {
  const { data: bots = [], isLoading } = useBots();
  const { data: stats } = useDashboardStats();
  const createMutation = useCreateBot();
  const toggleMutation = useToggleBotActive();
  const deleteMutation = useDeleteBot();
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const { run: tourRun, steps: tourSteps, handleCallback: tourCallback, restart: restartTour } = useDashboardTour();

  const handleToggleActive = (botId: string, isActive: boolean) => {
    toggleMutation.mutate({ botId, isActive });
  };

  const handleDeleteBot = (botId: string) => {
    deleteMutation.mutate(botId);
  };

  const handleCreateBot = (data: {
    name: string;
    template_type: TemplateType;
    welcome_message: string;
    personality: string;
    primary_color: string;
  }) => {
    createMutation.mutate(data, {
      onSuccess: () => setCreateDialogOpen(false),
    });
  };


  if (isLoading) {
    return <PageLoadingState label="Loading overview" />;
  }

  return (
    <div className="space-y-8">
      <Joyride
        steps={tourSteps}
        run={tourRun}
        callback={tourCallback}
        continuous
        showSkipButton
        scrollToFirstStep
        disableOverlayClose
        tooltipComponent={TourTooltip}
        floaterProps={{ disableAnimation: true }}
        styles={{
          options: {
            zIndex: 10000,
            overlayColor: 'rgba(0, 0, 0, 0.4)',
          },
          spotlight: {
            borderRadius: 12,
          },
        }}
      />

      <PageHeader
        eyebrow="Command center"
        title="Your agent workspace"
        description="Build, monitor, and improve every agent from one focused view."
        actions={
          <>
          <Button variant="ghost" size="icon" onClick={restartTour} title="Replay tour">
            <HelpCircle className="h-4 w-4" />
          </Button>
          <Button data-tour="create-bot" onClick={() => setCreateDialogOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Create agent
          </Button>
          </>
        }
      />

      {/* Stats */}
      <div data-tour="stats-grid" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          title="Total agents"
          value={bots.length}
          icon={Bot}
          trend={calculateBotTrend(bots)}
        />
        <StatsCard
          title="Conversations"
          value={stats?.totalConversations ?? 0}
          icon={MessageSquare}
        />
        <StatsCard
          title="Documents"
          value={stats?.totalDocuments ?? 0}
          icon={FileText}
          description="Across all agents"
        />
        <StatsCard
          title="Pending Handoffs"
          value={stats?.pendingHandoffs ?? 0}
          icon={Users}
        />
      </div>

      {/* Bots Grid */}
      <div data-tour="bots-section">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-semibold tracking-[-0.03em]">Active workspace</h2>
          <span className="text-xs text-muted-foreground">{bots.length} agent{bots.length === 1 ? '' : 's'}</span>
        </div>
        {bots.length === 0 ? (
          <EmptyState onCreateBot={() => setCreateDialogOpen(true)} />
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {bots.map(bot => (
              <BotCard
                key={bot.id}
                bot={bot}
                onToggleActive={handleToggleActive}
                onDelete={handleDeleteBot}
              />
            ))}
          </div>
        )}
      </div>

      <CreateBotDialog
        open={createDialogOpen}
        onOpenChange={setCreateDialogOpen}
        onCreateBot={handleCreateBot}
      />
    </div>
  );
}
