# make it as slow as possible and tell me maximum kitne size ka pdf daalu ki 100% work kre  


# Fix: Smart Key Rotation + Throttling for Free Tier Gemini

## Problem Kya Hai

1. **Random key picking** -- `pickRandomKey()` retry mein wahi exhausted key baar baar choose kar sakta hai
2. **No delay between embedding chunks** -- Line 147-160 mein saare chunks back-to-back fire hote hain, causing instant rate limit
3. **PDF extraction bhi same key retry karta hai** -- 4 attempts mein same key lag sakti hai

## Fix (2 Files)

### File 1: `supabase/functions/_shared/ai-providers.ts`

**Change `pickRandomKey` to sequential round-robin rotation:**

- Replace random selection with a counter-based rotation (`keyIndex++ % keys.length`)
- This ensures each retry uses a DIFFERENT key from the pool
- Add a new exported helper: `getGeminiKeySequential(attempt)` that picks key by attempt number

```text
Current:  pickRandomKey → Math.random() → same key possible
New:      Round-robin   → attempt % keys.length → guaranteed rotation
```

### File 2: `supabase/functions/process-document/index.ts`

**Add 2-second throttle delay between embedding chunks:**

```typescript
for (const chunk of chunks) {
    // ... embed chunk ...
    processed++;

    // Throttle: 2s delay between chunks to avoid rate limits
    if (processed < chunks.length) {
        await new Promise(r => setTimeout(r, 2000));
    }
}
```

**Fix PDF extraction retry to use sequential keys:**

- Change `getGeminiKey()` in the retry loop to use `attempt` index for key selection
- Attempt 0 = KEY_1, Attempt 1 = KEY_2, Attempt 2 = KEY_3, Attempt 3 = KEY_1

## Technical Summary


| Change                       | File                      | What                                   |
| ---------------------------- | ------------------------- | -------------------------------------- |
| Round-robin key rotation     | ai-providers.ts           | `getGeminiKeyByIndex(index)` export    |
| 2s throttle between embeds   | process-document/index.ts | `setTimeout(r, 2000)` after each chunk |
| Sequential keys in PDF retry | process-document/index.ts | Use attempt number for key selection   |


## Result

- 3 keys = effectively 3x the free tier limit
- Each retry guaranteed to use a different key
- 2s gap between chunks prevents per-minute rate limit spikes
- Redeploy `process-document` and `chat-response` after changes