import { ActionsManager } from '@/components/bot/ActionsManager';
import { BotConfigForm, type BotConfigData } from '@/components/bot/BotConfigForm';
import { BotInfoCard } from '@/components/bot/BotInfoCard';
import { DomainWhitelist } from '@/components/bot/DomainWhitelist';
import { EmbedCodeGenerator } from '@/components/bot/EmbedCodeGenerator';
import { useUpdateBotConfig } from '@/hooks/useBots';
import { supabase } from '@/integrations/supabase/client';
import { useQuery } from '@tanstack/react-query';
import { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { PageHeader, PageLoadingState } from '@/components/layout/PageHeader';

const TABS = ['Overview', 'Configuration', 'Actions', 'Security'] as const;

export default function BotSettings() {
  const { id } = useParams<{ id: string }>();
  const updateBotConfig = useUpdateBotConfig();
  const [tab, setTab] = useState(0);
  const tabsRef = useRef<HTMLElement>(null);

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

  useEffect(() => {
    const el = tabsRef.current as HTMLElement & { activeTabIndex?: number } | null;
    if (!el) return;
    el.activeTabIndex = tab;
    const onChange = () => setTab(el.activeTabIndex ?? 0);
    el.addEventListener('change', onChange);
    return () => el.removeEventListener('change', onChange);
  }, [tab, bot]);

  const handleSaveConfig = (data: BotConfigData) => {
    if (!id) return;
    updateBotConfig.mutate({ botId: id, config: data });
  };

  if (isLoading) return <PageLoadingState label="Loading agent" />;

  if (!bot) {
    return (
      <div className="grid min-h-[40vh] place-items-center">
        <p className="md-typescale-body-large" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
          Agent not found
        </p>
      </div>
    );
  }

  return (
    <div className="md-stack-lg pb-20">
      <PageHeader
        eyebrow="Builder"
        title={bot.name}
        description="Configure behavior, deployment, actions, and access."
        aside={
          <span className={bot.is_active ? 'md-chip md-chip--success' : 'md-chip'}>
            {bot.is_active ? 'Active' : 'Inactive'}
          </span>
        }
        actions={
          <>
            <md-outlined-button href="/dashboard/bots">
              <md-icon slot="icon">arrow_back</md-icon>
              Agents
            </md-outlined-button>
            <md-outlined-button href={`/dashboard/bots/${id}/docs`}>
              <md-icon slot="icon">menu_book</md-icon>
              Knowledge
            </md-outlined-button>
            <md-filled-button href={`/dashboard/bots/${id}/preview`}>
              <md-icon slot="icon">science</md-icon>
              Test
            </md-filled-button>
          </>
        }
      />

      <md-tabs ref={tabsRef as never}>
        {TABS.map((label) => (
          <md-primary-tab key={label}>{label}</md-primary-tab>
        ))}
      </md-tabs>

      {tab === 0 && (
        <div className="grid gap-4 lg:grid-cols-2">
          <BotInfoCard bot={bot} />
          <EmbedCodeGenerator
            botId={bot.id}
            avatarUrl={(bot.bot_configs as { avatar_url?: string } | null)?.avatar_url || null}
          />
        </div>
      )}

      {tab === 1 && (
        <BotConfigForm
          bot={bot}
          onSave={handleSaveConfig}
          isSaving={updateBotConfig.isPending}
        />
      )}

      {tab === 2 && <ActionsManager botId={bot.id} />}

      {tab === 3 && <DomainWhitelist botId={bot.id} />}
    </div>
  );
}
