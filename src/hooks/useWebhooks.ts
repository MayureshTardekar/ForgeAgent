import { supabase } from '@/integrations/supabase/client';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

export interface Webhook {
  id: string;
  url: string;
  events: string[];
  secret: string | null;
  is_active: boolean;
  created_at: string;
}

export const WEBHOOK_EVENTS = [
  { value: 'conversation.created', label: 'New Conversation', description: 'When a user starts a new chat' },
  { value: 'handoff.requested', label: 'Handoff Requested', description: 'When a user requests human support' },
  { value: 'message.unanswered', label: 'Unanswered Question', description: 'When the bot can\'t answer a question' },
  { value: 'daily.summary', label: 'Daily Summary', description: 'Daily usage statistics' },
] as const;

// webhooks table not in generated types — cast
const db = supabase as any;

export function useWebhooks() {
  return useQuery<Webhook[]>({
    queryKey: ['webhooks'],
    queryFn: async () => {
      const { data, error } = await db
        .from('webhooks')
        .select('id, url, events, secret, is_active, created_at')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return (data ?? []) as Webhook[];
    },
  });
}

export function useCreateWebhook() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: { url: string; events: string[]; secret?: string }) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const { error } = await db.from('webhooks').insert({
        user_id: user.id,
        url: input.url,
        events: input.events,
        secret: input.secret || null,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['webhooks'] });
      toast.success('Webhook created');
    },
    onError: (e: Error) => toast.error(`Failed to create webhook: ${e.message}`),
  });
}

export function useToggleWebhook() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, is_active }: { id: string; is_active: boolean }) => {
      const { error } = await db.from('webhooks').update({ is_active }).eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['webhooks'] });
      toast.success('Webhook updated');
    },
    onError: (e: Error) => toast.error(`Failed: ${e.message}`),
  });
}

export function useDeleteWebhook() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await db.from('webhooks').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['webhooks'] });
      toast.success('Webhook deleted');
    },
    onError: (e: Error) => toast.error(`Failed: ${e.message}`),
  });
}
