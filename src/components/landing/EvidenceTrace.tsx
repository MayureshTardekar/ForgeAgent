const stages = [
  { index: '01', label: 'Source', detail: 'your documents', tone: 'neutral' },
  { index: '02', label: 'Passage', detail: 'indexed chunks', tone: 'neutral' },
  { index: '03', label: 'Evidence', detail: 'selected context', tone: 'selected' },
  { index: '04', label: 'Answer', detail: 'claim + citation', tone: 'verified' },
];

export function EvidenceTrace() {
  return (
    <figure className="evidence-trace" aria-label="ForgeAgent trace: source, passage, evidence, answer">
      <figcaption className="evidence-trace__header">
        <span className="forge-kicker">ForgeAgent trace</span>
        <span>Evidence remains attached to the answer</span>
      </figcaption>
      <div className="evidence-trace__rail" aria-hidden="true"><span className="evidence-trace__progress" /></div>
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
    </figure>
  );
}
