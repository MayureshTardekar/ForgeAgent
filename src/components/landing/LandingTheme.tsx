import { createContext, type ReactNode, useContext, useEffect, useRef, useState } from 'react';
import { ForgeIcon } from './ForgeIcon';

type LandingThemeName = 'light' | 'dark';

type LandingThemeContextValue = {
  theme: LandingThemeName;
  toggleTheme: () => void;
};

const STORAGE_KEY = 'forgeagent-landing-theme';
const LandingThemeContext = createContext<LandingThemeContextValue | null>(null);

function resolveInitialTheme(): LandingThemeName {
  if (typeof window === 'undefined') return 'light';

  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored === 'light' || stored === 'dark') return stored;
  } catch {
    // Storage can be unavailable in privacy-focused browser modes.
  }

  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function LandingTheme({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<LandingThemeName>(resolveInitialTheme);
  const [transitioning, setTransitioning] = useState(false);
  const transitionTimer = useRef<number>();

  useEffect(() => {
    const media = window.matchMedia?.('(prefers-color-scheme: dark)');
    if (!media) return undefined;

    const followSystem = (event: MediaQueryListEvent) => {
      try {
        if (window.localStorage.getItem(STORAGE_KEY)) return;
      } catch {
        // Continue with the system preference when storage is unavailable.
      }
      setTheme(event.matches ? 'dark' : 'light');
    };

    media.addEventListener?.('change', followSystem);
    return () => media.removeEventListener?.('change', followSystem);
  }, []);

  useEffect(() => () => {
    if (transitionTimer.current) window.clearTimeout(transitionTimer.current);
  }, []);

  useEffect(() => {
    const themeMeta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (!themeMeta) return undefined;
    const previousColor = themeMeta.content;
    themeMeta.content = theme === 'dark' ? '#0e110f' : '#f1f0e9';
    return () => {
      themeMeta.content = previousColor;
    };
  }, [theme]);

  const toggleTheme = () => {
    if (transitionTimer.current) window.clearTimeout(transitionTimer.current);
    setTransitioning(true);
    setTheme((current) => {
      const next = current === 'light' ? 'dark' : 'light';
      try {
        window.localStorage.setItem(STORAGE_KEY, next);
      } catch {
        // The selected theme still applies for the current visit.
      }
      return next;
    });
    transitionTimer.current = window.setTimeout(() => setTransitioning(false), 560);
  };

  return (
    <LandingThemeContext.Provider value={{ theme, toggleTheme }}>
      <div
        className={`forge-landing${transitioning ? ' is-theme-changing' : ''}`}
        data-forge-theme={theme}
      >
        <span className="forge-theme-scan" aria-hidden="true" />
        {children}
      </div>
    </LandingThemeContext.Provider>
  );
}

export function ThemeToggle({ compact = false }: { compact?: boolean }) {
  const context = useContext(LandingThemeContext);
  if (!context) return null;

  const nextTheme = context.theme === 'light' ? 'dark' : 'light';

  return (
    <button
      className={`forge-theme-toggle${compact ? ' forge-theme-toggle--compact' : ''}`}
      type="button"
      onClick={context.toggleTheme}
      aria-label={`Use ${nextTheme} theme`}
      title={`Use ${nextTheme} theme`}
    >
      <span aria-hidden="true"><ForgeIcon name={context.theme === 'light' ? 'sun' : 'moon'} /></span>
      {!compact && <span>{context.theme === 'light' ? 'Light' : 'Dark'}</span>}
      <i aria-hidden="true" />
    </button>
  );
}
