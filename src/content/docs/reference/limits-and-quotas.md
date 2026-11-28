Limits exist to keep a shared deployment predictable and to stop a runaway loop from exhausting provider quotas. All values below are the defaults of this deployment.

## Plan limits

| Plan | Requests per day | Requests per minute |
| --- | --- | --- |
| Free | 50 | 10 |
| Pro | 500 | 30 |
| Premium | Unlimited | 60 |

The daily count is per tenant, not per bot. A request that is rejected by the input gate still consumes a `usage_logs` row but is not counted as a chat request for the daily limit.

The burst limit is a sliding one-minute window. It protects against a single tab retrying in a loop; it is not a smoothing rate.

## Request limits

| Limit | Value | Applies to |
| --- | --- | --- |
| Query length | 5,000 characters | Chat requests |
| File size | 10 MB | Document uploads |
| Filename length | 255 characters | Document uploads |
| Chunks per document | 150 | Indexing |
| Chunk size | ~2,048 characters | Indexing |
| Chunk overlap | 200 characters | Indexing |
| Pages per scrape | 12 | URL ingestion |
| Chunks per scrape | 50 | URL ingestion |
| Text per scraped page | 500 KB | URL ingestion |

When a document exceeds 150 chunks, the extra chunks are dropped rather than rejected. Split large sources into several documents so nothing is silently lost.

## Retrieval limits

| Setting | Value |
| --- | --- |
| Candidates fused by RRF | `rrf_k = 50` |
| Chunks passed to the prompt | Capped per request |
| Cohere relevance floor | 0.45 |
| Auto-handoff threshold | 5 consecutive unanswered replies |

A chunk that scores below the rerank floor is discarded even if it was the best candidate. This is deliberate: a weak match is more dangerous than no match, because it invites a confident wrong answer.

## Abuse thresholds

| Control | Threshold | Result |
| --- | --- | --- |
| Injection violations | 3 in 5 minutes | Session terminated with `403` |
| Daily allowance | Plan limit | `429` until the next day |
| Burst allowance | Plan limit per minute | `429` for the remainder of the window |

## What happens at the limit

A `429` is returned before any model call, so no provider quota is consumed. The response body names the limit:

```json
{ "error": "Daily limit reached (50 requests/day on free plan). Upgrade for more." }
```

Clients should back off and retry after the window resets. The widget shows a short message asking the user to wait.

## Related pages

- [Chat API](/docs/reference/api/chat)
- [API errors](/docs/reference/api/errors)
- [Configuration](/docs/reference/configuration)
