import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import type { Database } from '@/integrations/supabase/types';
import { useState } from 'react';

type Bot = Database['public']['Tables']['bots']['Row'] & {
  bot_configs: Database['public']['Tables']['bot_configs']['Row'] | null;
};

export interface BotConfigData {
  welcome_message: string;
  personality: string;
  primary_color: string;
}

interface BotConfigFormProps {
  bot: Bot;
  onSave?: (data: BotConfigData) => void;
  isSaving?: boolean;
}

export function BotConfigForm({ bot, onSave, isSaving }: BotConfigFormProps) {
  const [welcomeMessage, setWelcomeMessage] = useState(bot.bot_configs?.welcome_message || '');
  const [personality, setPersonality] = useState(bot.bot_configs?.personality || 'professional');
  const [primaryColor, setPrimaryColor] = useState(bot.bot_configs?.primary_color || '#6366f1');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave?.({
      welcome_message: welcomeMessage,
      personality,
      primary_color: primaryColor,
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Configuration</CardTitle>
        <CardDescription>Customize your bot's behavior and personality</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <form className="space-y-4" onSubmit={handleSubmit}>
          <div className="space-y-2">
            <Label htmlFor="welcome">Welcome Message</Label>
            <Textarea
              id="welcome"
              placeholder="Hello! How can I help you today?"
              value={welcomeMessage}
              onChange={(e) => setWelcomeMessage(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="personality">Personality</Label>
            <Input
              id="personality"
              value={personality}
              onChange={(e) => setPersonality(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="color">Primary Color</Label>
            <div className="flex gap-2">
              <Input
                id="color"
                type="color"
                value={primaryColor}
                onChange={(e) => setPrimaryColor(e.target.value)}
                className="w-12 h-10 p-1"
              />
              <Input
                type="text"
                value={primaryColor}
                onChange={(e) => setPrimaryColor(e.target.value)}
                className="flex-1"
              />
            </div>
          </div>

          <Button type="submit" className="w-full" disabled={isSaving}>
            {isSaving ? 'Saving...' : 'Save Changes'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
