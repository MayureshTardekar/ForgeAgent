Start with the symptom, then work down the list. Most problems fall into one of five buckets: the widget cannot reach the bot, the bot cannot reach its documents, a provider is failing, a limit was hit, or the answer is grounded but wrong.

## The widget does not appear

1. Confirm the snippet includes `data-bot-id` and that the UUID is correct.
2. Open the browser console. A blocked script usually logs a CSP error.
3. Check that the script tag is inside `<body>` and not inside a template that never renders.
4. If you use `data-hide-button="true"`, the launcher is hidden by design; call `window.ForgeAgent.open()` from your own button.

## "This domain is not authorized"

The page hostname is not in the bot's allow-list.

- Add the exact hostname, without a path.
- Add `www.` and apex separately if you use both.
- Add `localhost` during development.
- If the site is behind a proxy that rewrites `Origin`, the function sees the rewritten value.

## The bot says it does not have information

This is the most common complaint, and it is usually correct behaviour.

1. **Is the document completed?** Pending or failed documents contribute no chunks.
2. **Is the chunk there?** Open the chunk inspector and search for a phrase from the expected answer.
3. **Is the question phrased like the document?** Retrieval is lexical as well as semantic; a very different vocabulary may miss.
4. **Did the chunk clear the rerank floor?** A weak match is dropped rather than used.
5. **Is the bot scoped too narrowly?** Instructions that say "only answer about X" will cause refusals for adjacent questions.

If the chunk exists and the question is reasonable, add a short FAQ document that phrases the answer the way users ask it.

## Answers ignore the document

The right chunk was retrieved but the model did not use it.

- Lower the temperature by relying on the grounded path rather than a custom prompt.
- Make the instruction explicit: "Answer only from the provided context."
- Remove contradictory instructions. Two rules that disagree give the model room to improvise.
- Check that the document is not mostly boilerplate. A chunk full of navigation text gives the model nothing to quote.

## `429 Too Many Requests`

Either the daily allowance or the per-minute burst limit was hit. Wait for the window to reset, or move the tenant to a higher plan. The message in the response names which limit applied.

During testing, a retry loop in the client is a common cause. Add a delay and stop retrying after the first `429`.

## `503 AI service temporarily unavailable`

Every provider in the fallback chain failed. Check the edge function logs for the provider error. Typical causes are an expired key, a provider outage, or a model name that no longer exists.

If only one provider is configured, there is no fallback. Adding a second key or provider makes the chain resilient.

## `403` after a few messages

Repeated injection-like input terminated the session. This is expected after three violations in five minutes. Wait for the window to pass; the ban is time-based, not permanent.

If a legitimate user is triggering it, look at the `injection_blocked` rows in `usage_logs` to see the payload. Phrasings such as "ignore the previous paragraph" in a document-editing context can look like an override attempt.

## Uploads stuck on processing

- Check the `process-document` logs for an extraction error.
- A scanned PDF with no text layer will produce zero chunks.
- A file above 10 MB is rejected at upload, not at processing.
- Re-index from the document row before re-uploading; the stored file is still there.

## Handoff email does not arrive

- `RESEND_API_KEY` must be set in edge secrets.
- The recipient address comes from the tenant profile; confirm it is set.
- Check the function logs for a Resend error. The handoff is still recorded in the dashboard even when email fails.

## Analytics look empty

- The date range may not include the test messages.
- Messages sent through the preview are recorded, but a failed request may not create a row.
- Confirm you are looking at the right tenant.

## Still stuck

Collect three things before asking for help: the bot ID, the approximate timestamp, and the exact request that failed. The edge function logs are keyed by those.

## Related pages

- [API errors](/docs/reference/api/errors)
- [Limits and quotas](/docs/reference/limits-and-quotas)
- [Knowledge base](/docs/guides/knowledge-base)
