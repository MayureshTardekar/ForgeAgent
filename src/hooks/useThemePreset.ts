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
      background: '44 35% 93%',
      foreground: '210 15% 5%',
      card: '45 43% 97%',
      cardForeground: '210 15% 5%',
      popover: '45 43% 98%',
      popoverForeground: '210 15% 5%',
      primary: '74 100% 70%',
      primaryForeground: '210 15% 5%',
      secondary: '43 25% 89%',
      secondaryForeground: '210 15% 9%',
      muted: '43 23% 89%',
      mutedForeground: '75 3% 40%',
      accent: '74 100% 70%',
      accentForeground: '210 15% 5%',
      destructive: '0 84.2% 60.2%',
      destructiveForeground: '210 40% 98%',
      border: '43 17% 82%',
      input: '43 17% 79%',
      ring: '74 100% 58%',
      sidebarBackground: '210 15% 5%',
      sidebarForeground: '44 35% 93%',
      sidebarPrimary: '74 100% 70%',
      sidebarPrimaryForeground: '210 15% 5%',
      sidebarAccent: '200 12% 11%',
      sidebarAccentForeground: '44 35% 93%',
      sidebarBorder: '200 10% 14%',
    },
    dark: {
      background: '210 15% 5%',
      foreground: '44 35% 93%',
      card: '200 13% 9%',
      cardForeground: '44 35% 93%',
      popover: '200 13% 8%',
      popoverForeground: '44 35% 93%',
      primary: '74 100% 70%',
      primaryForeground: '210 15% 5%',
      secondary: '200 12% 13%',
      secondaryForeground: '44 35% 93%',
      muted: '200 11% 13%',
      mutedForeground: '50 8% 62%',
      accent: '74 100% 70%',
      accentForeground: '210 15% 5%',
      destructive: '0 62.8% 30.6%',
      destructiveForeground: '210 40% 98%',
      border: '200 10% 16%',
      input: '200 10% 18%',
      ring: '74 100% 58%',
      sidebarBackground: '210 15% 5%',
      sidebarForeground: '44 35% 93%',
      sidebarPrimary: '74 100% 70%',
      sidebarPrimaryForeground: '210 15% 5%',
      sidebarAccent: '200 12% 11%',
      sidebarAccentForeground: '44 35% 93%',
      sidebarBorder: '200 10% 14%',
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
  default: { name: 'Default', description: 'Clean and professional' },
  neon: { name: 'Neon Gaming', description: 'Purple/Pink neon glow' },
  forest: { name: 'Forest', description: 'Deep greens, natural tones' },
  sunset: { name: 'Sunset', description: 'Warm orange and pink' },
};
