import { useDomainWhitelist } from '@/hooks/useDomainWhitelist';
import { useState } from 'react';

interface DomainWhitelistProps {
  botId: string;
}

export function DomainWhitelist({ botId }: DomainWhitelistProps) {
  const [newDomain, setNewDomain] = useState('');
  const { domains, isLoading, addDomain, removeDomain } = useDomainWhitelist(botId);

  const handleAddDomain = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDomain.trim()) return;

    let domain = newDomain.trim();
    try {
      if (!domain.startsWith('http')) {
        domain = `https://${domain}`;
      }
      const url = new URL(domain);
      addDomain.mutate(url.hostname);
      setNewDomain('');
    } catch {
      addDomain.mutate(newDomain);
      setNewDomain('');
    }
  };

  return (
    <section className="md-card">
      <div className="md-card__header">
        <div>
          <h2 className="md-typescale-title-medium m-0">Domain whitelist</h2>
          <p className="md-typescale-body-medium m-0 mt-1" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
            Restrict which websites can embed your chatbot
          </p>
        </div>
      </div>
      <div className="md-card__body md-stack">
        <form onSubmit={handleAddDomain} className="flex flex-wrap items-end gap-2">
          <md-filled-text-field
            label="Domain"
            placeholder="example.com"
            value={newDomain}
            style={{ flex: '1 1 12rem', width: '100%' }}
            disabled={addDomain.isPending || undefined}
            onInput={(event) => setNewDomain((event.target as HTMLInputElement).value)}
          />
          <md-filled-button
            type="submit"
            disabled={addDomain.isPending || !newDomain.trim() || undefined}
          >
            <md-icon slot="icon">add</md-icon>
            Add
          </md-filled-button>
        </form>

        {isLoading ? (
          <div className="grid place-items-center py-8">
            <md-circular-progress indeterminate />
          </div>
        ) : domains.length === 0 ? (
          <div
            className="grid place-items-center gap-1 rounded-xl py-8 text-center"
            style={{
              background: 'var(--md-sys-color-surface-container)',
              boxShadow: 'inset 0 0 0 1px dashed var(--md-sys-color-outline-variant)',
            }}
          >
            <p className="md-typescale-body-large m-0">No domains whitelisted</p>
            <p className="md-typescale-body-medium m-0" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
              The widget will work on any domain.
            </p>
          </div>
        ) : (
          <div className="md-list">
            {domains.map((item) => (
              <div key={item.id} className="md-list-item" style={{ cursor: 'default' }}>
                <span className="md-list-item__icon" aria-hidden>
                  <md-icon>language</md-icon>
                </span>
                <span className="md-list-item__title">{item.domain}</span>
                <md-icon-button
                  type="button"
                  aria-label={`Remove ${item.domain}`}
                  disabled={removeDomain.isPending || undefined}
                  onClick={() => removeDomain.mutate(item.id)}
                >
                  <md-icon>delete</md-icon>
                </md-icon-button>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
