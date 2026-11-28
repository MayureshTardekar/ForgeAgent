ForgeAgent is a multi-tenant platform for building retrieval-augmented (RAG) chatbots that answer from your own documents instead of from the model's general memory. You create a bot, give it a knowledge base, choose how it should behave, and drop a single script tag on your website.

The project started as a security evaluation: most "chatbot builder" products are easy to launch but hard to reason about once untrusted documents and multiple tenants enter the picture. ForgeAgent keeps the builder workflow simple while putting guardrails in the request path rather than in a prompt.

## What you can do

- **Create a bot in under a minute.** Pick one of eight templates or start from scratch, then tune the welcome message, instructions and tone.
- **Ground answers in your content.** Upload PDF, TXT, MD or CSV files, or point the scraper at a URL and let it crawl subpages.
- **Control the widget's look.** Avatar, colours, theme, suggested questions, quick replies and a call-to-action button.
- **Hand off to a human.** Users can ask for a person, and the bot escalates automatically after repeated unanswered questions.
- **Watch what happens.** Conversations, message confidence, citations, usage and handoff queues are all visible in the dashboard.
- **Receive events.** Webhooks push new conversations and unanswered questions to your own backend.

## How the pieces fit

A request moves through four stages:

1. **Widget or API** — the browser widget, an embedded iframe, or your own server calls the chat endpoint.
2. **Edge function** — validates the caller, resolves the tenant and bot, checks the domain allow-list and plan limits.
3. **Retrieval** — hybrid vector plus lexical search, reciprocal rank fusion, then an optional Cohere rerank.
4. **Generation and validation** — the answer is generated, sanitized, checked for citations, persisted, and only then returned to the client.

Each stage is described in more detail in [Core concepts](/docs/getting-started/core-concepts) and [Security](/docs/guides/security).

## Who this is for

The dashboard is built for people who want a working assistant without maintaining a vector database by hand. The API and webhook surface is there for teams that want to embed the same bot in a product, a help centre or an internal tool.

> **Note**
> ForgeAgent is a final-year MCA project, not a hosted commercial service. The deployment you are reading about runs on Supabase and a Vite front end. Treat the numbers and limits in these pages as the defaults of this deployment, not as a service-level agreement.

## Next steps

- [Quickstart](/docs/getting-started/quickstart) — create your first bot end to end.
- [Core concepts](/docs/getting-started/core-concepts) — the vocabulary used across the docs.
- [Create a bot](/docs/guides/create-a-bot) — templates and configuration in detail.
