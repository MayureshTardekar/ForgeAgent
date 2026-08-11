<<<<<<< Updated upstream
<div align="center">

# ForgeAgent

### Turn your documents into an AI agent that lives on your website.

Build a custom AI chatbot for your business in under 5 minutes — no code, no AI expertise, no per-message pricing traps. Upload your docs, customize the personality, paste one line of code. Your bot is live.

[Live Demo](#) · [Get Started](#-quick-start) · [Why AgentForge](#why-agentforge)

<br/>

<!-- Replace with hero screenshot of the dashboard or live widget -->
<img src="docs/screenshots/hero.png" alt="AgentForge hero" width="900"/>

</div>

---

## The Problem

Setting up a real AI chatbot for your business today means picking your poison:

- **Off-the-shelf SaaS bots** — generic, expensive per-message, your customer data lives on their servers.
- **Build it yourself** — weeks of stitching together LLMs, vector databases, embedding pipelines, and a frontend.
- **Hire a consultant** — slow, costly, and you're locked in forever.

What's missing: a tool that lets a non-technical owner take their existing knowledge — product docs, FAQs, manuals, policies — and turn it into a chatbot that **actually knows their business**, in the time it takes to brew a coffee.

That's AgentForge.

---

## What AgentForge Does

AgentForge is a no-code AI agent builder. You bring the knowledge — it builds the bot.

1. **Upload your documents** (PDF, Markdown, plain text)
2. **Pick a template and personality** (Support, Sales, FAQ, Onboarding…)
3. **Copy one line of HTML** onto your website
4. **Your bot is live** — answering visitor questions 24/7, grounded in your own content

Think of it as ChatGPT, but one that knows *only* your business and stays completely under your control.

<!-- Screenshot: bot builder / template selection screen -->
<div align="center">
  <img src="docs/screenshots/bot-builder.png" alt="Bot builder" width="850"/>
</div>

---

## Why AgentForge

|                              | Generic SaaS bots | DIY (LangChain, etc.) | **AgentForge** |
| ---------------------------- | :---------------: | :-------------------: | :------------: |
| Time to deploy               |      Minutes      |      Days–weeks       |   **Minutes**  |
| Coding required              |       None        |      A lot of it      |    **None**    |
| Answers grounded in your docs |    Sometimes      |    If you build it    |    **Always**  |
| Own your data                |        No         |          Yes          |     **Yes**    |
| Multi-bot, multi-document    |     Limited       |     Custom build      |  **Built in**  |
| Analytics included           |    Paid tier      |    Build yourself     |  **Built in**  |
| Bring your own API keys      |       Rare        |          Yes          |     **Yes**    |
| Open source                  |        No         |   Pieces of it        |     **Yes**    |

In one line: **the speed of SaaS, the control of DIY, the price of neither.**

---

## Features

### Bring Your Own Knowledge
Drop in PDFs, Markdown, or text files. AgentForge automatically extracts text, splits it into semantic chunks, and embeds them into a searchable vector store. No preprocessing, no labeling, no schema design.

### RAG That Actually Works
Every reply is grounded in your documents using retrieval-augmented generation with `pgvector` cosine similarity search. Answers come from *your* content — not the model's imagination. No hallucinations, no off-topic drift.

### Drop-In Chat Widget
One `<script>` tag and your bot is on any website — Shopify, WordPress, Webflow, plain HTML. Fully themeable: colors, welcome message, position, avatar. Minimizes, remembers conversations, mobile-ready.

### 8 Pre-Built Templates
Start from one of: Customer Support · Sales Assistant · FAQ Bot · Onboarding Guide · Lead Generation · Feedback Collector · Appointment Booking · Custom. Each ships with sensible defaults so you're never staring at a blank screen.

### Multi-Model AI Engine with Auto-Failover
Powered by **Gemini 2.0 Flash** with automatic failover to **Groq's LLaMA 3.3 70B** if the primary is rate-limited or down. Multi-key rotation across the Gemini key pool. Bring your own keys (BYOK) and the system will use yours first.

### Real-Time Analytics
See every conversation, response quality, document health, top user questions, and where your bot is struggling — all in one dashboard. Catch gaps in your knowledge base before customers do.

### Multi-Tenant by Design
Row-level security on every table. Bots, documents, conversations, and visitors are completely isolated between users. Build an agency offering — every client gets their own walled garden.

<!-- Screenshot: dashboard analytics view -->
<div align="center">
  <img src="docs/screenshots/analytics.png" alt="Analytics dashboard" width="850"/>
</div>

---

## How It Works

```
   Your Documents             Knowledge Layer            Your Website
   ──────────────             ───────────────            ────────────
    PDF · MD · TXT   ─►   Chunked + Embedded   ─►   pgvector Search
                                                          │
                                                          ▼
                                                   Gemini / Groq LLM
                                                          │
                                                          ▼
                                                   Embedded Widget  ─►  Visitor
```

Under the hood:

1. **Ingest** — Documents are split into semantic chunks and embedded using Gemini's `gemini-embedding-001` model (1536-dim, auto-discovered via the Gemini ListModels API).
2. **Store** — Embeddings land in Postgres with the `pgvector` extension, indexed for sub-second cosine similarity search.
3. **Retrieve** — Each visitor question is embedded on the fly; the top-k most relevant chunks for *that bot's namespace* are pulled.
4. **Respond** — Retrieved context + the visitor's question are sent to Gemini Flash; the answer streams back into the widget in under a second.

The entire pipeline runs on **Supabase Edge Functions** — globally distributed, no servers to manage, scales to zero when idle.

<!-- Screenshot: live chat widget on a sample website -->
<div align="center">
  <img src="docs/screenshots/widget.png" alt="Live chat widget" width="850"/>
</div>

---

## Who It's For

- **SaaS founders** — Onboard new signups with a bot trained on your docs. Replace "Read the docs" with "Ask the docs."
- **E-commerce stores** — Pre-purchase questions answered instantly from your product catalog and policies.
- **Agencies** — Stand up branded chatbots for clients in an afternoon. Multi-tenant by default.
- **Internal tools teams** — Build an HR bot, IT helpdesk, or onboarding assistant from your internal wiki.
- **Solo operators** — 24/7 customer support without hiring a single person.

---

## Screenshots

<!-- Add screenshots here. Suggested set: -->

**Dashboard — all your bots at a glance**
<div align="center">
  <img src="docs/screenshots/dashboard.png" alt="Dashboard" width="850"/>
</div>

**Bot configuration — personality, branding, templates**
<div align="center">
  <img src="docs/screenshots/bot-config.png" alt="Bot config" width="850"/>
</div>

**Document upload & processing**
<div align="center">
  <img src="docs/screenshots/documents.png" alt="Documents" width="850"/>
</div>

**Embed code — one line, any site**
<div align="center">
  <img src="docs/screenshots/embed.png" alt="Embed code" width="850"/>
</div>

**Live chat in action**
<div align="center">
  <img src="docs/screenshots/chat-live.png" alt="Live chat" width="850"/>
</div>

---

## Tech Stack

A modern, fully serverless architecture chosen for speed, scale, and developer ergonomics:

| Layer        | Choice                                                                |
| ------------ | --------------------------------------------------------------------- |
| Frontend     | React 18 · TypeScript · Vite · Tailwind · shadcn/ui · TanStack Query  |
| Routing      | React Router v6                                                       |
| Backend      | Supabase (Postgres · Auth · Storage · Edge Functions on Deno)         |
| Vector DB    | pgvector (1536-dim cosine similarity)                                 |
| Primary LLM  | Gemini 2.0 Flash                                                      |
| Fallback LLM | Groq LLaMA 3.3 70B Versatile                                          |
| Embeddings   | gemini-embedding-001 (auto-discovered)                                |
| Hosting      | Vercel (frontend) · Supabase (everything else)                        |

---

## Roadmap

**Live now**
- Multi-bot accounts with auth
- Document RAG pipeline (PDF / MD / TXT)
- Embeddable chat widget
- 8 bot templates + custom
- Multi-model failover (Gemini + Groq)
- Analytics dashboard
- BYOK (backend ready)

**Shipping next**
- BYOK UI for end-users
- Visual flow builder for branching conversations
- Human handoff with live agent inbox
- Multi-language support
- Slack / WhatsApp / Discord delivery channels
- White-label and custom domains for agencies

---
=======
<div align="center">

# AgentForge

### Turn your documents into an AI agent that lives on your website.

Build a custom AI chatbot for your business in under 5 minutes — no code, no AI expertise, no per-message pricing traps. Upload your docs, customize the personality, paste one line of code. Your bot is live.

[Live Demo](#) · [Get Started](#-quick-start) · [Why AgentForge](#why-agentforge)

<br/>

<!-- Replace with hero screenshot of the dashboard or live widget -->
<img src="docs/screenshots/hero.png" alt="AgentForge hero" width="900"/>

</div>

---

## The Problem

Setting up a real AI chatbot for your business today means picking your poison:

- **Off-the-shelf SaaS bots** — generic, expensive per-message, your customer data lives on their servers.
- **Build it yourself** — weeks of stitching together LLMs, vector databases, embedding pipelines, and a frontend.
- **Hire a consultant** — slow, costly, and you're locked in forever.

What's missing: a tool that lets a non-technical owner take their existing knowledge — product docs, FAQs, manuals, policies — and turn it into a chatbot that **actually knows their business**, in the time it takes to brew a coffee.

That's AgentForge.

---

## What AgentForge Does

AgentForge is a no-code AI agent builder. You bring the knowledge — it builds the bot.

1. **Upload your documents** (PDF, Markdown, plain text)
2. **Pick a template and personality** (Support, Sales, FAQ, Onboarding…)
3. **Copy one line of HTML** onto your website
4. **Your bot is live** — answering visitor questions 24/7, grounded in your own contents

Think of it as ChatGPT, but one that knows *only* your business and stays completely under your control.

<!-- Screenshot: bot builder / template selection screen -->
<div align="center">
  <img src="docs/screenshots/bot-builder.png" alt="Bot builder" width="850"/>
</div>

---

## Why AgentForge

|                              | Generic SaaS bots | DIY (LangChain, etc.) | **AgentForge** |
| ---------------------------- | :---------------: | :-------------------: | :------------: |
| Time to deploy               |      Minutes      |      Days–weeks       |   **Minutes**  |
| Coding required              |       None        |      A lot of it      |    **None**    |
| Answers grounded in your docs |    Sometimes      |    If you build it    |    **Always**  |
| Own your data                |        No         |          Yes          |     **Yes**    |
| Multi-bot, multi-document    |     Limited       |     Custom build      |  **Built in**  |
| Analytics included           |    Paid tier      |    Build yourself     |  **Built in**  |
| Bring your own API keys      |       Rare        |          Yes          |     **Yes**    |
| Open source                  |        No         |   Pieces of it        |     **Yes**    |

In one line: **the speed of SaaS, the control of DIY, the price of neither.**

---

## Features

### Bring Your Own Knowledge
Drop in PDFs, Markdown, or text files. AgentForge automatically extracts text, splits it into semantic chunks, and embeds them into a searchable vector store. No preprocessing, no labeling, no schema design.

### RAG That Actually Works
Every reply is grounded in your documents using retrieval-augmented generation with `pgvector` cosine similarity search. Answers come from *your* content — not the model's imagination. No hallucinations, no off-topic drift.

### Drop-In Chat Widget
One `<script>` tag and your bot is on any website — Shopify, WordPress, Webflow, plain HTML. Fully themeable: colors, welcome message, position, avatar. Minimizes, remembers conversations, mobile-ready.

### 8 Pre-Built Templates
Start from one of: Customer Support · Sales Assistant · FAQ Bot · Onboarding Guide · Lead Generation · Feedback Collector · Appointment Booking · Custom. Each ships with sensible defaults so you're never staring at a blank screen.

### Multi-Model AI Engine with Auto-Failover
Powered by **Gemini 2.0 Flash** with automatic failover to **Groq's LLaMA 3.3 70B** if the primary is rate-limited or down. Multi-key rotation across the Gemini key pool. Bring your own keys (BYOK) and the system will use yours first.

### Real-Time Analytics
See every conversation, response quality, document health, top user questions, and where your bot is struggling — all in one dashboard. Catch gaps in your knowledge base before customers do.

### Multi-Tenant by Design
Row-level security on every table. Bots, documents, conversations, and visitors are completely isolated between users. Build an agency offering — every client gets their own walled garden.

<!-- Screenshot: dashboard analytics view -->
<div align="center">
  <img src="docs/screenshots/analytics.png" alt="Analytics dashboard" width="850"/>
</div>

---

## How It Works

```
   Your Documents             Knowledge Layer            Your Website
   ──────────────             ───────────────            ────────────
    PDF · MD · TXT   ─►   Chunked + Embedded   ─►   pgvector Search
                                                          │
                                                          ▼
                                                   Gemini / Groq LLM
                                                          │
                                                          ▼
                                                   Embedded Widget  ─►  Visitor
```

Under the hood:

1. **Ingest** — Documents are split into semantic chunks and embedded using Gemini's `gemini-embedding-001` model (1536-dim, auto-discovered via the Gemini ListModels API).
2. **Store** — Embeddings land in Postgres with the `pgvector` extension, indexed for sub-second cosine similarity search.
3. **Retrieve** — Each visitor question is embedded on the fly; the top-k most relevant chunks for *that bot's namespace* are pulled.
4. **Respond** — Retrieved context + the visitor's question are sent to Gemini Flash; the answer streams back into the widget in under a second.

The entire pipeline runs on **Supabase Edge Functions** — globally distributed, no servers to manage, scales to zero when idle.

<!-- Screenshot: live chat widget on a sample website -->
<div align="center">
  <img src="docs/screenshots/widget.png" alt="Live chat widget" width="850"/>
</div>

---

## Who It's For

- **SaaS founders** — Onboard new signups with a bot trained on your docs. Replace "Read the docs" with "Ask the docs."
- **E-commerce stores** — Pre-purchase questions answered instantly from your product catalog and policies.
- **Agencies** — Stand up branded chatbots for clients in an afternoon. Multi-tenant by default.
- **Internal tools teams** — Build an HR bot, IT helpdesk, or onboarding assistant from your internal wiki.
- **Solo operators** — 24/7 customer support without hiring a single person.

---

## Screenshots

<!-- Add screenshots here. Suggested set: -->

**Dashboard — all your bots at a glance**
<div align="center">
  <img src="docs/screenshots/dashboard.png" alt="Dashboard" width="850"/>
</div>

**Bot configuration — personality, branding, templates**
<div align="center">
  <img src="docs/screenshots/bot-config.png" alt="Bot config" width="850"/>
</div>

**Document upload & processing**
<div align="center">
  <img src="docs/screenshots/documents.png" alt="Documents" width="850"/>
</div>

**Embed code — one line, any site**
<div align="center">
  <img src="docs/screenshots/embed.png" alt="Embed code" width="850"/>
</div>

**Live chat in action**
<div align="center">
  <img src="docs/screenshots/chat-live.png" alt="Live chat" width="850"/>
</div>

---

## Tech Stack

A modern, fully serverless architecture chosen for speed, scale, and developer ergonomics:

| Layer        | Choice                                                                |
| ------------ | --------------------------------------------------------------------- |
| Frontend     | React 18 · TypeScript · Vite · Tailwind · shadcn/ui · TanStack Query  |
| Routing      | React Router v6                                                       |
| Backend      | Supabase (Postgres · Auth · Storage · Edge Functions on Deno)         |
| Vector DB    | pgvector (1536-dim cosine similarity)                                 |
| Primary LLM  | Gemini 2.0 Flash                                                      |
| Fallback LLM | Groq LLaMA 3.3 70B Versatile                                          |
| Embeddings   | gemini-embedding-001 (auto-discovered)                                |
| Hosting      | Vercel (frontend) · Supabase (everything else)                        |

---

## Roadmap

**Live now**
- Multi-bot accounts with auth
- Document RAG pipeline (PDF / MD / TXT)
- Embeddable chat widget
- 8 bot templates + custom
- Multi-model failover (Gemini + Groq)
- Analytics dashboard
- BYOK (backend ready)

**Shipping next**
- BYOK UI for end-users
- Visual flow builder for branching conversations
- Human handoff with live agent inbox
- Multi-language support
- Slack / WhatsApp / Discord delivery channels
- White-label and custom domains for agencies

---

## Quick Start

Want to run it locally or self-host? You'll need Node 18+, a free Supabase project, and a Gemini API key.

```bash
git clone https://github.com/MayureshTardekar/agent-forge.git
cd agent-forge
npm install
cp .env.example .env   # fill in Supabase + Gemini keys
npm run dev            # opens on http://localhost:8080
```

Then run the migrations in `supabase/migrations/` against your Supabase project and deploy the edge functions:

```bash
npx supabase functions deploy chat-response --no-verify-jwt
npx supabase functions deploy process-document --no-verify-jwt
```

Full setup notes, environment variables, and deployment details are in the project's [development guide](./CONTRIBUTING.md) *(coming soon)*.

---

## Contributing

Pull requests welcome. For larger changes, please open an issue first to discuss the direction.

1. Fork the repo
2. `git checkout -b feature/your-feature`
3. Commit (`git commit -m "feat: add your feature"`)
4. Push and open a PR

---

## License

[MIT](./LICENSE) — use it, fork it, ship it, sell it.

---

## Built By

**Mayuresh Tardekar**
[GitHub](https://github.com/MayureshTardekar) · mayutardekar1205@gmail.com

If AgentForge saves you a weekend of work, a star on the repo is the best thank-you.

<div align="center">
  <br/>
  <sub>Made for builders who want AI without the AI tax.</sub>
</div>


---

## Interview prep

Full scratch-to-interview prep (purpose, concepts, question bank, FAQ):

- [docs/interview/!Prep_showdown.md](./docs/interview/!Prep_showdown.md)
- Index: [docs/interview.md](./docs/interview.md)
>>>>>>> Stashed changes

