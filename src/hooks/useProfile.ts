import { supabase } from '@/integrations/supabase/client';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

export interface Profile {
    id: string;
    email: string | null;
    full_name: string | null;
    avatar_url: string | null;
}

export function useProfile() {
    const queryClient = useQueryClient();

    const { data: profile, isLoading, error, isError } = useQuery({
        queryKey: ['profile'],
        queryFn: async () => {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) throw new Error('Not authenticated');

            const { data, error } = await supabase
                .from('profiles')
                .select('*')
                .eq('id', user.id)
                .single();

            if (error) {
                // If profile doesn't exist, generic error. 
                // We might want to handle 'PGRST116' (no row found) gracefully if we want to create one?
                // For now just throw.
                throw error;
            }
            return data as Profile;
        },
        retry: 1, // Don't retry too many times to avoid infinite loading feel
    });

    const updateProfile = useMutation({
        mutationFn: async (updates: Partial<Profile>) => {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) throw new Error('Not authenticated');

            const { error } = await supabase
                .from('profiles')
                .update(updates)
                .eq('id', user.id);

            if (error) throw error;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['profile'] });
            toast.success('Profile updated successfully');
        },
        onError: (error) => {
            toast.error('Failed to update profile: ' + error.message);
        },
    });

    return {
        profile,
        isLoading,
        error,
        isError,
        updateProfile,
    };
}
