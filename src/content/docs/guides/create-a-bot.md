A bot is created from a template and then configured. This page covers both steps and the fields that affect answer quality.

## Templates

| Template | Best for | What it pre-fills |
| --- | --- | --- |
| Customer Support | Help desks and product questions | Support tone, handoff guidance |
| Sales Assistant | Lead qualification | Sales tone, CTA-oriented replies |
| Onboarding Guide | New-user walkthroughs | Step-by-step instruction style |
| FAQ Bot | Static question sets | Short, direct answers |
| Lead Generation | Capture and qualify leads | Follow-up questions |
| Feedback Collector | Surveys and feedback | Conversational prompts |
| Appointment Booking | Scheduling | Booking-oriented replies |
| Custom Bot | Anything else | Empty defaults |

Templates are not locked in. You can change the instructions, provider and appearance of any bot after creation.

## Create the bot

1. Go to **Dashboard → My Bots** and select **Create bot**.
2. Pick a template card.
3. Enter a name. The name is shown in the widget header and in conversation lists.
4. Confirm. The bot is created with a configuration row and an embed secret.

## Configuration fields

Open the bot and switch to the **Configuration** tab. The form is grouped into behaviour, appearance and provider sections.

### Behaviour

| Field | What it does | Advice |
| --- | --- | --- |
| Welcome message | First message shown when the widget opens | Keep it to one or two sentences and state what the bot can help with. |
| Bot instructions | Standing rules for the model | Be specific about scope. "Only answer questions about our product" works better than "be helpful". |
| Response style | Preset tone: Balanced, Support, Sales, Education, Compliance | Pick the closest preset, then refine with brand voice. |
| Client business context | Who the users are and what they need | One short paragraph is enough. It is injected into the prompt. |
| Brand voice | Tone and language constraints | Useful for things like "friendly, no jargon, Hinglish is fine". |
| Handoff guidance | What to say when escalating | Include what information the human agent needs. |

### Appearance

| Field | What it does |
| --- | --- |
| Bot avatar | Image shown in the widget header and launcher |
| Primary colour | Accent used by the widget |
| Suggested messages | Chips shown above the input to start a conversation |
| Quick replies | Short reply buttons offered after the welcome message |
| Welcome CTA | Optional button with a label and URL |

### Provider

| Field | Options |
| --- | --- |
| Chat model | Gemini Flash, Groq LLaMA, OpenAI, Claude |
| Embedding model | Gemini Embed, OpenAI Ada |
| Use own key | Route requests through a key stored in **Settings → API keys** |

> **Important**
> Changing the embedding model after documents are indexed does not re-embed existing chunks. Re-index the documents if you switch embedding providers.

## Write better instructions

Instructions are the highest-leverage field. Three rules cover most cases:

1. **Name the scope.** Tell the bot what it is responsible for and what it should refuse.
2. **Describe the shape of a good answer.** For example: "Answer in two or three sentences, then list the next step."
3. **Say what to do when unsure.** "If the documents do not contain the answer, say so and offer a human handoff."

Avoid putting facts into the instructions. Facts belong in the knowledge base, where they are retrieved with citations. Instructions should describe behaviour.

## Activate and preview

A bot has an active flag. An inactive bot still exists and can be previewed, but the widget and API reject requests for it. Use **Preview** to test before flipping the flag.

## Related pages

- [Knowledge base](/docs/guides/knowledge-base)
- [Customise appearance](/docs/guides/customize-appearance)
- [Embed the widget](/docs/guides/embed-the-widget)
