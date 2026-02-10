

# Remove Theme Toggle from Header — Keep Only in Settings

## Summary

Dashboard header se theme toggle (Sun/Moon button) remove karenge. Theme switching sirf Settings > Appearance card se hogi.

## Changes

### File: `src/components/layout/DashboardHeader.tsx`

1. **Remove imports:** `Sun`, `Moon` from `lucide-react` and `useTheme` from `next-themes`
2. **Remove usage:** `const { theme, setTheme } = useTheme();` line
3. **Remove the toggle button block** (~lines 72-80) — the Sun/Moon button with onClick handler

No other files affected. Settings page Appearance card already handles theme switching fully.

