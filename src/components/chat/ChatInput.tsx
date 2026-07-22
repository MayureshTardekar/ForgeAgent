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
    : {
        background: 'var(--md-sys-color-surface-container-highest, #f3edeb)',
        borderColor: 'var(--md-sys-color-outline-variant, #e6bfb7)',
        color: 'var(--md-sys-color-on-surface, #231917)',
      };

  const buttonStyle: CSSProperties = themed
    ? {
        background: hasMessage && !disabled
          ? 'var(--wt-user-bubble)'
          : 'color-mix(in srgb, var(--wt-body-text) 18%, transparent)',
        color: hasMessage && !disabled
          ? 'var(--wt-user-text)'
          : 'color-mix(in srgb, var(--wt-body-text) 65%, transparent)',
      }
    : {
        background: hasMessage && !disabled
          ? 'var(--md-sys-color-primary, #c53628)'
          : 'var(--md-sys-color-surface-container-high, #f0e0dd)',
        color: hasMessage && !disabled
          ? 'var(--md-sys-color-on-primary, #fff8f6)'
          : 'var(--md-sys-color-on-surface-variant, #5c403b)',
      };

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
    <div
      className={`relative flex flex-col gap-2 px-3 py-3 ${themed ? 'wt-input-area' : ''}`}
      style={!themed ? { background: 'var(--md-sys-color-surface, #fff8f6)' } : undefined}
    >
      <div className="relative flex w-full items-end">
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          disabled={disabled}
          rows={1}
          className="forgeagent-chat-input min-h-[44px] max-h-[120px] w-full resize-none rounded-xl border py-3 pl-4 pr-12 text-sm shadow-none outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary,#c53628)] focus-visible:ring-offset-0 disabled:opacity-60"
          style={inputStyle}
          aria-label={placeholder}
        />
        <button
          type="button"
          onClick={handleSend}
          disabled={disabled || !hasMessage}
          aria-label="Send message"
          className="absolute bottom-2 right-2 grid h-7 w-7 place-items-center rounded-full border-0 transition-transform active:scale-95 disabled:cursor-not-allowed"
          style={buttonStyle}
        >
          {disabled ? (
            <md-circular-progress indeterminate style={{ width: '14px', height: '14px' }} />
          ) : (
            <md-icon style={{ fontSize: '1rem' }}>arrow_forward</md-icon>
          )}
        </button>
      </div>
    </div>
  );
}
