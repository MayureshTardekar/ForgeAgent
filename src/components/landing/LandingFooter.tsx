import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const GITHUB_URL = 'https://github.com/MayureshTardekar/ForgeAgent';

export function LandingFooter() {
  return (
    <footer className="forge-footer">
      <div className="forge-footer__brand">
        <a className="forge-wordmark" href="#top"><span className="forge-mark" aria-hidden="true"><span /><span /><span /></span><span>ForgeAgent</span></a>
        <p>Open-source infrastructure for source-grounded, embeddable agents.</p>
      </div>
      <nav aria-label="Footer navigation">
        <a href="#how-it-works">How it works</a>
        <a href="#capabilities">Capabilities</a>
        <a href="#deployment">Deployment</a>
        <a href={GITHUB_URL} target="_blank" rel="noreferrer">GitHub <ArrowUpRight aria-hidden="true" /></a>
        <Link to="/auth">Sign in</Link>
      </nav>
      <small>© {new Date().getFullYear()} ForgeAgent · Open source · User-controlled knowledge</small>
    </footer>
  );
}
