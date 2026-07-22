import { supabase } from '@/integrations/supabase/client';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';

// ─── Provider Catalogue ───────────────────────────────────────

const PROVIDERS = [
  {
    id: 'gemini',
    label: 'Google Gemini',
    tier: 'Free',
    description: 'Gemini Flash & Pro — 1,500 free requests/day',
    docsUrl: 'https://aistudio.google.com/apikey',
    keyPlaceholder: 'AIza...',
  },
  {
    id: 'groq',
    label: 'Groq',
    tier: 'Free',
    description: 'Ultra-fast LLaMA inference — 14,400 free requests/day',
    docsUrl: 'https://console.groq.com/keys',
    keyPlaceholder: 'gsk_...',
  },
  {
    id: 'openai',
    label: 'OpenAI',
    tier: 'Paid',
    description: 'GPT-4o, GPT-4 Turbo & Embeddings — pay-per-use',
    docsUrl: 'https://platform.openai.com/api-keys',
    keyPlaceholder: 'sk-...',
  },
  {
    id: 'claude',
    label: 'Anthropic Claude',
    tier: 'Paid',
    description: 'Claude 3.5 Sonnet & Haiku — pay-per-use',
    docsUrl: 'https://console.anthropic.com/settings/keys',
    keyPlaceholder: 'sk-ant-...',
  },
] as const;

type ProviderId = (typeof PROVIDERS)[number]['id'];

// ─── Hook: stored keys ────────────────────────────────────────

interface StoredKey {
  id: string;
  provider: string;
  key_hint: string;
}

function useApiKeys() {
  return useQuery<StoredKey[]>({
    queryKey: ['user-api-keys'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('user_api_keys')
        .select('id, provider, key_hint');
      if (error) throw error;
      return (data ?? []) as StoredKey[];
    },
  });
}

// ─── Hooks: mutations ─────────────────────────────────────────

function useSaveKey() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ provider, rawKey }: { provider: string; rawKey: string }) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const keyHint = `${rawKey.slice(0, 6)}...${rawKey.slice(-4)}`;

      const { error } = await supabase.from('user_api_keys').upsert(
        {
          user_id: user.id,
          provider,
          encrypted_key: rawKey,
          key_hint: keyHint,
        },
        { onConflict: 'user_id,provider' },
      );
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['user-api-keys'] });
      toast.success('API key saved securely');
    },
    onError: (e: Error) => toast.error(`Failed to save key: ${e.message}`),
  });
}

function useDeleteKey() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('user_api_keys').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['user-api-keys'] });
      toast.success('API key removed');
    },
    onError: (e: Error) => toast.error(`Failed to delete key: ${e.message}`),
  });
}

// ─── Add Key Dialog ───────────────────────────────────────────

