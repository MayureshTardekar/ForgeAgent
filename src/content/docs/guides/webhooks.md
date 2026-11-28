Webhooks send a POST request to your server when something happens in ForgeAgent. They are configured per tenant under **Dashboard → Settings → Webhooks**.

## Create a webhook

1. Open **Settings**.
2. In the **Webhooks** card, enter an endpoint URL.
3. Optionally add a secret.
4. Select one or more events.
5. Save.

The endpoint must be publicly reachable over HTTPS. Delivery is fire-and-forget: ForgeAgent does not retry a failed request, so your handler should return quickly and do slow work asynchronously.

## Events

| Event | Fires when |
| --- | --- |
| `conversation.created` | A new conversation is created for the tenant |
| `message.unanswered` | An assistant message is marked `unanswered` |
| `handoff.requested` | Reserved — selectable in the UI, not yet delivered |
| `daily.summary` | Reserved — selectable in the UI, not yet delivered |

Only the first two events are emitted by the current chat pipeline. The other two are placeholders for a scheduled delivery job; do not build a dependency on them yet.

## Payload

Every delivery is a JSON object:

```json
{
  "event": ["conversation.created"],
  "bot_id": "8f14e45f-ceea-467a-9c1e-2b0f7c1a9d31",
  "conversation_id": "0b7c2f6e-6a0e-4a5e-9f6d-2c1a7e9b4d12",
  "query": "How do I reset my password?",
  "confidence": "high",
  "timestamp": "2026-11-27T10:42:11.000Z"
}
```

`event` is an **array** even when a single event fired, because one request can produce more than one event. `conversation_id` may be `null` for a request that did not create a conversation. `confidence` is one of `high`, `low` or `unanswered`.

## Verify the secret

If a secret is configured, it is sent in the `X-Webhook-Secret` header:

```http
POST /your-endpoint HTTP/1.1
Content-Type: application/json
X-Webhook-Secret: your-secret
```

Compare the header to the stored value in constant time. This is a shared secret, not a signature: it proves the caller knows the secret, not that the body is unmodified over an untrusted hop. Terminate TLS at your edge.

## Handling deliveries

A minimal handler:

```js
app.post('/forgeagent', (req, res) => {
  if (req.get('X-Webhook-Secret') !== process.env.FORGEAGENT_SECRET) {
    return res.status(401).end();
  }

  const { event, bot_id, conversation_id, query } = req.body;

  if (event.includes('message.unanswered')) {
    queueUnansweredQuestion({ botId: bot_id, conversationId: conversation_id, query });
  }

  res.status(204).end();
});
```

Return `2xx` as soon as you have accepted the event. A slow handler does not block the chat response, but it does hold the outbound request open.

## Testing

Use a request bin or a local tunnel during development. Send a test event by starting a conversation in the preview, then confirm the request arrives with the expected headers and body.

## Related pages

- [Conversations and handoffs](/docs/guides/conversations-and-handoffs)
- [Security](/docs/guides/security)
