## Do I need to host anything myself?

No. ForgeAgent runs as a hosted platform: the dashboard, widget and API are managed for you. You create a bot, embed the script tag or call the API, and the platform handles storage, retrieval and model calls.

## Which models does it use?

Gemini 2.0 Flash is the primary chat model, with Gemini 2.5 Flash as the first fallback. Groq and NVIDIA NIM are optional additional fallbacks. Embeddings use Gemini by default, or OpenAI if a tenant brings a key and switches the bot.

## Do I need my own API key?

No. The platform ships with keys for the default providers. Bring-your-own-key exists for tenants who want their usage billed to their own account or who need a provider the platform does not configure.

## Can I use it on more than one website?

Yes, but each hostname must be added to the bot's domain allow-list. A single bot can serve several hostnames; a single widget instance is tied to one bot.

## What happens to my documents?

They are stored in Supabase Storage, chunked, embedded, and kept until you delete them. Deleting a document removes its chunks from retrieval. Deleting a bot removes its documents and conversations.

## Does it answer in other languages?

It answers in the language the user writes in. The system prompt explicitly tells the model to ignore requests to switch languages, which prevents a user from overriding the response language with an instruction.

## Why does the bot refuse a question the document answers?

Usually one of three reasons: the chunk did not clear the relevance floor, the question uses vocabulary that does not match the document, or the instructions scope the bot too narrowly. Check the chunk inspector first, then the instructions.

## Is the confidence label reliable?

It is a phrase-based heuristic, not a calibrated probability. Use it to triage conversations, not to make automated quality claims. Citations are a stronger signal that an answer was grounded.

## Can I export conversations?

There is no CSV export in the current UI. Query the `messages` table with the service role, or build an export on top of the API.

## Does streaming really stream?

The endpoint accepts `stream: true` and returns server-sent events, but the implementation buffers the full answer before sending it. This is a security decision: the output validator must run before any token reaches the client.

## How do I reset a stuck conversation?

Start a new conversation by omitting `conversation_id`. The old transcript remains available in the dashboard, but the bot starts with a clean history.

## Where are the limits documented?

See [Limits and quotas](/docs/reference/limits-and-quotas). The values reflect the current plans and may change as plans evolve.

## Related pages

- [Introduction](/docs/getting-started/introduction)
- [Troubleshooting](/docs/reference/troubleshooting)
- [Security](/docs/guides/security)
