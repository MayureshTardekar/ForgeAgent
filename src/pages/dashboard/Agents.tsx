import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { CreateBotDialog } from '@/components/dashboard/CreateBotDialog';
import { PageHeader } from '@/components/layout/PageHeader';
import { useBots, useCreateBot, useDeleteBot, useToggleBotActive, type Bot } from '@/hooks/useBots';
import { useDocuments } from '@/hooks/useDocuments';
import type { TemplateType } from '@/lib/templates';

function DeployChips({ botId, isActive }: { botId: string; isActive: boolean }) {
  const { data: documents = [] } = useDocuments(botId);
  const ready = documents.some((d) => d.status === 'ready');
  return (
    <div className="mt-2 flex flex-wrap gap-1.5">
      <span className="md-chip md-chip--success">Setup</span>
      <span className={`md-chip ${ready ? 'md-chip--success' : 'md-chip--warning'}`}>Knowledge</span>
      <span className="md-chip">Play</span>
      <span className={`md-chip ${isActive ? 'md-chip--success' : ''}`}>{isActive ? 'Live' : 'Share'}</span>
    </div>
  );
}

export default function Agents() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [createDialogOpen, setCreateDialogOpen] = useState(searchParams.get('create') === '1');
  const { data: bots = [], isLoading } = useBots();
  const createBotMutation = useCreateBot();
  const toggleActiveMutation = useToggleBotActive();
  const deleteBotMutation = useDeleteBot();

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
  }) =>
    createBotMutation.mutate(data, {
      onSuccess: (bot) => {
        setDialog(false);
        if (bot && typeof bot === 'object' && 'id' in bot) {
          navigate(`/dashboard/agents/${(bot as Bot).id}?step=knowledge`);
        }
      },
    });

  if (isLoading) {
    return (
      <div className="grid min-h-[40vh] place-items-center">
        <md-circular-progress indeterminate aria-label="Loading agents" />
      </div>
    );
  }

  return (
    <div className="md-stack-lg pb-24">
      <PageHeader
        eyebrow="Agents"
        title="Your agent portfolio"
        description="Each agent has a studio: setup → knowledge → play → share."
        actions={
          <md-filled-button type="button" onClick={() => setDialog(true)}>
            <md-icon slot="icon">add</md-icon>
            Create agent
          </md-filled-button>
        }
      />

      {bots.length === 0 ? (
        <section className="md-card">
          <div className="md-card__body grid place-items-center gap-3 py-16 text-center">
            <span className="md-metric__icon"><md-icon>smart_toy</md-icon></span>
            <h2 className="md-typescale-title-large m-0">No agents yet</h2>
            <p className="md-typescale-body-large m-0 max-w-md" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
              Create an agent to open the studio and start the deploy loop.
            </p>
            <md-filled-button type="button" onClick={() => setDialog(true)}>
              <md-icon slot="icon">add</md-icon>
              Create agent
            </md-filled-button>
          </div>
        </section>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {bots.map((bot: Bot) => (
            <article key={bot.id} className="md-card flex flex-col">
              <div className="md-card__body flex flex-1 flex-col gap-3">
                <button
                  type="button"
                  className="min-w-0 text-left"
                  style={{ border: 0, background: 'transparent', cursor: 'pointer', font: 'inherit', color: 'inherit', padding: 0 }}
                  onClick={() => navigate(`/dashboard/agents/${bot.id}?step=setup`)}
                >
                  <p className="md-typescale-title-medium m-0">{bot.name}</p>
                  <p className="md-typescale-body-medium m-0 mt-1 capitalize" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
                    {bot.template_type.replace(/_/g, ' ')}
                  </p>
                  <DeployChips botId={bot.id} isActive={!!bot.is_active} />
                </button>
                <div className="mt-auto flex flex-wrap items-center gap-2 border-t pt-3" style={{ borderColor: 'var(--md-sys-color-outline-variant)' }}>
                  <md-switch
                    selected={!!bot.is_active}
                    aria-label={bot.is_active ? 'Deactivate agent' : 'Activate agent'}
                    onChange={() => toggleActiveMutation.mutate({ botId: bot.id, isActive: !bot.is_active })}
                  />
                  <md-filled-tonal-button type="button" onClick={() => navigate(`/dashboard/agents/${bot.id}?step=setup`)}>
                    Open studio
                  </md-filled-tonal-button>
                  <md-text-button type="button" onClick={() => navigate(`/dashboard/agents/${bot.id}?step=play`)}>
                    Play
                  </md-text-button>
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
