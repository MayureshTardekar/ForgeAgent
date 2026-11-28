Analytics turns conversation and usage records into a picture of what the bot is doing. It is descriptive, not diagnostic: use it to find where to look, then open the transcripts.

## Date range

The page offers **7 days**, **30 days**, **90 days** and **All time**. The range applies to every card and chart on the page. Changing it re-queries the data rather than filtering a cached snapshot.

## Summary cards

| Card | What it counts |
| --- | --- |
| Conversations | Distinct conversations started in the range |
| Messages | User and assistant messages combined |
| Avg/Chat | Messages divided by conversations |
| Satisfaction | Share of assistant messages that were not flagged as unanswered |
| Handoff Rate | Conversations with at least one handoff, as a share of all conversations |

Satisfaction is derived from the same confidence heuristic used in the conversation list. It is useful as a trend, not as a percentage you should quote to customers.

## Charts

- **Conversations over time** — daily volume. Spikes usually line up with a launch, a campaign or an outage.
- **Messages over time** — total traffic, including follow-ups.
- **Messages by bot** — which assistant is doing the work.
- **Peak hours** — message volume by hour of day, useful for staffing a handoff queue.
- **Top performing bots** — volume and unanswered share side by side.
- **Top queries** — the most frequent user questions.

Top queries are grouped by normalised text, so punctuation and casing differences collapse together. Near-duplicates with different wording still appear separately.

## Where the data comes from

Two tables feed the page:

- `messages` stores the transcript, including role and confidence.
- `usage_logs` stores one row per chat request with the provider that served it.

A request that fails before generation may appear in neither table. Treat small gaps between widget traffic and analytics as normal.

## Using analytics to improve answers

1. **Start with Top queries.** If a frequent question has a high unanswered share, the knowledge base is missing a document.
2. **Check Peak hours before promising handoff coverage.** A queue staffed at the wrong time looks like a broken escalation.
3. **Compare bots.** A large gap in unanswered rate between two bots with the same documents usually points to instructions, not retrieval.
4. **Watch the trend after a change.** Give a new document a few days of traffic before judging it.

## Exporting

The current deployment does not provide a CSV export from the analytics page. Use the API or query the `messages` and `usage_logs` tables directly if you need raw data. See [API reference](/docs/reference/api/chat) for the request shape and [Configuration](/docs/reference/configuration) for the database connection details.

## Related pages

- [Conversations and handoffs](/docs/guides/conversations-and-handoffs)
- [Limits and quotas](/docs/reference/limits-and-quotas)
