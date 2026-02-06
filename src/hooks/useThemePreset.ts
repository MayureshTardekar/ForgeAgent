import { useEffect, useState } from 'react';

export type ThemePresetId = 'default' | 'cyber' | 'ocean';

interface ThemeColors {
  primary: string;
  primaryForeground: string;
  accent: string;
  accentForeground: string;
}

const themePresetColors: Record<ThemePresetId, { light: ThemeColors; dark: ThemeColors }> = {
  default: {
    light: {
      primary: '222.2 47.4% 11.2%',
      primaryForeground: '210 40% 98%',
      accent: '210 40% 96.1%',
      accentForeground: '222.2 47.4% 11.2%',
    },
    dark: {
      primary: '210 40% 98%',
      primaryForeground: '222.2 47.4% 11.2%',
      accent: '217.2 32.6% 17.5%',
      accentForeground: '210 40% 98%',
    },
  },
  cyber: {
    light: {
      primary: '280 100% 50%',
      primaryForeground: '0 0% 100%',
      accent: '180 100% 40%',
      accentForeground: '0 0% 100%',
    },
    dark: {
      primary: '280 100% 65%',
      primaryForeground: '0 0% 0%',
      accent: '180 100% 50%',
      accentForeground: '0 0% 0%',
    },
  },
  ocean: {
    light: {
      primary: '200 80% 40%',
      primaryForeground: '0 0% 100%',
      accent: '190 60% 50%',
      accentForeground: '0 0% 100%',
    },
    dark: {
      primary: '200 80% 60%',
      primaryForeground: '0 0% 0%',
      accent: '190 60% 40%',
      accentForeground: '0 0% 100%',
    },
  },
};

const STORAGE_KEY = 'agentforge-theme-preset';

export function useThemePreset() {
  const [preset, setPresetState] = useState<ThemePresetId>(() => {
    if (typeof window !== 'undefined') {
      return (localStorage.getItem(STORAGE_KEY) as ThemePresetId) || 'default';
    }
    return 'default';
  });

  const applyPreset = (presetId: ThemePresetId, isDark: boolean) => {
    const colors = themePresetColors[presetId][isDark ? 'dark' : 'light'];
    const root = document.documentElement;

    root.style.setProperty('--primary', colors.primary);
    root.style.setProperty('--primary-foreground', colors.primaryForeground);
    root.style.setProperty('--accent', colors.accent);
    root.style.setProperty('--accent-foreground', colors.accentForeground);
  };

  const setPreset = (presetId: ThemePresetId) => {
    setPresetState(presetId);
    localStorage.setItem(STORAGE_KEY, presetId);
    
    // Detect current dark mode
    const isDark = document.documentElement.classList.contains('dark');
    applyPreset(presetId, isDark);
  };

  // Apply preset on mount and when dark mode changes
  useEffect(() => {
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (mutation.attributeName === 'class') {
          const isDark = document.documentElement.classList.contains('dark');
          applyPreset(preset, isDark);
        }
      });
    });

    observer.observe(document.documentElement, { attributes: true });

    // Initial apply
    const isDark = document.documentElement.classList.contains('dark');
    applyPreset(preset, isDark);

    return () => observer.disconnect();
  }, [preset]);

  return { preset, setPreset };
}
