const gaps = [
  ['Unsupported question', 'Do you support SAML single sign-on?', 'Missing source'],
  ['Weak evidence', 'How long are deleted conversations retained?', 'Review evidence'],
  ['Frequently requested topic', 'Can I import an existing help center?', 'Repeated question'],
  ['Document needs updating', 'The shipping cutoff changed this month.', 'Source is stale'],
];

export function ImprovementLoop() {
  return (
    <section className="forge-section improvement-loop" id="improvement" aria-labelledby="improvement-title">
      <div className="forge-section__intro">
        <p className="forge-kicker">Improvement loop</p>
        <div>
          <h2 className="forge-display" id="improvement-title">See what your knowledge does not answer.</h2>
          <p>Conversation review turns unsupported or weak answers into a practical source-maintenance queue.</p>
        </div>
      </div>

      <div className="improvement-layout">
        <div className="gap-list" role="list" aria-label="Example knowledge gaps">
          <header><span>Signal</span><span>Conversation evidence</span><span>Next action</span></header>
          {gaps.map(([signal, question, action], index) => (
            <article role="listitem" key={signal}>
              <div><span className="forge-mono">G{index + 1}</span><strong>{signal}</strong></div>
              <p>{question}</p>
              <span className="gap-list__action">{action}</span>
            </article>
          ))}
        </div>

        <ol className="improvement-path" aria-label="Knowledge improvement sequence">
          <li><span>01</span><strong>Conversation</strong><small>Review the received answer</small></li>
          <li><span>02</span><strong>Gap queue</strong><small>Group missing or weak evidence</small></li>
          <li><span>03</span><strong>Source update</strong><small>Add or revise owned knowledge</small></li>
          <li><span>04</span><strong>Re-index</strong><small>Make the new passages retrievable</small></li>
        </ol>
      </div>
    </section>
  );
}
