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
}

export function useAnalytics() {
    return useQuery({
        queryKey: ['analytics'],
        queryFn: async (): Promise<AnalyticsData> => {
            // Fetch conversations
            const { data: conversations, error: convError } = await supabase
                .from('conversations')
                .select('id, started_at, bot_id');

            if (convError) throw convError;

            // Fetch messages
            const { data: messages, error: msgError } = await supabase
                .from('messages')
                .select('id, conversation_id, created_at');

            if (msgError) throw msgError;

            // Fetch handoffs
            const { data: handoffs, error: handoffError } = await supabase
                .from('human_handoffs')
                .select('id, status');

            if (handoffError) throw handoffError;

            // Fetch bots for names
            const { data: bots, error: botsError } = await supabase
                .from('bots')
                .select('id, name');

            if (botsError) throw botsError;

            const botMap = new Map(bots?.map(b => [b.id, b.name]) || []);

            // Calculate metrics
            const totalConversations = conversations?.length || 0;
            const totalMessages = messages?.length || 0;
            const avgMessagesPerConversation = totalConversations > 0
                ? Math.round(totalMessages / totalConversations)
                : 0;
            const pendingHandoffs = handoffs?.filter(h => h.status === 'pending').length || 0;

            // Group conversations by day (last 7 days)
            const last7Days = Array.from({ length: 7 }, (_, i) => {
                const date = new Date();
                date.setDate(date.getDate() - (6 - i));
                return date.toISOString().split('T')[0];
            });

            const conversationsByDay = last7Days.map(date => ({
                date: new Date(date).toLocaleDateString('en-US', { weekday: 'short' }),
                count: conversations?.filter(c =>
                    c.started_at?.startsWith(date)
                ).length || 0,
            }));

            // Messages by bot
            const messageCountByBot = new Map<string, number>();
            conversations?.forEach(conv => {
                const msgCount = messages?.filter(m => m.conversation_id === conv.id).length || 0;
                const current = messageCountByBot.get(conv.bot_id) || 0;
                messageCountByBot.set(conv.bot_id, current + msgCount);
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
            conversations?.forEach(conv => {
                const current = convCountByBot.get(conv.bot_id) || 0;
                convCountByBot.set(conv.bot_id, current + 1);
            });

            const topBots = Array.from(convCountByBot.entries())
                .map(([botId, count]) => ({
                    name: botMap.get(botId) || 'Unknown',
                    conversations: count,
                }))
                .sort((a, b) => b.conversations - a.conversations)
                .slice(0, 5);

            return {
                totalConversations,
                totalMessages,
                avgMessagesPerConversation,
                pendingHandoffs,
                conversationsByDay,
                messagesByBot,
                topBots,
            };
        },
    });
}
