The dashboard keeps a record of every conversation and gives you a queue for conversations that need a person.

## Conversations

Open **Dashboard → Conversations** to see the list. Each row shows the bot, the last message, the time and the number of messages. Selecting a conversation opens the transcript.

Assistant messages carry a confidence label:

- **High** — a grounded answer with no hedging phrase.
- **Low** — the answer hedges ("I'm not sure", "might be").
- **Unanswered** — the bot declined or returned no usable result.

Confidence is computed from the answer text with a small set of phrase checks. It is a triage signal, not a quality score. A confident wrong answer is still possible, which is why citations matter.

## Citations

When an answer uses retrieved chunks, the message shows its sources. A citation includes the chunk index, the document filename and, when available, a source URL. Use citations to check whether the bot answered from the right document or merely sounded plausible.

If citations are missing on a question that should be grounded:

1. Confirm the document status is `completed`.
2. Search the chunk inspector for a phrase from the expected answer.
3. Rephrase the question the way a user would ask it.
4. Check that the document is attached to the bot you are testing.

## Explicit handoff

A user can ask for a human in plain language. The widget also exposes a dedicated handoff action that sends the marker `__REQUEST_HUMAN_HANDOFF__`. Either path creates a handoff record with status `pending` and writes a notification for the tenant.

The reply uses the bot's **Handoff guidance** text, so customise it if the default is too generic.

## Automatic escalation

The bot escalates on its own when the last five assistant messages in a conversation are all marked `unanswered`. Before creating a handoff it checks for an existing `pending` or `in_progress` handoff, so a conversation never accumulates duplicates.

This threshold is intentionally conservative. It gives the bot a few attempts to recover after a bad retrieval, and it avoids escalating on a single ambiguous question.

## Handoff queue

Open **Dashboard → Handoffs** to work the queue. The tabs group handoffs by status:

| Status | Meaning | Next action |
| --- | --- | --- |
| `pending` | Waiting for an agent | Claim it |
| `in_progress` | An agent is handling it | Reply, then resolve |
| `resolved` | Closed | No action |

Each card shows the reason, the conversation and the time. Moving a handoff to `in_progress` or `resolved` updates the record immediately.

> **Note**
> The dashboard is the source of truth for handoff status. If you also receive handoffs by email, treat the email as a notification and update the queue in the dashboard.

## Reading a transcript well

When a conversation goes wrong, separate the three failure modes:

1. **Retrieval failure** — the right chunk was never found. Fix the document or the question phrasing.
2. **Grounding failure** — the chunk was found but the answer ignored it. Tighten the instructions and lower the temperature.
3. **Scope failure** — the question was outside the bot's remit. Update the instructions to refuse it.

The confidence label and citations usually point to which one happened.

## Related pages

- [Analytics](/docs/guides/analytics)
- [Webhooks](/docs/guides/webhooks)
- [Troubleshooting](/docs/reference/troubleshooting)
