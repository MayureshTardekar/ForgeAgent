import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import type { Database } from '@/integrations/supabase/types';

type Bot = Database['public']['Tables']['bots']['Row'] & {
  bot_configs: Database['public']['Tables']['bot_configs']['Row'] | null;
};

interface BotConfigFormProps {
  bot: Bot;
  onSave?: (data: any) => void;
}

export function BotConfigForm({ bot, onSave }: BotConfigFormProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Configuration</CardTitle>
        <CardDescription>Customize your bot's behavior and personality</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); onSave?.({}); }}>
          <div className="space-y-2">
            <Label htmlFor="welcome">Welcome Message</Label>
            <Textarea
              id="welcome"
              placeholder="Hello! How can I help you today?"
              defaultValue={bot.bot_configs?.welcome_message || ''}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="personality">Personality</Label>
            <Input
              id="personality"
              defaultValue={bot.bot_configs?.personality || 'professional'}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="color">Primary Color</Label>
            <div className="flex gap-2">
              <Input
                id="color"
                type="color"
                defaultValue={bot.bot_configs?.primary_color || '#6366f1'}
                className="w-12 h-10 p-1"
              />
              <Input
                type="text"
                defaultValue={bot.bot_configs?.primary_color || '#6366f1'}
                className="flex-1"
              />
            </div>
          </div>

          <Button type="submit" className="w-full">Save Changes</Button>
        </form>
      </CardContent>
    </Card>
  );
}
