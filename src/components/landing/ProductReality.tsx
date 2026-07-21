import { ForgeIcon } from './ForgeIcon';

const candidates = [
  {
    source: 'shipping-policy.md',
    passage: 'Address changes',
    excerpt: 'Customers may update a delivery address until warehouse packing begins.',
    score: 94,
    state: 'Selected',
  },
  {
    source: 'orders-guide.pdf',
    passage: 'Edit an open order',
    excerpt: 'Open Orders, choose the active order, then select Change delivery details.',
    score: 87,
    state: 'Selected',
  },
  {
    source: 'returns.txt',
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
        <p className="forge-kicker"><span>Chapter 03</span> / Evidence</p>
        <div>
          <h2 className="forge-display" id="retrieval-demo-title">See exactly what shaped the answer.</h2>
          <p>Candidate passages remain visible through ranking, selection and citation. Low-relevance context is excluded before it reaches the model.</p>
        </div>
      </div>

      <div className="retrieval-demo">
        <header className="retrieval-demo__header">
          <div>
            <span className="forge-label">Question / q_4821</span>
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
            <span><ForgeIcon name="retrieval" /> Candidate passages</span>
            <small>Ranked before generation</small>
          </div>
          <ol className="candidate-list">
            {candidates.map((candidate, index) => (
              <li className={candidate.state === 'Selected' ? 'candidate candidate--selected' : 'candidate'} key={candidate.source}>
                <div className="candidate__meta">
                  <span className="forge-mono">P{index + 1}</span>
                  <span><ForgeIcon name="document" /> {candidate.source}</span>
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

        <div className="retrieval-demo__transfer" aria-hidden="true">
          <span>retrieve</span><i /><b>02</b><i /><span>ground</span>
        </div>

        <div className="retrieval-demo__answer">
          <div className="retrieval-demo__column-title">
            <span><ForgeIcon name="answer" /> Generated answer</span>
            <span className="forge-status forge-status--grounded"><i aria-hidden="true" /> Grounded</span>
          </div>
          <div className="answer-sheet">
            <p>You can update the delivery address until warehouse packing begins. <a href="#citation-shipping" aria-label="Citation 1: shipping policy">[1]</a></p>
            <p>Open <strong>Orders</strong>, choose the active order, then select <strong>Change delivery details</strong>. <a href="#citation-order-guide" aria-label="Citation 2: order guide">[2]</a></p>
            <p className="answer-sheet__boundary">If packing has already started, the source material does not describe another self-service option.</p>
          </div>
          <div className="citation-list" aria-label="Citations used in the answer">
            <div id="citation-shipping"><ForgeIcon name="citation" /><span>[1]</span><div><strong>shipping-policy.md</strong><small>Address changes · passage 14</small></div></div>
            <div id="citation-order-guide"><ForgeIcon name="citation" /><span>[2]</span><div><strong>orders-guide.pdf</strong><small>Edit an open order · page 6</small></div></div>
          </div>
          <footer className="retrieval-demo__result">
            <span><ForgeIcon name="check" /> 2 claims supported</span>
            <span>1 unrelated passage excluded</span>
          </footer>
        </div>
      </div>
    </section>
  );
}
