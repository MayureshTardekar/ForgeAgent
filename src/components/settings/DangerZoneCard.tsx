import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { supabase } from '@/integrations/supabase/client';
import { Download, Loader2, LogOut, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';

export function DangerZoneCard() {
  const navigate = useNavigate();
  const [isExporting, setIsExporting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    navigate('/auth');
  };

  const handleExportData = async () => {
    setIsExporting(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      // Fetch all user data in parallel
      const [botsRes, docsRes, convsRes, msgsRes, actionsRes, configsRes] = await Promise.all([
        supabase.from('bots').select('*').eq('user_id', user.id),
        supabase.from('documents').select('*'),
        supabase.from('conversations').select('*'),
        supabase.from('messages').select('*'),
        (supabase as any).from('bot_actions').select('*'),
        supabase.from('bot_configs').select('*'),
      ]);

      const botIds = (botsRes.data ?? []).map((b: any) => b.id);

      const exportData = {
        exported_at: new Date().toISOString(),
        user: { id: user.id, email: user.email },
        bots: botsRes.data ?? [],
        bot_configs: (configsRes.data ?? []).filter((c: any) => botIds.includes(c.bot_id)),
        documents: (docsRes.data ?? []).filter((d: any) => botIds.includes(d.bot_id)),
        conversations: (convsRes.data ?? []).filter((c: any) => botIds.includes(c.bot_id)),
        messages: (msgsRes.data ?? []).filter((m: any) => {
          const convIds = (convsRes.data ?? []).filter((c: any) => botIds.includes(c.bot_id)).map((c: any) => c.id);
          return convIds.includes(m.conversation_id);
        }),
        bot_actions: (actionsRes.data ?? []).filter((a: any) => botIds.includes(a.bot_id)),
      };

      const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `forgeagent-export-${new Date().toISOString().split('T')[0]}.json`;
      a.click();
      URL.revokeObjectURL(url);

      toast.success('Data exported successfully');
    } catch (error: any) {
      toast.error(`Export failed: ${error.message}`);
    } finally {
      setIsExporting(false);
    }
  };

  const handleDeleteAccount = async () => {
    setIsDeleting(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      // Delete all bots (cascades to documents, conversations, messages, actions, configs, embeddings)
      const { error: botsError } = await supabase
        .from('bots')
        .delete()
        .eq('user_id', user.id);
      if (botsError) throw botsError;

      // Delete profile
      const { error: profileError } = await supabase
        .from('profiles')
        .delete()
        .eq('id', user.id);
      if (profileError) throw profileError;

      // Sign out (account row in auth.users needs admin API to delete,
      // but all user data is gone — profile + bots + everything cascaded)
      await supabase.auth.signOut();
      toast.success('Account data deleted. You have been signed out.');
      navigate('/auth');
    } catch (error: any) {
      toast.error(`Delete failed: ${error.message}`);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <Card className="border-destructive/20">
      <CardHeader>
        <CardTitle className="text-destructive">Danger Zone</CardTitle>
        <CardDescription>
          Export your data or permanently delete your account
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap gap-3">
          <Button
            variant="outline"
            onClick={handleExportData}
            disabled={isExporting}
          >
            {isExporting ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Download className="mr-2 h-4 w-4" />
            )}
            Export My Data
          </Button>

          <Button
            variant="outline"
            onClick={handleSignOut}
          >
            <LogOut className="mr-2 h-4 w-4" />
            Sign Out
          </Button>
        </div>

        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="destructive" disabled={isDeleting}>
              {isDeleting ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Trash2 className="mr-2 h-4 w-4" />
              )}
              Delete My Account
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
              <AlertDialogDescription>
                This will permanently delete all your bots, documents, conversations,
                and account data. This action cannot be undone. We recommend exporting
                your data first.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={handleDeleteAccount}
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              >
                Yes, delete everything
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </CardContent>
    </Card>
  );
}
