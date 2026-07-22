import { useNotifications, type Notification } from '@/hooks/useNotifications';
import { formatDistanceToNow } from 'date-fns';
import { useEffect, useRef, useState } from 'react';

const iconMap: Record<Notification['type'], string> = {
  handoff: 'support_agent',
  bot_created: 'smart_toy',
  document_processed: 'description',
  system: 'info',
};

export function NotificationsDropdown() {
  const { notifications, unreadCount, markAsRead, markAllAsRead, clearAll } = useNotifications();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('mousedown', onPointer);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('mousedown', onPointer);
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div className="md-popover-anchor" ref={rootRef}>
      <md-icon-button
        type="button"
        aria-label={unreadCount > 0 ? `Notifications, ${unreadCount} unread` : 'Notifications'}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <md-icon>notifications</md-icon>
      </md-icon-button>
      {unreadCount > 0 && (
        <span
          className="pointer-events-none absolute right-0.5 top-0.5 grid h-4 min-w-4 place-items-center rounded-full px-1 md-typescale-label-small"
          style={{
            background: 'var(--md-sys-color-error)',
            color: 'var(--md-sys-color-on-error)',
            fontSize: '0.625rem',
          }}
        >
          {unreadCount > 9 ? '9+' : unreadCount}
        </span>
      )}

      {open && (
        <div className="md-popover md-popover--wide" role="menu">
          <div className="md-popover__header">
            <span className="md-typescale-title-small">Notifications</span>
            {unreadCount > 0 && (
              <md-text-button
                type="button"
                onClick={() => markAllAsRead()}
              >
                Mark all read
              </md-text-button>
            )}
          </div>

          {notifications.length === 0 ? (
            <div className="grid place-items-center gap-2 px-4 py-10 text-center">
              <md-icon style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>notifications_off</md-icon>
              <p className="md-typescale-body-medium m-0" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
                No notifications
              </p>
            </div>
          ) : (
            <>
              <div className="md-popover__body">
                {notifications.map((notification) => (
                  <button
                    key={notification.id}
                    type="button"
                    className={`md-popover__item ${!notification.read ? 'md-popover__item--unread' : ''}`}
                    onClick={() => {
                      markAsRead(notification.id);
                    }}
                  >
                    <span className="md-list-item__icon shrink-0" aria-hidden>
                      <md-icon>{iconMap[notification.type]}</md-icon>
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-2">
                        <span className="md-typescale-body-medium truncate">{notification.title}</span>
                        {!notification.read && (
                          <span
                            className="h-2 w-2 shrink-0 rounded-full"
                            style={{ background: 'var(--md-sys-color-primary)' }}
                          />
                        )}
                      </span>
                      <span
                        className="md-typescale-body-small mt-0.5 line-clamp-2 block"
                        style={{ color: 'var(--md-sys-color-on-surface-variant)' }}
                      >
                        {notification.message}
                      </span>
                      <span
                        className="md-typescale-label-small mt-1 block"
                        style={{ color: 'var(--md-sys-color-on-surface-variant)' }}
                      >
                        {formatDistanceToNow(new Date(notification.created_at), { addSuffix: true })}
                      </span>
                    </span>
                  </button>
                ))}
              </div>
              <div className="md-popover__footer">
                <md-text-button
                  type="button"
                  style={{ width: '100%' }}
                  onClick={() => {
                    clearAll();
                    setOpen(false);
                  }}
                >
                  <md-icon slot="icon">delete</md-icon>
                  Clear all
                </md-text-button>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
