import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ForgeIcon } from './ForgeIcon';
import { ForgeTrace, type ForgeTraceStep } from './ForgeTrace';

const GITHUB_URL = 'https://github.com/MayureshTardekar/ForgeAgent';

const passages = [
  {
    citation: '01',
    excerpt: 'Customers may update a delivery address until warehouse packing begins.',
    id: 'shipping',
    location: 'Section 2.3',
    score: 94,
    source: 'shipping-policy.md',
    state: 'Selected',
  },
  {
    citation: '02',
    excerpt: 'Open Orders, choose the active order, then select Change delivery details.',
    id: 'orders',
    location: 'Page 6',
    score: 87,
    source: 'orders-guide.pdf',
    state: 'Selected',
  },
  {
    citation: null,
    excerpt: 'Unused items can be returned within 30 days of delivery.',
    id: 'returns',
    location: 'Section 1.1',
    score: 41,
    source: 'returns.txt',
    state: 'Excluded',
  },
] as const;

const traceSteps: ForgeTraceStep[] = [
  { label: 'Source', detail: 'owned knowledge', icon: 'source' },
  { label: 'Passage', detail: 'retrieved chunk', icon: 'chunk' },
  { label: 'Evidence', detail: 'selected context', icon: 'evidence' },
  { label: 'Answer', detail: 'claim + citation', icon: 'answer' },
];

export function EvidenceHero() {
  const [activeId, setActiveId] = useState<(typeof passages)[number]['id']>('shipping');
  const activePassage = passages.find((passage) => passage.id === activeId) ?? passages[0];
  const traceIndex = activePassage.state === 'Excluded' ? 1 : 3;

  return (
    <section className="forge-hero" id="top" aria-labelledby="hero-title">
      <div className="forge-hero__layout">
        <div className="forge-hero__copy">
          <p className="forge-kicker forge-hero__eyebrow"><span>Open source</span> / grounded agents / 2026</p>
          <h1 className="forge-display" id="hero-title"><span>Forge answers</span><span>from evidence.</span></h1>
          <p className="forge-hero__lede">ForgeAgent turns PDFs, Markdown and product knowledge into an embeddable agent that retrieves evidence, cites its sources and stays under your control.</p>
          <div className="forge-action-row">
            <Link className="forge-button" to="/auth">Build an agent <ForgeIcon name="arrow" /></Link>
            <a className="forge-button forge-button--secondary" href={GITHUB_URL} target="_blank" rel="noreferrer">Explore the source <ForgeIcon name="external" /></a>
          </div>
        </div>

        <aside className="forge-hero__statement" aria-label="ForgeAgent product principle">
          <span className="forge-mono">SYSTEM PRINCIPLE / 01</span>
          <p>Every answer starts with a passage you can inspect.</p>
          <i aria-hidden="true" />
        </aside>

        <div className="hero-evidence" id="product" aria-labelledby="hero-evidence-title">
          <header className="hero-evidence__header">
            <span><b id="hero-evidence-title">Evidence engine</b><small>Interactive retrieval trace</small></span>
            <span className="forge-status forge-status--grounded"><i aria-hidden="true" /> Grounded · 2 sources</span>
          </header>

          <div className="hero-evidence__question">
            <span className="forge-label">Question / q_4821</span>
            <p>Can customers update their delivery address after placing an order?</p>
            <span className="forge-mono">semantic + keyword</span>
          </div>

          <div className="hero-evidence__body">
            <div className="hero-evidence__sources">
              <div className="hero-evidence__column-title"><span>Retrieved passages</span><small>Select a passage to inspect its path</small></div>
              <div className="hero-source-list" aria-label="Retrieved source passages">
                {passages.map((passage, index) => (
                  <button
                    className={`hero-source${activeId === passage.id ? ' is-active' : ''}${passage.state === 'Excluded' ? ' is-excluded' : ''}`}
                    type="button"
                    aria-pressed={activeId === passage.id}
                    onClick={() => setActiveId(passage.id)}
                    key={passage.id}
                  >
                    <span className="hero-source__index">P{index + 1}</span>
                    <span className="hero-source__name"><ForgeIcon name="document" /><b>{passage.source}</b><small>{passage.location}</small></span>
                    <span className="hero-source__score">{passage.score}<small>/100</small></span>
                    <span className="hero-source__state">{passage.state}</span>
                  </button>
                ))}
              </div>
              <blockquote key={activePassage.id} className="hero-evidence__passage">
                <span className="forge-label">Active passage</span>
                “{activePassage.excerpt}”
              </blockquote>
            </div>

            <ForgeTrace
              activeIndex={traceIndex}
              caption="Live trace"
              description={activePassage.state === 'Excluded' ? 'Low-relevance passage stops before generation.' : `${activePassage.source} is attached to a supported claim.`}
              steps={traceSteps}
              variant="hero"
            />

            <div className="hero-evidence__answer">
              <div className="hero-evidence__column-title"><span>Grounded answer</span><small>2 claims / 2 citations</small></div>
              <div className="hero-answer-sheet">
                <span className="forge-label">Answer / grounded</span>
                <p className={activeId === 'shipping' ? 'is-traced' : undefined}>Customers can update the delivery address until warehouse packing begins. <a href="#hero-citation-01" aria-label="Citation 1: shipping policy">[01]</a></p>
                <p className={activeId === 'orders' ? 'is-traced' : undefined}>Open <strong>Orders</strong>, choose the active order, then select <strong>Change delivery details</strong>. <a href="#hero-citation-02" aria-label="Citation 2: orders guide">[02]</a></p>
                <p className="hero-answer-sheet__boundary">If packing has started, the current sources do not describe another self-service option.</p>
              </div>
              <div className="hero-citations" aria-label="Answer citations">
                <div id="hero-citation-01" className={activeId === 'shipping' ? 'is-active' : undefined}><span>[01]</span><strong>shipping-policy.md</strong><small>§ 2.3</small></div>
                <div id="hero-citation-02" className={activeId === 'orders' ? 'is-active' : undefined}><span>[02]</span><strong>orders-guide.pdf</strong><small>p. 6</small></div>
                {activeId === 'returns' && <div className="is-excluded"><span>×</span><strong>returns.txt</strong><small>not used</small></div>}
              </div>
            </div>
          </div>

          <div className="hero-evidence__footer">
            <span className="forge-mono">FORGE TRACE / source → passage → evidence → answer → citation</span>
            <span>Trace complete · 2 of 2 claims cited</span>
          </div>
        </div>

        <dl className="forge-hero__metadata" aria-label="Supported formats and stack">
          <div><dt>Knowledge</dt><dd>PDF · Markdown · text</dd></div>
          <div><dt>Models</dt><dd>Gemini · Groq fallback</dd></div>
          <div><dt>Storage</dt><dd>Supabase · pgvector</dd></div>
          <div><dt>Delivery</dt><dd>One-script embed</dd></div>
        </dl>
      </div>
    </section>
  );
}
