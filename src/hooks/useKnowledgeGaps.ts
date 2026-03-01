import { supabase } from '@/integrations/supabase/client';
import { useQuery } from '@tanstack/react-query';

export interface KnowledgeGap {
    id: string;
    content: string;
    confidence: string;
    created_at: string;
    bot_name: string;
}

export function useKnowledgeGaps() {
    return useQuery({
        queryKey: ['knowledge-gaps'],
        queryFn: async () => {
            // Get all messages with low/unanswered confidence
            const { data: messages, error } = await supabase
                .from('messages')
                .select(`
                    id,
                    content,
                    confidence,
                    created_at,
                    conversation_id
                `)
                .in('confidence', ['unanswered', 'low'])
                .eq('role', 'user')
                .order('created_at', { ascending: false })
                .limit(50);

            if (error) throw error;
            if (!messages || messages.length === 0) return { gaps: [], stats: { unanswered: 0, low: 0, total: 0 } };

            // Get conversation → bot mapping
            const convIds = [...new Set(messages.map((m: any) => m.conversation_id))];
            const { data: convs } = await supabase
                .from('conversations')
                .select('id, bot_id')
                .in('id', convIds);

            const botIds = [...new Set((convs ?? []).map((c: any) => c.bot_id))];
            const { data: bots } = await supabase
                .from('bots')
                .select('id, name')
                .in('id', botIds);

            const convBotMap = Object.fromEntries((convs ?? []).map((c: any) => [c.id, c.bot_id]));
            const botNameMap = Object.fromEntries((bots ?? []).map((b: any) => [b.id, b.name]));

            const gaps: KnowledgeGap[] = messages.map((m: any) => ({
                id: m.id,
                content: m.content,
                confidence: m.confidence,
                created_at: m.created_at,
                bot_name: botNameMap[convBotMap[m.conversation_id]] ?? 'Unknown Bot',
            }));

            const unanswered = gaps.filter(g => g.confidence === 'unanswered').length;
            const low = gaps.filter(g => g.confidence === 'low').length;

            return {
                gaps,
                stats: { unanswered, low, total: unanswered + low },
            };
        },
    });
}
