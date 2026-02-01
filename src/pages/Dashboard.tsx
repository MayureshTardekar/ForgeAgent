import { useState } from 'react';
import { Plus, Bot, MessageSquare, FileText, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { StatsCard } from '@/components/dashboard/StatsCard';
import { BotCard } from '@/components/dashboard/BotCard';
import { EmptyState } from '@/components/dashboard/EmptyState';
import { CreateBotDialog } from '@/components/dashboard/CreateBotDialog';
import { mockBots, mockStats, type TemplateType } from '@/lib/mockData';
import { toast } from 'sonner';

export default function Dashboard() {
  const [bots, setBots] = useState(mockBots);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);

  const handleToggleActive = (botId: string, isActive: boolean) => {
    setBots(prev =>
      prev.map(bot =>
        bot.id === botId ? { ...bot, is_active: isActive } : bot
      )
    );
    toast.success(`Bot ${isActive ? 'activated' : 'deactivated'}`);
  };

  const handleDeleteBot = (botId: string) => {
    setBots(prev => prev.filter(bot => bot.id !== botId));
    toast.success('Bot deleted');
  };

  const handleCreateBot = (data: {
    name: string;
    template_type: TemplateType;
    welcome_message: string;
  }) => {
    const newBot = {
      id: `bot-${Date.now()}`,
      user_id: 'mock-user',
      name: data.name,
      template_type: data.template_type,
      is_active: true,
      created_at: new Date().toISOString(),
      bot_configs: {
        bot_id: `bot-${Date.now()}`,
        welcome_message: data.welcome_message,
        primary_color: '#6366f1',
        personality: 'professional'
      }
    };
    setBots(prev => [newBot, ...prev]);
    toast.success('Bot created successfully!');
  };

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
          value={mockStats.activeConversations}
          icon={MessageSquare}
          trend={{ value: 8, isPositive: true }}
        />
        <StatsCard
          title="Documents"
          value={mockStats.documentsUploaded}
          icon={FileText}
          description="Across all bots"
        />
        <StatsCard
          title="Pending Handoffs"
          value={mockStats.pendingHandoffs}
          icon={Users}
          description="Awaiting response"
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
