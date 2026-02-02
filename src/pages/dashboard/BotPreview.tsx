import { ChatWidget } from '@/components/chat/ChatWidget';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { supabase } from '@/integrations/supabase/client';
import { useQuery } from '@tanstack/react-query';
import { Loader2 } from 'lucide-react';
import { useParams } from 'react-router-dom';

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
      <div>
        <h1 className="text-3xl font-bold">Chat Widget Preview</h1>
        <p className="text-muted-foreground">
          Test your bot's chat interface before embedding it on your website
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Preview Info */}
        <Card>
          <CardHeader>
            <CardTitle>{bot.name}</CardTitle>
            <CardDescription>
              Template: {bot.template_type} • Status: {bot.is_active ? 'Active' : 'Inactive'}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <h3 className="font-semibold mb-2">Configuration</h3>
              <dl className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Welcome Message:</dt>
                  <dd className="font-medium">{bot.bot_configs?.welcome_message || 'Default'}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Personality:</dt>
                  <dd className="font-medium capitalize">{bot.bot_configs?.personality || 'Professional'}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Primary Color:</dt>
                  <dd className="flex items-center gap-2">
                    <div
                      className="w-4 h-4 rounded border"
                      style={{ backgroundColor: bot.bot_configs?.primary_color || '#6366f1' }}
                    />
                    <span className="font-mono text-xs">{bot.bot_configs?.primary_color || '#6366f1'}</span>
                  </dd>
                </div>
              </dl>
            </div>

            <div className="pt-4 border-t">
              <p className="text-sm text-muted-foreground">
                The chat widget will appear in the bottom-right corner when embedded on your website.
                Try sending messages to test the conversation flow.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Live Preview */}
        <div className="relative h-[600px] bg-muted/20 rounded-lg border-2 border-dashed flex items-center justify-center">
          <p className="text-muted-foreground text-sm absolute top-4 left-4">
            Preview Area
          </p>
          <ChatWidget
            botId={bot.id}
            botName={bot.name}
            welcomeMessage={bot.bot_configs?.welcome_message || undefined}
            primaryColor={bot.bot_configs?.primary_color || undefined}
          />
        </div>
      </div>
    </div>
  );
}
