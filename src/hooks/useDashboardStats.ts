import { supabase } from '@/integrations/supabase/client';
import { useQuery } from '@tanstack/react-query';

export function useDashboardStats() {
  return useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: async () => {
      const [convRes, docRes, handoffRes] = await Promise.all([
        supabase.from('conversations').select('id', { count: 'exact', head: true }),
        supabase.from('documents').select('id', { count: 'exact', head: true }),
        supabase.from('human_handoffs').select('id', { count: 'exact', head: true }).eq('status', 'pending'),
      ]);

      return {
        totalConversations: convRes.count ?? 0,
        totalDocuments: docRes.count ?? 0,
        pendingHandoffs: handoffRes.count ?? 0,
      };
    },
  });
}
