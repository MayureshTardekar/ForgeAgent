import { useEffect, useState } from 'react';

export type ThemePresetId = 'default' | 'cyber' | 'bold';

interface ThemeConfig {
  // Base colors (HSL values without hsl())
  background: string;
  foreground: string;
  card: string;
  cardForeground: string;
  popover: string;
  popoverForeground: string;
  primary: string;
  primaryForeground: string;
  secondary: string;
  secondaryForeground: string;
  muted: string;
  mutedForeground: string;
  accent: string;
  accentForeground: string;
  destructive: string;
  destructiveForeground: string;
  border: string;
  input: string;
  ring: string;
  // Sidebar
  sidebarBackground: string;
  sidebarForeground: string;
  sidebarPrimary: string;
  sidebarPrimaryForeground: string;
  sidebarAccent: string;
  sidebarAccentForeground: string;
  sidebarBorder: string;
}

// Theme presets with full color schemes
const themePresets: Record<ThemePresetId, { light: ThemeConfig; dark: ThemeConfig }> = {
  default: {
    light: {
      background: '0 0% 100%',
      foreground: '222.2 84% 4.9%',
      card: '0 0% 100%',
      cardForeground: '222.2 84% 4.9%',
      popover: '0 0% 100%',
      popoverForeground: '222.2 84% 4.9%',
      primary: '222.2 47.4% 11.2%',
      primaryForeground: '210 40% 98%',
      secondary: '210 40% 96.1%',
      secondaryForeground: '222.2 47.4% 11.2%',
      muted: '210 40% 96.1%',
      mutedForeground: '215.4 16.3% 46.9%',
      accent: '210 40% 96.1%',
      accentForeground: '222.2 47.4% 11.2%',
      destructive: '0 84.2% 60.2%',
      destructiveForeground: '210 40% 98%',
      border: '214.3 31.8% 91.4%',
      input: '214.3 31.8% 91.4%',
      ring: '222.2 84% 4.9%',
      sidebarBackground: '0 0% 98%',
      sidebarForeground: '240 5.3% 26.1%',
      sidebarPrimary: '240 5.9% 10%',
      sidebarPrimaryForeground: '0 0% 98%',
      sidebarAccent: '240 4.8% 95.9%',
      sidebarAccentForeground: '240 5.9% 10%',
      sidebarBorder: '220 13% 91%',
    },
    dark: {
      background: '222.2 84% 4.9%',
      foreground: '210 40% 98%',
      card: '222.2 84% 4.9%',
      cardForeground: '210 40% 98%',
      popover: '222.2 84% 4.9%',
      popoverForeground: '210 40% 98%',
      primary: '210 40% 98%',
      primaryForeground: '222.2 47.4% 11.2%',
      secondary: '217.2 32.6% 17.5%',
      secondaryForeground: '210 40% 98%',
      muted: '217.2 32.6% 17.5%',
      mutedForeground: '215 20.2% 65.1%',
      accent: '217.2 32.6% 17.5%',
      accentForeground: '210 40% 98%',
      destructive: '0 62.8% 30.6%',
      destructiveForeground: '210 40% 98%',
      border: '217.2 32.6% 17.5%',
      input: '217.2 32.6% 17.5%',
      ring: '212.7 26.8% 83.9%',
      sidebarBackground: '240 5.9% 10%',
      sidebarForeground: '240 4.8% 95.9%',
      sidebarPrimary: '224.3 76.3% 48%',
      sidebarPrimaryForeground: '0 0% 100%',
      sidebarAccent: '240 3.7% 15.9%',
      sidebarAccentForeground: '240 4.8% 95.9%',
      sidebarBorder: '240 3.7% 15.9%',
    },
  },
  cyber: {
    light: {
      background: '180 30% 96%',
      foreground: '180 50% 10%',
      card: '0 0% 100%',
      cardForeground: '180 50% 10%',
      popover: '0 0% 100%',
      popoverForeground: '180 50% 10%',
      primary: '172 66% 40%',
      primaryForeground: '0 0% 100%',
      secondary: '180 20% 90%',
      secondaryForeground: '180 50% 10%',
      muted: '180 15% 92%',
      mutedForeground: '180 10% 45%',
      accent: '172 80% 45%',
      accentForeground: '0 0% 100%',
      destructive: '0 84.2% 60.2%',
      destructiveForeground: '210 40% 98%',
      border: '180 20% 85%',
      input: '180 20% 85%',
      ring: '172 66% 40%',
      sidebarBackground: '180 25% 97%',
      sidebarForeground: '180 50% 15%',
      sidebarPrimary: '172 66% 40%',
      sidebarPrimaryForeground: '0 0% 100%',
      sidebarAccent: '180 20% 92%',
      sidebarAccentForeground: '180 50% 10%',
      sidebarBorder: '180 15% 88%',
    },
    dark: {
      background: '180 40% 8%',
      foreground: '172 50% 90%',
      card: '180 35% 12%',
      cardForeground: '172 50% 95%',
      popover: '180 35% 10%',
      popoverForeground: '172 50% 95%',
      primary: '172 80% 50%',
      primaryForeground: '180 50% 5%',
      secondary: '180 30% 18%',
      secondaryForeground: '172 50% 90%',
      muted: '180 25% 15%',
      mutedForeground: '172 20% 60%',
      accent: '172 100% 45%',
      accentForeground: '180 50% 5%',
      destructive: '0 62.8% 40%',
      destructiveForeground: '0 0% 100%',
      border: '180 30% 20%',
      input: '180 30% 20%',
      ring: '172 80% 50%',
      sidebarBackground: '180 45% 6%',
      sidebarForeground: '172 50% 90%',
      sidebarPrimary: '172 80% 50%',
      sidebarPrimaryForeground: '180 50% 5%',
      sidebarAccent: '180 30% 15%',
      sidebarAccentForeground: '172 50% 90%',
      sidebarBorder: '180 30% 18%',
    },
  },
  bold: {
    light: {
      background: '30 30% 98%',
      foreground: '20 50% 10%',
      card: '0 0% 100%',
      cardForeground: '20 50% 10%',
      popover: '0 0% 100%',
      popoverForeground: '20 50% 10%',
      primary: '25 95% 53%',
      primaryForeground: '0 0% 100%',
      secondary: '30 20% 92%',
      secondaryForeground: '20 50% 10%',
      muted: '30 15% 94%',
      mutedForeground: '20 10% 45%',
      accent: '35 100% 50%',
      accentForeground: '20 50% 10%',
      destructive: '0 84.2% 60.2%',
      destructiveForeground: '210 40% 98%',
      border: '30 20% 88%',
      input: '30 20% 88%',
      ring: '25 95% 53%',
      sidebarBackground: '30 25% 97%',
      sidebarForeground: '20 50% 15%',
      sidebarPrimary: '25 95% 53%',
      sidebarPrimaryForeground: '0 0% 100%',
      sidebarAccent: '30 20% 94%',
      sidebarAccentForeground: '20 50% 10%',
      sidebarBorder: '30 15% 90%',
    },
    dark: {
      background: '20 30% 8%',
      foreground: '30 30% 95%',
      card: '20 25% 12%',
      cardForeground: '30 30% 95%',
      popover: '20 25% 10%',
      popoverForeground: '30 30% 95%',
      primary: '25 95% 55%',
      primaryForeground: '20 50% 5%',
      secondary: '20 20% 18%',
      secondaryForeground: '30 30% 95%',
      muted: '20 15% 15%',
      mutedForeground: '30 15% 55%',
      accent: '35 100% 50%',
      accentForeground: '20 50% 5%',
      destructive: '0 62.8% 40%',
      destructiveForeground: '0 0% 100%',
      border: '20 20% 20%',
      input: '20 20% 20%',
      ring: '25 95% 55%',
      sidebarBackground: '20 35% 6%',
      sidebarForeground: '30 30% 95%',
      sidebarPrimary: '25 95% 55%',
      sidebarPrimaryForeground: '20 50% 5%',
      sidebarAccent: '20 20% 15%',
      sidebarAccentForeground: '30 30% 95%',
      sidebarBorder: '20 20% 18%',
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
    const config = themePresets[presetId][isDark ? 'dark' : 'light'];
    const root = document.documentElement;

    // Apply all CSS variables
    root.style.setProperty('--background', config.background);
    root.style.setProperty('--foreground', config.foreground);
    root.style.setProperty('--card', config.card);
    root.style.setProperty('--card-foreground', config.cardForeground);
    root.style.setProperty('--popover', config.popover);
    root.style.setProperty('--popover-foreground', config.popoverForeground);
    root.style.setProperty('--primary', config.primary);
    root.style.setProperty('--primary-foreground', config.primaryForeground);
    root.style.setProperty('--secondary', config.secondary);
    root.style.setProperty('--secondary-foreground', config.secondaryForeground);
    root.style.setProperty('--muted', config.muted);
    root.style.setProperty('--muted-foreground', config.mutedForeground);
    root.style.setProperty('--accent', config.accent);
    root.style.setProperty('--accent-foreground', config.accentForeground);
    root.style.setProperty('--destructive', config.destructive);
    root.style.setProperty('--destructive-foreground', config.destructiveForeground);
    root.style.setProperty('--border', config.border);
    root.style.setProperty('--input', config.input);
    root.style.setProperty('--ring', config.ring);
    root.style.setProperty('--sidebar-background', config.sidebarBackground);
    root.style.setProperty('--sidebar-foreground', config.sidebarForeground);
    root.style.setProperty('--sidebar-primary', config.sidebarPrimary);
    root.style.setProperty('--sidebar-primary-foreground', config.sidebarPrimaryForeground);
    root.style.setProperty('--sidebar-accent', config.sidebarAccent);
    root.style.setProperty('--sidebar-accent-foreground', config.sidebarAccentForeground);
    root.style.setProperty('--sidebar-border', config.sidebarBorder);
  };

  const setPreset = (presetId: ThemePresetId) => {
    setPresetState(presetId);
    localStorage.setItem(STORAGE_KEY, presetId);
    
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

export const themePresetInfo: Record<ThemePresetId, { name: string; description: string }> = {
  default: { name: 'Default', description: 'Clean and professional' },
  cyber: { name: 'Dark Cyber', description: 'Teal accents, futuristic' },
  bold: { name: 'Bold Geometric', description: 'Warm orange accents' },
};
