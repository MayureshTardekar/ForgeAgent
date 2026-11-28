The chat endpoint answers a question for one bot. The dashboard preview and the embedded widget both use it, so anything you can do in the UI you can also do from a server.

## Endpoint

```http
POST {SUPABASE_URL}/functions/v1/chat-response
```

Replace `{SUPABASE_URL}` with your project URL, for example `https://abcd1234.supabase.co`.

## Headers

| Header | Required | Value |
| --- | --- | --- |
| `apikey` | Yes | Your project's anon key. Requests without it are rejected with `401`. |
| `Authorization` | Yes | `Bearer <anon key>` for widget-style calls, or `Bearer <user session JWT>` for dashboard-style calls. |
| `Content-Type` | Yes | `application/json`. |

The anon key is public by design; it identifies the project, not the user. Never put the service-role key in a browser.

## Request body

| Field | Type | Required | Notes |
| --- | --- | --- | --- |
| `bot_id` | string (UUID) | Yes | The bot to query. |
| `query` | string | Yes | 1–5,000 characters. |
| `conversation_id` | string (UUID) | No | Reuse an existing conversation. Omit to start a new one. |
| `stream` | boolean | No | Return server-sent events instead of JSON. |
| `widget` | boolean | No | Marks the call as a public widget request. Enables origin and secret checks. |
| `widget_secret` | string | No | Required only when the bot has an embed secret configured. |

## JSON response

```json
{
  "answer": "You can reset your password from Settings → Security.",
  "conversation_id": "0b7c2f6e-6a0e-4a5e-9f6d-2c1a7e9b4d12"
}
```

The `answer` is already sanitized. `conversation_id` is the conversation the messages were written to; store it and send it back on the next turn.

## Streaming response

With `stream: true`, the response is `text/event-stream`. Despite the name, the current implementation buffers the full answer before emitting it, so you receive one content event followed by one completion event:

```text
data: {"token":"You can reset your password from Settings → Security."}

data: {"done":true,"conversation_id":"0b7c2f6e-6a0e-4a5e-9f6d-2c1a7e9b4d12"}
```

If the answer triggered an automatic handoff, the completion event also includes `"handoff_requested": true`.

## Example

```bash
curl -X POST "$SUPABASE_URL/functions/v1/chat-response" \
  -H "apikey: $SUPABASE_ANON_KEY" \
  -H "Authorization: Bearer $SUPABASE_ANON_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "bot_id": "8f14e45f-ceea-467a-9c1e-2b0f7c1a9d31",
    "query": "How do I reset my password?"
  }'
```

From a server with a user session:

```js
const res = await fetch(`${SUPABASE_URL}/functions/v1/chat-response`, {
  method: 'POST',
  headers: {
    apikey: SUPABASE_ANON_KEY,
    Authorization: `Bearer ${session.access_token}`,
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    bot_id: botId,
    query: 'How do I reset my password?',
    conversation_id: conversationId,
  }),
});

const data = await res.json();
```

## Behaviour worth knowing

- **Casual messages skip retrieval.** Greetings and very short low-signal messages are answered directly without touching embeddings or provider keys.
- **Empty retrieval does not mean an empty answer.** If the bot has documents but no chunk clears the relevance floor, it is instructed to decline rather than guess.
- **Messages are persisted before the response is sent.** A client disconnect after generation still leaves a transcript.
- **Rate limits apply before generation.** A `429` means no model call was made.

## Errors

| Status | Meaning |
| --- | --- |
| `400` | Invalid body, query too long, or blocked by the input gate. |
| `401` | Missing or wrong `apikey`, or missing session. |
| `403` | Domain not allowed, bot inactive, or session banned after repeated violations. |
| `404` | Bot or configuration not found. |
| `429` | Daily or burst limit reached. |
| `503` | No provider available after fallback. |

See [API errors](/docs/reference/api/errors) for the full list and response shape.

## Related pages

- [Documents API](/docs/reference/api/documents)
- [Limits and quotas](/docs/reference/limits-and-quotas)
- [Security](/docs/guides/security)
