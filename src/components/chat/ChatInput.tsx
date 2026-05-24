import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Loader2, ArrowRight } from 'lucide-react';
import type { CSSProperties, KeyboardEvent } from 'react';
import { useState } from 'react';

interface ChatInputProps {
  onSend: (message: string) => void;
  disabled?: boolean;
  placeholder?: string;
  themed?: boolean;
}

export function ChatInput({ onSend, disabled, placeholder = 'Ask a question', themed }: ChatInputProps) {
  const [message, setMessage] = useState('');
  const hasMessage = message.trim().length > 0;

  const inputStyle: CSSProperties | undefined = themed
    ? {
        background: 'var(--wt-input-bg)',
        borderColor: 'var(--wt-input-border)',
        color: 'var(--wt-body-text)',
        caretColor: 'var(--wt-body-text)',
      }
    : undefined;

  const buttonStyle: CSSProperties | undefined = themed
    ? {
        background: hasMessage && !disabled
          ? 'var(--wt-user-bubble)'
          : 'color-mix(in srgb, var(--wt-body-text) 18%, transparent)',
        color: hasMessage && !disabled
          ? 'var(--wt-user-text)'
          : 'color-mix(in srgb, var(--wt-body-text) 65%, transparent)',
      }
    : undefined;

  const handleSend = () => {
    if (message.trim() && !disabled) {
      onSend(message.trim());
      setMessage('');
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className={`relative flex flex-col gap-2 px-3 py-3 ${themed ? 'wt-input-area' : 'bg-white'}`}>
      <div className="relative flex items-end w-full">
        <Textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          disabled={disabled}
          className={`forgeagent-chat-input min-h-[44px] max-h-[120px] w-full resize-none rounded-lg py-3 pl-4 pr-12 shadow-none focus-visible:ring-1 focus-visible:ring-offset-0 ${themed ? 'border bg-transparent focus-visible:ring-[var(--wt-input-border)]' : 'border border-gray-300 bg-white focus-visible:border-gray-400 focus-visible:ring-gray-300'}`}
          style={inputStyle}
          rows={1}
        />
        <Button
          onClick={handleSend}
          disabled={disabled || !hasMessage}
          size="icon"
          className={`absolute bottom-2 right-2 h-7 w-7 rounded-full shadow-none transition-transform active:scale-95 disabled:opacity-100 ${themed ? 'hover:brightness-110' : 'bg-gray-300/80 hover:bg-gray-400 text-white disabled:bg-gray-200'}`}
          style={buttonStyle}
        >
          {disabled ? (
            <Loader2 className="h-3 w-3 animate-spin text-gray-500" />
          ) : (
            <ArrowRight className="h-4 w-4" />
          )}
        </Button>
      </div>
    </div>
  );
}
