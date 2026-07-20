import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useConversationMessages, type Message } from '@/hooks/useConversations';
import { Handoff, useAgentReply, useHandoffs } from '@/hooks/useHandoffs';
import { supabase } from '@/integrations/supabase/client';
import { CheckCircle2, Clock, Loader2, MessageSquare, Send } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { PageHeader } from '@/components/layout/PageHeader';

export default function Handoffs() {
  const { handoffs, isLoading, updateStatus } = useHandoffs();
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="h-8 w-8 animate-spin text-foreground" />
      </div>
    );
  }

  const pendingHandoffs = handoffs?.filter((h) => h.status === 'pending') || [];
  const inProgressHandoffs = handoffs?.filter((h) => h.status === 'in_progress') || [];
  const resolvedHandoffs = handoffs?.filter((h) => h.status === 'resolved') || [];

  const HandoffCard = ({ handoff }: { handoff: Handoff }) => (
    <Card className="mb-4 transition-colors hover:border-foreground/15">
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="text-lg font-medium flex items-center gap-2">
              <MessageSquare className="h-4 w-4 text-foreground" />
              {handoff.bot_name || 'Unknown agent'}
            </CardTitle>
            <CardDescription>
              Requested {new Date(handoff.created_at).toLocaleString()}
            </CardDescription>
          </div>
          <Badge
            variant={
              handoff.status === 'pending'
                ? 'destructive'
                : handoff.status === 'in_progress'
                ? 'default'
                : 'secondary'
            }
          >
            {handoff.status.replace('_', ' ')}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="rounded-xl border border-border/70 bg-muted/55 p-4 text-sm leading-6">
            <span className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.13em] text-muted-foreground">Reason</span>
            {handoff.reason || 'No reason provided'}
          </div>

          <div className="flex flex-wrap justify-end gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => setActiveConversationId(handoff.conversation_id)}
            >
              <MessageSquare className="mr-2 h-4 w-4" />
              View Conversation
            </Button>

            {handoff.status === 'pending' && (
              <Button
                size="sm"
                onClick={() => {
                  updateStatus.mutate({ id: handoff.id, status: 'in_progress' });
                  setActiveConversationId(handoff.conversation_id);
                }}
              >
                Take Over
              </Button>
            )}
            {handoff.status === 'in_progress' && (
              <Button
                size="sm"
                variant="outline"
                className="text-emerald-600 hover:bg-emerald-500/10 hover:text-emerald-700 dark:text-emerald-400 dark:hover:text-emerald-300"
                onClick={() => updateStatus.mutate({ id: handoff.id, status: 'resolved' })}
              >
                <CheckCircle2 className="mr-2 h-4 w-4" />
                Mark Resolved
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <PageHeader
        eyebrow="Human support"
        title="Handoff inbox"
        description="Take over the conversations that need judgement, context, or a human touch."
        aside={<>
          <div className="min-w-[92px] rounded-xl border border-border bg-card/70 px-4 py-2.5 text-center">
            <div className="text-xl font-semibold tracking-[-0.04em] text-destructive">{pendingHandoffs.length}</div>
            <div className="text-[9px] font-semibold uppercase tracking-[0.13em] text-muted-foreground">Pending</div>
          </div>
          <div className="min-w-[92px] rounded-xl bg-primary px-4 py-2.5 text-center text-primary-foreground shadow-sm shadow-primary/20">
            <div className="text-xl font-semibold tracking-[-0.04em]">{inProgressHandoffs.length}</div>
            <div className="text-[9px] font-semibold uppercase tracking-[0.13em] text-primary-foreground/60">Active</div>
          </div>
        </>}
      />

      <Tabs defaultValue="pending" className="w-full">
        <TabsList className="grid w-full grid-cols-3 sm:max-w-[440px]">
          <TabsTrigger value="pending">Pending</TabsTrigger>
          <TabsTrigger value="active">In Progress</TabsTrigger>
          <TabsTrigger value="resolved">Resolved</TabsTrigger>
        </TabsList>

        <TabsContent value="pending" className="mt-6">
          {pendingHandoffs.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <CheckCircle2 className="mx-auto h-12 w-12 mb-4 opacity-20" />
              <p>No pending handoff requests</p>
            </div>
          ) : (
            pendingHandoffs.map((h) => <HandoffCard key={h.id} handoff={h} />)
          )}
        </TabsContent>

        <TabsContent value="active" className="mt-6">
          {inProgressHandoffs.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <Clock className="mx-auto h-12 w-12 mb-4 opacity-20" />
              <p>No active conversations</p>
            </div>
          ) : (
            inProgressHandoffs.map((h) => <HandoffCard key={h.id} handoff={h} />)
          )}
        </TabsContent>

        <TabsContent value="resolved" className="mt-6">
          {resolvedHandoffs.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <CheckCircle2 className="mx-auto h-12 w-12 mb-4 opacity-20" />
              <p>No past resolved requests</p>
            </div>
          ) : (
            resolvedHandoffs.map((h) => <HandoffCard key={h.id} handoff={h} />)
          )}
        </TabsContent>
      </Tabs>

      {/* Live chat sheet */}
      <ConversationSheet
        conversationId={activeConversationId}
        onClose={() => setActiveConversationId(null)}
      />
    </div>
  );
}

