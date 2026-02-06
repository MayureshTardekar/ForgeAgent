

# Theme System Overhaul: New Presets + Dark Mode Border Fix

## Summary

Replace current themes (Cyber, Bold) with 3 new visually distinct themes, and fix the visible card borders in dark mode that look harsh.

---

## Theme Changes

| Current | New |
|---------|-----|
| Default | Default (keep as-is) |
| Dark Cyber | **Neon Gaming** - Purple/Pink neon glow aesthetic |
| Bold Geometric | **Forest** - Deep greens, natural earthy tones |
| - | **Sunset** - Warm pink/orange gradient vibes |

---

## New Theme Color Palettes

### 1. Neon Gaming
```text
Light Mode:
  Background: Soft lavender (#f5f3ff)
  Primary: Electric purple (#8b5cf6)
  Accent: Hot pink (#ec4899)
  
Dark Mode:
  Background: Deep purple-black (#0f0a1a)
  Primary: Neon purple (#a855f7)
  Accent: Neon pink (#f472b6)
  Borders: Very subtle (blend with background)
```

### 2. Forest
```text
Light Mode:
  Background: Soft mint (#f0fdf4)
  Primary: Deep forest green (#166534)
  Accent: Warm brown (#a16207)
  
Dark Mode:
  Background: Dark forest (#0a1f0a)
  Primary: Bright green (#22c55e)
  Accent: Golden brown (#ca8a04)
  Borders: Subtle dark green
```

### 3. Sunset
```text
Light Mode:
  Background: Warm cream (#fff7ed)
  Primary: Coral (#f97316)
  Accent: Rose pink (#f43f5e)
  
Dark Mode:
  Background: Deep warm black (#1a0a0a)
  Primary: Bright orange (#fb923c)
  Accent: Vibrant pink (#fb7185)
  Borders: Very subtle warm dark
```

---

## Dark Mode Border Fix

The visible lines in dark mode are from the `border` CSS variable being too prominent. 

**Fix:** For all themes in dark mode, set border colors to be more subtle - nearly matching the card/background color so they're barely visible but still provide structure.

```text
Current dark border: "217.2 32.6% 17.5%" (visible gray)
                                  ↓
New approach: Lower contrast borders that blend more
              Example: "217.2 20% 12%" (much subtler)
```

---

## Files to Modify

### 1. `src/hooks/useThemePreset.ts`
- Update `ThemePresetId` type: `'default' | 'neon' | 'forest' | 'sunset'`
- Replace `cyber` and `bold` theme configs with new themes
- Ensure dark mode borders are subtle for all themes
- Update `themePresetInfo` export

### 2. `src/components/settings/AppearanceCard.tsx`
- Update `themeOptions` array with new themes
- Update color swatches to reflect new palettes
- Keep the dropdown UI as-is

### 3. `src/index.css`
- Update default dark mode `--border` to be more subtle
- This ensures even without theme preset, dark mode looks clean

---

## Expected Result

```text
┌─────────────────────────────────────────┐
│ Appearance                              │
├─────────────────────────────────────────┤
│ Mode: [Light] [Dark] [Auto]             │
│                                         │
│ Theme Preset: [▼ Default           ]    │
│               ┌─────────────────────┐   │
│               │ ⚫⚫ Default        │   │
│               │ 💜💗 Neon Gaming   │   │
│               │ 🌲🟤 Forest        │   │
│               │ 🧡💗 Sunset        │   │
│               └─────────────────────┘   │
└─────────────────────────────────────────┘
```

Dark mode cards will have seamless, almost invisible borders that don't create harsh visual lines.

