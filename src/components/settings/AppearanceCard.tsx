import { useThemePreset, type ThemePresetId } from '@/hooks/useThemePreset';
import { useTheme } from 'next-themes';

interface ThemeOption {
  id: ThemePresetId;
  name: string;
  description: string;
  lightColors: { bg: string; primary: string; accent: string };
  darkColors: { bg: string; primary: string; accent: string };
}

const themeOptions: ThemeOption[] = [
  {
    id: 'default',
    name: 'Forge',
    description: 'Warm canvas with electric lime',
    lightColors: { bg: '#f4f1e8', primary: '#dfff68', accent: '#0b0d0f' },
    darkColors: { bg: '#0b0d0f', primary: '#dfff68', accent: '#f4f1e8' },
  },
  {
    id: 'neon',
    name: 'Neon Gaming',
    description: 'Purple/Pink neon glow',
    lightColors: { bg: '#faf5ff', primary: '#8b5cf6', accent: '#ec4899' },
    darkColors: { bg: '#0f0a1a', primary: '#a855f7', accent: '#f472b6' },
  },
  {
    id: 'forest',
    name: 'Forest',
    description: 'Deep greens, natural tones',
    lightColors: { bg: '#f0fdf4', primary: '#166534', accent: '#a16207' },
    darkColors: { bg: '#0a1f0a', primary: '#22c55e', accent: '#ca8a04' },
  },
  {
    id: 'sunset',
    name: 'Sunset',
    description: 'Warm orange and pink',
    lightColors: { bg: '#fff7ed', primary: '#f97316', accent: '#f43f5e' },
    darkColors: { bg: '#1a0a0a', primary: '#fb923c', accent: '#fb7185' },
  },
];

const MODE_OPTIONS = [
  { id: 'light', label: 'Light', icon: 'light_mode' },
  { id: 'dark', label: 'Dark', icon: 'dark_mode' },
  { id: 'system', label: 'Auto', icon: 'contrast' },
] as const;

export function AppearanceCard() {
  const { theme, resolvedTheme, setTheme } = useTheme();
  const { preset, setPreset } = useThemePreset();
  const isDark = resolvedTheme === 'dark';

  return (
    <section className="md-card">
      <div className="md-card__header">
        <div>
          <h2 className="md-typescale-title-medium m-0">Appearance</h2>
          <p className="md-typescale-body-medium m-0 mt-1" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
            Choose your preferred theme and style
          </p>
        </div>
      </div>
      <div className="md-card__body md-stack">
        <div>
          <p className="md-typescale-label-large m-0 mb-2">Mode</p>
          <div className="flex flex-wrap gap-2">
            {MODE_OPTIONS.map((mode) => {
              const active = theme === mode.id;
              if (active) {
                return (
                  <md-filled-button
                    key={mode.id}
                    type="button"
                    onClick={() => setTheme(mode.id)}
                    style={{ flex: '1 1 6rem' }}
                  >
                    <md-icon slot="icon">{mode.icon}</md-icon>
                    {mode.label}
                  </md-filled-button>
                );
              }
              return (
                <md-outlined-button
                  key={mode.id}
                  type="button"
                  onClick={() => setTheme(mode.id)}
                  style={{ flex: '1 1 6rem' }}
                >
                  <md-icon slot="icon">{mode.icon}</md-icon>
                  {mode.label}
                </md-outlined-button>
              );
            })}
          </div>
        </div>

        <div>
          <p className="md-typescale-label-large m-0 mb-2">Theme preset</p>
          <div className="grid gap-2 sm:grid-cols-2">
            {themeOptions.map((option) => {
              const colors = isDark ? option.darkColors : option.lightColors;
              const selected = preset === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setPreset(option.id)}
                  className="flex items-center gap-3 rounded-xl p-3 text-left transition-colors"
                  style={{
                    background: selected
                      ? 'var(--md-sys-color-secondary-container)'
                      : 'var(--md-sys-color-surface-container)',
                    color: selected
                      ? 'var(--md-sys-color-on-secondary-container)'
                      : 'var(--md-sys-color-on-surface)',
                    boxShadow: selected
                      ? 'inset 0 0 0 2px var(--md-sys-color-primary)'
                      : 'inset 0 0 0 1px var(--md-sys-color-outline-variant)',
                    cursor: 'pointer',
                    border: 0,
                    font: 'inherit',
                  }}
                  aria-pressed={selected}
                >
                  <div
                    className="flex h-10 w-12 shrink-0 items-center justify-center gap-1 rounded-lg"
                    style={{ backgroundColor: colors.bg }}
                    aria-hidden
                  >
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: colors.primary }}
                    />
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: colors.accent }}
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="md-typescale-title-small">{option.name}</div>
                    <p className="md-typescale-body-small m-0 opacity-80">{option.description}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
