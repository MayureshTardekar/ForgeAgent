import { useEffect, useState } from 'react';

export type ThemePresetId = 'default' | 'neon' | 'forest' | 'sunset';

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
      background: '210 20% 98%',
      foreground: '216 13% 13%',
      card: '0 0% 100%',
      cardForeground: '216 13% 13%',
      popover: '0 0% 100%',
      popoverForeground: '216 13% 13%',
      primary: '214 80% 48%',
      primaryForeground: '0 0% 100%',
      secondary: '220 12% 95%',
      secondaryForeground: '212 14% 20%',
      muted: '220 13% 95%',
      mutedForeground: '218 16% 45%',
      accent: '214 100% 96%',
      accentForeground: '215 89% 41%',
      destructive: '4 64% 48%',
      destructiveForeground: '0 0% 100%',
      border: '220 13% 89%',
      input: '220 13% 82%',
      ring: '214 80% 48%',
      sidebarBackground: '0 0% 100%',
      sidebarForeground: '216 13% 13%',
      sidebarPrimary: '214 80% 48%',
      sidebarPrimaryForeground: '0 0% 100%',
      sidebarAccent: '214 100% 96%',
      sidebarAccentForeground: '215 89% 41%',
      sidebarBorder: '220 13% 89%',
    },
    dark: {
      background: '210 11% 7%',
      foreground: '210 20% 82%',
      card: '216 13% 13%',
      cardForeground: '210 20% 86%',
      popover: '210 13% 15%',
      popoverForeground: '210 20% 86%',
      primary: '216 100% 67%',
      primaryForeground: '212 51% 9%',
      secondary: '212 14% 20%',
      secondaryForeground: '210 20% 86%',
      muted: '210 13% 16%',
      mutedForeground: '212 16% 61%',
      accent: '214 72% 17%',
      accentForeground: '214 100% 82%',
      destructive: '4 72% 63%',
      destructiveForeground: '210 40% 98%',
      border: '212 14% 21%',
      input: '212 14% 29%',
      ring: '216 100% 67%',
      sidebarBackground: '206 14% 10%',
      sidebarForeground: '210 20% 82%',
      sidebarPrimary: '216 100% 67%',
      sidebarPrimaryForeground: '212 51% 9%',
      sidebarAccent: '210 13% 16%',
      sidebarAccentForeground: '214 100% 82%',
      sidebarBorder: '212 14% 21%',
    },
  },
  neon: {
    light: {
      background: '270 50% 98%',
      foreground: '270 50% 10%',
      card: '0 0% 100%',
      cardForeground: '270 50% 10%',
      popover: '0 0% 100%',
      popoverForeground: '270 50% 10%',
      primary: '262 83% 58%',
      primaryForeground: '0 0% 100%',
      secondary: '270 30% 92%',
      secondaryForeground: '270 50% 10%',
      muted: '270 20% 94%',
      mutedForeground: '270 10% 45%',
      accent: '330 81% 60%',
      accentForeground: '0 0% 100%',
      destructive: '0 84.2% 60.2%',
      destructiveForeground: '210 40% 98%',
      border: '270 25% 88%',
      input: '270 25% 88%',
      ring: '262 83% 58%',
      sidebarBackground: '270 40% 97%',
      sidebarForeground: '270 50% 15%',
      sidebarPrimary: '262 83% 58%',
      sidebarPrimaryForeground: '0 0% 100%',
      sidebarAccent: '270 25% 92%',
      sidebarAccentForeground: '270 50% 10%',
      sidebarBorder: '270 20% 90%',
    },
    dark: {
      background: '270 60% 5%',
      foreground: '270 30% 95%',
      card: '270 50% 8%',
      cardForeground: '270 30% 95%',
      popover: '270 50% 6%',
      popoverForeground: '270 30% 95%',
      primary: '270 91% 65%',
      primaryForeground: '270 60% 5%',
      secondary: '270 30% 15%',
      secondaryForeground: '270 30% 95%',
      muted: '270 25% 12%',
      mutedForeground: '270 15% 60%',
      accent: '330 85% 65%',
      accentForeground: '270 60% 5%',
      destructive: '0 62.8% 40%',
      destructiveForeground: '0 0% 100%',
      border: '270 30% 10%',
      input: '270 30% 10%',
      ring: '270 91% 65%',
      sidebarBackground: '270 65% 4%',
      sidebarForeground: '270 30% 95%',
      sidebarPrimary: '270 91% 65%',
      sidebarPrimaryForeground: '270 60% 5%',
      sidebarAccent: '270 30% 12%',
      sidebarAccentForeground: '270 30% 95%',
      sidebarBorder: '270 30% 8%',
    },
  },
  forest: {
    light: {
      background: '140 40% 97%',
      foreground: '140 50% 10%',
      card: '0 0% 100%',
      cardForeground: '140 50% 10%',
      popover: '0 0% 100%',
      popoverForeground: '140 50% 10%',
      primary: '142 76% 22%',
      primaryForeground: '0 0% 100%',
      secondary: '140 25% 90%',
      secondaryForeground: '140 50% 10%',
      muted: '140 20% 93%',
      mutedForeground: '140 10% 45%',
      accent: '45 93% 33%',
      accentForeground: '0 0% 100%',
      destructive: '0 84.2% 60.2%',
      destructiveForeground: '210 40% 98%',
      border: '140 20% 88%',
      input: '140 20% 88%',
      ring: '142 76% 22%',
      sidebarBackground: '140 35% 96%',
      sidebarForeground: '140 50% 15%',
      sidebarPrimary: '142 76% 22%',
      sidebarPrimaryForeground: '0 0% 100%',
      sidebarAccent: '140 20% 92%',
      sidebarAccentForeground: '140 50% 10%',
      sidebarBorder: '140 15% 90%',
    },
    dark: {
      background: '140 50% 4%',
      foreground: '140 20% 95%',
      card: '140 45% 7%',
      cardForeground: '140 20% 95%',
      popover: '140 45% 5%',
      popoverForeground: '140 20% 95%',
      primary: '142 71% 45%',
      primaryForeground: '140 50% 4%',
      secondary: '140 25% 14%',
      secondaryForeground: '140 20% 95%',
      muted: '140 20% 11%',
      mutedForeground: '140 12% 55%',
      accent: '45 92% 40%',
      accentForeground: '140 50% 4%',
      destructive: '0 62.8% 40%',
      destructiveForeground: '0 0% 100%',
      border: '140 30% 8%',
      input: '140 30% 8%',
      ring: '142 71% 45%',
      sidebarBackground: '140 55% 3%',
      sidebarForeground: '140 20% 95%',
      sidebarPrimary: '142 71% 45%',
      sidebarPrimaryForeground: '140 50% 4%',
      sidebarAccent: '140 25% 11%',
      sidebarAccentForeground: '140 20% 95%',
      sidebarBorder: '140 30% 6%',
    },
  },
  sunset: {
    light: {
      background: '30 50% 98%',
      foreground: '20 50% 10%',
      card: '0 0% 100%',
      cardForeground: '20 50% 10%',
      popover: '0 0% 100%',
      popoverForeground: '20 50% 10%',
      primary: '25 95% 53%',
      primaryForeground: '0 0% 100%',
      secondary: '30 25% 92%',
      secondaryForeground: '20 50% 10%',
      muted: '30 20% 94%',
      mutedForeground: '20 10% 45%',
      accent: '350 89% 60%',
      accentForeground: '0 0% 100%',
      destructive: '0 84.2% 60.2%',
      destructiveForeground: '210 40% 98%',
      border: '30 25% 88%',
      input: '30 25% 88%',
      ring: '25 95% 53%',
      sidebarBackground: '30 40% 97%',
      sidebarForeground: '20 50% 15%',
      sidebarPrimary: '25 95% 53%',
      sidebarPrimaryForeground: '0 0% 100%',
      sidebarAccent: '30 25% 93%',
      sidebarAccentForeground: '20 50% 10%',
      sidebarBorder: '30 20% 90%',
    },
    dark: {
      background: '15 50% 5%',
      foreground: '30 25% 95%',
      card: '15 45% 8%',
      cardForeground: '30 25% 95%',
      popover: '15 45% 6%',
      popoverForeground: '30 25% 95%',
      primary: '25 95% 58%',
      primaryForeground: '15 50% 5%',
      secondary: '20 25% 15%',
      secondaryForeground: '30 25% 95%',
      muted: '20 20% 12%',
      mutedForeground: '30 15% 55%',
      accent: '350 90% 65%',
      accentForeground: '15 50% 5%',
      destructive: '0 62.8% 40%',
      destructiveForeground: '0 0% 100%',
      border: '20 30% 10%',
      input: '20 30% 10%',
      ring: '25 95% 58%',
      sidebarBackground: '15 55% 4%',
      sidebarForeground: '30 25% 95%',
      sidebarPrimary: '25 95% 58%',
      sidebarPrimaryForeground: '15 50% 5%',
      sidebarAccent: '20 25% 12%',
      sidebarAccentForeground: '30 25% 95%',
      sidebarBorder: '20 30% 8%',
    },
  },
};

const STORAGE_KEY = 'forgeagent-theme-preset';

export function useThemePreset() {
  const [preset, setPresetState] = useState<ThemePresetId>(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem(STORAGE_KEY);
      // Handle migration from old theme names or invalid values
      if (!stored || stored === 'cyber' || stored === 'bold') {
        return 'default';
      }
      if (['default', 'neon', 'forest', 'sunset'].includes(stored)) {
        return stored as ThemePresetId;
      }
      return 'default';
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
  default: { name: 'Rovo', description: 'Calm neutrals, one reserved brand blue' },
  neon: { name: 'Neon Gaming', description: 'Purple/Pink neon glow' },
  forest: { name: 'Forest', description: 'Deep greens, natural tones' },
  sunset: { name: 'Sunset', description: 'Warm orange and pink' },
};