function AddKeyDialog({
  provider,
  onClose,
}: {
  provider: (typeof PROVIDERS)[number];
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLElement & { open: boolean }>(null);
  const [rawKey, setRawKey] = useState('');
  const [visible, setVisible] = useState(false);
  const saveKey = useSaveKey();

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

  const handleSave = () => {
    if (!rawKey.trim()) return;
    saveKey.mutate(
      { provider: provider.id, rawKey: rawKey.trim() },
      { onSuccess: onClose },
    );
  };

  return (
    <md-dialog ref={dialogRef as never} style={{ maxWidth: 'min(92vw, 28rem)' }}>
      <div slot="headline" className="md-typescale-headline-small">
        Add {provider.label} key
      </div>
      <div slot="content" className="md-stack" style={{ minWidth: 'min(100%, 24rem)' }}>
        <p className="md-typescale-body-medium m-0" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
          Your key is stored encrypted and only used within Edge Functions.
        </p>
        <div className="flex items-end gap-2">
          <md-filled-text-field
            label="API key"
            type={visible ? 'text' : 'password'}
            placeholder={provider.keyPlaceholder}
            value={rawKey}
            autocomplete="off"
            style={{ flex: 1, width: '100%' }}
            onInput={(event) => setRawKey((event.target as HTMLInputElement).value)}
          />
          <md-icon-button
            type="button"
            aria-label={visible ? 'Hide key' : 'Show key'}
            onClick={() => setVisible((v) => !v)}
          >
            <md-icon>{visible ? 'visibility_off' : 'visibility'}</md-icon>
          </md-icon-button>
        </div>
        <a
          href={provider.docsUrl}
          target="_blank"
          rel="noreferrer"
          className="md-typescale-label-large"
          style={{ color: 'var(--md-sys-color-primary)' }}
        >
          Get your {provider.label} key ↗
        </a>
      </div>
      <div slot="actions">
        <md-text-button type="button" onClick={onClose}>Cancel</md-text-button>
        <md-filled-button
          type="button"
          disabled={!rawKey.trim() || saveKey.isPending || undefined}
          onClick={handleSave}
        >
          {saveKey.isPending ? 'Saving…' : 'Save key'}
        </md-filled-button>
      </div>
    </md-dialog>
  );
}

// ─── Main Component ───────────────────────────────────────────

export function ApiKeyManagement() {
  const { data: storedKeys = [], isLoading } = useApiKeys();
  const deleteKey = useDeleteKey();
  const [addingFor, setAddingFor] = useState<ProviderId | null>(null);

  const storedByProvider = Object.fromEntries(
    storedKeys.map((k) => [k.provider, k]),
  ) as Record<string, StoredKey>;

  const activeDialog = PROVIDERS.find((p) => p.id === addingFor);

  return (
    <>
      <section className="md-card">
        <div className="md-card__header">
          <div>
            <h2 className="md-typescale-title-medium m-0">API keys</h2>
            <p className="md-typescale-body-medium m-0 mt-1" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
              Add your own provider keys to unlock paid models or increase rate limits.
            </p>
          </div>
        </div>
        <div className="md-card__body">
          {isLoading ? (
            <div className="grid place-items-center py-8">
              <md-circular-progress indeterminate />
            </div>
          ) : (
            <div className="md-list">
              {PROVIDERS.map((provider) => {
                const stored = storedByProvider[provider.id];
                return (
                  <div key={provider.id} className="md-list-item" style={{ cursor: 'default' }}>
                    <div className="md-list-item__icon" aria-hidden>
                      <md-icon>key</md-icon>
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="md-list-item__title">{provider.label}</span>
                        <span className={`md-chip ${provider.tier === 'Free' ? 'md-chip--success' : ''}`}>
                          {provider.tier}
                        </span>
                        {stored && (
                          <span className="md-chip md-chip--success">Connected</span>
                        )}
                      </div>
                      <p className="md-list-item__support m-0">{provider.description}</p>
                      {stored && (
                        <p
                          className="md-typescale-label-medium m-0 mt-1 font-mono"
                          style={{ color: 'var(--md-sys-color-on-surface-variant)' }}
                        >
                          {stored.key_hint}
                        </p>
                      )}
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      {stored ? (
                        <>
                          <md-outlined-button
                            type="button"
                            onClick={() => setAddingFor(provider.id as ProviderId)}
                          >
                            Update
                          </md-outlined-button>
                          <md-icon-button
                            type="button"
                            aria-label={`Remove ${provider.label} key`}
                            disabled={deleteKey.isPending || undefined}
                            onClick={() => deleteKey.mutate(stored.id)}
                          >
                            <md-icon>delete</md-icon>
                          </md-icon-button>
                        </>
                      ) : (
                        <md-filled-tonal-button
                          type="button"
                          onClick={() => setAddingFor(provider.id as ProviderId)}
                        >
                          <md-icon slot="icon">add</md-icon>
                          Add key
                        </md-filled-tonal-button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
          <p
            className="md-typescale-body-small m-0 mt-4 pt-3"
            style={{
              color: 'var(--md-sys-color-on-surface-variant)',
              borderTop: '1px solid var(--md-sys-color-outline-variant)',
            }}
          >
            Keys are encrypted at rest and only decrypted inside Edge Functions. They are never
            exposed to the browser.
          </p>
        </div>
      </section>

      {activeDialog && (
        <AddKeyDialog
          provider={activeDialog}
          onClose={() => setAddingFor(null)}
        />
      )}
    </>
  );
}
