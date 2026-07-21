import { EvidenceTrace } from './EvidenceTrace';

const controls = [
  ['Source boundary', 'Retrieved chunks are isolated and claims must be supported by the cited chunk.'],
  ['Provider routing', 'BYOK, pooled Gemini keys, NVIDIA routes, and Groq fallback use cooldown-aware sequencing.'],
  ['No-answer behavior', 'Specialized agents stop when relevant context is missing instead of guessing from general knowledge.'],
  ['Human handoff', 'Pending handoffs remain visible in the dashboard and can receive agent replies.'],
];

export function ControlAndReliability() {
  return (
    <section className="forge-section reliability" id="reliability">
      <div className="forge-section__intro">
        <p className="forge-kicker">Control and reliability</p>
        <h2 className="forge-display">Trust comes from visible constraints.</h2>
      </div>
      <div className="reliability__layout">
        <div className="reliability__controls">
          {controls.map(([title, detail], index) => <article key={title}><span className="forge-mono">C{index + 1}</span><h3>{title}</h3><p>{detail}</p></article>)}
        </div>
        <div className="reliability__trace"><EvidenceTrace compact /><p className="forge-mono">selected passages → structured answer → source references</p></div>
      </div>
    </section>
  );
}

