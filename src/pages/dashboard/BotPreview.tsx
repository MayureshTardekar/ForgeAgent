import { BotPreviewConfig } from '@/components/chat/BotPreviewConfig';
import { ChatWidget } from '@/components/chat/ChatWidget';
import { supabase } from '@/integrations/supabase/client';
import { useQuery } from '@tanstack/react-query';
import { useParams } from 'react-router-dom';
import { PageHeader, PageLoadingState } from '@/components/layout/PageHeader';

export default function BotPreview() {
  const { id } = useParams<{ id: string }>();

  const { data: bot, isLoading } = useQuery({
    queryKey: ['bot', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('bots')
        .select(`*, bot_configs (*)`)
        .eq('id', id!)
        .single();
      if (error) throw error;
      return data;
    },
    enabled: !!id,
  });

  if (isLoading) return <PageLoadingState label="Loading preview" />;

  if (!bot) {
    return (
      <div className="grid min-h-[40vh] place-items-center">
        <p className="md-typescale-body-large" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
          Agent not found
        </p>
      </div>
    );
  }

  const config = bot.bot_configs as {
    welcome_message?: string;
    primary_color?: string;
    widget_theme?: string;
    suggested_messages?: string[];
    quick_replies?: string[];
    avatar_url?: string;
    cta_button_label?: string;
    cta_button_url?: string;
  } | null;

  return (
    <div className="md-stack-lg pb-20">
      <PageHeader
        eyebrow="Test"
        title="Preview the visitor experience"
        description="Ask a real question before you publish changes."
        actions={
          <>
            <md-outlined-button href={`/dashboard/bots/${id}/docs`}>
              <md-icon slot="icon">menu_book</md-icon>
              Knowledge
            </md-outlined-button>
            <md-outlined-button href={`/dashboard/bots/${id}`}>
              <md-icon slot="icon">arrow_back</md-icon>
              Builder
            </md-outlined-button>
          </>
        }
      />

      <div className="grid gap-4 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <BotPreviewConfig bot={bot} />

        <div
          className="relative flex min-h-[32rem] items-center justify-center overflow-hidden rounded-3xl sm:min-h-[40rem]"
          style={{
            background: 'var(--md-sys-color-surface-container-low)',
            boxShadow: 'inset 0 0 0 1px var(--md-sys-color-outline-variant)',
          }}
        >
          <p
            className="md-typescale-label-medium absolute left-4 top-4 m-0"
            style={{ color: 'var(--md-sys-color-on-surface-variant)' }}
          >
            Visitor preview canvas
          </p>

          <div className="w-3/4 space-y-3 opacity-15">
            <div className="h-8 rounded-lg w-1/3" style={{ background: 'var(--md-sys-color-outline-variant)' }} />
            <div className="h-3 rounded w-full" style={{ background: 'var(--md-sys-color-outline-variant)' }} />
            <div className="h-3 rounded w-5/6" style={{ background: 'var(--md-sys-color-outline-variant)' }} />
            <div className="h-28 rounded-xl w-full" style={{ background: 'var(--md-sys-color-outline-variant)' }} />
          </div>

          <ChatWidget
            botId={bot.id}
            botName={bot.name}
            welcomeMessage={config?.welcome_message || undefined}
            primaryColor={config?.primary_color || undefined}
            theme={config?.widget_theme || undefined}
            suggestedMessages={config?.suggested_messages ?? []}
            quickReplies={Array.isArray(config?.quick_replies) ? config.quick_replies : []}
            avatarUrl={config?.avatar_url || undefined}
            ctaButtonLabel={config?.cta_button_label || undefined}
            ctaButtonUrl={config?.cta_button_url || undefined}
            contained
          />
        </div>
      </div>
    </div>
  );
}
