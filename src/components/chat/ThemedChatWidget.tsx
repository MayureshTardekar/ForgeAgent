import type { CSSProperties, MouseEvent as ReactMouseEvent, ReactNode } from 'react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { getThemeConfig, type WidgetTheme } from './widget-themes';
import './widget-effects.css';

interface ThemedChatWidgetProps {
  theme?: WidgetTheme | string | null;
  children: ReactNode;
  isOpen: boolean;
  onClose?: () => void;
  sizeStorageKey?: string;
  contained?: boolean;
}

const DEFAULT_FLOATING_SIZE = { width: 380, height: 600 };
const MIN_FLOATING_SIZE = { width: 320, height: 420 };
const MAX_FLOATING_SIZE = { width: 720, height: 820 };

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

function readStoredSize(sizeStorageKey?: string) {
  if (!sizeStorageKey || typeof window === 'undefined') return DEFAULT_FLOATING_SIZE;

  try {
    const stored = window.localStorage.getItem(sizeStorageKey);
    if (!stored) return DEFAULT_FLOATING_SIZE;

    const parsed = JSON.parse(stored);
    const maxWidth = Math.min(MAX_FLOATING_SIZE.width, window.innerWidth - 32);
    const maxHeight = Math.min(MAX_FLOATING_SIZE.height, window.innerHeight - 96);

    return {
      width: clamp(Number(parsed.width) || DEFAULT_FLOATING_SIZE.width, MIN_FLOATING_SIZE.width, maxWidth),
      height: clamp(Number(parsed.height) || DEFAULT_FLOATING_SIZE.height, MIN_FLOATING_SIZE.height, maxHeight),
    };
  } catch {
    return DEFAULT_FLOATING_SIZE;
  }
}

/**
 * Wraps the chat widget with theme CSS variables + effect classes.
 * For the "overlay" theme, renders a full-screen backdrop.
 */
export function ThemedChatWidget({ theme, children, isOpen, onClose, sizeStorageKey, contained = false }: ThemedChatWidgetProps) {
  const config = useMemo(() => getThemeConfig(theme), [theme]);
  const [floatingSize, setFloatingSize] = useState(() => readStoredSize(sizeStorageKey));
  const [isResizeActive, setIsResizeActive] = useState(false);
  const resizeRef = useRef<{
    startX: number;
    startY: number;
    width: number;
    height: number;
  } | null>(null);

  const style: CSSProperties = {
    ...config.vars as any,
    fontFamily: config.fontFamily || undefined,
    background: 'var(--wt-body-bg)',
    border: '1px solid var(--wt-border, transparent)',
    borderRadius: `var(--wt-radius)`,
    boxShadow: 'var(--wt-shadow, 0 25px 50px -12px rgba(0, 0, 0, 0.25))',
  };

  useEffect(() => {
    setFloatingSize(readStoredSize(sizeStorageKey));
  }, [sizeStorageKey]);

  useEffect(() => {
    if (!sizeStorageKey || typeof window === 'undefined') return;
    window.localStorage.setItem(sizeStorageKey, JSON.stringify(floatingSize));
  }, [floatingSize, sizeStorageKey]);

  useEffect(() => {
    const handleResizeMove = (event: MouseEvent) => {
      if (!resizeRef.current) return;

      const maxWidth = Math.min(MAX_FLOATING_SIZE.width, window.innerWidth - 32);
      const maxHeight = Math.min(MAX_FLOATING_SIZE.height, window.innerHeight - 96);
      const dx = event.clientX - resizeRef.current.startX;
      const dy = event.clientY - resizeRef.current.startY;

      setFloatingSize({
        width: clamp(resizeRef.current.width - dx, MIN_FLOATING_SIZE.width, maxWidth),
        height: clamp(resizeRef.current.height - dy, MIN_FLOATING_SIZE.height, maxHeight),
      });
    };

    const stopResize = () => {
      resizeRef.current = null;
      setIsResizeActive(false);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    };

    window.addEventListener('mousemove', handleResizeMove);
    window.addEventListener('mouseup', stopResize);

    return () => {
      window.removeEventListener('mousemove', handleResizeMove);
      window.removeEventListener('mouseup', stopResize);
      stopResize();
    };
  }, []);

  const startResize = (event: ReactMouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    event.stopPropagation();
    resizeRef.current = {
      startX: event.clientX,
      startY: event.clientY,
      width: floatingSize.width,
      height: floatingSize.height,
    };
    setIsResizeActive(true);
    document.body.style.cursor = 'nwse-resize';
    document.body.style.userSelect = 'none';
  };

  if (!isOpen) return null;

  // ── Overlay / Fullscreen layout ──
  if (config.layout === 'fullscreen') {
    return (
      <div
        className={`${contained ? 'absolute' : 'fixed'} inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm`}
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
      className={`${contained ? 'absolute' : 'fixed'} bottom-4 right-4 flex flex-col z-50 animate-in slide-in-from-bottom-5 duration-300 overflow-hidden ${config.effectClass}`}
      style={{
        ...style,
        width: floatingSize.width,
        height: floatingSize.height,
        maxWidth: contained ? 'calc(100% - 2rem)' : 'calc(100vw - 2rem)',
        maxHeight: contained ? 'calc(100% - 2rem)' : 'calc(100vh - 2rem)',
      }}
    >
      {!contained && (
        <button
          type="button"
          className={`forgeagent-resize-grip${isResizeActive ? ' is-resizing' : ''}`}
          aria-label="Resize chat window"
          title="Drag to resize"
          onMouseDown={startResize}
        />
      )}
      {children}
    </div>
  );
}
