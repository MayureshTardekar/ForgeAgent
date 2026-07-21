import { ArrowRight, Github } from 'lucide-react';
import { Link } from 'react-router-dom';

const GITHUB_URL = 'https://github.com/MayureshTardekar/ForgeAgent';

export function LandingCTA() {
  return (
    <section className="landing-cta" aria-labelledby="closing-title">
      <div>
        <p className="forge-kicker">Start from your sources</p>
        <h2 className="forge-display" id="closing-title">Build an agent from the knowledge you already have.</h2>
        <p>Add the documents, configure the boundary and trace the first answer back to its evidence.</p>
      </div>
      <div className="forge-action-row">
        <Link className="forge-button" to="/auth">Build an agent <ArrowRight aria-hidden="true" /></Link>
        <a className="forge-button forge-button--secondary" href={GITHUB_URL} target="_blank" rel="noreferrer"><Github aria-hidden="true" /> View on GitHub</a>
      </div>
    </section>
  );
}
