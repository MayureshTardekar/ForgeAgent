import type { Conversation, Message } from '@/hooks/useConversations';
import { format } from 'date-fns';

/**
 * Triggers a file download in the browser.
 */
function downloadFile(filename: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Exports a conversation as a readable text transcript.
 */
export function exportConversationToTxt(conversation: Conversation, messages: Message[]) {
  const dateStr = format(new Date(), 'yyyy-MM-dd');
  const filename = `transcript_${conversation.bot_name.replace(/\s+/g, '_')}_${dateStr}.txt`;

  let content = `Transcript: ${conversation.bot_name}\n`;
  content += `Date: ${new Date().toLocaleString()}\n`;
  content += `Total Messages: ${messages.length}\n`;
  content += `---------------------------------------------------\n\n`;

  messages.forEach((msg) => {
    const role = msg.role === 'user' ? 'User' : 'Assistant';
    const timestamp = msg.created_at ? new Date(msg.created_at).toLocaleString() : 'Unknown time';
    content += `[${timestamp}] ${role}:\n${msg.content}\n\n`;
  });

  downloadFile(filename, content, 'text/plain;charset=utf-8');
}

/**
 * Exports a conversation as a structured JSON file containing all metadata.
 */
export function exportConversationToJson(conversation: Conversation, messages: Message[]) {
  const dateStr = format(new Date(), 'yyyy-MM-dd');
  const filename = `conversation_${conversation.bot_name.replace(/\s+/g, '_')}_${dateStr}.json`;

  const exportData = {
    metadata: {
      botName: conversation.bot_name,
      conversationId: conversation.id,
      startedAt: conversation.started_at,
      lastMessageAt: conversation.last_message_at,
      messageCount: conversation.message_count,
      exportedAt: new Date().toISOString(),
    },
    messages: messages.map((msg) => ({
      id: msg.id,
      role: msg.role,
      content: msg.content,
      createdAt: msg.created_at,
    })),
  };

  downloadFile(filename, JSON.stringify(exportData, null, 2), 'application/json;charset=utf-8');
}
