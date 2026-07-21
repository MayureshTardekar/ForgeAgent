import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const GITHUB_URL = 'https://github.com/MayureshTardekar/ForgeAgent';

export function LandingFooter() {
  return (
    <footer className="forge-footer">
      <a className="forge-wordmark" href="#top"><span className="forge-mark" aria-hidden="true"><span /><span /><span /></span><span>ForgeAgent</span></a>
      <p>Source-grounded agents with inspectable retrieval.</p>
      <div><a href="#how-it-works">How it works</a><a href="#product">Product</a><a href={GITHUB_URL} target="_blank" rel="noreferrer">GitHub <ArrowUpRight aria-hidden="true" /></a><Link to="/auth">Sign in</Link></div>
      <small>© {new Date().getFullYear()} ForgeAgent · built in public</small>
    </footer>
  );
}

