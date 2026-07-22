import { useNavigate } from 'react-router-dom';
import { PageHeader } from '@/components/layout/PageHeader';
import { useBots, type Bot as BotType } from '@/hooks/useBots';
import { useDocuments } from '@/hooks/useDocuments';

export default function Documents() {
  const navigate = useNavigate();
  const { data: bots = [], isLoading } = useBots();

  if (isLoading) {
    return (
      <div className="grid min-h-[40vh] place-items-center">
        <md-circular-progress indeterminate aria-label="Loading knowledge" />
      </div>
    );
  }

  return (
    <div className="md-stack-lg pb-20">
      <PageHeader
        eyebrow="Knowledge"
        title="What is indexed?"
        description="Monitor source health by agent, then fix failed or missing knowledge."
        actions={
          bots[0] ? (
            <md-filled-button href={`/dashboard/bots/${bots[0].id}/docs`}>
              <md-icon slot="icon">upload_file</md-icon>
              Add sources
            </md-filled-button>
          ) : (
            <md-filled-button href="/dashboard/bots?create=1">
              <md-icon slot="icon">add</md-icon>
              Create agent
            </md-filled-button>
          )
        }
      />

      {!bots.length ? (
        <section className="md-card">
          <div className="md-card__body grid place-items-center gap-3 py-12 text-center">
            <span className="md-metric__icon"><md-icon>menu_book</md-icon></span>
            <h2 className="md-typescale-title-large m-0">No knowledge sources yet</h2>
            <p className="md-typescale-body-large m-0 max-w-md" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
              Create an agent before adding documents or public URLs.
            </p>
            <md-filled-button href="/dashboard/bots?create=1">
              <md-icon slot="icon">add</md-icon>
              Create agent
            </md-filled-button>
          </div>
        </section>
      ) : (
        <section className="md-card">
          <div className="md-list">
            {bots.map((bot: BotType) => (
              <AgentKnowledgeRow
                key={bot.id}
                botId={bot.id}
                botName={bot.name}
                onManage={() => navigate(`/dashboard/bots/${bot.id}/docs`)}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function AgentKnowledgeRow({
  botId,
  botName,
  onManage,
}: {
  botId: string;
  botName: string;
  onManage: () => void;
}) {
  const { data: documents = [], isLoading } = useDocuments(botId);
  const failed = documents.filter((document) => document.status === 'failed').length;
  const processing = documents.filter((document) => document.status === 'processing' || document.status === 'pending').length;
  const ready = documents.filter((document) => document.status === 'ready').length;
  const chipClass = failed
    ? 'md-chip md-chip--error'
    : processing
      ? 'md-chip md-chip--warning'
      : documents.length
        ? 'md-chip md-chip--success'
        : 'md-chip';
  const label = failed
    ? `${failed} failed`
    : processing
      ? `${processing} processing`
      : documents.length
        ? 'Indexed'
        : 'No sources';

  return (
    <div className="md-list-item">
      <span className="md-list-item__icon"><md-icon>description</md-icon></span>
      <div className="min-w-0">
        <p className="md-list-item__title truncate">{botName}</p>
        <p className="md-list-item__support">
          {isLoading ? 'Checking index…' : `${ready} ready · ${processing} processing · ${failed} failed`}
        </p>
      </div>
      <div className="flex items-center gap-2">
        <span className={chipClass}>{label}</span>
        <md-text-button type="button" onClick={onManage}>
          Manage
          <md-icon slot="icon">arrow_forward</md-icon>
        </md-text-button>
      </div>
    </div>
  );
}
