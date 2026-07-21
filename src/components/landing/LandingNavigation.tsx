import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ForgeIcon, ForgeMark } from './ForgeIcon';
import { ThemeToggle } from './LandingTheme';

const GITHUB_URL = 'https://github.com/MayureshTardekar/ForgeAgent';
const links = [
  { label: 'Product', href: '#capabilities' },
  { label: 'How it works', href: '#how-it-works' },
  { label: 'Architecture', href: '#architecture' },
];

export function LandingNavigation() {
  const [open, setOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && open) {
        setOpen(false);
        menuButton.current?.focus();
      }
    };

    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [open]);

  return (
    <header className="forge-nav">
      <nav className="forge-nav__inner" aria-label="Main navigation">
        <a className="forge-wordmark" href="#top" onClick={() => setOpen(false)}>
          <ForgeMark />
          <span><b>Forge</b>Agent</span>
        </a>
        <div className="forge-nav__links">
          {links.map((link) => <a key={link.href} href={link.href}>{link.label}</a>)}
          <a href={GITHUB_URL} target="_blank" rel="noreferrer">GitHub <ForgeIcon name="external" /></a>
        </div>
        <ThemeToggle compact />
        <div className="forge-nav__actions">
          <Link className="forge-link-button" to="/auth">Sign in</Link>
          <Link className="forge-button forge-button--small" to="/auth">Build an agent <ForgeIcon name="arrow" /></Link>
        </div>
        <button ref={menuButton} className="forge-nav__toggle" type="button" aria-expanded={open} aria-controls="forge-mobile-menu" aria-label={open ? 'Close navigation' : 'Open navigation'} onClick={() => setOpen((value) => !value)}>
          <ForgeIcon name={open ? 'close' : 'menu'} />
        </button>
      </nav>
      <span className="forge-nav__trace" aria-hidden="true"><i /></span>
      {open && (
        <nav className="forge-mobile-menu" id="forge-mobile-menu" aria-label="Mobile navigation">
          {links.map((link) => <a key={link.href} href={link.href} onClick={() => setOpen(false)}>{link.label}</a>)}
          <a href={GITHUB_URL} target="_blank" rel="noreferrer" onClick={() => setOpen(false)}>GitHub</a>
          <Link to="/auth" onClick={() => setOpen(false)}>Sign in</Link>
          <ThemeToggle />
          <Link className="forge-button" to="/auth" onClick={() => setOpen(false)}>Build an agent</Link>
        </nav>
      )}
    </header>
  );
}
