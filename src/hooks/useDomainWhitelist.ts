import { supabase } from '@/integrations/supabase/client';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

// Define the type locally since it might not be in generated types yet
interface AllowedDomain {
    id: string;
    bot_id: string;
    domain: string;
    created_at: string;
}

export function useDomainWhitelist(botId: string) {
    const queryClient = useQueryClient();

    const { data: domains, isLoading } = useQuery({
        queryKey: ['domains', botId],
        queryFn: async () => {
            // Using any cast to bypass type check for new table
            const { data, error } = await (supabase
                .from('bot_allowed_domains' as any)
                .select('*')
                .eq('bot_id', botId) as any);

            if (error) throw error;
            return data as AllowedDomain[];
        },
        enabled: !!botId,
    });

    const addDomain = useMutation({
        mutationFn: async (domain: string) => {
            const { error } = await (supabase
                .from('bot_allowed_domains' as any)
                .insert({
                    bot_id: botId,
                    domain,
                }) as any);

            if (error) throw error;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['domains', botId] });
            toast.success('Domain added to whitelist');
        },
        onError: (error) => {
            toast.error('Failed to add domain');
            console.error(error);
        },
    });

    const removeDomain = useMutation({
        mutationFn: async (id: string) => {
            const { error } = await (supabase
                .from('bot_allowed_domains' as any)
                .delete()
                .eq('id', id) as any);

            if (error) throw error;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['domains', botId] });
            toast.success('Domain removed from whitelist');
        },
        onError: (error) => {
            toast.error('Failed to remove domain');
            console.error(error);
        },
    });

    return {
        domains: domains || [],
        isLoading,
        addDomain,
        removeDomain,
    };
}
