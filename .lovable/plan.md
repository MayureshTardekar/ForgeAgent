# Fix: Remove Duplicate Batch Embedding Functions

## Problem

`ai-providers.ts` has TWO copies of `geminiBatchEmbed` and `batchEmbedAllChunks` -- one at lines 389-489 and another at lines 502-607. This causes the edge function boot to crash with:

```
Uncaught SyntaxError: Identifier 'geminiBatchEmbed' has already been declared
```

The `process-document` function cannot start at all, which is why your PDF upload fails immediately.

## Fix

Delete the first duplicate block (lines 389-489) and keep the second one (lines 502-607), which is more complete (has `GEMINI_BATCH_SIZE` constant and tries each key 3x instead of 2x).

Also delete the now-unused `BATCH_SIZE` constant at line 391.

### What gets removed (lines 389-489):

- `const BATCH_SIZE = 100` (duplicate of `GEMINI_BATCH_SIZE`)
- First `geminiBatchEmbed()` function
- First `batchEmbedAllChunks()` function

### What stays (lines 502-607):

- `const GEMINI_BATCH_SIZE = 100`
- Second `geminiBatchEmbed()` function (identical logic)
- Second `batchEmbedAllChunks()` function (slightly better retry: 3x per key instead of 2x)

## After Fix

Redeploy `process-document` edge function. Then test by uploading the git cheat sheet PDF again -- it should process successfully this time.

## One file changed

`supabase/functions/_shared/ai-providers.ts` -- remove lines 389-489 (duplicate block)

---

muje ni smja claude ai ne kya bola but:- Problem 1: Supabase REST API blocking `forgeagent.in`

The `documents` query fails because Supabase's REST API (PostgREST) only allows origins listed in its dashboard config. The `cors.ts` file only controls edge functions, not the REST API.

**Fix → Supabase Dashboard:**

> Settings → API → **CORS Allowed Origins**  
> Add: `https://forgeagent.in`

---

## Problem 2: Edge Function OPTIONS preflight failing

The `*` wildcard in `cors.ts` is correct, but the preflight is returning non-200 because **the edge functions on Supabase's servers are still the OLD version** — the code changes we made (batch embed, etc.) are only local files. They haven't been deployed yet.

**Fix → Deploy edge functions:**

First login (one time):

```bash
npx supabase login

```

Then deploy both functions:

```bash
npx supabase functions deploy process-document --project-ref spmxctqgsgrjntbjeaxa
npx supabase functions deploy chat-response --project-ref spmxctqgsgrjntbjeaxa

```

---

## Order of steps

1. Add `https://forgeagent.in` in Supabase Dashboard → Settings → API → CORS
2. Run `npx supabase login` in terminal
3. Deploy both functions above
4. Refresh `forgeagent.in` → documents, chat — sab kaam kareg