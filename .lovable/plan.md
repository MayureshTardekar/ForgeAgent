

# Remove Widget Showcase from Landing Page

You're right — the 12 widget themes were meant for the bot settings/configuration system only, not as a showcase section on the landing page.

## What will change

**File: `src/pages/Index.tsx`**
- Remove the `WidgetShowcase` import and its usage from the landing page
- The page order will become: Hero -> AgentShowcase -> Features -> CTA -> Footer

No other files need to change. The `WidgetShowcase` component file can stay in the codebase (harmless) or be deleted — your call.

