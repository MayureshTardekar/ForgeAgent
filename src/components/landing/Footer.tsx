import { ArrowUpRight, Bot, Github } from 'lucide-react';
import { Link } from 'react-router-dom';

const GITHUB_URL = 'https://github.com/MayureshTardekar/ForgeAgent';

const links = [
  { label: 'GitHub', href: GITHUB_URL },
  { label: 'Documentation', href: GITHUB_URL + '#readme' },
  { label: 'Issues', href: GITHUB_URL + '/issues' },
];

export function Footer() {
  return (
    <footer className="bg-[#f4f1e8] px-6 pb-8 pt-16 text-[#111416] lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col gap-12 border-b border-black/10 pb-12 md:flex-row md:items-end md:justify-between">
          <div>
            <a href="#top" className="inline-flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#0b0d0f] text-[#dfff68]">
                <Bot className="h-[18px] w-[18px]" />
              </span>
              <span className="text-lg font-semibold tracking-[-0.03em]">ForgeAgent</span>
            </a>
            <p className="mt-5 max-w-md text-sm leading-6 text-black/48">
              Turn your documents into a source-grounded AI agent, then put it on any website with one line of code.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-7 gap-y-3">
            {links.map((link) => (
              <a
                key={link.label}
                href={link.href}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-sm text-black/50 transition-colors hover:text-black"
              >
                {link.label}
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            ))}
            <Link to="/auth" className="text-sm font-medium text-black transition-opacity hover:opacity-60">
              Sign in
            </Link>
          </div>
        </div>

        <div className="flex flex-col gap-4 py-7 text-xs text-black/35 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} ForgeAgent.</p>
          <a href={GITHUB_URL} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 transition-colors hover:text-black/60">
            <Github className="h-3.5 w-3.5" />
            Built in public on GitHub
          </a>
        </div>
      </div>
    </footer>
  );
}
