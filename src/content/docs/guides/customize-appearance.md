Appearance and behaviour are configured per bot. The goal is to make the assistant feel like part of your product without giving it facts it cannot support.

## Identity

| Setting | Where it appears |
| --- | --- |
| Bot name | Widget header, dashboard lists, citations |
| Avatar | Widget header and launcher when no `data-avatar-url` is supplied |
| Primary colour | Accent colour inside the widget |
| Welcome message | First bubble when the widget opens |

Keep the welcome message short. A good pattern is one sentence of scope plus one sentence of invitation: *"I can help with orders, returns and product questions. What do you need?"*

## Conversation starters

**Suggested messages** are chips shown above the input before the first message. They work best as real user questions, not feature names:

- Good: "How do I return an item?"
- Weak: "Returns"

**Quick replies** are short buttons offered after the welcome message. Use three to five at most; more turns the widget into a menu.

**Welcome CTA** adds a single button with a label and URL. Use it for one high-value action such as booking a demo or opening the pricing page.

## Tone and scope

The configuration form separates four related ideas:

- **Instructions** describe what the bot may do and how it should answer.
- **Response style** selects a preset: Balanced, Support, Sales, Education or Compliance.
- **Business context** tells the model who the users are and what they are trying to accomplish.
- **Brand voice** constrains language, formality and jargon.

A useful split is: instructions are rules, business context is background, brand voice is style. If an answer is wrong, fix the knowledge base. If an answer is rude or off-brand, fix the voice. If an answer is out of scope, fix the instructions.

## Handoff guidance

When a user asks for a person, or the bot escalates automatically, the handoff message is built from this field. Include what the human agent needs to know:

> "I've let the support team know. They will need your order number and the email on the account."

Avoid promising a response time unless you can meet it.

## Widget themes

The chat surface supports a small set of built-in themes. A theme controls bubble shape, background treatment and the overall feel; the primary colour and avatar still apply on top.

If you need a closer match, prefer the theme closest to your brand and adjust the primary colour rather than overriding the iframe with CSS. The iframe is a separate document, so page styles do not reach inside it.

## Accessibility

- Keep the primary colour dark enough for white text. The default `#6366f1` passes for normal text sizes.
- Do not rely on colour alone to convey state; the widget already uses text labels for errors.
- Provide an alternative contact route on the page for users who cannot use a chat widget.
- If you hide the launcher with `data-hide-button`, make sure your own trigger is a real `<button>` with an accessible name.

## Preview before publishing

The **Preview** page renders the same widget component used in production. Check three things there:

1. The welcome message and suggested chips fit on a phone-width screen.
2. The avatar is not distorted. Square images work best.
3. The CTA opens the right URL in a new tab.

## Related pages

- [Create a bot](/docs/guides/create-a-bot)
- [Embed the widget](/docs/guides/embed-the-widget)
- [Conversations and handoffs](/docs/guides/conversations-and-handoffs)
