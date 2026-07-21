import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export function LandingCTA() {
  return (
    <section className="landing-cta">
      <p className="forge-kicker">Start with evidence</p>
      <h2 className="forge-display">Build an agent you can inspect.</h2>
      <p>Connect the sources, configure the boundaries, and trace the first answer from retrieval to citation.</p>
      <Link className="forge-button" to="/auth">Build an agent <ArrowRight aria-hidden="true" /></Link>
    </section>
  );
}

