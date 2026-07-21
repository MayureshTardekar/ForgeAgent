# ForgeAgent landing redesign — Forged Evidence

## Audit

The previous landing page used a floating blurred navigation bar, a split-screen hero, a neon-lime accent for nearly every emphasis, invented Acme product data, sparkle iconography, blurred orbs, a bento feature grid, oversized rounded cards, and repeated entrance/parallax motion. Those patterns made the page read like a fashionable AI template before it explained ForgeAgent's actual retrieval model.

The product itself is more specific. Documents are extracted, split on sentence boundaries, summarized for context, embedded, and stored in Postgres. Queries use hybrid semantic and full-text retrieval with reciprocal-rank fusion, an optional Cohere rerank step, a five-chunk prompt cap, structured `{ answer, citations }` output, and provider fallback. The dashboard exposes agents, documents, configuration, actions, domain controls, conversations, analytics, handoffs, and an embed snippet.

## Design concept

**Forged Evidence** treats ForgeAgent as a technical instrument for constructing source-grounded answers. Its proprietary motif, the **Evidence Trace**, follows a question through query embedding, hybrid retrieval, passage selection, answer construction, and citations. Rejected branches remain visible so the system communicates selection rather than magic.

The page uses editorial sequencing instead of a split hero or bento grid: proposition, trace, retrieval process, real product surfaces, reliability system, integration, open-source implementation, and one final action.

## Token strategy

Global values live in `src/design-system/tokens.css`; components consume semantic roles such as paper, ink, line, muted text, ember action, source, verified, and warning. Typography is separated in `typography.css`, with Instrument Serif for editorial display, IBM Plex Sans for interface copy, and IBM Plex Mono for evidence and code. Layout uses a 4px-derived spacing scale, a 12-column maximum-width grid, restrained radii, and low-elevation borders.

## Motion approach

Motion explains sequence. The Evidence Trace advances a small pulse along the retrieval path, selected nodes settle into an active state, and controls use short state transitions. There is no scroll-jacking, parallax, decorative entrance choreography, or ambient blob motion. `prefers-reduced-motion` disables the trace pulse and all nonessential transitions.

## Responsive approach

The trace changes from a horizontal instrument at desktop widths to a vertical, readable sequence on small screens. Product surfaces use an explicit selector instead of a dense card wall. Tables become labeled rows; code wraps safely; navigation collapses to a keyboard-accessible menu. Content widths and type scale fluidly from 375px through 1920px.

