import { ForgeIcon, type ForgeIconName } from './ForgeIcon';
import { ForgeTrace, type ForgeTraceStep } from './ForgeTrace';

const gaps: Array<[ForgeIconName, string, string, string]> = [
  ['gap', 'Unsupported question', 'Do you support SAML single sign-on?', 'Missing source'],
  ['evidence', 'Weak evidence', 'How long are deleted conversations retained?', 'Review evidence'],
  ['conversation', 'Frequently requested topic', 'Can I import an existing help center?', 'Repeated question'],
  ['document', 'Document needs updating', 'The shipping cutoff changed this month.', 'Source is stale'],
];

const loopTrace: ForgeTraceStep[] = [
  { label: 'Conversation', detail: 'review response', icon: 'conversation' },
  { label: 'Insight', detail: 'classify the gap', icon: 'gap' },
  { label: 'Source update', detail: 'improve knowledge', icon: 'document' },
  { label: 'Re-index', detail: 'make it retrievable', icon: 'index' },
];

export function ImprovementLoop() {
  return (
    <section className="forge-section improvement-loop" id="improvement" aria-labelledby="improvement-title">
      <div className="forge-section__intro">
        <p className="forge-kicker"><span>Chapter 06</span> / Learning loop</p>
        <div>
          <h2 className="forge-display" id="improvement-title">Turn unanswered questions into better documentation.</h2>
          <p>Conversation review turns unsupported or weak answers into a practical source-maintenance queue—not an arbitrary engagement chart.</p>
        </div>
      </div>

      <div className="improvement-layout">
        <div className="gap-list" role="list" aria-label="Example knowledge gaps">
          <header><span>Signal</span><span>Conversation evidence</span><span>Next action</span></header>
          {gaps.map(([icon, signal, question, action], index) => (
            <article role="listitem" key={signal}>
              <div><span className="forge-mono">G{index + 1}</span><ForgeIcon name={icon} /><strong>{signal}</strong></div>
              <p>{question}</p>
              <span className="gap-list__action">{action}</span>
            </article>
          ))}
        </div>

        <ForgeTrace
          caption="Return trace"
          description="Operational signals return to the knowledge base as explicit source work."
          steps={loopTrace}
          variant="loop"
        />
      </div>
    </section>
  );
}
