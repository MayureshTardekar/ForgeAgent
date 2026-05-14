import { CSSProperties, ReactNode, useMemo } from 'react';
import { getThemeConfig, type WidgetTheme } from './widget-themes';
import './widget-effects.css';

interface ThemedChatWidgetProps {
  theme?: WidgetTheme | string | null;
  children: ReactNode;
  isOpen: boolean;
  onClose?: () => void;
}

/**
 * Wraps the chat widget with theme CSS variables + effect classes.
 * For the "overlay" theme, renders a full-screen backdrop.
 */
export function ThemedChatWidget({ theme, children, isOpen, onClose }: ThemedChatWidgetProps) {
  const config = useMemo(() => getThemeConfig(theme), [theme]);

  const style: CSSProperties = {
    ...config.vars as any,
    fontFamily: config.fontFamily || undefined,
    background: 'var(--wt-body-bg)',
    border: '1px solid var(--wt-border, transparent)',
    borderRadius: `var(--wt-radius)`,
    boxShadow: 'var(--wt-shadow, 0 25px 50px -12px rgba(0, 0, 0, 0.25))',
  };

  if (!isOpen) return null;

  // ── Overlay / Fullscreen layout ──
  if (config.layout === 'fullscreen') {
    return (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
        onClick={(e) => { if (e.target === e.currentTarget) onClose?.(); }}
      >
        <div
          className={`w-full max-w-lg h-[80vh] flex flex-col overflow-hidden ${config.effectClass}`}
          style={style}
        >
          {children}
        </div>
      </div>
    );
  }

  // ── Floating layout (all other themes) ──
  return (
    <div
      className={`fixed bottom-4 right-4 w-[380px] h-[600px] flex flex-col z-50 animate-in slide-in-from-bottom-5 duration-300 overflow-hidden ${config.effectClass}`}
      style={style}
    >
      {children}
    </div>
  );
}
