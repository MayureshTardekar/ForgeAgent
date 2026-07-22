import { supabase } from '@/integrations/supabase/client';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

interface NotificationPrefs {
  email_notifications: boolean;
  handoff_alerts: boolean;
  weekly_digest: boolean;
}

const DEFAULT_PREFS: NotificationPrefs = {
  email_notifications: true,
  handoff_alerts: true,
  weekly_digest: false,
};

const PREF_ROWS: Array<{
  key: keyof NotificationPrefs;
  label: string;
  description: string;
}> = [
  {
    key: 'email_notifications',
    label: 'Email notifications',
    description: 'Receive emails about important updates',
  },
  {
    key: 'handoff_alerts',
    label: 'Handoff alerts',
    description: 'Get notified when a visitor requests human support',
  },
  {
    key: 'weekly_digest',
    label: 'Weekly digest',
    description: 'Receive a weekly summary of agent activity and analytics',
  },
];

function useNotificationPrefs() {
  return useQuery<NotificationPrefs>({
    queryKey: ['notification-prefs'],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const { data, error } = await supabase
        .from('profiles')
        .select('notification_prefs')
        .eq('id', user.id)
        .single();

      if (error) throw error;
      return { ...DEFAULT_PREFS, ...((data as { notification_prefs?: Partial<NotificationPrefs> } | null)?.notification_prefs ?? {}) };
    },
  });
}

function useUpdateNotificationPrefs() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (prefs: NotificationPrefs) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const { error } = await supabase
        .from('profiles')
        .update({ notification_prefs: prefs } as never)
        .eq('id', user.id);

      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['notification-prefs'] });
      toast.success('Notification preferences saved');
    },
    onError: (e: Error) => toast.error(`Failed to save: ${e.message}`),
  });
}

export function NotificationsCard() {
  const { data: prefs = DEFAULT_PREFS, isLoading } = useNotificationPrefs();
  const updatePrefs = useUpdateNotificationPrefs();

  const toggle = (key: keyof NotificationPrefs) => {
    const updated = { ...prefs, [key]: !prefs[key] };
    updatePrefs.mutate(updated);
  };

  return (
    <section className="md-card">
      <div className="md-card__header">
        <div>
          <h2 className="md-typescale-title-medium m-0">Notifications</h2>
          <p className="md-typescale-body-medium m-0 mt-1" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
            Configure how you want to be notified
          </p>
        </div>
      </div>
      <div className="md-card__body">
        {isLoading ? (
          <div className="grid place-items-center py-8">
            <md-circular-progress indeterminate />
          </div>
        ) : (
          <div className="md-stack">
            {PREF_ROWS.map((row) => (
              <label
                key={row.key}
                className="flex cursor-pointer items-center justify-between gap-4"
              >
                <div className="min-w-0">
                  <div className="md-typescale-body-large">{row.label}</div>
                  <p
                    className="md-typescale-body-medium m-0 mt-0.5"
                    style={{ color: 'var(--md-sys-color-on-surface-variant)' }}
                  >
                    {row.description}
                  </p>
                </div>
                <md-switch
                  selected={!!prefs[row.key]}
                  disabled={updatePrefs.isPending || undefined}
                  aria-label={row.label}
                  onChange={() => toggle(row.key)}
                />
              </label>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
