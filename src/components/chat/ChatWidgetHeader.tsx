interface ChatWidgetHeaderProps {
  botName: string;
  onMinimize?: () => void;
  onClose?: () => void;
  primaryColor?: string;
  themed?: boolean;
  avatarUrl?: string;
  subtitle?: string;
  brandLabel?: string;
  brandUrl?: string;
}

export function ChatWidgetHeader({
  botName,
  onMinimize,
  onClose,
  primaryColor,
  themed,
  avatarUrl,
  subtitle = 'AI assistant',
  brandLabel = 'ForgeAgent.in',
  brandUrl = 'https://forgeagent.in',
}: ChatWidgetHeaderProps) {
  const headerStyle = !themed
    ? {
        background: primaryColor || 'var(--md-sys-color-primary, #c53628)',
        color: 'var(--md-sys-color-on-primary, #fff8f6)',
      }
    : undefined;

  return (
    <div
      className={`flex items-center justify-between p-4 shadow-sm ${themed ? 'wt-header' : ''}`}
      style={{
        borderTopLeftRadius: 'var(--wt-radius, 0.75rem)',
        borderTopRightRadius: 'var(--wt-radius, 0.75rem)',
        ...headerStyle,
      }}
    >
      <div className="flex min-w-0 items-center gap-2">
        <div
          className="grid h-8 w-8 shrink-0 place-items-center overflow-hidden rounded-full border border-white/20 bg-white/15"
        >
          {avatarUrl ? (
            <img src={avatarUrl} alt={botName} className="h-full w-full object-contain" />
          ) : (
            <md-icon style={{ fontSize: '1rem' }}>smart_toy</md-icon>
          )}
        </div>
        <div className="min-w-0">
          <span className="block truncate text-sm font-semibold tracking-wide">{botName}</span>
          <span className="flex min-w-0 items-center gap-1.5 text-[11px]">
            <span className="truncate opacity-75">{subtitle}</span>
            <a
              href={brandUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="shrink-0 font-medium text-inherit no-underline opacity-55 hover:opacity-90"
            >
              by {brandLabel}
            </a>
          </span>
        </div>
      </div>

      <div className="flex items-center gap-1">
        {onMinimize && (
          <button
            type="button"
            className="grid h-7 w-7 place-items-center rounded-full border-0 bg-transparent text-inherit hover:bg-white/20"
            onClick={onMinimize}
            title="Minimize"
            aria-label="Minimize chat"
          >
            <md-icon style={{ fontSize: '1.1rem' }}>remove</md-icon>
          </button>
        )}
        {onClose && (
          <button
            type="button"
            className="grid h-7 w-7 place-items-center rounded-full border-0 bg-transparent text-inherit hover:bg-white/20"
            onClick={onClose}
            title="Close"
            aria-label="Close chat"
          >
            <md-icon style={{ fontSize: '1.1rem' }}>close</md-icon>
          </button>
        )}
      </div>
    </div>
  );
}
