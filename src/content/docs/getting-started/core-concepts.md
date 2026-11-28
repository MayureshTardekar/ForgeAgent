The dashboard uses a small vocabulary consistently. This page defines each term once so the rest of the documentation can stay short.

## Tenant and workspace

A **tenant** is one signed-in account and everything it owns: bots, documents, conversations, API keys and webhooks. Tenants are isolated with Postgres row-level security, so a query made with one user's session cannot read another user's rows. There is no shared "organisation" layer in this deployment; one account is one tenant.

## Bot

A **bot** is the unit you configure and embed. It has a name, a template type, an active flag, and a configuration record that holds the welcome message, instructions, providers and appearance settings.

Template types are just starting points. A bot created from **FAQ Bot** and a bot created from **Custom Bot** behave the same once configured; the template only pre-fills defaults.

## Knowledge base

A bot's knowledge base is the set of documents attached to it.

- A **document** is one uploaded file or one scraped URL.
- A **chunk** is a slice of that document, roughly 2,048 characters with a 200-character overlap. Chunks are what actually get embedded and retrieved.
- An **embedding** is the vector representation of a chunk, stored in Postgres and searched with cosine similarity.

A document can be **pending**, **processing**, **completed** or **failed**. Only completed documents contribute chunks to retrieval.

## Conversation and message

A **conversation** groups messages between one end user and one bot. Conversations are created on the first message and reused when the client sends the same `conversation_id`.

Every assistant **message** stores a confidence label:

| Label | Meaning |
| --- | --- |
| `high` | The answer is grounded and no uncertainty phrase was detected. |
| `low` | The answer contains hedging language such as "I'm not sure" or "might be". |
| `unanswered` | The bot declined, or the model returned no usable result. |

Confidence is a heuristic, not a probability. It is used for filtering and for triggering handoffs, not for billing.

## Retrieval

Retrieval has three steps:

1. **Candidate search** — a vector search over embeddings and a lexical search over chunk text run in parallel.
2. **Fusion** — reciprocal rank fusion (RRF) merges the two ranked lists into one.
3. **Rerank** — if a Cohere key is configured, the fused candidates are reranked and anything below the relevance floor is dropped.

The result is a small set of chunks that are inserted into the prompt as context.

## Handoff

A **handoff** is a request for a human agent. It is stored with a status of `pending`, `in_progress` or `resolved`. Handoffs can be created explicitly by the user or automatically after repeated unanswered replies. See [Conversations and handoffs](/docs/guides/conversations-and-handoffs).

## Widget

The **widget** is the floating chat button injected by `widget.js`. It loads an iframe that renders the same chat UI as the preview page. The widget talks to the chat endpoint as an anonymous caller and is authorised by the bot's domain allow-list and optional embed secret.

## Provider

A **provider** is the external model API used for chat or embeddings. ForgeAgent supports Gemini, Groq, OpenAI and Anthropic for chat, and Gemini or OpenAI for embeddings. The platform keys are used by default; a tenant can bring its own key.

## Plan

A **plan** controls the daily request allowance and the per-minute burst limit. The default free plan allows 50 requests per day and 10 per minute. See [Limits and quotas](/docs/reference/limits-and-quotas).
