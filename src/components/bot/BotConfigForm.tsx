import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { WidgetThemePicker } from '@/components/bot/WidgetThemePicker';
import type { WidgetTheme } from '@/components/chat/widget-themes';
import type { Database } from '@/integrations/supabase/types';
import { supabase } from '@/integrations/supabase/client';
import { AlertTriangle, Bot, Key, Loader2, Plus, Trash2, Upload } from 'lucide-react';
import { useRef, useState } from 'react';
import { toast } from 'sonner';

type BotRow = Database['public']['Tables']['bots']['Row'] & {
  bot_configs: Database['public']['Tables']['bot_configs']['Row'] | null;
};

export interface BotConfigData {
  welcome_message: string;
  instructions: string;
  personality: string;
  primary_color: string;
  avatar_url?: string;
  chat_provider: string;
  embedding_provider: string;
  widget_theme: string;
  use_own_key: boolean;
  suggested_messages: string[];
  quick_replies: string[];
  cta_button_label: string | null;
  cta_button_url: string | null;
}

interface BotConfigFormProps {
  bot: BotRow;
  onSave?: (data: BotConfigData) => void;
  isSaving?: boolean;
}

// ─── Provider Metadata ────────────────────────────────────────

const CHAT_PROVIDERS = [
  { value: 'gemini', label: 'Gemini Flash',  tier: 'Free',    info: '1,500 req/day' },
  { value: 'groq',   label: 'Groq LLaMA',   tier: 'Free',    info: '14,400 req/day' },
  { value: 'openai', label: 'OpenAI',        tier: 'Paid',    info: 'Pay-per-use' },
  { value: 'claude', label: 'Claude',        tier: 'Paid',    info: 'Pay-per-use' },
] as const;

const EMBEDDING_PROVIDERS = [
  { value: 'gemini', label: 'Gemini Embed', tier: 'Free', info: '1,500 req/day' },
  { value: 'openai', label: 'OpenAI Ada',   tier: 'Paid', info: 'Pay-per-use' },
] as const;

const PAID_PROVIDERS = ['openai', 'claude'];

// ─── Component ────────────────────────────────────────────────

