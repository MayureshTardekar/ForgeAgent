import { BotPreviewConfig } from '@/components/chat/BotPreviewConfig';
import { ChatWidget } from '@/components/chat/ChatWidget';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { PageHeader, PageLoadingState } from '@/components/layout/PageHeader';

export default function BotPreview() {
  const { id } = useParams<{ id: string }>();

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

  if (isLoading) {
    return <PageLoadingState label="Loading preview" />;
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
        eyebrow="Live test"
        title="Widget preview"
        description="Test the visitor experience before you publish changes."
        actions={<Button variant="outline" asChild><Link to={`/dashboard/bots/${id}`}><ArrowLeft className="h-4 w-4" />Back to agent</Link></Button>}
      />

      <div className="app-split-grid app-split-grid--preview grid gap-6">
        {/* Preview Info */}
        <BotPreviewConfig bot={bot} />

        {/* Live Preview */}
        <div className="relative flex h-[560px] items-center justify-center overflow-hidden rounded-2xl border border-border bg-card/55 shadow-inner sm:h-[650px]">
          <div className="absolute inset-0 pattern-grid-lg opacity-10" />
          <p className="text-muted-foreground text-sm absolute top-4 left-4 font-medium">
            Visitor preview canvas
          </p>
          
          {/* Mock Website Content */}
          <div className="w-3/4 space-y-4 opacity-10 blur-[1px]">
            <div className="h-8 bg-muted rounded w-1/3" />
            <div className="h-4 bg-muted rounded w-full" />
            <div className="h-4 bg-muted rounded w-5/6" />
            <div className="h-32 bg-muted rounded w-full" />
          </div>

          <ChatWidget
            botId={bot.id}
            botName={bot.name}
            welcomeMessage={bot.bot_configs?.welcome_message || undefined}
            primaryColor={bot.bot_configs?.primary_color || undefined}
            theme={bot.bot_configs?.widget_theme || undefined}
            suggestedMessages={(bot.bot_configs as any)?.suggested_messages ?? []}
            quickReplies={Array.isArray((bot.bot_configs as any)?.quick_replies) ? (bot.bot_configs as any).quick_replies : []}
            avatarUrl={(bot.bot_configs as any)?.avatar_url || undefined}
            ctaButtonLabel={(bot.bot_configs as any)?.cta_button_label || undefined}
            ctaButtonUrl={(bot.bot_configs as any)?.cta_button_url || undefined}
            contained
          />
        </div>
      </div>
    </div>
  );
}
