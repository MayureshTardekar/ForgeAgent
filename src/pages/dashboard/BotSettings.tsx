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
import { ArrowLeft, FileText, MessageSquare } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { PageHeader, PageLoadingState } from '@/components/layout/PageHeader';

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
    return <PageLoadingState label="Loading agent" />;
  }

  if (!bot) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-muted-foreground">Agent not found</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Agent control"
        title={bot.name}
        description="Configure behavior, deployment, actions, and access boundaries."
        aside={<Badge variant={bot.is_active ? 'default' : 'secondary'}>{bot.is_active ? 'Active' : 'Inactive'}</Badge>}
        actions={<>
        <Button variant="outline" asChild><Link to="/dashboard/bots"><ArrowLeft className="h-4 w-4" />All agents</Link></Button>
        <Button asChild>
          <Link to={`/dashboard/bots/${id}/preview`}>
            <MessageSquare className="mr-2 h-4 w-4" />
            Preview
          </Link>
        </Button>
        <Button variant="outline" asChild>
          <Link to={`/dashboard/bots/${id}/docs`}>
            <FileText className="mr-2 h-4 w-4" />
            Knowledge
          </Link>
        </Button>
        </>}
      />

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="h-auto w-full justify-start overflow-x-auto p-1 sm:w-auto">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="configuration">Configuration</TabsTrigger>
          <TabsTrigger value="actions">Actions</TabsTrigger>
          <TabsTrigger value="security">Security</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="app-chart-grid grid gap-6">
            <BotInfoCard bot={bot} />
            <EmbedCodeGenerator
              botId={bot.id}
              avatarUrl={(bot.bot_configs as any)?.avatar_url || null}
            />
          </div>
        </TabsContent>

        <TabsContent value="configuration">
          <div className="app-chart-grid grid gap-6">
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
          <div className="app-chart-grid grid gap-6">
            <DomainWhitelist botId={bot.id} />
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
