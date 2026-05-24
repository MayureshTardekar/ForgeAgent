import { BotCard } from '@/components/dashboard/BotCard';
import { CreateBotDialog } from '@/components/dashboard/CreateBotDialog';
import { EmptyState } from '@/components/dashboard/EmptyState';
import { UsageCard } from '@/components/dashboard/UsageCard';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useBots, useCreateBot, useDeleteBot, useToggleBotActive, type Bot } from '@/hooks/useBots';
import type { TemplateType } from '@/lib/templates';
import { Plus } from 'lucide-react';
import { useState } from 'react';

export default function Bots() {
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const { data: bots = [], isLoading } = useBots();
  const createBotMutation = useCreateBot();
  const toggleActiveMutation = useToggleBotActive();
  const deleteBotMutation = useDeleteBot();

  const handleCreateBot = (data: {
    name: string;
    template_type: TemplateType;
    welcome_message: string;
    personality: string;
    primary_color: string;
  }) => {
    createBotMutation.mutate({
      name: data.name,
      template_type: data.template_type,
      welcome_message: data.welcome_message,
      personality: data.personality,
      primary_color: data.primary_color,
    }, {
      onSuccess: () => setCreateDialogOpen(false),
    });
  };

  const handleToggleActive = (botId: string, isActive: boolean) => {
    toggleActiveMutation.mutate({ botId, isActive });
  };

  const handleDeleteBot = (botId: string) => {
    deleteBotMutation.mutate(botId);
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <Skeleton className="h-8 w-32" />
          <Skeleton className="h-10 w-32" />
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-48 w-full" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">My Bots</h1>
          <p className="text-muted-foreground">
            Manage and configure your AI chatbots
          </p>
        </div>
        <Button onClick={() => setCreateDialogOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Create Bot
        </Button>
      </div>

      {/* Usage Card */}
      <UsageCard />

      {bots.length === 0 ? (
        <EmptyState onCreateBot={() => setCreateDialogOpen(true)} />
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {bots.map((bot: Bot) => (
            <BotCard
              key={bot.id}
              bot={bot}
              onToggleActive={handleToggleActive}
              onDelete={handleDeleteBot}
            />
          ))}
        </div>
      )}

      <CreateBotDialog
        open={createDialogOpen}
        onOpenChange={setCreateDialogOpen}
        onCreateBot={handleCreateBot}
      />
    </div>
  );
}
