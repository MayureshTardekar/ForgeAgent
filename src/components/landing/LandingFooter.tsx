import { Link } from 'react-router-dom';
import { ForgeIcon, ForgeMark } from './ForgeIcon';
import { ThemeToggle } from './LandingTheme';

const GITHUB_URL = 'https://github.com/MayureshTardekar/ForgeAgent';

export function LandingFooter() {
  return (
    <footer className="forge-footer">
      <div className="forge-footer__brand">
        <a className="forge-wordmark" href="#top"><ForgeMark /><span><b>Forge</b>Agent</span></a>
        <p>Forge answers from evidence.</p>
      </div>
      <nav aria-label="Footer navigation">
        <a href="#how-it-works">How it works</a>
        <a href="#capabilities">Product</a>
        <a href="#deployment">Deployment</a>
        <a href="#architecture">Architecture</a>
        <a href={GITHUB_URL} target="_blank" rel="noreferrer">GitHub <ForgeIcon name="external" /></a>
        <Link to="/auth">Sign in</Link>
      </nav>
      <div className="forge-footer__system">
        <span className="forge-mono">React · Supabase · pgvector · Gemini · Groq</span>
        <ThemeToggle />
      </div>
      <small>© {new Date().getFullYear()} ForgeAgent · Open-source infrastructure · User-controlled knowledge</small>
    </footer>
  );
}
