

# Fix: PDF Processing Fails — Gemini Model Not Found

## Problem
Documents upload to Supabase storage correctly, but processing fails with status "Failed" because the Gemini model `gemini-1.5-flash` no longer exists on the v1beta API endpoint.

Error from logs:
```
models/gemini-1.5-flash is not found for API version v1beta
```

## Root Cause
Google has deprecated the `gemini-1.5-flash` model identifier. The code in `supabase/functions/_shared/ai-providers.ts` references this outdated model name for both chat and PDF extraction.

## Fix

**File:** `supabase/functions/_shared/ai-providers.ts`

Update the model constant on line 78:
```
Before: const GEMINI_CHAT_MODEL = "gemini-1.5-flash";
After:  const GEMINI_CHAT_MODEL = "gemini-2.0-flash";
```

This single change fixes both:
- PDF text extraction (used by `geminiExtractPdfText`)
- Chat responses (used by `geminiChat`)

Both functions reference `GEMINI_CHAT_MODEL`, so one line change fixes everything.

## After the Fix
- Redeploy `process-document` edge function
- Re-upload "Owners_Manual.pdf" -- it should now go from "pending" to "processing" to "ready"
- The document will appear with a green "Ready" status in the UI

