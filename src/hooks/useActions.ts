import { supabase } from '@/integrations/supabase/client';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

export interface BotAction {
    id: string;
    bot_id: string;
    name: string;
    description: string;
    api_url: string;
    method: string;
    headers: Record<string, string>;
    params_schema: Record<string, unknown>;
    is_active: boolean;
    created_at: string;
}

export type ActionInput = Omit<BotAction, 'id' | 'created_at'>;

// bot_actions table is not in generated types yet — cast to any for queries
const db = supabase as any;

export function useActions(botId: string | undefined) {
    return useQuery({
        queryKey: ['bot-actions', botId],
        queryFn: async () => {
            if (!botId) return [];
            const { data, error } = await db
                .from('bot_actions')
                .select('*')
                .eq('bot_id', botId)
                .order('created_at', { ascending: true });
            if (error) throw error;
            return (data ?? []) as BotAction[];
        },
        enabled: !!botId,
    });
}

export function useCreateAction() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (action: ActionInput) => {
            const { data, error } = await db
                .from('bot_actions')
                .insert(action)
                .select()
                .single();
            if (error) throw error;
            return data;
        },
        onSuccess: (_: any, variables: ActionInput) => {
            queryClient.invalidateQueries({ queryKey: ['bot-actions', variables.bot_id] });
            toast.success('Action created');
        },
        onError: (error: Error) => {
            toast.error(`Failed to create action: ${error.message}`);
        },
    });
}

export function useUpdateAction() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async ({ id, botId, ...updates }: { id: string; botId: string } & Partial<ActionInput>) => {
            const { error } = await db
                .from('bot_actions')
                .update(updates)
                .eq('id', id);
            if (error) throw error;
            return { botId };
        },
        onSuccess: (data: { botId: string }) => {
            queryClient.invalidateQueries({ queryKey: ['bot-actions', data.botId] });
            toast.success('Action updated');
        },
        onError: (error: Error) => {
            toast.error(`Failed to update action: ${error.message}`);
        },
    });
}

export function useDeleteAction() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async ({ id, botId }: { id: string; botId: string }) => {
            const { error } = await db
                .from('bot_actions')
                .delete()
                .eq('id', id);
            if (error) throw error;
            return { botId };
        },
        onSuccess: (data: { botId: string }) => {
            queryClient.invalidateQueries({ queryKey: ['bot-actions', data.botId] });
            toast.success('Action deleted');
        },
        onError: (error: Error) => {
            toast.error(`Failed to delete action: ${error.message}`);
        },
    });
}
