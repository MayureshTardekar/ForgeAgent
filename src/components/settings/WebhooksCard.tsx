import {
  useCreateWebhook,
  useDeleteWebhook,
  useToggleWebhook,
  useWebhooks,
  WEBHOOK_EVENTS,
} from '@/hooks/useWebhooks';
import { useEffect, useRef, useState } from 'react';

function AddWebhookDialog({ onClose }: { onClose: () => void }) {
  const dialogRef = useRef<HTMLElement & { open: boolean }>(null);
  const [url, setUrl] = useState('');
  const [secret, setSecret] = useState('');
  const [selectedEvents, setSelectedEvents] = useState<string[]>([]);
  const createWebhook = useCreateWebhook();

  useEffect(() => {
    const el = dialogRef.current;
    if (!el) return;
    el.open = true;
  }, []);

  useEffect(() => {
    const el = dialogRef.current;
    if (!el) return;
    const handleClose = () => onClose();
    el.addEventListener('close', handleClose);
    el.addEventListener('cancel', handleClose);
    return () => {
      el.removeEventListener('close', handleClose);
      el.removeEventListener('cancel', handleClose);
    };
  }, [onClose]);

  const toggleEvent = (event: string) => {
    setSelectedEvents((prev) =>
      prev.includes(event) ? prev.filter((e) => e !== event) : [...prev, event],
    );
  };

  const handleSave = () => {
    if (!url.trim() || selectedEvents.length === 0) return;
    createWebhook.mutate(
      { url: url.trim(), events: selectedEvents, secret: secret.trim() || undefined },
      { onSuccess: onClose },
    );
  };

  return (
    <md-dialog ref={dialogRef as never} style={{ maxWidth: 'min(92vw, 32rem)' }}>
      <div slot="headline" className="md-typescale-headline-small">Add webhook</div>
      <div slot="content" className="md-stack" style={{ minWidth: 'min(100%, 28rem)' }}>
        <p className="md-typescale-body-medium m-0" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
          We&apos;ll send a POST request to your URL when selected events occur.
        </p>
        <md-filled-text-field
          label="Endpoint URL"
          type="url"
          placeholder="https://your-server.com/webhook"
          value={url}
          style={{ width: '100%' }}
          onInput={(event) => setUrl((event.target as HTMLInputElement).value)}
        />
        <md-filled-text-field
          label="Secret (optional)"
          placeholder="Used to verify webhook signatures"
          value={secret}
          style={{ width: '100%' }}
          onInput={(event) => setSecret((event.target as HTMLInputElement).value)}
        />
        <div>
          <p className="md-typescale-label-large m-0 mb-2">Events</p>
          <div className="md-stack" style={{ gap: '0.5rem' }}>
            {WEBHOOK_EVENTS.map((event) => {
              const checked = selectedEvents.includes(event.value);
              return (
                <label
                  key={event.value}
                  className="flex cursor-pointer items-start gap-3 rounded-xl p-3"
                  style={{
                    background: checked
                      ? 'var(--md-sys-color-secondary-container)'
                      : 'var(--md-sys-color-surface-container)',
                    color: checked
                      ? 'var(--md-sys-color-on-secondary-container)'
                      : 'var(--md-sys-color-on-surface)',
                  }}
                >
                  <md-checkbox
                    checked={checked || undefined}
                    onChange={() => toggleEvent(event.value)}
                    aria-label={event.label}
                  />
                  <div className="min-w-0">
                    <div className="md-typescale-body-large">{event.label}</div>
                    <p
                      className="md-typescale-body-small m-0 mt-0.5"
                      style={{ opacity: 0.85 }}
                    >
                      {event.description}
                    </p>
                  </div>
                </label>
              );
            })}
          </div>
        </div>
      </div>
      <div slot="actions">
        <md-text-button type="button" onClick={onClose}>Cancel</md-text-button>
        <md-filled-button
          type="button"
          disabled={!url.trim() || selectedEvents.length === 0 || createWebhook.isPending || undefined}
          onClick={handleSave}
        >
          {createWebhook.isPending ? 'Saving…' : 'Add webhook'}
        </md-filled-button>
      </div>
    </md-dialog>
  );
}

export function WebhooksCard() {
  const { data: webhooks = [], isLoading } = useWebhooks();
  const toggleWebhook = useToggleWebhook();
  const deleteWebhook = useDeleteWebhook();
  const [showAdd, setShowAdd] = useState(false);

  const eventLabelMap = Object.fromEntries(
    WEBHOOK_EVENTS.map((e) => [e.value, e.label]),
  );

  return (
    <>
      <section className="md-card">
        <div className="md-card__header">
          <div>
            <h2 className="md-typescale-title-medium m-0">Webhook integrations</h2>
            <p className="md-typescale-body-medium m-0 mt-1" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
              Send real-time notifications to external services (Slack, Discord, Zapier, etc.)
            </p>
          </div>
          <md-filled-tonal-button type="button" onClick={() => setShowAdd(true)}>
            <md-icon slot="icon">add</md-icon>
            Add webhook
          </md-filled-tonal-button>
        </div>
        <div className="md-card__body">
          {isLoading ? (
            <div className="grid place-items-center py-8">
              <md-circular-progress indeterminate />
            </div>
          ) : webhooks.length === 0 ? (
            <div className="grid place-items-center gap-2 py-10 text-center">
              <div className="md-list-item__icon mx-auto" aria-hidden>
                <md-icon>webhook</md-icon>
              </div>
              <p className="md-typescale-body-large m-0">No webhooks configured yet</p>
              <p
                className="md-typescale-body-medium m-0"
                style={{ color: 'var(--md-sys-color-on-surface-variant)' }}
              >
                Add a webhook to receive event notifications.
              </p>
            </div>
          ) : (
            <div className="md-list">
              {webhooks.map((wh) => (
                <div key={wh.id} className="md-list-item" style={{ cursor: 'default' }}>
                  <div className="md-list-item__icon" aria-hidden>
                    <md-icon>link</md-icon>
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="md-list-item__title font-mono truncate max-w-[min(100%,20rem)]">
                        {wh.url}
                      </span>
                      <span className={`md-chip ${wh.is_active ? 'md-chip--success' : ''}`}>
                        {wh.is_active ? 'Active' : 'Paused'}
                      </span>
                    </div>
                    <div className="mt-1.5 flex flex-wrap gap-1">
                      {wh.events.map((ev) => (
                        <span key={ev} className="md-chip">
                          {eventLabelMap[ev] ?? ev}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    <md-switch
                      selected={!!wh.is_active}
                      disabled={toggleWebhook.isPending || undefined}
                      aria-label={wh.is_active ? 'Pause webhook' : 'Activate webhook'}
                      onChange={() =>
                        toggleWebhook.mutate({ id: wh.id, is_active: !wh.is_active })
                      }
                    />
                    <md-icon-button
                      type="button"
                      aria-label="Delete webhook"
                      disabled={deleteWebhook.isPending || undefined}
                      onClick={() => deleteWebhook.mutate(wh.id)}
                    >
                      <md-icon>delete</md-icon>
                    </md-icon-button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {showAdd && <AddWebhookDialog onClose={() => setShowAdd(false)} />}
    </>
  );
}
