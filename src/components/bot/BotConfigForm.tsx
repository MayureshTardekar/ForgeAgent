import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import type { Database } from '@/integrations/supabase/types';
import { Bot, Upload } from 'lucide-react';
import { useRef, useState } from 'react';

type Bot = Database['public']['Tables']['bots']['Row'] & {
  bot_configs: Database['public']['Tables']['bot_configs']['Row'] | null;
};

export interface BotConfigData {
  welcome_message: string;
  personality: string;
  primary_color: string;
  avatar_url?: string;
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
  const [avatarUrl, setAvatarUrl] = useState('');
  const [avatarPreview, setAvatarPreview] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        setAvatarPreview(result);
        setAvatarUrl(result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave?.({
      welcome_message: welcomeMessage,
      personality,
      primary_color: primaryColor,
      avatar_url: avatarUrl || undefined,
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Configuration</CardTitle>
        <CardDescription>Customize your bot's behavior and appearance</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <form className="space-y-6" onSubmit={handleSubmit}>
          {/* Bot Avatar Section */}
          <div className="space-y-3">
            <Label>Bot Avatar</Label>
            <p className="text-xs text-muted-foreground">
              Customize the icon that appears in the chat widget. Match it with your website's branding.
            </p>
            <div className="flex items-center gap-4">
              <Avatar className="h-16 w-16 border-2 border-border">
                <AvatarImage src={avatarPreview} alt="Bot avatar" />
                <AvatarFallback className="bg-primary text-primary-foreground">
                  <Bot className="h-6 w-6" />
                </AvatarFallback>
              </Avatar>
              <div className="flex flex-col gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Upload className="mr-2 h-4 w-4" />
                  Upload Avatar
                </Button>
                <span className="text-xs text-muted-foreground">
                  Recommended: 64x64px
                </span>
              </div>
            </div>
            <div className="flex gap-2">
              <Input
                placeholder="Or paste image URL..."
                value={avatarUrl}
                onChange={(e) => {
                  setAvatarUrl(e.target.value);
                  setAvatarPreview(e.target.value);
                }}
              />
            </div>
          </div>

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
