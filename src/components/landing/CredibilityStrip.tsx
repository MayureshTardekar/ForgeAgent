import { ForgeIcon, type ForgeIconName } from './ForgeIcon';

const signals: Array<[ForgeIconName, string, string]> = [
  ['source', 'Open source', 'Inspect the implementation'],
  ['citation', 'Source-grounded', 'Answers retain citations'],
  ['embed', 'One-script embed', 'Framework-independent loader'],
  ['agent', 'Multi-agent workspace', 'Separate knowledge per agent'],
];

export function CredibilityStrip() {
  return (
    <aside className="credibility-strip" aria-label="ForgeAgent product facts">
      <div className="credibility-strip__status">
        <span className="forge-status forge-status--grounded"><i aria-hidden="true" /> System ready</span>
        <span className="forge-mono">CONTROLLED KNOWLEDGE / VISIBLE EVIDENCE</span>
      </div>
      <div className="credibility-strip__inner">
        {signals.map(([icon, title, detail], index) => (
          <div key={title}>
            <span className="forge-mono">0{index + 1}</span>
            <ForgeIcon name={icon} />
            <strong>{title}</strong>
            <small>{detail}</small>
          </div>
        ))}
      </div>
    </aside>
  );
}
