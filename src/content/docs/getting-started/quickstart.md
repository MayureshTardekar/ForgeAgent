This page walks through the shortest path from an empty dashboard to a bot answering on your site. It should take about five minutes.

## Before you start

You need an account on the deployment you are using, and at least one document or public URL that describes your product. A support FAQ, a pricing page or an onboarding guide all work well.

> **Tip**
> Start with a small, clean document. A ten-page PDF with clear headings gives better answers than a 200-page export with tables and footers.

## 1. Create a bot

1. Open **Dashboard → My Bots**.
2. Select **Create bot**.
3. Choose a template. **Customer Support** is a safe default; **Custom Bot** starts with an empty personality.
4. Give the bot a name and confirm.

ForgeAgent creates the bot, its configuration row and its default settings. The new bot appears in the list with an inactive or active badge depending on the template.

## 2. Add knowledge

1. Open the bot and select **Manage Documents**.
2. Drag a PDF, TXT, MD or CSV file onto the upload area, or paste a URL into the scrape field.
3. Wait for the status to move from **Pending** to **Processing** and then **Completed**.

A document is split into overlapping chunks before it is embedded. The chunk count and vector health are shown on the same page, so you can confirm that something was actually indexed.

## 3. Test the bot

1. Open **Preview** from the bot header.
2. Ask a question that is answered directly in your document.
3. Ask a question that is not covered, and check that the bot declines instead of inventing an answer.

The preview uses the same endpoint as the live widget, so a good answer here is a good sign for production.

## 4. Put it on your site

1. Open the bot's **Overview** tab.
2. Copy the embed snippet.
3. Paste it just before the closing `</body>` tag on your site.
4. Add your site's hostname to the **Security → Domain Whitelist**.

If the widget loads but the bot refuses to answer, the domain allow-list is the first thing to check.

## 5. Watch the first conversations

Open **Dashboard → Conversations** after a few test messages. Each assistant message carries a confidence label, and answers that used retrieved chunks show their sources. **Analytics** aggregates the same data over time.

## What to do next

- Tune the bot's instructions and tone in [Customise appearance](/docs/guides/customize-appearance).
- Read [Knowledge base](/docs/guides/knowledge-base) before uploading a large corpus.
- Review [Security](/docs/guides/security) before going live.
- Connect [Webhooks](/docs/guides/webhooks) if you want events in your own system.
