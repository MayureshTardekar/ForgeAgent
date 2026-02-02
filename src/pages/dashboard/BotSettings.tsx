import { EmbedCodeGenerator } from '@/components/bot/EmbedCodeGenerator';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { supabase } from '@/integrations/supabase/client';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, FileText, Loader2, MessageSquare } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';

export default function BotSettings() {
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

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Bot Info */}
        <Card>
          <CardHeader>
            <CardTitle>Bot Information</CardTitle>
            <CardDescription>Basic details about your bot</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <h4 className="text-sm font-medium mb-2">Template Type</h4>
              <Badge className="capitalize">{bot.template_type}</Badge>
            </div>
            <div>
              <h4 className="text-sm font-medium mb-2">Welcome Message</h4>
              <p className="text-sm text-muted-foreground">
                {bot.bot_configs?.welcome_message || 'No welcome message set'}
              </p>
            </div>
            <div>
              <h4 className="text-sm font-medium mb-2">Personality</h4>
              <p className="text-sm text-muted-foreground capitalize">
                {bot.bot_configs?.personality || 'Professional'}
              </p>
            </div>
            <div>
              <h4 className="text-sm font-medium mb-2">Primary Color</h4>
              <div className="flex items-center gap-2">
                <div
                  className="w-8 h-8 rounded border"
                  style={{ backgroundColor: bot.bot_configs?.primary_color || '#6366f1' }}
                />
                <span className="text-sm font-mono">
                  {bot.bot_configs?.primary_color || '#6366f1'}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Embed Code */}
        <EmbedCodeGenerator botId={bot.id} />
      </div>
    </div>
  );
}
