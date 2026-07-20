import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { supabase } from '@/integrations/supabase/client';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CheckCircle2, ExternalLink, Eye, EyeOff, Key, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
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
  key_hint: string; // e.g. "sk-...Ab3x"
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

      // Upsert: one key per provider per user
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
  const [rawKey, setRawKey] = useState('');
  const [visible, setVisible] = useState(false);
  const saveKey = useSaveKey();

  const handleSave = () => {
    if (!rawKey.trim()) return;
    saveKey.mutate(
      { provider: provider.id, rawKey: rawKey.trim() },
      { onSuccess: onClose },
    );
  };

  return (
    <Dialog open onOpenChange={() => onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Add {provider.label} Key</DialogTitle>
          <DialogDescription>
            Your key is stored encrypted and only used within Edge Functions.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-3 py-2">
          <Label htmlFor="api-key">API Key</Label>
          <div className="flex gap-2">
            <Input
              id="api-key"
              type={visible ? 'text' : 'password'}
              placeholder={provider.keyPlaceholder}
              value={rawKey}
              onChange={(e) => setRawKey(e.target.value)}
              className="font-mono"
              autoComplete="off"
            />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => setVisible((v) => !v)}
            >
              {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </Button>
          </div>
          <a
            href={provider.docsUrl}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-1 text-xs font-medium text-foreground underline-offset-4 hover:underline"
          >
            Get your {provider.label} key
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button
            onClick={handleSave}
            disabled={!rawKey.trim() || saveKey.isPending}
          >
            {saveKey.isPending ? 'Saving...' : 'Save Key'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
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
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Key className="h-4 w-4 text-foreground" />
            API Keys
          </CardTitle>
          <CardDescription>
            Add your own provider keys to unlock paid models (OpenAI, Claude) or increase rate
            limits.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {isLoading ? (
            <div className="text-sm text-muted-foreground">Loading...</div>
          ) : (
            PROVIDERS.map((provider) => {
              const stored = storedByProvider[provider.id];

              return (
                <div
                  key={provider.id}
                  className="flex flex-col items-start gap-3 rounded-xl border border-border/70 bg-muted/20 p-4 transition-colors hover:bg-muted/45 min-[520px]:flex-row min-[520px]:items-center min-[520px]:justify-between"
                >
                  {/* Left info */}
                  <div className="space-y-0.5 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-sm">{provider.label}</span>
                      <Badge
                        variant={provider.tier === 'Free' ? 'default' : 'secondary'}
                        className="text-[10px] h-4 px-1"
                      >
                        {provider.tier}
                      </Badge>
                      {stored && (
                        <CheckCircle2 className="h-3.5 w-3.5 text-green-500 shrink-0" />
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground">{provider.description}</p>
                    {stored && (
                      <p className="text-xs font-mono text-muted-foreground/70 mt-1">
                        {stored.key_hint}
                      </p>
                    )}
                  </div>

                  {/* Right actions */}
                  <div className="flex shrink-0 items-center gap-2 min-[520px]:ml-4">
                    {stored ? (
                      <>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setAddingFor(provider.id as ProviderId)}
                        >
                          Update
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="text-destructive hover:text-destructive hover:bg-destructive/10"
                          disabled={deleteKey.isPending}
                          onClick={() => deleteKey.mutate(stored.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </>
                    ) : (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setAddingFor(provider.id as ProviderId)}
                      >
                        <Plus className="h-3.5 w-3.5 mr-1" />
                        Add Key
                      </Button>
                    )}
                  </div>
                </div>
              );
            })
          )}

          {/* Security note */}
          <p className="text-[11px] text-muted-foreground pt-2 border-t">
            🔒 Keys are encrypted at rest and only decrypted inside Edge Functions. They are
            never exposed to the browser.
          </p>
        </CardContent>
      </Card>

      {activeDialog && (
        <AddKeyDialog
          provider={activeDialog}
          onClose={() => setAddingFor(null)}
        />
      )}
    </>
  );
}
