import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { CreateBotDialog } from '@/components/dashboard/CreateBotDialog';
import { EmptyState } from '@/components/dashboard/EmptyState';
import { PageHeader } from '@/components/layout/PageHeader';
import { useBots, useCreateBot, useDeleteBot, useToggleBotActive, type Bot } from '@/hooks/useBots';
import type { TemplateType } from '@/lib/templates';

export default function Bots() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [createDialogOpen, setCreateDialogOpen] = useState(searchParams.get('create') === '1');
  const { data: bots = [], isLoading } = useBots();
  const createBotMutation = useCreateBot();
  const toggleActiveMutation = useToggleBotActive();
  const deleteBotMutation = useDeleteBot();
  const activeCount = bots.filter((bot) => bot.is_active).length;

  useEffect(() => {
    if (searchParams.get('create') === '1') setCreateDialogOpen(true);
  }, [searchParams]);

  const setDialog = (open: boolean) => {
    setCreateDialogOpen(open);
    if (!open && searchParams.has('create')) {
      const next = new URLSearchParams(searchParams);
      next.delete('create');
      setSearchParams(next, { replace: true });
    }
  };

  const createAgent = (data: {
    name: string;
    template_type: TemplateType;
    welcome_message: string;
    personality: string;
    primary_color: string;
  }) => createBotMutation.mutate(data, { onSuccess: () => setDialog(false) });

  if (isLoading) {
    return (
      <div className="grid min-h-[40vh] place-items-center">
        <md-circular-progress indeterminate aria-label="Loading agents" />
      </div>
    );
  }

  return (
    <div className="md-stack-lg pb-20">
      <PageHeader
        eyebrow="Agents"
        title="Your agents"
        description="Configure, ground, test, and embed from one inventory."
        aside={
          <span className={activeCount === bots.length && bots.length ? 'md-chip md-chip--success' : 'md-chip md-chip--warning'}>
            {activeCount} of {bots.length} active
          </span>
        }
        actions={
          <md-filled-button type="button" onClick={() => setDialog(true)}>
            <md-icon slot="icon">add</md-icon>
            Create agent
          </md-filled-button>
        }
      />

      {bots.length === 0 ? (
        <EmptyState onCreateBot={() => setDialog(true)} />
      ) : (
        <div className="md-stack">
          {bots.map((bot: Bot) => (
            <article key={bot.id} className="md-card">
              <div className="md-card__body flex flex-wrap items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="md-typescale-title-medium m-0">{bot.name}</p>
                  <p className="md-typescale-body-medium m-0 mt-1" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
                    {bot.template_type.replace('_', ' ')} · {bot.is_active ? 'active' : 'inactive'}
                  </p>
                  <span className={`md-chip mt-3 ${bot.is_active ? 'md-chip--success' : ''}`}>
                    {bot.is_active ? 'active' : 'inactive'}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <md-switch
                    selected={!!bot.is_active}
                    aria-label={bot.is_active ? 'Deactivate agent' : 'Activate agent'}
                    onChange={() => toggleActiveMutation.mutate({ botId: bot.id, isActive: !bot.is_active })}
                  />
                  <md-outlined-button type="button" onClick={() => navigate(`/dashboard/bots/${bot.id}/preview`)}>
                    Test
                  </md-outlined-button>
                  <md-outlined-button type="button" onClick={() => navigate(`/dashboard/bots/${bot.id}/docs`)}>
                    Knowledge
                  </md-outlined-button>
                  <md-filled-tonal-button type="button" onClick={() => navigate(`/dashboard/bots/${bot.id}`)}>
                    Configure
                  </md-filled-tonal-button>
                  <md-icon-button
                    type="button"
                    aria-label={`Delete ${bot.name}`}
                    onClick={() => {
                      if (window.confirm(`Delete agent “${bot.name}”? This cannot be undone.`)) {
                        deleteBotMutation.mutate(bot.id);
                      }
                    }}
                  >
                    <md-icon>delete</md-icon>
                  </md-icon-button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <CreateBotDialog open={createDialogOpen} onOpenChange={setDialog} onCreateBot={createAgent} />
    </div>
  );
}
