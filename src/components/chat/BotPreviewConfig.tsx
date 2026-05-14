import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import type { Database } from '@/integrations/supabase/types';

type Bot = Database['public']['Tables']['bots']['Row'] & {
  bot_configs: Database['public']['Tables']['bot_configs']['Row'] | null;
};

interface BotPreviewConfigProps {
  bot: Bot;
}

export function BotPreviewConfig({ bot }: BotPreviewConfigProps) {
  return (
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
              <dd className="font-medium text-right max-w-[200px] truncate">
                {bot.bot_configs?.welcome_message || 'Default'}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Personality:</dt>
              <dd className="font-medium capitalize">{bot.bot_configs?.personality || 'Professional'}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Response Style:</dt>
              <dd className="font-medium capitalize">
                {(bot.bot_configs as any)?.response_style || 'Balanced'}
              </dd>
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

        {(bot.bot_configs as any)?.business_context && (
          <div className="pt-4 border-t">
            <h3 className="font-semibold mb-2">Business Context</h3>
            <p className="text-sm text-muted-foreground line-clamp-5">
              {(bot.bot_configs as any).business_context}
            </p>
          </div>
        )}

        <div className="pt-4 border-t">
          <p className="text-sm text-muted-foreground">
            The chat widget will appear in the bottom-right corner of the preview area.
            Try sending messages to test the conversation flow.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
