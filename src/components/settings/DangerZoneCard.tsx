import { supabase } from '@/integrations/supabase/client';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';

function DeleteAccountDialog({
  open,
  onClose,
  onConfirm,
  isDeleting,
}: {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  isDeleting: boolean;
}) {
  const dialogRef = useRef<HTMLElement & { open: boolean }>(null);

  useEffect(() => {
    const el = dialogRef.current;
    if (!el) return;
    el.open = open;
  }, [open]);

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

  return (
    <md-dialog ref={dialogRef as never} style={{ maxWidth: 'min(92vw, 28rem)' }}>
      <div slot="headline" className="md-typescale-headline-small">
        Delete account?
      </div>
      <div slot="content" style={{ minWidth: 'min(100%, 24rem)' }}>
        <p className="md-typescale-body-medium m-0" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
          This will permanently delete all your agents, documents, conversations, and account data.
          This action cannot be undone. We recommend exporting your data first.
        </p>
      </div>
      <div slot="actions">
        <md-text-button type="button" onClick={onClose} disabled={isDeleting || undefined}>
          Cancel
        </md-text-button>
        <md-filled-button
          type="button"
          disabled={isDeleting || undefined}
          onClick={onConfirm}
          style={{
            '--md-filled-button-container-color': 'var(--md-sys-color-error)',
            '--md-filled-button-label-text-color': 'var(--md-sys-color-on-error)',
          } as CSSProperties}
        >
          {isDeleting ? 'Deleting…' : 'Yes, delete everything'}
        </md-filled-button>
      </div>
    </md-dialog>
  );
}

export function DangerZoneCard() {
  const navigate = useNavigate();
  const [isExporting, setIsExporting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    navigate('/auth');
  };

  const handleExportData = async () => {
    setIsExporting(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      // bot_actions may not be fully typed in generated Supabase client
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const sb = supabase as any;

      const [botsRes, docsRes, convsRes, msgsRes, actionsRes, configsRes] = await Promise.all([
        supabase.from('bots').select('*').eq('user_id', user.id),
        supabase.from('documents').select('*'),
        supabase.from('conversations').select('*'),
        supabase.from('messages').select('*'),
        sb.from('bot_actions').select('*'),
        supabase.from('bot_configs').select('*'),
      ]);

      const botIds = (botsRes.data ?? []).map((b: { id: string }) => b.id);
      const convIds = (convsRes.data ?? [])
        .filter((c: { bot_id: string }) => botIds.includes(c.bot_id))
        .map((c: { id: string }) => c.id);

      const exportData = {
        exported_at: new Date().toISOString(),
        user: { id: user.id, email: user.email },
        bots: botsRes.data ?? [],
        bot_configs: (configsRes.data ?? []).filter((c: { bot_id: string }) => botIds.includes(c.bot_id)),
        documents: (docsRes.data ?? []).filter((d: { bot_id: string }) => botIds.includes(d.bot_id)),
        conversations: (convsRes.data ?? []).filter((c: { bot_id: string }) => botIds.includes(c.bot_id)),
        messages: (msgsRes.data ?? []).filter((m: { conversation_id: string }) =>
          convIds.includes(m.conversation_id),
        ),
        bot_actions: ((actionsRes.data ?? []) as Array<{ bot_id: string }>).filter((a) =>
          botIds.includes(a.bot_id),
        ),
      };

      const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `forgeagent-export-${new Date().toISOString().split('T')[0]}.json`;
      a.click();
      URL.revokeObjectURL(url);

      toast.success('Data exported successfully');
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      toast.error(`Export failed: ${message}`);
    } finally {
      setIsExporting(false);
    }
  };

  const handleDeleteAccount = async () => {
    setIsDeleting(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const { error: botsError } = await supabase
        .from('bots')
        .delete()
        .eq('user_id', user.id);
      if (botsError) throw botsError;

      const { error: profileError } = await supabase
        .from('profiles')
        .delete()
        .eq('id', user.id);
      if (profileError) throw profileError;

      await supabase.auth.signOut();
      toast.success('Account data deleted. You have been signed out.');
      navigate('/auth');
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      toast.error(`Delete failed: ${message}`);
    } finally {
      setIsDeleting(false);
      setConfirmOpen(false);
    }
  };

  return (
    <>
      <section
        className="md-card md-card--outlined"
        style={{
          boxShadow: 'inset 0 0 0 1px color-mix(in srgb, var(--md-sys-color-error) 35%, transparent)',
        }}
      >
        <div className="md-card__header">
          <div>
            <h2 className="md-typescale-title-medium m-0" style={{ color: 'var(--md-sys-color-error)' }}>
              Danger zone
            </h2>
            <p className="md-typescale-body-medium m-0 mt-1" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
              Export your data or permanently delete your account
            </p>
          </div>
        </div>
        <div className="md-card__body">
          <div className="flex flex-wrap gap-3">
            <md-outlined-button
              type="button"
              onClick={handleExportData}
              disabled={isExporting || undefined}
            >
              <md-icon slot="icon">{isExporting ? 'hourglass_top' : 'download'}</md-icon>
              {isExporting ? 'Exporting…' : 'Export my data'}
            </md-outlined-button>

            <md-outlined-button type="button" onClick={handleSignOut}>
              <md-icon slot="icon">logout</md-icon>
              Sign out
            </md-outlined-button>

            <md-filled-button
              type="button"
              disabled={isDeleting || undefined}
              onClick={() => setConfirmOpen(true)}
              style={{
                '--md-filled-button-container-color': 'var(--md-sys-color-error)',
                '--md-filled-button-label-text-color': 'var(--md-sys-color-on-error)',
              } as CSSProperties}
            >
              <md-icon slot="icon">delete_forever</md-icon>
              Delete my account
            </md-filled-button>
          </div>
        </div>
      </section>

      <DeleteAccountDialog
        open={confirmOpen}
        onClose={() => !isDeleting && setConfirmOpen(false)}
        onConfirm={handleDeleteAccount}
        isDeleting={isDeleting}
      />
    </>
  );
}
