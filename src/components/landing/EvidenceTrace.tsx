const stages = [
  { index: '01', label: 'Question', detail: 'visitor query', tone: 'neutral' },
  { index: '02', label: 'Search', detail: 'vector + FTS', tone: 'source' },
  { index: '03', label: 'Retrieve', detail: '12 candidates', tone: 'source' },
  { index: '04', label: 'Select', detail: 'up to 5 chunks', tone: 'selected' },
  { index: '05', label: 'Answer', detail: 'structured output', tone: 'verified' },
  { index: '06', label: 'Cite', detail: 'source references', tone: 'verified' },
];

export function EvidenceTrace({ compact = false }: { compact?: boolean }) {
  return (
    <figure className={`evidence-trace${compact ? ' evidence-trace--compact' : ''}`} aria-label="Evidence Trace: question, search, retrieved sources, selected passages, answer, and citations">
      <figcaption className="evidence-trace__header">
        <span className="forge-kicker">Evidence Trace / live model</span>
        <span className="evidence-trace__status"><i aria-hidden="true" /> trace complete</span>
      </figcaption>
      <div className="evidence-trace__rail" aria-hidden="true"><span /></div>
      <ol className="evidence-trace__stages">
        {stages.map((stage) => (
          <li className={`evidence-node evidence-node--${stage.tone}`} key={stage.index}>
            <span className="evidence-node__index">{stage.index}</span>
            <span className="evidence-node__point" aria-hidden="true" />
            <strong>{stage.label}</strong>
            <small>{stage.detail}</small>
          </li>
        ))}
      </ol>
      {!compact && (
        <div className="evidence-trace__branch">
          <span aria-hidden="true" />
          <div><b>Rejected branch</b><small>low relevance · not sent to model</small></div>
        </div>
      )}
    </figure>
  );
}

