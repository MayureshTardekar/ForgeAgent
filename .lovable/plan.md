

# Fix Chat & Bot Configuration

## Overview

This plan addresses the critical issues preventing the chatbot from working and makes bot settings persist properly.

---

## Phase 1: Fix Chat Integration

### Problem
The `ChatWidget.tsx` sends data with field names that don't match what `chat-response` edge function expects:

| Frontend Sends | Backend Expects |
|----------------|-----------------|
| `message` | `query` |
| expects `response` | returns `answer` |

### Solution
Update `src/components/chat/ChatWidget.tsx`:
- Change `message: content` to `query: content`
- Change `data.response` to `data.answer`
- Track `conversation_id` for multi-turn context

---

## Phase 2: Switch to Lovable AI

### Why
- OpenAI API key is not configured as a Supabase secret
- Lovable AI Gateway is pre-configured and requires no external API keys
- Same capabilities (GPT models, embeddings)

### Changes
Update `supabase/functions/chat-response/index.ts`:
- Replace OpenAI embedding endpoint with Lovable AI Gateway
- Replace OpenAI chat endpoint with Lovable AI Gateway
- Use `LOVABLE_API_KEY` (auto-provisioned) instead of `OPENAI_API_KEY`

---

## Phase 3: Make Bot Config Save

### Problem
`BotConfigForm` has a form but clicking "Save Changes" does nothing - the `onSave` callback is empty.

### Solution
1. Update `BotConfigForm.tsx`:
   - Collect form values properly using refs or state
   - Pass actual data to `onSave`

2. Update `BotSettings.tsx`:
   - Add mutation to update `bot_configs` table
   - Show success/error toast on save

---

## Files to Modify

| File | Changes |
|------|---------|
| `src/components/chat/ChatWidget.tsx` | Fix field names, add conversation tracking |
| `supabase/functions/chat-response/index.ts` | Switch to Lovable AI Gateway |
| `src/components/bot/BotConfigForm.tsx` | Collect and pass form data |
| `src/pages/dashboard/BotSettings.tsx` | Add save mutation |
| `src/hooks/useBots.ts` | Add `useUpdateBotConfig` hook |

---

## Technical Details

### ChatWidget Fix
```text
Before: { bot_id, message, conversation_id: null }
After:  { bot_id, query, conversation_id: trackedId }

Before: data.response
After:  data.answer
```

### Lovable AI Gateway
```text
Endpoint: https://ai.gateway.lovable.dev/v1/chat/completions
Auth: Bearer ${LOVABLE_API_KEY}
Model: google/gemini-3-flash-preview (default)
```

### Bot Config Update Flow
```text
User edits form → Click Save
       ↓
Collect values (welcome_message, personality, primary_color)
       ↓
Call supabase.from('bot_configs').update()
       ↓
Show toast + invalidate query cache
```

---

## Result

After implementation:
- Chat will actually respond with AI-generated answers
- Conversations will maintain context across messages
- Bot configuration changes will persist to database
- No external API key configuration needed

