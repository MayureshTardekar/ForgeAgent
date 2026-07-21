import { useEffect, useState } from 'react';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { Link } from 'react-router-dom';

const GITHUB_URL = 'https://github.com/MayureshTardekar/ForgeAgent';
const links = [
  { label: 'How it works', href: '#how-it-works' },
  { label: 'Capabilities', href: '#capabilities' },
];

export function LandingNavigation() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };

    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, []);

  return (
    <header className="forge-nav">
      <nav className="forge-nav__inner" aria-label="Main navigation">
        <a className="forge-wordmark" href="#top" onClick={() => setOpen(false)}>
          <span className="forge-mark" aria-hidden="true"><span /><span /><span /></span>
          <span>ForgeAgent</span>
        </a>
        <div className="forge-nav__links">
          {links.map((link) => <a key={link.href} href={link.href}>{link.label}</a>)}
          <a href={GITHUB_URL} target="_blank" rel="noreferrer">Open source <ArrowUpRight aria-hidden="true" /></a>
        </div>
        <div className="forge-nav__actions">
          <Link className="forge-link-button" to="/auth">Sign in</Link>
          <Link className="forge-button forge-button--small" to="/auth">Build an agent</Link>
        </div>
        <button className="forge-nav__toggle" type="button" aria-expanded={open} aria-controls="forge-mobile-menu" aria-label={open ? 'Close navigation' : 'Open navigation'} onClick={() => setOpen((value) => !value)}>
          {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
        </button>
      </nav>
      {open && (
        <nav className="forge-mobile-menu" id="forge-mobile-menu" aria-label="Mobile navigation">
          {links.map((link) => <a key={link.href} href={link.href} onClick={() => setOpen(false)}>{link.label}</a>)}
          <a href={GITHUB_URL} target="_blank" rel="noreferrer" onClick={() => setOpen(false)}>Open source</a>
          <Link to="/auth" onClick={() => setOpen(false)}>Sign in</Link>
          <Link className="forge-button" to="/auth" onClick={() => setOpen(false)}>Build an agent</Link>
        </nav>
      )}
    </header>
  );
}
