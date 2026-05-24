// ─── Widget Theme System ──────────────────────────────────────
// Each theme is a data-driven config object. Components read CSS custom
// properties injected on a wrapper div — no Tailwind specificity wars.

export const WIDGET_THEMES = [
  'classic', 'dark', 'glassmorphic', 'cyberpunk', 'neumorphic', 'brutalist',
  'minimal', 'synthwave', 'holographic', 'rounded', 'professional',
  'enterprise', 'marketplace', 'academy', 'concierge', 'overlay',
] as const;

export type WidgetTheme = typeof WIDGET_THEMES[number];

export interface WidgetThemeConfig {
  id: WidgetTheme;
  label: string;
  description: string;
  /** Layout variant — 'floating' (default) or 'fullscreen' for overlay */
  layout: 'floating' | 'fullscreen';
  /** CSS custom properties injected on the wrapper */
  vars: Record<string, string>;
  /** Extra CSS class on the widget root for special effects */
  effectClass: string;
  /** Font family override (loaded via CSS) */
  fontFamily?: string;
  /** Preview gradient for the theme picker card */
  previewGradient: string;
}

export const themeConfigs: Record<WidgetTheme, WidgetThemeConfig> = {
  // ── 1. Classic ──────────────────────────────────────────
  classic: {
    id: 'classic',
    label: 'Classic',
    description: 'Clean brand-colored header',
    layout: 'floating',
    vars: {
      '--wt-header-bg': 'hsl(222.2 47.4% 11.2%)',
      '--wt-header-text': 'hsl(210 40% 98%)',
      '--wt-body-bg': 'hsl(0 0% 100%)',
      '--wt-body-text': 'hsl(222.2 84% 4.9%)',
      '--wt-user-bubble': 'hsl(222.2 47.4% 11.2%)',
      '--wt-user-text': 'hsl(210 40% 98%)',
      '--wt-bot-bubble': 'hsl(210 40% 96.1%)',
      '--wt-bot-text': 'hsl(222.2 84% 4.9%)',
      '--wt-input-bg': 'hsl(0 0% 100%)',
      '--wt-input-border': 'hsl(214.3 31.8% 91.4%)',
      '--wt-radius': '0.75rem',
      '--wt-bubble-radius': '1rem',
    },
    effectClass: '',
    previewGradient: 'linear-gradient(135deg, hsl(222 47% 11%), hsl(210 40% 98%))',
  },

  // ── 2. Dark ─────────────────────────────────────────────
  dark: {
    id: 'dark',
    label: 'Dark',
    description: 'Dark surfaces, light text',
    layout: 'floating',
    vars: {
      '--wt-header-bg': 'hsl(0 0% 7%)',
      '--wt-header-text': 'hsl(0 0% 95%)',
      '--wt-body-bg': 'hsl(0 0% 10%)',
      '--wt-body-text': 'hsl(0 0% 90%)',
      '--wt-user-bubble': 'hsl(217 91% 60%)',
      '--wt-user-text': 'hsl(0 0% 100%)',
      '--wt-bot-bubble': 'hsl(0 0% 16%)',
      '--wt-bot-text': 'hsl(0 0% 90%)',
      '--wt-input-bg': 'hsl(0 0% 14%)',
      '--wt-input-border': 'hsl(0 0% 20%)',
      '--wt-radius': '0.75rem',
      '--wt-bubble-radius': '1rem',
    },
    effectClass: '',
    previewGradient: 'linear-gradient(135deg, hsl(0 0% 7%), hsl(217 91% 60%))',
  },

  // ── 3. Glassmorphic Aurora ──────────────────────────────
  glassmorphic: {
    id: 'glassmorphic',
    label: 'Glassmorphic Aurora',
    description: 'Frosted glass with color blobs',
    layout: 'floating',
    vars: {
      '--wt-header-bg': 'rgba(255,255,255,0.15)',
      '--wt-header-text': 'hsl(0 0% 100%)',
      '--wt-body-bg': 'rgba(255,255,255,0.08)',
      '--wt-body-text': 'hsl(0 0% 95%)',
      '--wt-user-bubble': 'rgba(139,92,246,0.5)',
      '--wt-user-text': 'hsl(0 0% 100%)',
      '--wt-bot-bubble': 'rgba(255,255,255,0.12)',
      '--wt-bot-text': 'hsl(0 0% 95%)',
      '--wt-input-bg': 'rgba(255,255,255,0.1)',
      '--wt-input-border': 'rgba(255,255,255,0.2)',
      '--wt-radius': '1.25rem',
      '--wt-bubble-radius': '1.25rem',
    },
    effectClass: 'wt-effect-aurora',
    previewGradient: 'linear-gradient(135deg, #a855f7, #6366f1, #06b6d4)',
  },

  // ── 4. Cyberpunk Terminal ───────────────────────────────
  cyberpunk: {
    id: 'cyberpunk',
    label: 'Cyberpunk Terminal',
    description: 'CRT scanlines, neon green/cyan',
    layout: 'floating',
    vars: {
      '--wt-header-bg': 'hsl(0 0% 4%)',
      '--wt-header-text': 'hsl(142 71% 45%)',
      '--wt-body-bg': 'hsl(0 0% 3%)',
      '--wt-body-text': 'hsl(142 71% 45%)',
      '--wt-user-bubble': 'hsl(180 100% 25%)',
      '--wt-user-text': 'hsl(0 0% 100%)',
      '--wt-bot-bubble': 'hsl(142 71% 10%)',
      '--wt-bot-text': 'hsl(142 71% 55%)',
      '--wt-input-bg': 'hsl(0 0% 5%)',
      '--wt-input-border': 'hsl(142 71% 25%)',
      '--wt-radius': '0px',
      '--wt-bubble-radius': '2px',
    },
    effectClass: 'wt-effect-crt',
    fontFamily: "'Courier New', monospace",
    previewGradient: 'linear-gradient(135deg, #000, #00ff41)',
  },

  // ── 5. Neumorphic Soft ──────────────────────────────────
  neumorphic: {
    id: 'neumorphic',
    label: 'Neumorphic Soft',
    description: 'Soft shadows, pastel tones',
    layout: 'floating',
    vars: {
      '--wt-header-bg': 'hsl(220 20% 92%)',
      '--wt-header-text': 'hsl(220 20% 30%)',
      '--wt-body-bg': 'hsl(220 20% 92%)',
      '--wt-body-text': 'hsl(220 20% 25%)',
      '--wt-user-bubble': 'hsl(220 20% 88%)',
      '--wt-user-text': 'hsl(220 20% 20%)',
      '--wt-bot-bubble': 'hsl(220 20% 88%)',
      '--wt-bot-text': 'hsl(220 20% 25%)',
      '--wt-input-bg': 'hsl(220 20% 92%)',
      '--wt-input-border': 'transparent',
      '--wt-radius': '1.5rem',
      '--wt-bubble-radius': '1rem',
    },
    effectClass: 'wt-effect-neumorph',
    previewGradient: 'linear-gradient(135deg, #e0e5ec, #d1d9e6)',
  },

  // ── 6. Brutalist Newspaper ──────────────────────────────
  brutalist: {
    id: 'brutalist',
    label: 'Brutalist Newspaper',
    description: 'Raw, thick borders, serif fonts',
    layout: 'floating',
    vars: {
      '--wt-header-bg': 'hsl(0 0% 100%)',
      '--wt-header-text': 'hsl(0 0% 0%)',
      '--wt-body-bg': 'hsl(48 100% 95%)',
      '--wt-body-text': 'hsl(0 0% 0%)',
      '--wt-user-bubble': 'hsl(0 0% 0%)',
      '--wt-user-text': 'hsl(0 0% 100%)',
      '--wt-bot-bubble': 'hsl(48 100% 70%)',
      '--wt-bot-text': 'hsl(0 0% 0%)',
      '--wt-input-bg': 'hsl(0 0% 100%)',
      '--wt-input-border': 'hsl(0 0% 0%)',
      '--wt-radius': '0px',
      '--wt-bubble-radius': '0px',
    },
    effectClass: 'wt-effect-brutalist',
    fontFamily: "'Georgia', 'Times New Roman', serif",
    previewGradient: 'linear-gradient(135deg, #fff, #fde68a, #000)',
  },

  // ── 7. Floating Minimal (Apple-style) ───────────────────
  minimal: {
    id: 'minimal',
    label: 'Floating Minimal',
    description: 'Apple-style clean, pill shapes',
    layout: 'floating',
    vars: {
      '--wt-header-bg': 'rgba(255,255,255,0.85)',
      '--wt-header-text': 'hsl(0 0% 15%)',
      '--wt-body-bg': 'rgba(255,255,255,0.75)',
      '--wt-body-text': 'hsl(0 0% 20%)',
      '--wt-user-bubble': 'hsl(217 91% 60%)',
      '--wt-user-text': 'hsl(0 0% 100%)',
      '--wt-bot-bubble': 'hsl(0 0% 95%)',
      '--wt-bot-text': 'hsl(0 0% 20%)',
      '--wt-input-bg': 'hsl(0 0% 97%)',
      '--wt-input-border': 'hsl(0 0% 90%)',
      '--wt-radius': '1.75rem',
      '--wt-bubble-radius': '1.5rem',
    },
    effectClass: 'wt-effect-minimal',
    previewGradient: 'linear-gradient(135deg, #f5f5f7, #e8e8ed)',
  },

  // ── 8. Retro Synthwave ──────────────────────────────────
  synthwave: {
    id: 'synthwave',
    label: 'Retro Synthwave',
    description: '80s neon magenta/cyan glow',
    layout: 'floating',
    vars: {
      '--wt-header-bg': 'hsl(270 50% 10%)',
      '--wt-header-text': 'hsl(300 100% 70%)',
      '--wt-body-bg': 'hsl(270 50% 6%)',
      '--wt-body-text': 'hsl(180 100% 70%)',
      '--wt-user-bubble': 'hsl(300 100% 40%)',
      '--wt-user-text': 'hsl(0 0% 100%)',
      '--wt-bot-bubble': 'hsl(270 50% 15%)',
      '--wt-bot-text': 'hsl(180 100% 70%)',
      '--wt-input-bg': 'hsl(270 50% 8%)',
      '--wt-input-border': 'hsl(300 100% 40%)',
      '--wt-radius': '0px',
      '--wt-bubble-radius': '4px',
    },
    effectClass: 'wt-effect-synthwave',
    fontFamily: "'Orbitron', 'Courier New', monospace",
    previewGradient: 'linear-gradient(135deg, #1a0528, #ff00ff, #00ffff)',
  },

  // ── 9. Holographic Depth ────────────────────────────────
  holographic: {
    id: 'holographic',
    label: 'Holographic Depth',
    description: 'Deep space, rainbow shimmer',
    layout: 'floating',
    vars: {
      '--wt-header-bg': 'hsl(230 50% 8%)',
      '--wt-header-text': 'hsl(0 0% 95%)',
      '--wt-body-bg': 'hsl(230 50% 5%)',
      '--wt-body-text': 'hsl(0 0% 90%)',
      '--wt-user-bubble': 'hsl(260 60% 50%)',
      '--wt-user-text': 'hsl(0 0% 100%)',
      '--wt-bot-bubble': 'hsl(230 50% 12%)',
      '--wt-bot-text': 'hsl(0 0% 90%)',
      '--wt-input-bg': 'hsl(230 50% 8%)',
      '--wt-input-border': 'hsl(260 60% 30%)',
      '--wt-radius': '1rem',
      '--wt-bubble-radius': '1rem',
    },
    effectClass: 'wt-effect-holographic',
    previewGradient: 'linear-gradient(135deg, #0a0a2e, #6366f1, #06b6d4, #a855f7)',
  },

  // ── 10. Rounded Bubble ──────────────────────────────────
  rounded: {
    id: 'rounded',
    label: 'Rounded Bubble',
    description: 'Extra-round, friendly feel',
    layout: 'floating',
    vars: {
      '--wt-header-bg': 'hsl(340 80% 55%)',
      '--wt-header-text': 'hsl(0 0% 100%)',
      '--wt-body-bg': 'hsl(0 0% 100%)',
      '--wt-body-text': 'hsl(0 0% 15%)',
      '--wt-user-bubble': 'hsl(340 80% 55%)',
      '--wt-user-text': 'hsl(0 0% 100%)',
      '--wt-bot-bubble': 'hsl(340 80% 95%)',
      '--wt-bot-text': 'hsl(0 0% 15%)',
      '--wt-input-bg': 'hsl(0 0% 98%)',
      '--wt-input-border': 'hsl(340 80% 85%)',
      '--wt-radius': '2rem',
      '--wt-bubble-radius': '1.75rem',
    },
    effectClass: '',
    previewGradient: 'linear-gradient(135deg, #ec4899, #f9a8d4)',
  },

  // ── 11. Professional ────────────────────────────────────
  professional: {
    id: 'professional',
    label: 'Professional',
    description: 'Corporate clean, serif accents',
    layout: 'floating',
    vars: {
      '--wt-header-bg': 'hsl(220 15% 20%)',
      '--wt-header-text': 'hsl(0 0% 95%)',
      '--wt-body-bg': 'hsl(0 0% 99%)',
      '--wt-body-text': 'hsl(220 15% 20%)',
      '--wt-user-bubble': 'hsl(220 15% 20%)',
      '--wt-user-text': 'hsl(0 0% 100%)',
      '--wt-bot-bubble': 'hsl(220 15% 95%)',
      '--wt-bot-text': 'hsl(220 15% 20%)',
      '--wt-input-bg': 'hsl(0 0% 100%)',
      '--wt-input-border': 'hsl(220 15% 85%)',
      '--wt-radius': '0.5rem',
      '--wt-bubble-radius': '0.5rem',
    },
    effectClass: '',
    fontFamily: "'Georgia', serif",
    previewGradient: 'linear-gradient(135deg, hsl(220 15% 20%), hsl(220 15% 95%))',
  },

  // Client-ready business themes
  enterprise: {
    id: 'enterprise',
    label: 'Enterprise Desk',
    description: 'Dense, trusted B2B support style',
    layout: 'floating',
    vars: {
      '--wt-header-bg': '#111827',
      '--wt-header-text': '#f9fafb',
      '--wt-body-bg': '#f8fafc',
      '--wt-body-text': '#111827',
      '--wt-user-bubble': '#2563eb',
      '--wt-user-text': '#ffffff',
      '--wt-bot-bubble': '#ffffff',
      '--wt-bot-text': '#111827',
      '--wt-input-bg': '#ffffff',
      '--wt-input-border': '#cbd5e1',
      '--wt-border': '#cbd5e1',
      '--wt-shadow': '0 24px 70px rgba(15, 23, 42, 0.25)',
      '--wt-radius': '0.5rem',
      '--wt-bubble-radius': '0.625rem',
    },
    effectClass: '',
    previewGradient: 'linear-gradient(135deg, #111827, #2563eb, #f8fafc)',
  },

  marketplace: {
    id: 'marketplace',
    label: 'Commerce Concierge',
    description: 'Retail assistant with warm CTA contrast',
    layout: 'floating',
    vars: {
      '--wt-header-bg': '#052e2b',
      '--wt-header-text': '#f7fee7',
      '--wt-body-bg': '#fffaf2',
      '--wt-body-text': '#1f2937',
      '--wt-user-bubble': '#d97706',
      '--wt-user-text': '#ffffff',
      '--wt-bot-bubble': '#ffffff',
      '--wt-bot-text': '#1f2937',
      '--wt-input-bg': '#fffdf8',
      '--wt-input-border': '#fed7aa',
      '--wt-border': '#fed7aa',
      '--wt-shadow': '0 22px 55px rgba(120, 53, 15, 0.22)',
      '--wt-radius': '0.75rem',
      '--wt-bubble-radius': '1rem',
    },
    effectClass: '',
    previewGradient: 'linear-gradient(135deg, #052e2b, #d97706, #fffaf2)',
  },

  academy: {
    id: 'academy',
    label: 'Learning Coach',
    description: 'Course, docs, and tutorial friendly',
    layout: 'floating',
    vars: {
      '--wt-header-bg': '#1e3a8a',
      '--wt-header-text': '#eff6ff',
      '--wt-body-bg': '#fbfdff',
      '--wt-body-text': '#172554',
      '--wt-user-bubble': '#7c3aed',
      '--wt-user-text': '#ffffff',
      '--wt-bot-bubble': '#eef6ff',
      '--wt-bot-text': '#172554',
      '--wt-input-bg': '#ffffff',
      '--wt-input-border': '#bfdbfe',
      '--wt-border': '#bfdbfe',
      '--wt-shadow': '0 24px 70px rgba(30, 58, 138, 0.22)',
      '--wt-radius': '0.875rem',
      '--wt-bubble-radius': '1rem',
    },
    effectClass: '',
    previewGradient: 'linear-gradient(135deg, #1e3a8a, #7c3aed, #fbfdff)',
  },

  concierge: {
    id: 'concierge',
    label: 'Premium Concierge',
    description: 'High-touch advisory and bookings',
    layout: 'floating',
    vars: {
      '--wt-header-bg': '#18181b',
      '--wt-header-text': '#fafafa',
      '--wt-body-bg': '#fff7ed',
      '--wt-body-text': '#292524',
      '--wt-user-bubble': '#be123c',
      '--wt-user-text': '#ffffff',
      '--wt-bot-bubble': '#ffffff',
      '--wt-bot-text': '#292524',
      '--wt-input-bg': '#fffaf5',
      '--wt-input-border': '#fecdd3',
      '--wt-border': '#fecdd3',
      '--wt-shadow': '0 24px 70px rgba(63, 23, 23, 0.25)',
      '--wt-radius': '1rem',
      '--wt-bubble-radius': '1.125rem',
    },
    effectClass: '',
    previewGradient: 'linear-gradient(135deg, #18181b, #be123c, #fff7ed)',
  },

  // Overlay Fullscreen
  overlay: {
    id: 'overlay',
    label: 'Overlay Fullscreen',
    description: 'Full-page modal, dimmed backdrop',
    layout: 'fullscreen',
    vars: {
      '--wt-header-bg': 'hsl(0 0% 100%)',
      '--wt-header-text': 'hsl(0 0% 10%)',
      '--wt-body-bg': 'hsl(0 0% 100%)',
      '--wt-body-text': 'hsl(0 0% 15%)',
      '--wt-user-bubble': 'hsl(222.2 47.4% 11.2%)',
      '--wt-user-text': 'hsl(0 0% 100%)',
      '--wt-bot-bubble': 'hsl(210 40% 96.1%)',
      '--wt-bot-text': 'hsl(0 0% 15%)',
      '--wt-input-bg': 'hsl(0 0% 100%)',
      '--wt-input-border': 'hsl(214.3 31.8% 91.4%)',
      '--wt-radius': '1rem',
      '--wt-bubble-radius': '1rem',
    },
    effectClass: 'wt-effect-overlay',
    previewGradient: 'linear-gradient(135deg, rgba(0,0,0,0.5), hsl(0 0% 100%))',
  },
};

/** Helper — get config for a theme, fallback to classic */
export function getThemeConfig(theme?: string | null): WidgetThemeConfig {
  if (theme && theme in themeConfigs) return themeConfigs[theme as WidgetTheme];
  return themeConfigs.classic;
}
