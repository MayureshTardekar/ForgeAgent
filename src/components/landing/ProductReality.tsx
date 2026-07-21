import { FileText, Search } from 'lucide-react';

const candidates = [
  {
    source: 'shipping-policy.md',
    passage: 'Address changes',
    excerpt: 'Customers may update a delivery address until warehouse packing begins.',
    score: 94,
    state: 'Selected',
  },
  {
    source: 'order-guide.pdf',
    passage: 'Edit an open order',
    excerpt: 'Open Orders, choose the active order, then select Change delivery details.',
    score: 87,
    state: 'Selected',
  },
  {
    source: 'returns.md',
    passage: 'Return window',
    excerpt: 'Unused items can be returned within 30 days of delivery.',
    score: 41,
    state: 'Excluded',
  },
];

export function ProductReality() {
  return (
    <section className="forge-section product-reality" id="capabilities" aria-labelledby="retrieval-demo-title">
      <div className="forge-section__intro">
        <p className="forge-kicker">Retrieval demonstration</p>
        <div>
          <h2 className="forge-display" id="retrieval-demo-title">Answers with an evidence trail.</h2>
          <p>ForgeAgent retrieves relevant passages from your knowledge base and keeps the answer connected to its sources.</p>
        </div>
      </div>

      <div className="retrieval-demo">
        <header className="retrieval-demo__header">
          <div>
            <span className="forge-label">Question</span>
            <p>Can I change my delivery address after placing an order?</p>
          </div>
          <dl>
            <div><dt>Search</dt><dd>semantic + keyword</dd></div>
            <div><dt>Pool</dt><dd>12 candidates</dd></div>
            <div><dt>Context</dt><dd>2 passages</dd></div>
          </dl>
        </header>

        <div className="retrieval-demo__query">
          <div className="retrieval-demo__column-title">
            <span><Search aria-hidden="true" /> Candidate passages</span>
            <small>Ranked before generation</small>
          </div>
          <ol className="candidate-list">
            {candidates.map((candidate, index) => (
              <li className={candidate.state === 'Selected' ? 'candidate candidate--selected' : 'candidate'} key={candidate.source}>
                <div className="candidate__meta">
                  <span className="forge-mono">P{index + 1}</span>
                  <span><FileText aria-hidden="true" /> {candidate.source}</span>
                  <strong>{candidate.state}</strong>
                </div>
                <h3>{candidate.passage}</h3>
                <p>{candidate.excerpt}</p>
                <div className="candidate__score">
                  <span aria-label={`${candidate.score} percent relevance`}><i style={{ width: `${candidate.score}%` }} /></span>
                  <b>{candidate.score}% relevance</b>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <div className="retrieval-demo__answer">
          <div className="retrieval-demo__column-title">
            <span>Generated answer</span>
            <span className="forge-status forge-status--grounded"><i aria-hidden="true" /> Grounded</span>
          </div>
          <div className="answer-sheet">
            <p>You can update the delivery address until warehouse packing begins. <a href="#citation-shipping" aria-label="Citation 1: shipping policy">[1]</a></p>
            <p>Open <strong>Orders</strong>, choose the active order, then select <strong>Change delivery details</strong>. <a href="#citation-order-guide" aria-label="Citation 2: order guide">[2]</a></p>
            <p>If packing has already started, the source material does not describe another self-service option.</p>
          </div>
          <div className="citation-list" aria-label="Citations used in the answer">
            <div id="citation-shipping"><span>[1]</span><div><strong>shipping-policy.md</strong><small>Address changes · passage 14</small></div></div>
            <div id="citation-order-guide"><span>[2]</span><div><strong>order-guide.pdf</strong><small>Edit an open order · page 6</small></div></div>
          </div>
          <footer className="retrieval-demo__result">
            <span>2 claims supported</span>
            <span>1 unrelated passage excluded</span>
          </footer>
        </div>
      </div>
    </section>
  );
}
