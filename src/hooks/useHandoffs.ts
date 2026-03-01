import { supabase } from '@/integrations/supabase/client';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

export interface Handoff {
    id: string;
    conversation_id: string;
    reason: string | null;
    status: 'pending' | 'in_progress' | 'resolved';
    created_at: string;
    bot_name?: string;
}

export function useHandoffs(statusFilter?: string) {
    const queryClient = useQueryClient();

    const { data: handoffs, isLoading } = useQuery({
        queryKey: ['handoffs', statusFilter],
        queryFn: async () => {
            let query = supabase
                .from('human_handoffs')
                .select(`
          *,
          conversations (
            bot_id,
            bots (
              name
            )
          )
        `)
                .order('created_at', { ascending: false });

            if (statusFilter && statusFilter !== 'all') {
                query = query.eq('status', statusFilter);
            }

            interface HandoffQueryResult {
                id: string;
                conversation_id: string;
                reason: string | null;
                status: 'pending' | 'in_progress' | 'resolved';
                created_at: string;
                conversations?: {
                    bots?: {
                        name: string;
                    } | null;
                } | null;
            }

            const { data, error } = await query;

            if (error) throw error;

            // Transform data to flatten structure
            return (data as unknown as HandoffQueryResult[]).map((item) => ({
                ...item,
                bot_name: item.conversations?.bots?.name,
            })) as Handoff[];
        },
    });

    const updateStatus = useMutation({
        mutationFn: async ({ id, status }: { id: string; status: string }) => {
            const { error } = await supabase
                .from('human_handoffs')
                .update({ status })
                .eq('id', id);

            if (error) throw error;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['handoffs'] });
            toast.success('Handoff status updated');
        },
        onError: (error) => {
            toast.error('Failed to update status: ' + error.message);
        },
    });

    return {
        handoffs,
        isLoading,
        updateStatus,
    };
}

// ─── Agent Reply Hook ────────────────────────────────────────

export function useAgentReply() {
    const queryClient = useQueryClient();

    const sendReply = useMutation({
        mutationFn: async ({ conversationId, message }: { conversationId: string; message: string }) => {
            const baseUrl = (supabase as any).supabaseUrl as string;
            const { data: { session } } = await supabase.auth.getSession();

            if (!session) throw new Error('Not authenticated');

            const res = await fetch(`${baseUrl}/functions/v1/agent-reply`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${session.access_token}`,
                    'apikey': (supabase as any).supabaseKey as string,
                },
                body: JSON.stringify({ conversation_id: conversationId, message }),
            });

            if (!res.ok) {
                const body = await res.json().catch(() => ({}));
                throw new Error((body as any)?.error || `Failed (${res.status})`);
            }

            return res.json();
        },
        onSuccess: (_data, variables) => {
            queryClient.invalidateQueries({ queryKey: ['conversation-messages', variables.conversationId] });
            queryClient.invalidateQueries({ queryKey: ['handoffs'] });
        },
        onError: (error) => {
            toast.error('Failed to send reply: ' + error.message);
        },
    });

    return { sendReply };
}
