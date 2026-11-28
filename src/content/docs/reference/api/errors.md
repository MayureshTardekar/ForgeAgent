Edge functions return a JSON object with a single `error` string. Internal details are logged server-side and are not included in the response.

## Response shape

```json
{ "error": "Invalid bot_id format" }
```

The HTTP status carries the category; the message is meant to be shown to a developer, not necessarily to an end user. The widget maps statuses to friendlier copy.

## Status codes

| Status | When it is returned | Typical fix |
| --- | --- | --- |
| `400` | Missing or invalid body, query over 5,000 characters, blocked input, invalid UUID | Validate the payload before sending; check the input gate logs for blocked messages. |
| `401` | Missing or wrong `apikey`, missing `Authorization` header, expired session | Send the project anon key in `apikey` and a valid bearer token. |
| `403` | Domain not allowed, inactive bot, tenant mismatch, session banned | Add the hostname to the allow-list; activate the bot; wait out the injection ban. |
| `404` | Bot, configuration or document not found | Check the UUID and that the row belongs to the calling tenant. |
| `429` | Daily or per-minute limit reached | Back off; upgrade the plan if the limit is routinely hit. |
| `500` | Unexpected server error | Check edge function logs; often a missing migration or a misconfigured secret. |
| `503` | No provider available after the fallback chain | Check provider keys, quotas and status pages. |

## Chat-specific errors

| Message | Cause |
| --- | --- |
| `Invalid bot_id format` | `bot_id` is not a UUID. |
| `Query is required` | `query` is missing or blank. |
| `Query too long (max 5000 characters)` | The query exceeded the limit. |
| `Invalid conversation_id format` | `conversation_id` is present but not a UUID. |
| `Invalid or missing apikey` | The `apikey` header did not match the project key. |
| `This domain is not authorized to use this bot` | Widget origin check failed. |
| `Your message contains content that violates this bot's usage policy.` | The input gate blocked an override pattern. |
| `Session terminated due to repeated policy violations.` | Three injection attempts within five minutes. |
| `Daily limit reached (N requests/day on plan).` | Plan allowance exhausted. |
| `Too many requests. Please wait a moment before sending another message.` | Burst limit hit. |

## Document errors

| Message | Cause |
| --- | --- |
| `Missing file or botId` | Multipart form is incomplete. |
| `File too large (max 10MB)` | Upload exceeded the size cap. |
| `Invalid file type. Allowed: PDF, TXT, MD, CSV` | Extension is not supported. |
| `Invalid or missing document_id` | Processing was called without a valid UUID. |
| `Access denied` | The document belongs to another tenant. |
| `Document not found` | The ID does not exist or was deleted. |

## Retrying

- **`429`** — retry after the window resets. Do not retry immediately; the client will just consume another rejected request.
- **`503`** — safe to retry with exponential backoff. The failure is upstream.
- **`400` / `401` / `403` / `404`** — do not retry without changing the request.
- **`500`** — retry once, then surface the error. Repeated `500`s usually indicate a deployment problem.

## Related pages

- [Chat API](/docs/reference/api/chat)
- [Documents API](/docs/reference/api/documents)
- [Troubleshooting](/docs/reference/troubleshooting)
