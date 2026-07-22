import { WidgetThemePicker } from '@/components/bot/WidgetThemePicker';
import type { WidgetTheme } from '@/components/chat/widget-themes';
import type { Database } from '@/integrations/supabase/types';
import { supabase } from '@/integrations/supabase/client';
import { useQueryClient } from '@tanstack/react-query';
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

const CHAT_PROVIDERS = [
  { value: 'gemini', label: 'Gemini Flash', tier: 'Free', info: '1,500 req/day' },
  { value: 'groq', label: 'Groq LLaMA', tier: 'Free', info: '14,400 req/day' },
  { value: 'openai', label: 'OpenAI', tier: 'Paid', info: 'Pay-per-use' },
  { value: 'claude', label: 'Claude', tier: 'Paid', info: 'Pay-per-use' },
] as const;

const EMBEDDING_PROVIDERS = [
  { value: 'gemini', label: 'Gemini Embed', tier: 'Free', info: '1,500 req/day' },
  { value: 'openai', label: 'OpenAI Ada', tier: 'Paid', info: 'Pay-per-use' },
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
    bot.bot_configs?.primary_color ?? '#c53628',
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

    const reader = new FileReader();
    reader.onloadend = () => setAvatarPreview(reader.result as string);
    reader.readAsDataURL(file);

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
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Check Supabase Storage policies';
      console.error('Avatar upload failed:', err);
      toast.error(`Avatar upload failed: ${message}`);
      setAvatarPreview(savedAvatarUrl);
    } finally {
      setIsUploadingAvatar(false);
    }
  };

  const applyBusinessPreset = (preset: (typeof BUSINESS_PRESETS)[number]) => {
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
      suggested_messages: suggestedMessages.filter((m) => m.trim().length > 0),
      quick_replies: quickReplies.filter((r) => r.trim().length > 0),
      cta_button_label: ctaButtonLabel.trim() || null,
      cta_button_url: ctaButtonUrl.trim() || null,
      business_context: businessContext.trim(),
      brand_voice: brandVoice.trim(),
      response_style: responseStyle,
      handoff_guidance: handoffGuidance.trim(),
    });
  };

  return (
    <section className="md-card">
      <div className="md-card__header">
        <div>
          <h2 className="md-typescale-title-medium m-0">Configuration</h2>
          <p className="md-typescale-body-medium m-0 mt-1" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
            Customize behavior, appearance, and AI provider
          </p>
        </div>
      </div>
      <div className="md-card__body">
        <form className="md-stack-lg" onSubmit={handleSubmit}>
          {/* Avatar */}
          <div className="md-stack">
            <p className="md-typescale-label-large m-0">Bot avatar</p>
            <p className="md-typescale-body-small m-0" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
              Customize the icon that appears in the chat widget.
            </p>
            <div className="flex items-center gap-4">
              <div
                className="grid h-16 w-16 place-items-center overflow-hidden rounded-full"
                style={{
                  background: 'var(--md-sys-color-primary)',
                  color: 'var(--md-sys-color-on-primary)',
                  boxShadow: 'inset 0 0 0 2px var(--md-sys-color-outline-variant)',
                }}
              >
                {avatarPreview ? (
                  <img src={avatarPreview} alt="Agent avatar" className="h-full w-full object-cover" />
                ) : (
                  <md-icon>smart_toy</md-icon>
                )}
              </div>
              <div className="md-stack" style={{ gap: '0.5rem' }}>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <md-outlined-button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isUploadingAvatar || undefined}
                >
                  <md-icon slot="icon">{isUploadingAvatar ? 'hourglass_top' : 'upload'}</md-icon>
                  {isUploadingAvatar ? 'Uploading…' : 'Upload avatar'}
                </md-outlined-button>
                <span className="md-typescale-label-small" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
                  Recommended: 64×64px
                </span>
              </div>
            </div>
            <md-filled-text-field
              label="Or paste image URL"
              value={avatarUrl}
              style={{ width: '100%' }}
              onInput={(event) => {
                const value = (event.target as HTMLInputElement).value;
                setAvatarUrl(value);
                setAvatarPreview(value);
              }}
            />
          </div>

          <md-filled-text-field
            label="Welcome message"
            type="textarea"
            rows={2}
            value={welcomeMessage}
            style={{ width: '100%' }}
            onInput={(event) => setWelcomeMessage((event.target as HTMLInputElement).value)}
          />

          <md-filled-text-field
            label="Agent instructions"
            type="textarea"
            rows={3}
            value={instructions}
            style={{ width: '100%' }}
            supporting-text="Define purpose and scope — e.g. only answer Git questions."
            onInput={(event) => setInstructions((event.target as HTMLInputElement).value)}
          />

          {/* Business adaptation */}
          <div
            className="md-stack rounded-xl p-4"
            style={{ background: 'var(--md-sys-color-surface-container)' }}
          >
            <div className="flex items-start gap-3">
              <span className="md-list-item__icon shrink-0" aria-hidden>
                <md-icon>business_center</md-icon>
              </span>
              <div>
                <p className="md-typescale-title-medium m-0">Business adaptation</p>
                <p className="md-typescale-body-small m-0 mt-0.5" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
                  Teach the agent how this client works, sounds, sells, and escalates.
                </p>
              </div>
            </div>

            <div className="grid gap-2 sm:grid-cols-2">
              {BUSINESS_PRESETS.map((preset) => (
                <md-outlined-button
                  key={preset.label}
                  type="button"
                  onClick={() => applyBusinessPreset(preset)}
                >
                  <md-icon slot="icon">auto_awesome</md-icon>
                  {preset.label}
                </md-outlined-button>
              ))}
            </div>

            <md-outlined-select
              label="Response style"
              value={responseStyle}
              onChange={(event) => {
                const value = (event.target as HTMLElement & { value?: string }).value;
                if (value) setResponseStyle(value);
              }}
            >
              {RESPONSE_STYLES.map((style) => (
                <md-select-option key={style.value} value={style.value}>
                  <div slot="headline">{style.label}</div>
                  <div slot="supporting-text">{style.helper}</div>
                </md-select-option>
              ))}
            </md-outlined-select>

            <md-filled-text-field
              label="Client business context"
              type="textarea"
              rows={4}
              value={businessContext}
              style={{ width: '100%' }}
              onInput={(event) => setBusinessContext((event.target as HTMLInputElement).value)}
            />
            <md-filled-text-field
              label="Brand voice"
              type="textarea"
              rows={2}
              value={brandVoice}
              style={{ width: '100%' }}
              onInput={(event) => setBrandVoice((event.target as HTMLInputElement).value)}
            />
            <md-filled-text-field
              label="Human handoff guidance"
              value={handoffGuidance}
              style={{ width: '100%' }}
              onInput={(event) => setHandoffGuidance((event.target as HTMLInputElement).value)}
            />
          </div>

          {/* Suggested messages */}
          <div className="md-stack">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="md-typescale-label-large m-0">Suggested messages</p>
                <p className="md-typescale-body-small m-0 mt-0.5" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
                  Quick-click questions when chat opens (max 4)
                </p>
              </div>
              {suggestedMessages.length < 4 && (
                <md-text-button
                  type="button"
                  onClick={() => setSuggestedMessages([...suggestedMessages, ''])}
                >
                  <md-icon slot="icon">add</md-icon>
                  Add
                </md-text-button>
              )}
            </div>
            {suggestedMessages.length === 0 && (
              <p className="md-typescale-body-small m-0 italic" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
                No suggestions yet.
              </p>
            )}
            {suggestedMessages.map((msg, i) => (
              <div key={i} className="flex items-end gap-2">
                <md-filled-text-field
                  label={`Suggestion ${i + 1}`}
                  value={msg}
                  style={{ flex: 1, width: '100%' }}
                  onInput={(event) => {
                    const updated = [...suggestedMessages];
                    updated[i] = (event.target as HTMLInputElement).value;
                    setSuggestedMessages(updated);
                  }}
                />
                <md-icon-button
                  type="button"
                  aria-label="Remove suggestion"
                  onClick={() => setSuggestedMessages(suggestedMessages.filter((_, j) => j !== i))}
                >
                  <md-icon>delete</md-icon>
                </md-icon-button>
              </div>
            ))}
          </div>

          {/* Quick replies */}
          <div className="md-stack">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="md-typescale-label-large m-0">Quick replies</p>
                <p className="md-typescale-body-small m-0 mt-0.5" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
                  Pill buttons below the latest agent message (max 5)
                </p>
              </div>
              {quickReplies.length < 5 && (
                <md-text-button
                  type="button"
                  onClick={() => setQuickReplies([...quickReplies, ''])}
                >
                  <md-icon slot="icon">add</md-icon>
                  Add
                </md-text-button>
              )}
            </div>
            {quickReplies.map((reply, i) => (
              <div key={i} className="flex items-end gap-2">
                <md-filled-text-field
                  label={`Quick reply ${i + 1}`}
                  value={reply}
                  style={{ flex: 1, width: '100%' }}
                  onInput={(event) => {
                    const updated = [...quickReplies];
                    updated[i] = (event.target as HTMLInputElement).value;
                    setQuickReplies(updated);
                  }}
                />
                <md-icon-button
                  type="button"
                  aria-label="Remove quick reply"
                  onClick={() => setQuickReplies(quickReplies.filter((_, j) => j !== i))}
                >
                  <md-icon>delete</md-icon>
                </md-icon-button>
              </div>
            ))}
          </div>

          {/* CTA */}
          <div className="md-stack">
            <p className="md-typescale-label-large m-0">Welcome CTA button</p>
            <p className="md-typescale-body-small m-0" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
              Leave blank to hide.
            </p>
            <md-filled-text-field
              label="Button label"
              value={ctaButtonLabel}
              style={{ width: '100%' }}
              onInput={(event) => setCtaButtonLabel((event.target as HTMLInputElement).value)}
            />
            <md-filled-text-field
              label="Button URL"
              type="url"
              value={ctaButtonUrl}
              style={{ width: '100%' }}
              onInput={(event) => setCtaButtonUrl((event.target as HTMLInputElement).value)}
            />
          </div>

          <md-filled-text-field
            label="Personality"
            value={personality}
            style={{ width: '100%' }}
            onInput={(event) => setPersonality((event.target as HTMLInputElement).value)}
          />

          <div className="flex items-end gap-2">
            <input
              type="color"
              value={primaryColor}
              onChange={(e) => setPrimaryColor(e.target.value)}
              aria-label="Primary color"
              className="h-14 w-14 shrink-0 cursor-pointer rounded-lg border-0 bg-transparent p-1"
            />
            <md-filled-text-field
              label="Primary color"
              value={primaryColor}
              style={{ flex: 1, width: '100%' }}
              onInput={(event) => setPrimaryColor((event.target as HTMLInputElement).value)}
            />
          </div>

          {/* AI provider */}
          <div
            className="md-stack pt-4"
            style={{ borderTop: '1px solid var(--md-sys-color-outline-variant)' }}
          >
            <div>
              <p className="md-typescale-title-medium m-0">AI provider</p>
              <p className="md-typescale-body-small m-0 mt-0.5" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
                Choose models for chat responses and document embeddings.
              </p>
            </div>

            <md-outlined-select
              label="Chat model"
              value={chatProvider}
              onChange={(event) => {
                const value = (event.target as HTMLElement & { value?: string }).value;
                if (value) setChatProvider(value);
              }}
            >
              {CHAT_PROVIDERS.map((p) => (
                <md-select-option key={p.value} value={p.value}>
                  <div slot="headline">{p.label} · {p.tier}</div>
                  <div slot="supporting-text">{p.info}</div>
                </md-select-option>
              ))}
            </md-outlined-select>

            <md-outlined-select
              label="Embedding model"
              value={embeddingProvider}
              onChange={(event) => {
                const value = (event.target as HTMLElement & { value?: string }).value;
                if (value) setEmbeddingProvider(value);
              }}
            >
              {EMBEDDING_PROVIDERS.map((p) => (
                <md-select-option key={p.value} value={p.value}>
                  <div slot="headline">{p.label} · {p.tier}</div>
                  <div slot="supporting-text">{p.info}</div>
                </md-select-option>
              ))}
            </md-outlined-select>

            <label className="flex cursor-pointer items-center justify-between gap-4 rounded-xl p-3"
              style={{ background: 'var(--md-sys-color-surface-container)' }}
            >
              <div className="min-w-0">
                <div className="md-typescale-body-large">Use own API key</div>
                <p className="md-typescale-body-small m-0" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
                  Use personal keys from{' '}
                  <a href="/dashboard/settings" style={{ color: 'var(--md-sys-color-primary)' }}>
                    Settings
                  </a>{' '}
                  instead of the shared pool
                </p>
              </div>
              <md-switch
                selected={useOwnKey}
                aria-label="Use own API key"
                onChange={() => setUseOwnKey((v) => !v)}
              />
            </label>

            {needsOwnKey && !useOwnKey && (
              <div
                className="flex items-start gap-2 rounded-xl p-3"
                style={{
                  background: 'var(--md-sys-color-tertiary-container)',
                  color: 'var(--md-sys-color-on-tertiary-container)',
                }}
              >
                <md-icon>warning</md-icon>
                <p className="md-typescale-body-medium m-0">
                  This provider requires your own API key. Enable &quot;Use own API key&quot; and{' '}
                  <a href="/dashboard/settings" className="underline">
                    add it in Settings → API keys
                  </a>
                  .
                </p>
              </div>
            )}
          </div>

          <div style={{ borderTop: '1px solid var(--md-sys-color-outline-variant)', paddingTop: '1rem' }}>
            <WidgetThemePicker value={widgetTheme} onChange={setWidgetTheme} />
          </div>

          <md-filled-button type="submit" disabled={isSaving || undefined} style={{ width: '100%' }}>
            {isSaving ? 'Saving…' : 'Save changes'}
          </md-filled-button>
        </form>
      </div>
    </section>
  );
}
