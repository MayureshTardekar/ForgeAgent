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
import { useQueryClient } from '@tanstack/react-query';
import { AlertTriangle, Bot, Briefcase, Key, Loader2, Plus, Sparkles, Trash2, Upload } from 'lucide-react';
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
  business_context: string;
  brand_voice: string;
  response_style: string;
  handoff_guidance: string;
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

const RESPONSE_STYLES = [
  { value: 'balanced', label: 'Balanced', helper: 'Helpful answers with light guidance' },
  { value: 'support', label: 'Support', helper: 'Diagnose, clarify, then resolve' },
  { value: 'sales', label: 'Sales', helper: 'Qualify intent and guide to conversion' },
  { value: 'education', label: 'Education', helper: 'Teach in steps with examples' },
  { value: 'compliance', label: 'Compliance', helper: 'Careful, sourced, low-risk responses' },
] as const;

const BUSINESS_PRESETS = [
  {
    label: 'Support Desk',
    response_style: 'support',
    widget_theme: 'enterprise' as WidgetTheme,
    business_context:
      'B2B product support team. Help customers troubleshoot account, billing, setup, and workflow questions using uploaded documentation before escalating.',
    brand_voice:
      'Calm, precise, practical, and reassuring. Ask one clarifying question when needed.',
    handoff_guidance:
      'Share the issue summary and tell the user a support specialist will join shortly.',
  },
  {
    label: 'Sales Concierge',
    response_style: 'sales',
    widget_theme: 'marketplace' as WidgetTheme,
    business_context:
      'Revenue assistant for a client website. Understand buyer intent, recommend the right offer from the knowledge base, and guide qualified leads toward the CTA.',
    brand_voice:
      'Confident, helpful, concise, and benefit-led. Do not sound pushy.',
    handoff_guidance:
      'Offer to connect the user with the sales team for pricing, demos, or custom requirements.',
  },
  {
    label: 'Learning Coach',
    response_style: 'education',
    widget_theme: 'academy' as WidgetTheme,
    business_context:
      'Education and training assistant. Build learning paths, explain concepts from uploaded material, and suggest the next practical step.',
    brand_voice:
      'Encouraging, clear, and beginner-friendly. Use short steps and examples.',
    handoff_guidance:
      'Offer to connect the learner with a mentor or course advisor.',
  },
  {
    label: 'Premium Service',
    response_style: 'support',
    widget_theme: 'concierge' as WidgetTheme,
    business_context:
      'High-touch client service assistant. Understand intent, answer from verified content, and make the next action feel personal.',
    brand_voice:
      'Polished, warm, discreet, and action-oriented.',
    handoff_guidance:
      'Let the user know a specialist can take over with the context already captured.',
  },
] as const;

// ─── Component ────────────────────────────────────────────────

