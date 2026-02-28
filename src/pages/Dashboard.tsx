import { BotCard } from '@/components/dashboard/BotCard';
import { CreateBotDialog } from '@/components/dashboard/CreateBotDialog';
import { EmptyState } from '@/components/dashboard/EmptyState';
import { StatsCard } from '@/components/dashboard/StatsCard';
import { Button } from '@/components/ui/button';
import { useBots, useCreateBot, useDeleteBot, useToggleBotActive, type Bot as BotType } from '@/hooks/useBots';
import { useDashboardStats } from '@/hooks/useDashboardStats';
import type { TemplateType } from '@/lib/templates';
import { useDashboardTour } from '@/hooks/useDashboardTour';
import { Bot, FileText, MessageSquare, Plus, Users } from 'lucide-react';
import { useState } from 'react';
import Joyride from 'react-joyride';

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
  const { run: tourRun, steps: tourSteps, handleCallback: tourCallback } = useDashboardTour();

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
  }) => {
    createMutation.mutate(data, {
      onSuccess: () => setCreateDialogOpen(false),
    });
  };


  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <Joyride
        steps={tourSteps}
        run={tourRun}
        callback={tourCallback}
        continuous
        showSkipButton
        showProgress
        scrollToFirstStep
        disableOverlayClose
        styles={{
          options: {
            primaryColor: 'hsl(262.1, 83.3%, 57.8%)',
            zIndex: 10000,
          },
        }}
      />

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground">
            Manage your AI chatbots and monitor performance
          </p>
        </div>
        <Button data-tour="create-bot" onClick={() => setCreateDialogOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Create Bot
        </Button>
      </div>

      {/* Stats */}
      <div data-tour="stats-grid" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          title="Total Bots"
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
          description="Across all bots"
        />
        <StatsCard
          title="Pending Handoffs"
          value={stats?.pendingHandoffs ?? 0}
          icon={Users}
        />
      </div>

      {/* Bots Grid */}
      <div data-tour="bots-section">
        <h2 className="mb-4 text-xl font-semibold">Your Bots</h2>
        {bots.length === 0 ? (
          <EmptyState onCreateBot={() => setCreateDialogOpen(true)} />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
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
