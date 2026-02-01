import { BotCard } from '@/components/dashboard/BotCard';
import { CreateBotDialog } from '@/components/dashboard/CreateBotDialog';
import { EmptyState } from '@/components/dashboard/EmptyState';
import { StatsCard } from '@/components/dashboard/StatsCard';
import { Button } from '@/components/ui/button';
import { useBots, useCreateBot, useDeleteBot, useToggleBotActive } from '@/hooks/useBots';
import type { TemplateType } from '@/lib/mockData';
import { Bot, FileText, MessageSquare, Plus, Users } from 'lucide-react';
import { useState } from 'react';

export default function Dashboard() {
  const { data: bots = [], isLoading } = useBots();
  const createMutation = useCreateBot();
  const toggleMutation = useToggleBotActive();
  const deleteMutation = useDeleteBot();
  const [createDialogOpen, setCreateDialogOpen] = useState(false);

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
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground">
            Manage your AI chatbots and monitor performance
          </p>
        </div>
        <Button onClick={() => setCreateDialogOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Create Bot
        </Button>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          title="Total Bots"
          value={bots.length}
          icon={Bot}
          trend={{ value: 12, isPositive: true }}
        />
        <StatsCard
          title="Active Conversations"
          value={0}
          icon={MessageSquare}
          description="Coming soon"
        />
        <StatsCard
          title="Documents"
          value={0}
          icon={FileText}
          description="Across all bots"
        />
        <StatsCard
          title="Pending Handoffs"
          value={0}
          icon={Users}
          description="Coming soon"
        />
      </div>

      {/* Bots Grid */}
      <div>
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
