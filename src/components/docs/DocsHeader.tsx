import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTheme } from 'next-themes';
import { Bot, Github, Menu, Moon, Sun } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DocsSearch } from './DocsSearch';

export function DocsHeader({ onMenuClick }: { onMenuClick: () => void }) {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const isDark = mounted && resolvedTheme === 'dark';

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/85 backdrop-blur supports-[backdrop-filter]:bg-background/70">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center gap-2 px-4 sm:px-6">
        <Button
          variant="ghost"
          size="icon"
          className="lg:hidden"
          onClick={onMenuClick}
          aria-label="Open documentation menu"
        >
          <Menu className="h-5 w-5" />
        </Button>

        <Link to="/" className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-accent text-primary-foreground shadow-sm">
            <Bot className="h-4 w-4" />
          </span>
          <span className="text-[15px] font-bold tracking-tight text-foreground">ForgeAgent</span>
          <span className="text-muted-foreground/60">/</span>
          <span className="text-[15px] font-medium text-muted-foreground">Docs</span>
        </Link>

        <div className="ml-auto flex items-center gap-1.5">
          <div className="hidden md:block">
            <DocsSearch />
          </div>

          <Button
            variant="ghost"
            size="icon"
            onClick={() => setTheme(isDark ? 'light' : 'dark')}
            aria-label="Toggle theme"
          >
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </Button>

          <Button variant="ghost" size="icon" asChild aria-label="GitHub repository">
            <a
              href="https://github.com/MayureshTardekar/ForgeAgent"
              target="_blank"
              rel="noopener noreferrer"
            >
              <Github className="h-4 w-4" />
            </a>
          </Button>

          <Button asChild size="sm" className="ml-1 hidden sm:inline-flex">
            <Link to="/dashboard">Dashboard</Link>
          </Button>
        </div>
      </div>

      <div className="border-t border-border px-4 py-2 md:hidden">
        <DocsSearch />
      </div>
    </header>
  );
}
