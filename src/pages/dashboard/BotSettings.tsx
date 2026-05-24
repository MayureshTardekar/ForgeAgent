import { ActionsManager } from '@/components/bot/ActionsManager';
import { BotConfigForm, type BotConfigData } from '@/components/bot/BotConfigForm';
import { BotInfoCard } from '@/components/bot/BotInfoCard';
import { DomainWhitelist } from '@/components/bot/DomainWhitelist';
import { EmbedCodeGenerator } from '@/components/bot/EmbedCodeGenerator';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useUpdateBotConfig } from '@/hooks/useBots';
import { supabase } from '@/integrations/supabase/client';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, FileText, Loader2, MessageSquare } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';

export default function BotSettings() {
  const { id } = useParams<{ id: string }>();
  const updateBotConfig = useUpdateBotConfig();

  const { data: bot, isLoading } = useQuery({
    queryKey: ['bot', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('bots')
        .select(`
          *,
          bot_configs (*)
        `)
        .eq('id', id!)
        .single();

      if (error) throw error;
      return data;
    },
    enabled: !!id,
  });

  const handleSaveConfig = (data: BotConfigData) => {
    if (!id) return;
    updateBotConfig.mutate({
      botId: id,
      config: data,
    });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (!bot) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-muted-foreground">Bot not found</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="outline" size="icon" asChild>
          <Link to="/dashboard">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div className="flex-1">
          <h1 className="text-3xl font-bold">{bot.name}</h1>
          <p className="text-muted-foreground">
            Configure your bot settings and get the embed code
          </p>
        </div>
        <Badge variant={bot.is_active ? 'default' : 'secondary'}>
          {bot.is_active ? 'Active' : 'Inactive'}
        </Badge>
      </div>

      {/* Quick Actions */}
      <div className="flex gap-4">
        <Button asChild>
          <Link to={`/dashboard/bots/${id}/preview`}>
            <MessageSquare className="mr-2 h-4 w-4" />
            Preview Chat
          </Link>
        </Button>
        <Button variant="outline" asChild>
          <Link to={`/dashboard/bots/${id}/docs`}>
            <FileText className="mr-2 h-4 w-4" />
            Manage Documents
          </Link>
        </Button>
      </div>

      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="configuration">Configuration</TabsTrigger>
          <TabsTrigger value="actions">Actions</TabsTrigger>
          <TabsTrigger value="security">Security</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid gap-6 lg:grid-cols-2">
            <BotInfoCard bot={bot} />
            <EmbedCodeGenerator
              botId={bot.id}
              avatarUrl={(bot.bot_configs as any)?.avatar_url || null}
            />
          </div>
        </TabsContent>

        <TabsContent value="configuration">
          <div className="grid gap-6 lg:grid-cols-2">
            <BotConfigForm
              bot={bot}
              onSave={handleSaveConfig}
              isSaving={updateBotConfig.isPending}
            />
          </div>
        </TabsContent>

        <TabsContent value="actions">
          <ActionsManager botId={bot.id} />
        </TabsContent>

        <TabsContent value="security">
          <div className="grid gap-6 lg:grid-cols-2">
            <DomainWhitelist botId={bot.id} />
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
