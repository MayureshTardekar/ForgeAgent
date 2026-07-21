import { Link } from 'react-router-dom';
import { ForgeIcon, ForgeMark } from './ForgeIcon';
import { ForgeTrace, type ForgeTraceStep } from './ForgeTrace';

const GITHUB_URL = 'https://github.com/MayureshTardekar/ForgeAgent';
const finalTrace: ForgeTraceStep[] = [
  { label: 'Source', detail: 'knowledge', icon: 'source' },
  { label: 'Evidence', detail: 'selected', icon: 'evidence' },
  { label: 'Answer', detail: 'grounded', icon: 'answer' },
];

export function LandingCTA() {
  return (
    <section className="landing-cta" aria-labelledby="closing-title">
      <div className="landing-cta__mark"><ForgeMark /><span className="forge-mono">TRACE COMPLETE / 08</span></div>
      <div className="landing-cta__copy">
        <p className="forge-kicker">Final forge</p>
        <h2 className="forge-display" id="closing-title">Build an agent that can show its work.</h2>
        <p>Add the documents, configure the boundary and trace the first answer back to its evidence.</p>
        <div className="forge-action-row">
          <Link className="forge-button" to="/auth">Build an agent <ForgeIcon name="arrow" /></Link>
          <a className="forge-button forge-button--secondary" href={GITHUB_URL} target="_blank" rel="noreferrer">View on GitHub <ForgeIcon name="external" /></a>
        </div>
      </div>
      <ForgeTrace
        caption="Forge ready"
        description="The trace resolves into a supported answer."
        steps={finalTrace}
        variant="final"
      />
    </section>
  );
}
