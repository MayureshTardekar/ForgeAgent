import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { BotCard } from '@/components/dashboard/BotCard';
import { CreateBotDialog } from '@/components/dashboard/CreateBotDialog';
import { EmptyState } from '@/components/dashboard/EmptyState';
import { UsageCard } from '@/components/dashboard/UsageCard';
import { ForgeStatus } from '@/components/forge/ProductSystem';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useBots, useCreateBot, useDeleteBot, useToggleBotActive, type Bot } from '@/hooks/useBots';
import type { TemplateType } from '@/lib/templates';

export default function Bots() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [createDialogOpen, setCreateDialogOpen] = useState(searchParams.get('create') === '1');
  const { data: bots = [], isLoading } = useBots();
  const createBotMutation = useCreateBot();
  const toggleActiveMutation = useToggleBotActive();
  const deleteBotMutation = useDeleteBot();
  const activeCount = bots.filter((bot) => bot.is_active).length;

  useEffect(() => {
    if (searchParams.get('create') === '1') setCreateDialogOpen(true);
  }, [searchParams]);

  const setDialog = (open: boolean) => {
    setCreateDialogOpen(open);
    if (!open && searchParams.has('create')) {
      const next = new URLSearchParams(searchParams);
      next.delete('create');
      setSearchParams(next, { replace: true });
    }
  };

  const createAgent = (data: {
    name: string;
    template_type: TemplateType;
    welcome_message: string;
    personality: string;
    primary_color: string;
  }) => createBotMutation.mutate(data, { onSuccess: () => setDialog(false) });

  if (isLoading) {
    return <div className="space-y-4"><Skeleton className="h-20 w-full" /><div className="app-card-grid grid gap-4">{[1, 2, 3].map((item) => <Skeleton key={item} className="h-48 w-full" />)}</div></div>;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Agents"
        title="What exists and what needs action?"
        description="Configure behavior, knowledge, deployment, and availability from one agent inventory."
        aside={<ForgeStatus tone={activeCount === bots.length ? 'success' : 'warning'}>{activeCount} of {bots.length} active</ForgeStatus>}
        actions={<Button onClick={() => setDialog(true)}><Plus className="mr-2 h-4 w-4" />Create agent</Button>}
      />

      <UsageCard />

      {bots.length === 0 ? (
        <EmptyState onCreateBot={() => setDialog(true)} />
      ) : (
        <div className="app-card-grid grid gap-4">
          {bots.map((bot: Bot) => (
            <BotCard
              key={bot.id}
              bot={bot}
              onToggleActive={(botId, isActive) => toggleActiveMutation.mutate({ botId, isActive })}
              onDelete={(botId) => deleteBotMutation.mutate(botId)}
            />
          ))}
        </div>
      )}

      <CreateBotDialog open={createDialogOpen} onOpenChange={setDialog} onCreateBot={createAgent} />
    </div>
  );
}
