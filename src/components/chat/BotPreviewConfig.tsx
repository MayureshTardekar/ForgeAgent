import type { Database } from '@/integrations/supabase/types';

type Bot = Database['public']['Tables']['bots']['Row'] & {
  bot_configs: Database['public']['Tables']['bot_configs']['Row'] | null;
};

interface BotPreviewConfigProps {
  bot: Bot;
}

export function BotPreviewConfig({ bot }: BotPreviewConfigProps) {
  const responseStyle = (bot.bot_configs as { response_style?: string | null } | null)?.response_style;
  const businessContext = (bot.bot_configs as { business_context?: string | null } | null)?.business_context;

  return (
    <section className="md-card">
      <div className="md-card__header">
        <div>
          <h2 className="md-typescale-title-medium m-0">{bot.name}</h2>
          <p className="md-typescale-body-medium m-0 mt-1" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
            Template: {bot.template_type.replace(/_/g, ' ')} · {bot.is_active ? 'Active' : 'Inactive'}
          </p>
        </div>
      </div>
      <div className="md-card__body md-stack">
        <div className="md-stack" style={{ gap: '0.65rem' }}>
          <div className="flex justify-between gap-3">
            <span className="md-typescale-body-medium" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
              Welcome message
            </span>
            <span className="md-typescale-body-medium max-w-[12rem] truncate text-right">
              {bot.bot_configs?.welcome_message || 'Default'}
            </span>
          </div>
          <div className="flex justify-between gap-3">
            <span className="md-typescale-body-medium" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
              Personality
            </span>
            <span className="md-typescale-body-medium capitalize">
              {bot.bot_configs?.personality || 'Professional'}
            </span>
          </div>
          <div className="flex justify-between gap-3">
            <span className="md-typescale-body-medium" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
              Response style
            </span>
            <span className="md-typescale-body-medium capitalize">
              {responseStyle || 'Balanced'}
            </span>
          </div>
          <div className="flex items-center justify-between gap-3">
            <span className="md-typescale-body-medium" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
              Primary color
            </span>
            <span className="flex items-center gap-2">
              <span
                className="h-4 w-4 rounded"
                style={{
                  backgroundColor: bot.bot_configs?.primary_color || '#c53628',
                  boxShadow: 'inset 0 0 0 1px var(--md-sys-color-outline-variant)',
                }}
              />
              <span className="md-typescale-label-medium font-mono">
                {bot.bot_configs?.primary_color || '#c53628'}
              </span>
            </span>
          </div>
        </div>

        {businessContext && (
          <div
            className="pt-3"
            style={{ borderTop: '1px solid var(--md-sys-color-outline-variant)' }}
          >
            <p className="md-typescale-title-small m-0 mb-1">Business context</p>
            <p
              className="md-typescale-body-medium m-0 line-clamp-5"
              style={{ color: 'var(--md-sys-color-on-surface-variant)' }}
            >
              {businessContext}
            </p>
          </div>
        )}

        <p className="md-typescale-body-medium m-0" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
          The chat widget appears in the preview canvas. Send messages to test the conversation flow.
        </p>
      </div>
    </section>
  );
}
