import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Switch } from '@/components/ui/switch';
import { supabase } from '@/integrations/supabase/client';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Bell } from 'lucide-react';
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
      return { ...DEFAULT_PREFS, ...((data as any)?.notification_prefs ?? {}) };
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
        .update({ notification_prefs: prefs } as any)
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
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Bell className="h-5 w-5" />
          Notifications
        </CardTitle>
        <CardDescription>
          Configure how you want to be notified
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {isLoading ? (
          <div className="text-sm text-muted-foreground">Loading...</div>
        ) : (
          <>
            <div className="flex items-center justify-between gap-4">
              <div className="space-y-0.5">
                <Label>Email Notifications</Label>
                <p className="text-sm text-muted-foreground">
                  Receive emails about important updates
                </p>
              </div>
              <Switch
                checked={prefs.email_notifications}
                onCheckedChange={() => toggle('email_notifications')}
                disabled={updatePrefs.isPending}
              />
            </div>
            <Separator />
            <div className="flex items-center justify-between gap-4">
              <div className="space-y-0.5">
                <Label>Handoff Alerts</Label>
                <p className="text-sm text-muted-foreground">
                  Get notified when a user requests human support
                </p>
              </div>
              <Switch
                checked={prefs.handoff_alerts}
                onCheckedChange={() => toggle('handoff_alerts')}
                disabled={updatePrefs.isPending}
              />
            </div>
            <Separator />
            <div className="flex items-center justify-between gap-4">
              <div className="space-y-0.5">
                <Label>Weekly Digest</Label>
                <p className="text-sm text-muted-foreground">
                  Receive a weekly summary of agent activity and analytics
                </p>
              </div>
              <Switch
                checked={prefs.weekly_digest}
                onCheckedChange={() => toggle('weekly_digest')}
                disabled={updatePrefs.isPending}
              />
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
