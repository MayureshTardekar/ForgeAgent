import { supabase } from '@/integrations/supabase/client';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

export interface Bot {
    id: string;
    user_id: string;
    name: string;
    template_type: string;
    is_active: boolean | null;
    created_at: string | null;
    bot_configs?: {
        bot_id: string;
        welcome_message: string | null;
        primary_color: string | null;
        personality: string | null;
        chat_provider: string | null;
        embedding_provider: string | null;
        use_own_key: boolean | null;
        widget_theme: string | null;
        business_context: string | null;
        brand_voice: string | null;
        response_style: string | null;
        handoff_guidance: string | null;
    };
}

// Fetch all bots for the current user
export function useBots() {
    return useQuery({
        queryKey: ['bots'],
        queryFn: async () => {
            const { data: { session } } = await supabase.auth.getSession();
            if (!session) throw new Error('Not authenticated');

            const { data, error } = await supabase
                .from('bots')
                .select(`
          *,
          bot_configs (*)
        `)
                .eq('user_id', session.user.id)
                .order('created_at', { ascending: false });

            if (error) throw error;
            return data as Bot[];
        },
        retry: (failureCount, error) => {
            // Don't retry auth errors
            if (error?.message === 'Not authenticated') return false;
            return failureCount < 3;
        },
    });
}

// Create a new bot
export function useCreateBot() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (botData: {
            name: string;
            template_type: string;
            welcome_message: string;
            personality?: string;
            primary_color?: string;
        }) => {
            // Get current user
            const { data: { user }, error: userError } = await supabase.auth.getUser();
            if (userError || !user) throw new Error('User not authenticated');

            // Create bot
            const { data: bot, error: botError } = await supabase
                .from('bots')
                .insert([{
                    name: botData.name,
                    template_type: botData.template_type,
                    is_active: true,
                    user_id: user.id,
                }])
                .select()
                .single();

            if (botError) throw botError;

            // Create bot config
            const { error: configError } = await supabase
                .from('bot_configs')
                .insert({
                    bot_id: bot.id,
                    welcome_message: botData.welcome_message,
                    personality: botData.personality || 'professional',
                    primary_color: botData.primary_color || '#6366f1',
                });

            if (configError) throw configError;

            // Fire bot_created notification (non-blocking — failure is silent)
            supabase.from('notifications').insert({
                user_id: user.id,
                type: 'bot_created',
                title: '🤖 Bot Created',
                message: `"${botData.name}" is live and ready to configure and embed.`,
                metadata: { bot_id: bot.id },
                read: false,
            }).then(({ error }) => {
                if (error) console.warn('[useBots] Failed to insert bot_created notification:', error.message);
            });

            return bot;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['bots'] });
            toast.success('Bot created successfully!');
        },
        onError: (error: Error) => {
            toast.error(`Failed to create bot: ${error.message}`);
        },
    });
}

// Toggle bot active status
export function useToggleBotActive() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ botId, isActive }: { botId: string; isActive: boolean }) => {
            const { error } = await supabase
                .from('bots')
                .update({ is_active: isActive })
                .eq('id', botId);

            if (error) throw error;
        },
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({ queryKey: ['bots'] });
            toast.success(`Bot ${variables.isActive ? 'activated' : 'deactivated'}`);
        },
        onError: (error: Error) => {
            toast.error(`Failed to update bot: ${error.message}`);
        },
    });
}

// Delete a bot
export function useDeleteBot() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (botId: string) => {
            const { data: { user } } = await supabase.auth.getUser();
            const { data: bot } = await supabase.from('bots').select('name').eq('id', botId).maybeSingle();

            const { error } = await supabase
                .from('bots')
                .delete()
                .eq('id', botId);

            if (error) throw error;

            if (user && bot) {
                supabase.from('notifications').insert({
                    user_id: user.id,
                    type: 'system',
                    title: '🗑️ Bot Deleted',
                    message: `Bot "${bot.name}" was deleted.`,
                    metadata: { bot_id: botId },
                    read: false,
                }).then(({ error: ne }) => {
                    if (ne) console.warn('[useBots] Failed to insert delete notification:', ne.message);
                });
            }
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['bots'] });
            toast.success('Bot deleted successfully');
        },
        onError: (error: Error) => {
            toast.error(`Failed to delete bot: ${error.message}`);
        },
    });
}

// Update bot configuration
export function useUpdateBotConfig() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({
            botId,
            config
        }: {
            botId: string;
            config: {
                welcome_message?: string;
                personality?: string;
                primary_color?: string;
                chat_provider?: string;
                embedding_provider?: string;
                use_own_key?: boolean;
                widget_theme?: string;
                suggested_messages?: string[];
                instructions?: string;
                avatar_url?: string;
                quick_replies?: string[];
                cta_button_label?: string | null;
                cta_button_url?: string | null;
                business_context?: string;
                brand_voice?: string;
                response_style?: string;
                handoff_guidance?: string;
            }
        }) => {
            const { error } = await supabase
                .from('bot_configs')
                .update(config)
                .eq('bot_id', botId);

            if (error) throw error;
        },
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({ queryKey: ['bot', variables.botId] });
            queryClient.invalidateQueries({ queryKey: ['bots'] });
            toast.success('Bot configuration saved!');
        },
        onError: (error: Error) => {
            toast.error(`Failed to save configuration: ${error.message}`);
        },
    });
}
