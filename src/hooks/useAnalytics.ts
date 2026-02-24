import { supabase } from '@/integrations/supabase/client';
import { useQuery } from '@tanstack/react-query';

export interface AnalyticsData {
  totalConversations: number;
  totalMessages: number;
  avgMessagesPerConversation: number;
  pendingHandoffs: number;
  conversationsByDay: { date: string; count: number }[];
  messagesByBot: { botName: string; messages: number }[];
  topBots: { name: string; conversations: number }[];
  providerBreakdown: { provider: string; count: number }[];
  documentStats: { botName: string; totalDocs: number; processed: number }[];
}

export function useAnalytics() {
  return useQuery({
    queryKey: ['analytics'],
    staleTime: 5 * 60 * 1000, // 5-minute cache — avoids re-fetching on every tab focus
    queryFn: async (): Promise<AnalyticsData> => {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) throw new Error('Not authenticated');

      const userId = user.id;

      // Run all 3 RPC calls in parallel — database does all aggregation server-side
      const [overviewRes, byDayRes, botStatsRes] = await Promise.all([
        supabase.rpc('get_analytics_overview', { p_user_id: userId }),
        supabase.rpc('get_conversations_by_day', { p_user_id: userId }),
        supabase.rpc('get_bot_stats', { p_user_id: userId }),
      ]);

      if (overviewRes.error) throw overviewRes.error;
      if (byDayRes.error) throw byDayRes.error;
      if (botStatsRes.error) throw botStatsRes.error;

      const overview = overviewRes.data;
      const byDay = byDayRes.data ?? [];
      const botStats = botStatsRes.data;

      const totalConversations = overview?.totalConversations ?? 0;
      const totalMessages = overview?.totalMessages ?? 0;
      const avgMessagesPerConversation =
        totalConversations > 0 ? Math.round(totalMessages / totalConversations) : 0;

      // Format date from 'YYYY-MM-DD' to short weekday ('Mon', 'Tue', …)
      const conversationsByDay = byDay.map((row) => ({
        date: new Date(row.date + 'T00:00:00').toLocaleDateString('en-US', { weekday: 'short' }),
        count: Number(row.count),
      }));

      return {
        totalConversations,
        totalMessages,
        avgMessagesPerConversation,
        pendingHandoffs: overview?.pendingHandoffs ?? 0,
        conversationsByDay,
        messagesByBot: botStats?.messagesByBot ?? [],
        topBots: botStats?.topBots ?? [],
        providerBreakdown: overview?.providerBreakdown ?? [],
        documentStats: botStats?.documentStats ?? [],
      };
    },
  });
}
