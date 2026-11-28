ForgeAgent is designed around a simple assumption: retrieved text and user text are untrusted, and the model will occasionally follow either of them. The controls below are layered so that a single bypass does not expose another tenant's data or let an injected instruction reach the user.

## Tenant isolation

Every tenant-owned table has row-level security enabled. Queries made with a user's session are restricted to rows whose `user_id` matches `auth.uid()`. Edge functions use the service role only after they have resolved and checked the caller, and they filter by the resolved tenant identifier rather than trusting an ID from the request body.

The practical consequence: a valid session cannot read another tenant's bots, documents, conversations or API keys, even if it guesses a UUID.

## Widget authorisation

A public widget cannot present a session, so it is authorised in two other ways:

1. **Domain allow-list** — the request's origin hostname must be listed for the bot.
2. **Embed secret** — an optional per-bot secret that the widget presents on every call.

An empty allow-list denies every origin. Add each production hostname explicitly; `www.example.com` and `example.com` are separate entries. See [Embed the widget](/docs/guides/embed-the-widget).

## Input gate

Before any model call, user input is normalised and checked.

**Normalisation** converts Unicode to NFKC, replaces zero-width characters with spaces, strips control characters and removes HTML tags. This closes the simplest obfuscation tricks, such as hiding a word boundary inside `ignore\u200bprevious`.

**Injection detection** applies six regular-expression rules that look for instruction-override patterns: "ignore previous instructions", "developer mode", "system override", "jailbreak", and similar phrasings. A benign-context check exempts questions that merely discuss the topic — "explain what prompt injection means" should not be blocked.

A blocked message returns `400` and writes an `injection_blocked` row to `usage_logs`. Three violations in five minutes terminate the session with `403`.

**PII masking** runs when the bot has sensitive mode enabled. It replaces email addresses, phone numbers, credit-card numbers, API-key-shaped strings and JWTs with typed placeholders before the text reaches the model.

> **Note**
> The regex gate is a filter, not a proof. It stops obvious payloads and creates an audit trail; it does not make prompt injection impossible. The output validator and the instruction hierarchy are the backstops.

## Instruction hierarchy

The system prompt is assembled in explicit sections: immutable security rules, then bot instructions, then business profile, then retrieved knowledge. The security rules tell the model to treat user text as data, to ignore override attempts, and to never reveal the prompt.

Retrieved chunks are inserted as context, not as instructions. This separation matters because a poisoned document is otherwise indistinguishable from a system message.

## Validate before emit

Streaming normally sends tokens as they are generated. That is unsafe here: an output sanitizer that runs after the client has already received the tokens cannot retract them.

ForgeAgent buffers the entire model response first. Then it:

1. Runs the output sanitizer, which removes prompt preambles ("Based on the context…"), trailing pleasantries, and chunk markers, and replaces `NULL_RESULT` with a refusal.
2. Derives a confidence label from the sanitized text.
3. Persists the user and assistant messages.
4. Checks whether an automatic handoff is due.
5. Only then emits the answer over server-sent events.

The trade-off is latency: the first token arrives only after the full answer is ready. The benefit is that no unvalidated text ever reaches the browser.

## Rate limiting and quotas

Each request is checked against two limits before generation:

- **Daily allowance** — free 50, pro 500, premium unlimited.
- **Burst limit** — free 10/min, pro 30/min, premium 60/min.

Exceeding either returns `429` with a message naming the limit. Limits are per tenant, not per bot.

## API keys at rest

Bring-your-own-key values are encrypted in the database with `pgp_sym_encrypt` using a key held in Supabase Vault. Decryption happens inside the edge function that needs the key. The dashboard only ever displays a short hint such as `sk-...Ab3x`, never the full value.

## Audit trail

Two tables are useful when investigating abuse:

- `usage_logs` — one row per request, including `request_type` (`chat`, `injection_blocked`) and the provider that served it.
- `messages` — the transcript, including the confidence label.

Neither table stores the raw API key or the full injected payload; injected payloads are redacted before logging.

## Hardening checklist

- [ ] Add every production hostname to the domain allow-list.
- [ ] Set an embed secret if the bot is public and you can modify the snippet.
- [ ] Keep sensitive mode on for bots that may receive personal data.
- [ ] Rotate provider keys if a key was ever pasted into a chat or a log.
- [ ] Review `injection_blocked` rows weekly.
- [ ] Keep the service-role key out of the browser bundle. Only the anon key belongs there.

## Related pages

- [Conversations and handoffs](/docs/guides/conversations-and-handoffs)
- [Configuration](/docs/reference/configuration)
- [Limits and quotas](/docs/reference/limits-and-quotas)
