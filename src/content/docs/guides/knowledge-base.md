The knowledge base is what makes the bot useful. Retrieval quality depends more on the source material than on the model, so this page is worth reading before you upload a large corpus.

## Supported sources

### File upload

| Format | Notes |
| --- | --- |
| PDF | Text is extracted; scanned image-only PDFs will not produce usable text. |
| TXT | Plain text, UTF-8 preferred. |
| MD | Markdown is read as text, including code fences. |
| CSV | Read as text; wide tables are hard to retrieve. |

Limits: **10 MB per file**, filename up to 255 characters. Uploading is a two-step process — the file is stored first, then a processing job extracts and embeds the text.

### URL scraping

Paste a URL into the scrape field on the documents page. The scraper fetches the page, converts the HTML to text, and optionally follows internal links that share the same origin and path prefix.

| Setting | Default | Notes |
| --- | --- | --- |
| Crawl subpages | On | Discovers up to 12 internal pages. |
| Maximum text | 500 KB per page | Content beyond the cap is truncated. |
| Chunks per scrape | 50 | Excess chunks are dropped. |

Scraping is best for documentation sites and public help centres. It is a poor fit for pages that render content with JavaScript only, or for sites that block automated requests.

## How documents become chunks

1. **Extract** — text is pulled out of the file or page.
2. **Summarise** — a short document summary is generated and prepended to each chunk so that small slices keep some global context.
3. **Chunk** — text is split on sentence boundaries into pieces of about 2,048 characters, with a 200-character overlap between neighbours.
4. **Embed** — each chunk is embedded in small parallel batches and stored with its document and bot identifiers.
5. **Complete** — the document status moves to `completed`.

A single document is capped at **150 chunks**. If your file produces more, only the first 150 are stored and the rest are dropped. Split very large manuals into several documents instead of relying on one upload.

## Document statuses

| Status | What it means |
| --- | --- |
| `pending` | Uploaded, waiting for the processing job. |
| `processing` | Text extraction or embedding is running. |
| `completed` | Chunks are indexed and available to retrieval. |
| `failed` | Extraction or embedding failed. Re-index or re-upload. |

The documents page also shows a vector health card with the number of chunks and a quick check that embeddings are present. Use it to confirm that a completed document actually produced vectors.

## Inspect chunks

Open the chunk inspector from a document row to read the text that was actually indexed. This is the fastest way to diagnose a bad answer: if the chunk is garbled, the model never had a chance.

Common chunk problems:

- **Headers and footers repeated on every page** — the chunk is mostly boilerplate.
- **Tables flattened into a single line** — column relationships are lost.
- **Code blocks split mid-line** — retrieval still works, but the answer may quote half a command.

## Best practices

- Prefer clean, prose-heavy sources over slide decks and scanned forms.
- Give each document a clear title. The filename is used in citations.
- Split a large manual by chapter. Several focused documents retrieve better than one giant file.
- Remove stale documents. An outdated policy competes with the current one.
- Re-index after changing the embedding provider. Vectors from different models are not comparable.
- Test with the exact questions your users ask, not with the document's own headings.

## Deleting and re-indexing

Deleting a document removes its chunks from retrieval immediately. Re-indexing regenerates chunks from the stored file without re-uploading it. Both actions are available from the document row menu.

> **Warning**
> Deleting a document does not delete past conversations that cited it. The citation text remains in message history, but the source link will no longer resolve.