export function BotConfigForm({ bot, onSave, isSaving }: BotConfigFormProps) {
  const [welcomeMessage, setWelcomeMessage] = useState(
    bot.bot_configs?.welcome_message ?? '',
  );
  const [instructions, setInstructions] = useState(
    (bot.bot_configs as { instructions?: string | null } | null)?.instructions ?? '',
  );
  const [personality, setPersonality] = useState(
    bot.bot_configs?.personality ?? 'professional',
  );
  const [primaryColor, setPrimaryColor] = useState(
    bot.bot_configs?.primary_color ?? '#6366f1',
  );
  const savedAvatarUrl = (bot.bot_configs as { avatar_url?: string | null } | null)?.avatar_url ?? '';
  const [avatarUrl, setAvatarUrl] = useState(savedAvatarUrl);
  const [avatarPreview, setAvatarPreview] = useState(savedAvatarUrl);
  const [chatProvider, setChatProvider] = useState(
    (bot.bot_configs as { chat_provider?: string | null } | null)?.chat_provider ?? 'gemini',
  );
  const [embeddingProvider, setEmbeddingProvider] = useState(
    (bot.bot_configs as { embedding_provider?: string | null } | null)?.embedding_provider ?? 'gemini',
  );
  const [widgetTheme, setWidgetTheme] = useState<WidgetTheme>(
    ((bot.bot_configs as { widget_theme?: string | null } | null)?.widget_theme as WidgetTheme) ?? 'classic',
  );
  const [useOwnKey, setUseOwnKey] = useState(
    (bot.bot_configs as { use_own_key?: boolean | null } | null)?.use_own_key ?? false,
  );
  const [suggestedMessages, setSuggestedMessages] = useState<string[]>(
    (bot.bot_configs as { suggested_messages?: string[] | null } | null)?.suggested_messages ?? [],
  );
  const [quickReplies, setQuickReplies] = useState<string[]>(
    (() => {
      const raw = (bot.bot_configs as { quick_replies?: unknown } | null)?.quick_replies;
      return Array.isArray(raw) ? (raw as string[]) : [];
    })(),
  );
  const [ctaButtonLabel, setCtaButtonLabel] = useState<string>(
    (bot.bot_configs as { cta_button_label?: string | null } | null)?.cta_button_label ?? '',
  );
  const [ctaButtonUrl, setCtaButtonUrl] = useState<string>(
    (bot.bot_configs as { cta_button_url?: string | null } | null)?.cta_button_url ?? '',
  );

  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const needsOwnKey =
    PAID_PROVIDERS.includes(chatProvider) || PAID_PROVIDERS.includes(embeddingProvider);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Show local preview immediately
    const reader = new FileReader();
    reader.onloadend = () => setAvatarPreview(reader.result as string);
    reader.readAsDataURL(file);

    // Upload to Supabase Storage
    setIsUploadingAvatar(true);
    try {
      const ext = file.name.split('.').pop();
      const path = `${bot.id}/${Date.now()}.${ext}`;
      const { error } = await supabase.storage
        .from('avatars')
        .upload(path, file, { upsert: true });

      if (error) throw error;

      const { data: { publicUrl } } = supabase.storage
        .from('avatars')
        .getPublicUrl(path);

      setAvatarUrl(publicUrl);
      toast.success('Avatar uploaded!');
    } catch (err: any) {
      console.error('Avatar upload failed:', err);
      toast.error(`Avatar upload failed: ${err?.message ?? 'Check Supabase Storage policies'}`);
      setAvatarPreview(savedAvatarUrl); // revert preview to last saved
    } finally {
      setIsUploadingAvatar(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave?.({
      welcome_message: welcomeMessage,
      instructions,
      personality,
      primary_color: primaryColor,
      avatar_url: avatarUrl || undefined,
      chat_provider: chatProvider,
      embedding_provider: embeddingProvider,
      widget_theme: widgetTheme,
      use_own_key: useOwnKey,
      suggested_messages: suggestedMessages.filter(m => m.trim().length > 0),
      quick_replies: quickReplies.filter(r => r.trim().length > 0),
      cta_button_label: ctaButtonLabel.trim() || null,
      cta_button_url: ctaButtonUrl.trim() || null,
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Configuration</CardTitle>
        <CardDescription>Customize your bot's behavior, appearance, and AI provider</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <form className="space-y-6" onSubmit={handleSubmit}>

          {/* Bot Avatar */}
          <div className="space-y-3">
            <Label>Bot Avatar</Label>
            <p className="text-xs text-muted-foreground">
              Customize the icon that appears in the chat widget.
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
                  disabled={isUploadingAvatar}
                >
                  {isUploadingAvatar
                    ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Uploading...</>
                    : <><Upload className="mr-2 h-4 w-4" />Upload Avatar</>
                  }
                </Button>
                <span className="text-xs text-muted-foreground">Recommended: 64×64px</span>
              </div>
            </div>
            <Input
              placeholder="Or paste image URL..."
              value={avatarUrl}
              onChange={(e) => { setAvatarUrl(e.target.value); setAvatarPreview(e.target.value); }}
            />
          </div>

          {/* Welcome Message */}
          <div className="space-y-2">
            <Label htmlFor="welcome">Welcome Message</Label>
            <Textarea
              id="welcome"
              placeholder="Hello! How can I help you today?"
              value={welcomeMessage}
              onChange={(e) => setWelcomeMessage(e.target.value)}
            />
          </div>

          {/* Bot Instructions */}
          <div className="space-y-2">
            <Label htmlFor="instructions">Bot Instructions</Label>
            <p className="text-xs text-muted-foreground">
              Define your bot's purpose and scope. E.g. "Only answer questions about Git. For unrelated topics, redirect users back to Git."
            </p>
            <Textarea
              id="instructions"
              placeholder="e.g. You are a Git guide. Only answer questions about Git, GitHub, and version control. For anything else, politely redirect."
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              rows={3}
            />
          </div>

          {/* Suggested Messages */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <Label>Suggested Messages</Label>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Quick-click questions shown when chat opens (max 4)
                </p>
              </div>
              {suggestedMessages.length < 4 && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setSuggestedMessages([...suggestedMessages, ''])}
                >
                  <Plus className="h-3 w-3 mr-1" />
                  Add
                </Button>
              )}
            </div>
            {suggestedMessages.length === 0 && (
              <p className="text-xs text-muted-foreground italic">
                No suggestions yet. Add up to 4 preset questions.
              </p>
            )}
            {suggestedMessages.map((msg, i) => (
              <div key={i} className="flex gap-2">
                <Input
                  placeholder={`e.g. "What are your pricing plans?"`}
                  value={msg}
                  onChange={(e) => {
                    const updated = [...suggestedMessages];
                    updated[i] = e.target.value;
                    setSuggestedMessages(updated);
                  }}
                  maxLength={80}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => setSuggestedMessages(suggestedMessages.filter((_, j) => j !== i))}
                >
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </div>
            ))}
          </div>

          {/* Quick Replies */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <Label>Quick Replies</Label>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Pill buttons shown below the last bot message (max 5)
                </p>
              </div>
              {quickReplies.length < 5 && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setQuickReplies([...quickReplies, ''])}
                >
                  <Plus className="h-3 w-3 mr-1" />
                  Add
                </Button>
              )}
            </div>
            {quickReplies.length === 0 && (
              <p className="text-xs text-muted-foreground italic">
                No quick replies yet. Add up to 5.
              </p>
            )}
            {quickReplies.map((reply, i) => (
              <div key={i} className="flex gap-2">
                <Input
                  placeholder={`e.g. "How does pricing work?"`}
                  value={reply}
                  onChange={(e) => {
                    const updated = [...quickReplies];
                    updated[i] = e.target.value;
                    setQuickReplies(updated);
                  }}
                  maxLength={60}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => setQuickReplies(quickReplies.filter((_, j) => j !== i))}
                >
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </div>
            ))}
          </div>

          {/* Welcome CTA Button */}
          <div className="space-y-3">
            <div>
              <Label>Welcome Message CTA Button</Label>
              <p className="text-xs text-muted-foreground mt-0.5">
                A call-to-action button inside the welcome message. Leave blank to hide.
              </p>
            </div>
            <Input
              placeholder="Button label, e.g. See pricing"
              value={ctaButtonLabel}
              onChange={(e) => setCtaButtonLabel(e.target.value)}
              maxLength={50}
            />
            <Input
              placeholder="URL, e.g. https://yoursite.com/pricing"
              value={ctaButtonUrl}
              onChange={(e) => setCtaButtonUrl(e.target.value)}
            />
          </div>

          {/* Personality */}
          <div className="space-y-2">
            <Label htmlFor="personality">Personality</Label>
            <Input
              id="personality"
              value={personality}
              onChange={(e) => setPersonality(e.target.value)}
            />
          </div>

          {/* Primary Color */}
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

          {/* ── AI Provider Section ── */}
          <div className="space-y-4 pt-2 border-t">
            <div>
              <Label className="text-base font-semibold">AI Provider</Label>
              <p className="text-xs text-muted-foreground mt-0.5">
                Choose the AI model for chat responses and document embeddings.
              </p>
            </div>

            {/* Chat Provider */}
            <div className="space-y-2">
              <Label htmlFor="chat-provider">Chat Model</Label>
              <Select value={chatProvider} onValueChange={setChatProvider}>
                <SelectTrigger id="chat-provider">
                  <SelectValue placeholder="Select chat provider" />
                </SelectTrigger>
                <SelectContent>
                  {CHAT_PROVIDERS.map((p) => (
                    <SelectItem key={p.value} value={p.value}>
                      <div className="flex items-center gap-2">
                        <span>{p.label}</span>
                        <Badge
                          variant={p.tier === 'Free' ? 'default' : 'secondary'}
                          className="text-[10px] h-4 px-1"
                        >
                          {p.tier}
                        </Badge>
                        <span className="text-xs text-muted-foreground">{p.info}</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Embedding Provider */}
            <div className="space-y-2">
              <Label htmlFor="embed-provider">Embedding Model</Label>
              <Select value={embeddingProvider} onValueChange={setEmbeddingProvider}>
                <SelectTrigger id="embed-provider">
                  <SelectValue placeholder="Select embedding provider" />
                </SelectTrigger>
                <SelectContent>
                  {EMBEDDING_PROVIDERS.map((p) => (
                    <SelectItem key={p.value} value={p.value}>
                      <div className="flex items-center gap-2">
                        <span>{p.label}</span>
                        <Badge
                          variant={p.tier === 'Free' ? 'default' : 'secondary'}
                          className="text-[10px] h-4 px-1"
                        >
                          {p.tier}
                        </Badge>
                        <span className="text-xs text-muted-foreground">{p.info}</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* BYOK Toggle */}
            <div className="flex items-center justify-between rounded-md border p-3">
              <div className="flex items-center gap-3">
                <Key className="h-4 w-4 text-muted-foreground" />
                <div>
                  <Label htmlFor="use-own-key" className="text-sm font-medium cursor-pointer">
                    Use Own API Key
                  </Label>
                  <p className="text-xs text-muted-foreground">
                    Use your personal API keys from{' '}
                    <a href="/dashboard/settings" className="underline">Settings</a>
                    {' '}instead of shared pool
                  </p>
                </div>
              </div>
              <Switch
                id="use-own-key"
                checked={useOwnKey}
                onCheckedChange={setUseOwnKey}
              />
            </div>

            {/* Warning for paid providers */}
            {needsOwnKey && !useOwnKey && (
              <div className="flex items-start gap-2 rounded-md border border-yellow-300 bg-yellow-50 dark:bg-yellow-950/30 dark:border-yellow-700 p-3 text-sm">
                <AlertTriangle className="h-4 w-4 text-yellow-600 dark:text-yellow-400 mt-0.5 shrink-0" />
                <p className="text-yellow-800 dark:text-yellow-300">
                  This provider requires your own API key. Enable "Use Own API Key" above and{' '}
                  <a href="/dashboard/settings" className="underline font-medium">
                    add it in Settings → API Keys
                  </a>
                </p>
              </div>
            )}
          </div>

          {/* ── Widget Theme Section ── */}
          <div className="pt-2 border-t">
            <WidgetThemePicker value={widgetTheme} onChange={setWidgetTheme} />
          </div>

          <Button type="submit" className="w-full" disabled={isSaving}>
            {isSaving ? 'Saving...' : 'Save Changes'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
