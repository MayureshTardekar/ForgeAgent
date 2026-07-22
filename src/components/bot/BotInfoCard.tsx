import type { Database } from '@/integrations/supabase/types';

type Bot = Database['public']['Tables']['bots']['Row'] & {
  bot_configs: Database['public']['Tables']['bot_configs']['Row'] | null;
};

interface BotInfoCardProps {
  bot: Bot;
}

export function BotInfoCard({ bot }: BotInfoCardProps) {
  const businessContext = (bot.bot_configs as { business_context?: string | null } | null)?.business_context;

  return (
    <section className="md-card">
      <div className="md-card__header">
        <div>
          <h2 className="md-typescale-title-medium m-0">Agent information</h2>
          <p className="md-typescale-body-medium m-0 mt-1" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
            The core details behind this agent
          </p>
        </div>
      </div>
      <div className="md-card__body md-stack">
        <div>
          <p className="md-typescale-label-large m-0 mb-2">Template type</p>
          <span className="md-chip capitalize">{bot.template_type.replace(/_/g, ' ')}</span>
        </div>
        <div>
          <p className="md-typescale-label-large m-0 mb-1">Welcome message</p>
          <p className="md-typescale-body-medium m-0" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
            {bot.bot_configs?.welcome_message || 'No welcome message set'}
          </p>
        </div>
        <div>
          <p className="md-typescale-label-large m-0 mb-1">Personality</p>
          <p className="md-typescale-body-medium m-0 capitalize" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
            {bot.bot_configs?.personality || 'Professional'}
          </p>
        </div>
        <div>
          <p className="md-typescale-label-large m-0 mb-1">Business adaptation</p>
          <p className="md-typescale-body-medium m-0" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
            {businessContext || 'No business profile configured yet'}
          </p>
        </div>
        <div>
          <p className="md-typescale-label-large m-0 mb-2">Primary color</p>
          <div className="flex items-center gap-2">
            <div
              className="h-8 w-8 rounded-lg"
              style={{
                backgroundColor: bot.bot_configs?.primary_color || '#c53628',
                boxShadow: 'inset 0 0 0 1px var(--md-sys-color-outline-variant)',
              }}
            />
            <span className="md-typescale-body-medium font-mono">
              {bot.bot_configs?.primary_color || '#c53628'}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
