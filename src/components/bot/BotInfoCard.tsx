import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import type { Database } from '@/integrations/supabase/types';

type Bot = Database['public']['Tables']['bots']['Row'] & {
  bot_configs: Database['public']['Tables']['bot_configs']['Row'] | null;
};

interface BotInfoCardProps {
  bot: Bot;
}

export function BotInfoCard({ bot }: BotInfoCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Agent information</CardTitle>
        <CardDescription>The core details behind this agent</CardDescription>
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
          <h4 className="text-sm font-medium mb-2">Business Adaptation</h4>
          <p className="text-sm text-muted-foreground">
            {(bot.bot_configs as any)?.business_context
              ? (bot.bot_configs as any).business_context
              : 'No business profile configured yet'}
          </p>
        </div>
        <div>
          <h4 className="text-sm font-medium mb-2">Primary Color</h4>
          <div className="flex items-center gap-2">
            <div
              className="w-8 h-8 rounded border"
              style={{ backgroundColor: bot.bot_configs?.primary_color || '#dfff68' }}
            />
            <span className="text-sm font-mono">
              {bot.bot_configs?.primary_color || '#dfff68'}
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
