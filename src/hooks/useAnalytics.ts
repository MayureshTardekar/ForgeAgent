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
    queryFn: async (): Promise<AnalyticsData> => {
      // Fetch all data in parallel
      const [convRes, msgRes, handoffRes, botRes, docRes] = await Promise.all([
        supabase.from('conversations').select('id, started_at, bot_id'),
        supabase.from('messages').select('id, conversation_id, created_at'),
        supabase.from('human_handoffs').select('id, status'),
        supabase.from('bots').select('id, name'),
        supabase.from('documents').select('id, bot_id, status'),
      ]);

      if (convRes.error) throw convRes.error;
      if (msgRes.error) throw msgRes.error;
      if (handoffRes.error) throw handoffRes.error;
      if (botRes.error) throw botRes.error;
      if (docRes.error) throw docRes.error;

      const conversations = convRes.data ?? [];
      const messages = msgRes.data ?? [];
      const handoffs = handoffRes.data ?? [];
      const bots = botRes.data ?? [];
      const documents = docRes.data ?? [];

      const botMap = new Map(bots.map((b) => [b.id, b.name]));

      // Core metrics
      const totalConversations = conversations.length;
      const totalMessages = messages.length;
      const avgMessagesPerConversation =
        totalConversations > 0 ? Math.round(totalMessages / totalConversations) : 0;
      const pendingHandoffs = handoffs.filter((h) => h.status === 'pending').length;

      // Conversations by day (last 7 days)
      const last7Days = Array.from({ length: 7 }, (_, i) => {
        const date = new Date();
        date.setDate(date.getDate() - (6 - i));
        return date.toISOString().split('T')[0];
      });

      const conversationsByDay = last7Days.map((date) => ({
        date: new Date(date).toLocaleDateString('en-US', { weekday: 'short' }),
        count: conversations.filter((c) => c.started_at?.startsWith(date)).length,
      }));

      // Messages by bot
      const messageCountByBot = new Map<string, number>();
      conversations.forEach((conv) => {
        const msgCount = messages.filter((m) => m.conversation_id === conv.id).length;
        messageCountByBot.set(conv.bot_id, (messageCountByBot.get(conv.bot_id) ?? 0) + msgCount);
      });

      const messagesByBot = Array.from(messageCountByBot.entries())
        .map(([botId, count]) => ({
          botName: botMap.get(botId) || 'Unknown',
          messages: count,
        }))
        .sort((a, b) => b.messages - a.messages)
        .slice(0, 5);

      // Top bots by conversations
      const convCountByBot = new Map<string, number>();
      conversations.forEach((conv) => {
        convCountByBot.set(conv.bot_id, (convCountByBot.get(conv.bot_id) ?? 0) + 1);
      });

      const topBots = Array.from(convCountByBot.entries())
        .map(([botId, count]) => ({
          name: botMap.get(botId) || 'Unknown',
          conversations: count,
        }))
        .sort((a, b) => b.conversations - a.conversations)
        .slice(0, 5);

      // Provider breakdown from usage_logs (graceful fallback)
      let providerBreakdown: { provider: string; count: number }[] = [];
      try {
        const { data: logs } = await (supabase as any)
          .from('usage_logs')
          .select('provider_used')
          .eq('request_type', 'chat');
        if (logs && Array.isArray(logs)) {
          const byProvider: Record<string, number> = {};
          for (const log of logs) {
            byProvider[log.provider_used] = (byProvider[log.provider_used] ?? 0) + 1;
          }
          providerBreakdown = Object.entries(byProvider).map(([provider, count]) => ({
            provider,
            count,
          }));
        }
      } catch {
        // Table may not exist yet
      }

      // Document stats per bot
      const docsByBot = new Map<string, { total: number; processed: number }>();
      documents.forEach((doc) => {
        const existing = docsByBot.get(doc.bot_id) ?? { total: 0, processed: 0 };
        existing.total++;
        if (doc.status === 'processed') existing.processed++;
        docsByBot.set(doc.bot_id, existing);
      });

      const documentStats = Array.from(docsByBot.entries())
        .map(([botId, stats]) => ({
          botName: botMap.get(botId) || 'Unknown',
          totalDocs: stats.total,
          processed: stats.processed,
        }))
        .sort((a, b) => b.totalDocs - a.totalDocs);

      return {
        totalConversations,
        totalMessages,
        avgMessagesPerConversation,
        pendingHandoffs,
        conversationsByDay,
        messagesByBot,
        topBots,
        providerBreakdown,
        documentStats,
      };
    },
  });
}
