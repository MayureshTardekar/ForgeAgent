# Fix UsageCard.tsx Build Error

## Problem

Line 50 in `UsageCard.tsx` has a type error: the fallback object `{ plan: 'free', daily_limit: 50 }` infers `plan` as `string` instead of the union type `'free' | 'pro' | 'premium'`.

## Fix

One line change in `src/components/dashboard/UsageCard.tsx` at line 50:

Change:

```typescript
const plan: PlanRow = planRes.data ?? { plan: 'free', daily_limit: 50 };
```

To:

```typescript
const plan: PlanRow = planRes.data ?? { plan: 'free' as const, daily_limit: 50 };
```

## Files Changed


| File                                     | Change                                          |
| ---------------------------------------- | ----------------------------------------------- |
| `src/components/dashboard/UsageCard.tsx` | Add `as const` to fix type narrowing on line 50 |


No other changes needed.  
-- Add usage analytics page to track per-bot requests, latency, and source docs clicks Add a bot creation wizard to streamline onboarding for new clients' chatbots Add a bot creation wizard to streamline onboarding for new clients' chatbotsAdd a widget theme selector to customize chat widget visuals for clients Implement source citations in chat responses to display source links from retrieved documents Add a per-bot API key management UI for premium BYOK keys and per-bot provider selection  
--  
do approraite chnges and make it good 