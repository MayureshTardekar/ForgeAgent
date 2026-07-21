const signals = [
  ['Open source', 'Inspect the implementation'],
  ['Source-grounded', 'Answers retain citations'],
  ['One-script embed', 'Framework-independent loader'],
  ['Multi-agent workspace', 'Separate knowledge per agent'],
];

export function CredibilityStrip() {
  return (
    <aside className="credibility-strip" aria-label="ForgeAgent product facts">
      <div className="credibility-strip__inner">
        {signals.map(([title, detail], index) => (
          <div key={title}>
            <span className="forge-mono">0{index + 1}</span>
            <strong>{title}</strong>
            <small>{detail}</small>
          </div>
        ))}
      </div>
    </aside>
  );
}
