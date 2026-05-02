import { supabase } from '@/integrations/supabase/client';
import { useQuery } from '@tanstack/react-query';

export interface AnalyticsData {
  totalConversations: number;
  totalMessages: number;
  avgMessagesPerConversation: number;
  pendingHandoffs: number;
  satisfactionRate: number;
  conversationsByDay: { date: string; count: number }[];
  messagesByDay: { date: string; count: number }[];
  messagesByBot: { botName: string; messages: number }[];
  topBots: { name: string; conversations: number }[];
  providerBreakdown: { provider: string; count: number }[];
  documentStats: { botName: string; totalDocs: number; processed: number }[];
  hourlyActivity: { hour: string; count: number }[];
  availableBots: { id: string; name: string }[];
  handoffRate: number;
  topQueries: { query: string; count: number }[];
}

export type DateRange = 7 | 30 | 90 | 0;

export function useAnalytics(days: DateRange = 7, botId?: string | 'all') {
  return useQuery({
    queryKey: ['analytics', days, botId],
    queryFn: async (): Promise<AnalyticsData> => {
      const dateFilter = days > 0
        ? new Date(Date.now() - days * 86400000).toISOString()
        : undefined;

      // Build queries with optional date filter
      let convQuery = supabase.from('conversations').select('id, started_at, bot_id');
      let msgQuery = supabase.from('messages').select('id, conversation_id, created_at, role, confidence');
      
      if (dateFilter) {
        convQuery = convQuery.gte('started_at', dateFilter);
        msgQuery = msgQuery.gte('created_at', dateFilter);
      }

      if (botId && botId !== 'all') {
        convQuery = convQuery.eq('bot_id', botId);
      }

      // Fetch all data in parallel
      const [convRes, msgRes, handoffRes, botRes, docRes] = await Promise.all([
        convQuery,
        msgQuery,
        supabase.from('human_handoffs').select('id, status, conversation_id'),
        supabase.from('bots').select('id, name'),
        supabase.from('documents').select('id, bot_id, status'),
      ]);

      if (convRes.error) throw convRes.error;
      if (msgRes.error) throw msgRes.error;
      if (handoffRes.error) throw handoffRes.error;
      if (botRes.error) throw botRes.error;
      if (docRes.error) throw docRes.error;

      const conversations = convRes.data ?? [];
      let messages = msgRes.data ?? [];
      let handoffs = handoffRes.data ?? [];
      const bots = botRes.data ?? [];
      let documents = docRes.data ?? [];

      const botMap = new Map(bots.map((b) => [b.id, b.name]));
      const convIds = new Set(conversations.map((c) => c.id));

      // If a specific bot is selected, filter messages, handoffs, and documents
      if (botId && botId !== 'all') {
        messages = messages.filter((m: any) => convIds.has(m.conversation_id));
        handoffs = handoffs.filter((h: any) => convIds.has(h.conversation_id));
        documents = documents.filter((d: any) => d.bot_id === botId);
      }

      // Core metrics
      const totalConversations = conversations.length;
      const totalMessages = messages.length;
      const avgMessagesPerConversation =
        totalConversations > 0 ? Math.round(totalMessages / totalConversations) : 0;
      const pendingHandoffs = handoffs.filter((h) => h.status === 'pending').length;

      // Satisfaction rate (% of assistant messages with high confidence)
      const assistantMsgs = messages.filter((m: any) => m.role === 'assistant' && m.confidence);
      const highConfidence = assistantMsgs.filter((m: any) => m.confidence === 'high').length;
      const satisfactionRate = assistantMsgs.length > 0
        ? Math.round((highConfidence / assistantMsgs.length) * 100)
        : 0;

      // Generate date labels for the selected range
      const numDays = days > 0 ? days : 30;
      const dateLabels = Array.from({ length: Math.min(numDays, 30) }, (_, i) => {
        const date = new Date();
        date.setDate(date.getDate() - (Math.min(numDays, 30) - 1 - i));
        return date.toISOString().split('T')[0];
      });

      // Conversations by day
      const conversationsByDay = dateLabels.map((date) => ({
        date: new Date(date + 'T00:00:00').toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
        }),
        count: conversations.filter((c) => c.started_at?.startsWith(date)).length,
      }));

      // Messages by day
      const messagesByDay = dateLabels.map((date) => ({
        date: new Date(date + 'T00:00:00').toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
        }),
        count: messages.filter((m: any) => m.created_at?.startsWith(date)).length,
      }));

      // Hourly activity (0-23h)
      const hourCounts = new Array(24).fill(0);
      messages.forEach((m: any) => {
        if (m.created_at) {
          const hour = new Date(m.created_at).getHours();
          hourCounts[hour]++;
        }
      });
      const hourlyActivity = hourCounts.map((count, i) => ({
        hour: `${i.toString().padStart(2, '0')}:00`,
        count,
      }));

      // Messages by bot
      const messageCountByBot = new Map<string, number>();
      conversations.forEach((conv) => {
        const msgCount = messages.filter((m: any) => m.conversation_id === conv.id).length;
        messageCountByBot.set(conv.bot_id, (messageCountByBot.get(conv.bot_id) ?? 0) + msgCount);
      });

      const messagesByBot = Array.from(messageCountByBot.entries())
        .map(([bId, count]) => ({
          botName: botMap.get(bId) || 'Unknown',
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
        .map(([bId, count]) => ({
          name: botMap.get(bId) || 'Unknown',
          conversations: count,
        }))
        .sort((a, b) => b.conversations - a.conversations)
        .slice(0, 5);

      // Provider breakdown from usage_logs
      let providerBreakdown: { provider: string; count: number }[] = [];
      try {
        let logQuery = (supabase as any)
          .from('usage_logs')
          .select('provider_used, bot_id')
          .eq('request_type', 'chat');
        if (dateFilter) logQuery = logQuery.gte('created_at', dateFilter);
        if (botId && botId !== 'all') logQuery = logQuery.eq('bot_id', botId);

        const { data: logs } = await logQuery;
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
      documents.forEach((doc: any) => {
        const existing = docsByBot.get(doc.bot_id) ?? { total: 0, processed: 0 };
        existing.total++;
        if (doc.status === 'ready') existing.processed++;
        docsByBot.set(doc.bot_id, existing);
      });

      const documentStats = Array.from(docsByBot.entries())
        .map(([bId, stats]) => ({
          botName: botMap.get(bId) || 'Unknown',
          totalDocs: stats.total,
          processed: stats.processed,
        }))
        .sort((a, b) => b.totalDocs - a.totalDocs);

      // Handoff Rate
      const handoffRate = totalConversations > 0 
        ? Math.round((handoffs.length / totalConversations) * 100)
        : 0;

      // Top Queries
      const userMsgs = messages.filter((m: any) => m.role === 'user');
      const queryCount = new Map<string, number>();
      userMsgs.forEach((m: any) => {
        const text = m.content.toLowerCase().trim();
        if (text.length > 3) {
          queryCount.set(text, (queryCount.get(text) ?? 0) + 1);
        }
      });
      const topQueries = Array.from(queryCount.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .map(([query, count]) => ({ query, count }));

      return {
        totalConversations,
        totalMessages,
        avgMessagesPerConversation,
        pendingHandoffs,
        satisfactionRate,
        conversationsByDay,
        messagesByDay,
        messagesByBot,
        topBots,
        providerBreakdown,
        documentStats,
        hourlyActivity,
        availableBots: bots,
        handoffRate,
        topQueries,
      };
    },
  });
}

// ─── CSV Export ──────────────────────────────────────────────

export function exportAnalyticsCSV(data: AnalyticsData) {
  const rows: string[] = [];

  rows.push('Metric,Value');
  rows.push(`Total Conversations,${data.totalConversations}`);
  rows.push(`Total Messages,${data.totalMessages}`);
  rows.push(`Avg Messages/Chat,${data.avgMessagesPerConversation}`);
  rows.push(`Satisfaction Rate,${data.satisfactionRate}%`);
  rows.push(`Pending Handoffs,${data.pendingHandoffs}`);
  rows.push('');

  rows.push('Date,Conversations,Messages');
  data.conversationsByDay.forEach((d, i) => {
    const msgs = data.messagesByDay[i]?.count ?? 0;
    rows.push(`${d.date},${d.count},${msgs}`);
  });
  rows.push('');

  rows.push('Bot,Messages');
  data.messagesByBot.forEach((b) => rows.push(`"${b.botName}",${b.messages}`));
  rows.push('');

  rows.push('Provider,Requests');
  data.providerBreakdown.forEach((p) => rows.push(`${p.provider},${p.count}`));

  const csv = rows.join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `forgeagent-analytics-${new Date().toISOString().split('T')[0]}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}
