import { useEffect, useMemo, useRef, useState } from 'react';
import { useTheme } from 'next-themes';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  Bot,
  FileText,
  LayoutDashboard,
  MessageSquare,
  Settings,
  Users,
} from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/useAuth';
import { useBots } from '@/hooks/useBots';
import { supabase } from '@/integrations/supabase/client';
import { NotificationsDropdown } from './NotificationsDropdown';

interface DashboardHeaderProps { onMenuClick?: () => void; }

const destinations = [
  { label: 'Overview', path: '/dashboard', icon: LayoutDashboard },
  { label: 'Agents', path: '/dashboard/bots', icon: Bot },
  { label: 'Knowledge', path: '/dashboard/documents', icon: FileText },
  { label: 'Conversations', path: '/dashboard/conversations', icon: MessageSquare },
  { label: 'Analytics', path: '/dashboard/analytics', icon: BarChart3 },
  { label: 'Handoffs', path: '/dashboard/handoffs', icon: Users },
  { label: 'Settings', path: '/dashboard/settings', icon: Settings },
];

export function DashboardHeader({ onMenuClick }: DashboardHeaderProps) {
  const { user, isAuthenticated } = useAuth();
  const { data: bots = [] } = useBots();
  const { resolvedTheme, setTheme } = useTheme();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [query, setQuery] = useState('');
  const [showResults, setShowResults] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const accountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        inputRef.current?.focus();
        setShowResults(true);
      }
    };
    window.addEventListener('keydown', handleShortcut);
    return () => window.removeEventListener('keydown', handleShortcut);
  }, []);

  useEffect(() => {
    if (!accountOpen) return;
    const onPointer = (event: MouseEvent) => {
      if (!accountRef.current?.contains(event.target as Node)) setAccountOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setAccountOpen(false);
    };
    window.addEventListener('mousedown', onPointer);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('mousedown', onPointer);
      window.removeEventListener('keydown', onKey);
    };
  }, [accountOpen]);

  const routeLabel = useMemo(() => {
    if (pathname.includes('/preview')) return 'Test agent';
    if (pathname.includes('/docs')) return 'Agent knowledge';
    if (/\/dashboard\/bots\/[^/]+$/.test(pathname)) return 'Agent builder';
    return destinations.find((item) => item.path === pathname || (item.path !== '/dashboard' && pathname.startsWith(item.path)))?.label ?? 'Workspace';
  }, [pathname]);

  const results = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return [];
    const pageResults = destinations
      .filter((item) => item.label.toLowerCase().includes(normalized))
      .map((item) => ({ label: item.label, detail: 'Workspace', path: item.path, icon: item.icon }));
    const agentResults = bots
      .filter((bot) => bot.name.toLowerCase().includes(normalized))
      .slice(0, 5)
      .map((bot) => ({ label: bot.name, detail: 'Agent', path: `/dashboard/bots/${bot.id}`, icon: Bot }));
    return [...pageResults, ...agentResults].slice(0, 7);
  }, [bots, query]);

  const contextAction = useMemo(() => {
    if (pathname === '/dashboard' || pathname === '/dashboard/bots') {
      return { label: 'New agent', icon: 'add', path: '/dashboard/bots?create=1' };
    }
    if (pathname.startsWith('/dashboard/documents')) {
      return { label: 'Add knowledge', icon: 'library_add', path: bots[0] ? `/dashboard/bots/${bots[0].id}/docs` : '/dashboard/bots?create=1' };
    }
    if (pathname.includes('/bots/') && !pathname.includes('/preview')) {
      const agentId = pathname.split('/')[3];
      return { label: 'Test agent', icon: 'science', path: `/dashboard/bots/${agentId}/preview` };
    }
    return null;
  }, [bots, pathname]);

  const selectResult = (path: string) => {
    setQuery('');
    setShowResults(false);
    navigate(path);
  };

  const handleSignOut = async () => {
    setAccountOpen(false);
    const { error } = await supabase.auth.signOut();
    if (error) return toast.error('Could not sign out. Try again.');
    toast.success('Signed out');
    navigate('/auth', { replace: true });
  };

  const initial = isAuthenticated ? (user?.email?.[0]?.toUpperCase() ?? 'U') : 'G';

  return (
    <header className="md-topbar">
      <md-icon-button className="lg:hidden" onClick={onMenuClick} aria-label="Open navigation">
        <md-icon>menu</md-icon>
      </md-icon-button>

      <h1 className="md-topbar__title hidden sm:block">{routeLabel}</h1>

      <div className="md-topbar__search">
        <md-icon className="md-topbar__search-icon">search</md-icon>
        <input
          ref={inputRef}
          value={query}
          aria-label="Search workspace"
          placeholder="Search agents or pages"
          onFocus={() => setShowResults(true)}
          onBlur={() => window.setTimeout(() => setShowResults(false), 150)}
          onChange={(event) => {
            setQuery(event.target.value);
            setShowResults(true);
          }}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && results[0]) selectResult(results[0].path);
            if (event.key === 'Escape') setShowResults(false);
          }}
        />
        <span className="md-topbar__kbd">⌘K</span>
        {showResults && query.trim() && (
          <div className="md-search-results">
            {results.length ? results.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.path}
                  type="button"
                  onMouseDown={() => selectResult(item.path)}
                >
                  <Icon className="h-4 w-4 opacity-70" />
                  <span className="min-w-0 flex-1 truncate">{item.label}</span>
                  <span className="opacity-60">{item.detail}</span>
                </button>
              );
            }) : (
              <p className="md-typescale-body-medium px-4 py-5 text-center opacity-70">No workspace results</p>
            )}
          </div>
        )}
      </div>

      <div className="ml-auto flex items-center gap-1">
        {contextAction && (
          <md-filled-tonal-button
            className="hidden md:inline-flex"
            type="button"
            onClick={() => navigate(contextAction.path)}
          >
            <md-icon slot="icon">{contextAction.icon}</md-icon>
            {contextAction.label}
          </md-filled-tonal-button>
        )}

        <md-icon-button
          aria-label={`Switch to ${resolvedTheme === 'dark' ? 'light' : 'dark'} theme`}
          onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
        >
          <md-icon>{resolvedTheme === 'dark' ? 'light_mode' : 'dark_mode'}</md-icon>
        </md-icon-button>

        <NotificationsDropdown />

        <div className="md-popover-anchor" ref={accountRef}>
          <button
            type="button"
            className="grid h-10 w-10 place-items-center rounded-full"
            aria-label="Open account menu"
            aria-expanded={accountOpen}
            onClick={() => setAccountOpen((v) => !v)}
            style={{
              border: 0,
              background: 'var(--md-sys-color-primary)',
              color: 'var(--md-sys-color-on-primary)',
              cursor: 'pointer',
              font: '500 0.875rem/1 Roboto, system-ui, sans-serif',
            }}
          >
            {user?.user_metadata?.avatar_url ? (
              <img
                src={user.user_metadata.avatar_url as string}
                alt=""
                className="h-10 w-10 rounded-full object-cover"
              />
            ) : (
              initial
            )}
          </button>

          {accountOpen && (
            <div className="md-popover" role="menu">
              <div className="md-popover__header" style={{ flexDirection: 'column', alignItems: 'flex-start' }}>
                <span className="md-typescale-title-small">ForgeAgent workspace</span>
                <span
                  className="md-typescale-body-small truncate max-w-full"
                  style={{ color: 'var(--md-sys-color-on-surface-variant)' }}
                >
                  {user?.email ?? 'Guest'}
                </span>
              </div>
              <button
                type="button"
                className="md-popover__item"
                onClick={() => {
                  setAccountOpen(false);
                  navigate('/dashboard/settings');
                }}
              >
                <md-icon>person</md-icon>
                <span className="md-typescale-body-medium">Profile</span>
              </button>
              <button
                type="button"
                className="md-popover__item"
                onClick={() => {
                  setAccountOpen(false);
                  navigate('/dashboard/settings');
                }}
              >
                <md-icon>settings</md-icon>
                <span className="md-typescale-body-medium">Settings</span>
              </button>
              <div className="md-popover__footer">
                <button type="button" className="md-popover__item" onClick={handleSignOut}>
                  <md-icon>logout</md-icon>
                  <span className="md-typescale-body-medium">Sign out</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
