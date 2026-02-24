
# Fix: CORS Headers + Edge Function Debugging

## Problem

Screenshot shows PDF uploaded successfully but status is "Failed". The upload (storage + DB insert) works, but the `process-document` edge function call fails. The browser console showed CORS errors from `forgeagent.in`.

## Root Cause

The `cors.ts` shared file has incomplete CORS headers. The Supabase JS client sends extra headers (`x-supabase-client-platform`, `x-supabase-client-runtime`, etc.) that are not listed in `Access-Control-Allow-Headers`. When the browser sends an OPTIONS preflight, the edge function rejects these headers, causing the CORS error.

## Fix (1 file)

### `supabase/functions/_shared/cors.ts`

Update the CORS headers to include all headers the Supabase client sends:

```typescript
export const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
}
```

This is the standard Supabase CORS config that matches what the JS client actually sends.

## After Fix

Redeploy all edge functions that use `cors.ts`:
- `process-document`
- `chat-response`
- `upload-document`
- `create-bot`
- `delete-bot`
- `list-bots`

Then test: upload the git cheat sheet PDF again on `forgeagent.in`. It should process successfully and show "Ready" status.

## Why This Fixes It

The Supabase JS client (`supabase.functions.invoke()`) automatically adds platform headers. When the browser does a CORS preflight (OPTIONS request), it checks if these headers are allowed. The current `cors.ts` only allows 4 headers but the client sends 8. The preflight fails, and the browser blocks the actual request -- the edge function never even runs.
