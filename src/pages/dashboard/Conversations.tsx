import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useBots } from '@/hooks/useBots';
import {
  useConversationMessages,
  useConversations,
  type Conversation,
  type Message,
} from '@/hooks/useConversations';
import { formatDistanceToNow } from 'date-fns';
import { ArrowLeft, Bot, MessageSquare, User, Download } from 'lucide-react';
import { useState } from 'react';
import { exportConversationToTxt, exportConversationToJson } from '@/lib/export-utils';

function MessageBubble({ message }: { message: Message }) {
  const isUser = message.role === 'user';

  return (
    <div className={`flex gap-3 ${isUser ? '' : 'flex-row-reverse'}`}>
      <div
        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${
          isUser ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
        }`}
      >
        {isUser ? <User className="h-3.5 w-3.5" /> : <Bot className="h-3.5 w-3.5" />}
      </div>
      <div
        className={`max-w-[75%] rounded-xl px-4 py-2.5 text-sm leading-relaxed ${
          isUser
            ? 'bg-primary text-primary-foreground'
            : 'bg-muted text-foreground'
        }`}
      >
        {message.content}
        {message.created_at && (
          <p className={`mt-1 text-[10px] ${isUser ? 'text-primary-foreground/60' : 'text-muted-foreground'}`}>
            {formatDistanceToNow(new Date(message.created_at), { addSuffix: true })}
          </p>
        )}
      </div>
    </div>
  );
}

function ConversationDetail({
  conversation,
  onBack,
}: {
  conversation: Conversation;
  onBack: () => void;
}) {
  const { data: messages = [], isLoading } = useConversationMessages(conversation.id);

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="flex items-center gap-3 border-b pb-4">
        <Button variant="ghost" size="icon" onClick={onBack} className="h-8 w-8">
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div className="flex-1">
          <h3 className="font-semibold">{conversation.bot_name}</h3>
          <p className="text-xs text-muted-foreground">
            {conversation.message_count} messages
            {conversation.started_at && (
              <> &middot; {formatDistanceToNow(new Date(conversation.started_at), { addSuffix: true })}</>
            )}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => exportConversationToTxt(conversation, messages)}
            disabled={messages.length === 0}
            className="h-8"
          >
            <Download className="mr-2 h-3.5 w-3.5" />
            TXT
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => exportConversationToJson(conversation, messages)}
            disabled={messages.length === 0}
            className="h-8"
          >
            <Download className="mr-2 h-3.5 w-3.5" />
            JSON
          </Button>
          <Badge variant="outline">{conversation.bot_name}</Badge>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto py-4 space-y-4">
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin h-6 w-6 border-2 border-primary border-t-transparent rounded-full" />
          </div>
        ) : messages.length === 0 ? (
          <p className="text-center text-sm text-muted-foreground py-12">No messages found</p>
        ) : (
          messages.map((msg) => <MessageBubble key={msg.id} message={msg} />)
        )}
      </div>
    </div>
  );
}

function ConversationRow({
  conversation,
  isActive,
  onClick,
}: {
  conversation: Conversation;
  isActive: boolean;
  onClick: () => void;
}) {
  return (
    <Card
      className={`cursor-pointer transition-colors hover:bg-muted/50 ${
        isActive ? 'border-primary bg-muted/50' : ''
      }`}
      onClick={onClick}
    >
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <h4 className="text-sm font-medium truncate">{conversation.bot_name}</h4>
              <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
                {conversation.message_count} msgs
              </Badge>
            </div>
            {conversation.last_message && (
              <p className="mt-1 text-xs text-muted-foreground truncate">
                {conversation.last_message}
              </p>
            )}
          </div>
          {conversation.last_message_at && (
            <span className="text-[10px] text-muted-foreground whitespace-nowrap">
              {formatDistanceToNow(new Date(conversation.last_message_at), { addSuffix: true })}
            </span>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

export default function Conversations() {
  const [botFilter, setBotFilter] = useState<string>('all');
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);

  const { data: bots = [] } = useBots();
  const { data: conversations = [], isLoading } = useConversations(
    botFilter === 'all' ? undefined : botFilter
  );

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Conversations</h1>
          <p className="text-muted-foreground">
            View past conversations across all your bots
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Badge variant="outline" className="text-sm px-3 py-1">
            {conversations.length} total
          </Badge>
          <Select value={botFilter} onValueChange={setBotFilter}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Filter by bot" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Bots</SelectItem>
              {bots.map((bot) => (
                <SelectItem key={bot.id} value={bot.id}>
                  {bot.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Content */}
      {conversations.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <MessageSquare className="h-12 w-12 text-muted-foreground/40 mb-4" />
            <h3 className="text-lg font-medium">No conversations yet</h3>
            <p className="text-sm text-muted-foreground mt-1">
              Conversations will appear here when visitors chat with your bots.
            </p>
          </CardContent>
        </Card>
      ) : selectedConversation ? (
        <Card>
          <CardContent className="p-6 min-h-[500px]">
            <ConversationDetail
              conversation={selectedConversation}
              onBack={() => setSelectedConversation(null)}
            />
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2">
          {conversations.map((conv) => (
            <ConversationRow
              key={conv.id}
              conversation={conv}
              isActive={false}
              onClick={() => setSelectedConversation(conv)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
