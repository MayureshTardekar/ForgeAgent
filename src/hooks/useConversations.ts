import { supabase } from '@/integrations/supabase/client';
import { useQuery } from '@tanstack/react-query';

export interface Message {
  id: string;
  conversation_id: string;
  role: 'user' | 'assistant';
  content: string;
  created_at: string | null;
}

export interface Conversation {
  id: string;
  bot_id: string;
  bot_name: string;
  visitor_id: string | null;
  started_at: string | null;
  message_count: number;
  last_message: string | null;
  last_message_at: string | null;
}

export function useConversations(botFilter?: string) {
  return useQuery({
    queryKey: ['conversations', botFilter],
    queryFn: async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error('Not authenticated');

      // Fetch conversations with bot names
      let query = supabase
        .from('conversations')
        .select(`
          *,
          bots ( name ),
          messages ( id, content, role, created_at )
        `)
        .order('started_at', { ascending: false });

      if (botFilter) {
        query = query.eq('bot_id', botFilter);
      }

      const { data, error } = await query;
      if (error) throw error;

      // Transform into our Conversation type
      return (data || []).map((conv: any): Conversation => {
        const messages = conv.messages || [];
        const sorted = [...messages].sort(
          (a: any, b: any) => new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime()
        );
        const lastMsg = sorted[0];

        return {
          id: conv.id,
          bot_id: conv.bot_id,
          bot_name: conv.bots?.name || 'Unknown Bot',
          visitor_id: conv.visitor_id,
          started_at: conv.started_at,
          message_count: messages.length,
          last_message: lastMsg?.content?.slice(0, 120) || null,
          last_message_at: lastMsg?.created_at || conv.started_at,
        };
      });
    },
    retry: (failureCount, error) => {
      if (error?.message === 'Not authenticated') return false;
      return failureCount < 3;
    },
  });
}

export function useConversationMessages(conversationId: string | null) {
  return useQuery({
    queryKey: ['conversation-messages', conversationId],
    queryFn: async () => {
      if (!conversationId) return [];

      const { data, error } = await supabase
        .from('messages')
        .select('*')
        .eq('conversation_id', conversationId)
        .order('created_at', { ascending: true });

      if (error) throw error;
      return (data || []) as Message[];
    },
    enabled: !!conversationId,
  });
}