export function BotConfigForm({ bot, onSave, isSaving }: BotConfigFormProps) {
  const queryClient = useQueryClient();
  const [welcomeMessage, setWelcomeMessage] = useState(
    bot.bot_configs?.welcome_message ?? '',
  );
  const [instructions, setInstructions] = useState(
    (bot.bot_configs as { instructions?: string | null } | null)?.instructions ?? '',
  );
  const [businessContext, setBusinessContext] = useState(
    (bot.bot_configs as { business_context?: string | null } | null)?.business_context ?? '',
  );
  const [brandVoice, setBrandVoice] = useState(
    (bot.bot_configs as { brand_voice?: string | null } | null)?.brand_voice ?? '',
  );
  const [responseStyle, setResponseStyle] = useState(
    (bot.bot_configs as { response_style?: string | null } | null)?.response_style ?? 'balanced',
  );
  const [handoffGuidance, setHandoffGuidance] = useState(
    (bot.bot_configs as { handoff_guidance?: string | null } | null)?.handoff_guidance ?? '',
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

      const { error: updateError } = await supabase
        .from('bot_configs')
        .update({ avatar_url: publicUrl })
        .eq('bot_id', bot.id);

      if (updateError) throw updateError;

      setAvatarUrl(publicUrl);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['bot', bot.id] }),
        queryClient.invalidateQueries({ queryKey: ['bots'] }),
      ]);
      toast.success('Avatar uploaded and saved!');
    } catch (err: any) {
      console.error('Avatar upload failed:', err);
      toast.error(`Avatar upload failed: ${err?.message ?? 'Check Supabase Storage policies'}`);
      setAvatarPreview(savedAvatarUrl); // revert preview to last saved
    } finally {
      setIsUploadingAvatar(false);
    }
  };

  const applyBusinessPreset = (preset: typeof BUSINESS_PRESETS[number]) => {
    setBusinessContext(preset.business_context);
    setBrandVoice(preset.brand_voice);
    setResponseStyle(preset.response_style);
    setHandoffGuidance(preset.handoff_guidance);
    setWidgetTheme(preset.widget_theme);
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
      business_context: businessContext.trim(),
      brand_voice: brandVoice.trim(),
      response_style: responseStyle,
      handoff_guidance: handoffGuidance.trim(),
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
              Private behavior rules only. Do not put a company or person description here; that belongs in Client Business Context.
            </p>
            <Textarea
              id="instructions"
              placeholder="e.g. You are a Git guide. Only answer questions about Git, GitHub, and version control. For anything else, politely redirect."
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              rows={3}
            />
          </div>

          {/* Business Adaptation */}
          <div className="space-y-4 rounded-lg border bg-muted/20 p-4">
            <div className="flex items-start gap-3">
              <div className="rounded-md bg-primary/10 p-2 text-primary">
                <Briefcase className="h-4 w-4" />
              </div>
              <div>
                <Label className="text-base font-semibold">Business Adaptation</Label>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Teach the bot how this client works, sounds, sells, and escalates.
                </p>
              </div>
            </div>

            <div className="grid gap-2 sm:grid-cols-2">
              {BUSINESS_PRESETS.map((preset) => (
                <Button
                  key={preset.label}
                  type="button"
                  variant="outline"
                  size="sm"
                  className="justify-start"
                  onClick={() => applyBusinessPreset(preset)}
                >
                  <Sparkles className="mr-2 h-3.5 w-3.5" />
                  {preset.label}
                </Button>
              ))}
            </div>

            <div className="space-y-2">
              <Label htmlFor="response-style">Response Style</Label>
              <Select value={responseStyle} onValueChange={setResponseStyle}>
                <SelectTrigger id="response-style">
                  <SelectValue placeholder="Select response style" />
                </SelectTrigger>
                <SelectContent>
                  {RESPONSE_STYLES.map((style) => (
                    <SelectItem key={style.value} value={style.value} textValue={style.label}>
                      <div className="flex flex-col">
                        <span>{style.label}</span>
                        <span className="text-xs text-muted-foreground">{style.helper}</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="business-context">Client Business Context</Label>
              <p className="text-xs text-muted-foreground">
                A short factual description used for overview questions, such as “What is this company?” or “Who is this person?”
              </p>
              <Textarea
                id="business-context"
                placeholder="e.g. AWS learning academy for beginners. Users are students and founders who need a practical roadmap, verified resources, and course guidance."
                value={businessContext}
                onChange={(e) => setBusinessContext(e.target.value)}
                rows={4}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="brand-voice">Brand Voice</Label>
              <Textarea
                id="brand-voice"
                placeholder="e.g. Friendly, direct, Hinglish-friendly, no jargon unless the user asks for depth."
                value={brandVoice}
                onChange={(e) => setBrandVoice(e.target.value)}
                rows={2}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="handoff-guidance">Human Handoff Guidance</Label>
              <Input
                id="handoff-guidance"
                placeholder="e.g. Connect the user with an AWS mentor and include their goal."
                value={handoffGuidance}
                onChange={(e) => setHandoffGuidance(e.target.value)}
              />
            </div>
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
