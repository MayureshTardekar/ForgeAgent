These endpoints manage bots and their knowledge bases. All of them require a valid `apikey` and a user session, except where noted.

## Create a bot

```http
POST /functions/v1/create-bot
```

```json
{
  "name": "Support Bot",
  "template_type": "support",
  "personality": "professional"
}
```

Returns the created bot row, including its `id`. Use that ID as `bot_id` everywhere else.

## List bots

```http
GET /functions/v1/list-bots
```

Returns the bots owned by the calling user. The query is scoped by the session, so no tenant filter is needed in the request.

## Delete a bot

```http
POST /functions/v1/delete-bot
```

```json
{ "id": "8f14e45f-ceea-467a-9c1e-2b0f7c1a9d31" }
```

Deleting a bot removes its configuration and cascades to its documents and conversations. This is irreversible.

## Upload a document

```http
POST /functions/v1/upload-document
Content-Type: multipart/form-data
```

| Form field | Type | Required | Notes |
| --- | --- | --- | --- |
| `file` | file | Yes | PDF, TXT, MD or CSV, up to 10 MB. |
| `botId` | string | Yes | Owning bot UUID. |

The response contains the document row with `status: "pending"`. Uploading does not index the file; that is a separate step.

## Process a document

```http
POST /functions/v1/process-document
```

```json
{ "document_id": "c1a2b3d4-e5f6-4a7b-8c9d-0e1f2a3b4c5d" }
```

Extracts text, chunks it, generates embeddings and stores the chunks. The document status moves through `processing` to `completed` or `failed`.

The function also accepts service-role calls, which is how the upload flow can trigger processing without a second user round-trip.

## Scrape a URL

```http
POST /functions/v1/scrape-url
```

```json
{
  "bot_id": "8f14e45f-ceea-467a-9c1e-2b0f7c1a9d31",
  "url": "https://example.com/help",
  "crawl_subpages": true,
  "max_pages": 12
}
```

| Field | Default | Notes |
| --- | --- | --- |
| `crawl_subpages` | `false` | Follow same-origin links under the same path prefix. |
| `max_pages` | `12` | Upper bound on discovered pages. |

Each page is capped at 500 KB of text and 50 chunks.

## Embed context

```http
POST /functions/v1/embed-context
```

```json
{
  "bot_id": "8f14e45f-ceea-467a-9c1e-2b0f7c1a9d31",
  "conversation_id": "0b7c2f6e-6a0e-4a5e-9f6d-2c1a7e9b4d12",
  "widget_secret": "optional"
}
```

Returns the public bot configuration, the current conversation history and whether a handoff is pending. This is the endpoint the widget calls on load; it is designed for anonymous use and enforces the domain allow-list.

## Agent reply

```http
POST /functions/v1/agent-reply
```

```json
{
  "conversation_id": "0b7c2f6e-6a0e-4a5e-9f6d-2c1a7e9b4d12",
  "message": "I've refunded the order."
}
```

Writes a human-agent message into a conversation. Requires a session and ownership of the conversation.

## Send a handoff email

```http
POST /functions/v1/send-handoff-email
```

Notifies the configured recipient that a handoff is waiting. Called by the handoff flow; it is not normally invoked directly.

## Related pages

- [Chat API](/docs/reference/api/chat)
- [API errors](/docs/reference/api/errors)
- [Knowledge base](/docs/guides/knowledge-base)
