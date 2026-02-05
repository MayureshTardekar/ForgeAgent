
# Fix Build Errors & Complete Migration

## Overview

Your local changes are excellent! Just need to fix two issues:
1. Edge function import error (CDN issue with specific version)
2. Migrate process-document embeddings to Lovable AI Gateway

---

## Fix 1: Supabase Import Error (Both Edge Functions)

### Problem
The esm.sh CDN is returning 500 for version `@2.95.1`. This is intermittent.

### Solution
Update the import in both edge functions to use version `@2` (latest in major version):

**Files to update:**
- `supabase/functions/chat-response/index.ts` (line 2)
- `supabase/functions/process-document/index.ts` (line 2)

**Change:**
```text
Before: import { createClient } from "https://esm.sh/@supabase/supabase-js@2"
After:  import { createClient } from "https://esm.sh/@supabase/supabase-js@2.47.0"
```

Using a pinned version `@2.47.0` that's stable and works.

---

## Fix 2: Migrate process-document Embeddings

### Problem
`process-document/index.ts` still uses OpenAI API directly for embeddings (lines 92-112), but `OPENAI_API_KEY` isn't configured.

### Solution
Update to use Lovable AI Gateway like `chat-response` does.

**Change in `supabase/functions/process-document/index.ts`:**

Replace lines 91-112:
```text
Before:
const openAIKey = Deno.env.get('OPENAI_API_KEY')
...fetch('https://api.openai.com/v1/embeddings'...

After:
const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY')
...fetch('https://ai.gateway.lovable.dev/v1/embeddings'...
```

---

## Summary of Changes

| File | Change |
|------|--------|
| `supabase/functions/chat-response/index.ts` | Pin supabase-js version to @2.47.0 |
| `supabase/functions/process-document/index.ts` | Pin supabase-js version + migrate embeddings to Lovable AI Gateway |

---

## Technical Details

### Updated process-document embedding section:

```text
// Get Lovable AI key (already available earlier for PDF)
const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY')
if (!LOVABLE_API_KEY) throw new Error('LOVABLE_API_KEY not configured')

for (const chunk of chunks) {
    const cleanChunk = chunk.replace(/\n/g, ' ').trim()
    if (cleanChunk.length < 10) continue

    const embeddingResponse = await fetch('https://ai.gateway.lovable.dev/v1/embeddings', {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${LOVABLE_API_KEY}`,
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            model: 'text-embedding-3-small',
            input: cleanChunk
        })
    })

    if (!embeddingResponse.ok) {
        throw new Error(`Embedding failed: ${embeddingResponse.status}`)
    }

    const embeddingData = await embeddingResponse.json()
    const embedding = embeddingData.data[0].embedding

    await supabaseClient.from('embeddings').insert({
        document_id: document_id,
        content: cleanChunk,
        embedding: embedding
    })
}
```

---

## Result After Fixes

- Build error resolved
- Document processing will work with Lovable AI Gateway
- No external API keys needed (LOVABLE_API_KEY is auto-provisioned)
- All your implemented features remain intact:
  - Settings page with profile management
  - Handoffs management page
  - Domain whitelist persistence
  - PDF processing via AI