// ─── Conversation Sheet Component ────────────────────────────

function ConversationSheet({
  conversationId,
  onClose,
}: {
  conversationId: string | null;
  onClose: () => void;
}) {
  const { data: messages, isLoading } = useConversationMessages(conversationId);
  const { sendReply } = useAgentReply();
  const [replyText, setReplyText] = useState('');
  const [realtimeMessages, setRealtimeMessages] = useState<Message[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Combine DB messages + realtime messages
  const allMessages = (() => {
    const dbMsgs = messages ?? [];
    const dbIds = new Set(dbMsgs.map((m) => m.id));
    const newMsgs = realtimeMessages.filter((m) => !dbIds.has(m.id));
    return [...dbMsgs, ...newMsgs];
  })();

  // Auto-scroll
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [allMessages.length]);

  // Reset realtime messages when conversation changes
  useEffect(() => {
    setRealtimeMessages([]);
    setReplyText('');
  }, [conversationId]);

  // Supabase Realtime subscription for live messages
  useEffect(() => {
    if (!conversationId) return;

    const channel = supabase
      .channel(`handoff-chat-${conversationId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `conversation_id=eq.${conversationId}`,
        },
        (payload) => {
          const newMsg: Message = {
            id: payload.new.id,
            conversation_id: payload.new.conversation_id,
            role: payload.new.role,
            content: payload.new.content,
            created_at: payload.new.created_at,
          };
          setRealtimeMessages((prev) => [...prev, newMsg]);
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [conversationId]);

  const handleSend = useCallback(() => {
    if (!replyText.trim() || !conversationId || sendReply.isPending) return;

    sendReply.mutate(
      { conversationId, message: replyText.trim() },
      {
        onSuccess: () => setReplyText(''),
      },
    );
  }, [replyText, conversationId, sendReply]);

  return (
    <Sheet open={!!conversationId} onOpenChange={(open) => !open && onClose()}>
      <SheetContent className="w-full sm:max-w-lg flex flex-col p-0">
        <SheetHeader className="p-6 pb-4 border-b">
          <SheetTitle className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5 text-foreground" />
            Conversation
          </SheetTitle>
        </SheetHeader>

        {/* Messages area */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-3">
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : allMessages.length === 0 ? (
            <p className="text-center text-muted-foreground py-12">No messages yet</p>
          ) : (
            allMessages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.role === 'user' ? 'justify-start' : 'justify-end'}`}
              >
                <div
                  className={`max-w-[80%] rounded-lg px-3 py-2 text-sm ${
                    msg.role === 'user'
                      ? 'bg-muted text-foreground'
                      : 'bg-primary text-primary-foreground'
                  }`}
                >
                  <div className="text-[10px] opacity-60 mb-1">
                    {msg.role === 'user' ? 'Visitor' : 'Agent'}
                  </div>
                  <p className="whitespace-pre-wrap">{msg.content}</p>
                  {msg.created_at && (
                    <div className="text-[10px] opacity-50 mt-1 text-right">
                      {new Date(msg.created_at).toLocaleTimeString()}
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Reply input */}
        <div className="border-t p-4 flex gap-2">
          <Input
            value={replyText}
            onChange={(e) => setReplyText(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleSend()}
            placeholder="Type a reply..."
            disabled={sendReply.isPending}
            className="flex-1"
          />
          <Button
            onClick={handleSend}
            disabled={!replyText.trim() || sendReply.isPending}
            size="icon"
          >
            {sendReply.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
