import { useEffect, useMemo, useRef, useState } from 'react';
import { useTheme } from 'next-themes';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  Bot,
  Database,
  FileText,
  FlaskConical,
  HelpCircle,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Moon,
  Plus,
  Search,
  Settings,
  Sun,
  User,
  Users,
} from 'lucide-react';
import { toast } from 'sonner';
import { ForgeMark } from '@/components/forge/ForgeMark';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/hooks/useAuth';
import { useBots } from '@/hooks/useBots';
import { supabase } from '@/integrations/supabase/client';
import { NotificationsDropdown } from './NotificationsDropdown';

interface DashboardHeaderProps {
  onMenuClick?: () => void;
}

const destinations = [
  { label: 'Overview', path: '/dashboard', icon: LayoutDashboard },
  { label: 'Agents', path: '/dashboard/bots', icon: Bot },
  { label: 'Knowledge', path: '/dashboard/documents', icon: FileText },
  { label: 'Conversations', path: '/dashboard/conversations', icon: MessageSquare },
  { label: 'Analytics', path: '/dashboard/analytics', icon: BarChart3 },
  { label: 'Human handoffs', path: '/dashboard/handoffs', icon: Users },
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
  const inputRef = useRef<HTMLInputElement>(null);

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

  const results = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return [];
    const pageResults = destinations
      .filter((item) => item.label.toLowerCase().includes(normalized))
      .map((item) => ({ label: item.label, detail: 'Page', path: item.path, icon: item.icon }));
    const agentResults = bots
      .filter((bot) => bot.name.toLowerCase().includes(normalized))
      .slice(0, 5)
      .map((bot) => ({ label: bot.name, detail: 'Agent', path: '/dashboard/bots/' + bot.id, icon: Bot }));
    return [...pageResults, ...agentResults].slice(0, 7);
  }, [bots, query]);

  const contextAction = useMemo(() => {
    if (pathname === '/dashboard' || pathname === '/dashboard/bots') {
      return { label: 'Create agent', icon: Plus, path: '/dashboard/bots?create=1' };
    }
    if (pathname.startsWith('/dashboard/documents')) {
      return {
        label: 'Add knowledge',
        icon: Database,
        path: bots[0] ? '/dashboard/bots/' + bots[0].id + '/docs' : '/dashboard/bots?create=1',
      };
    }
    if (pathname.includes('/bots/') && !pathname.includes('/preview')) {
      const agentId = pathname.split('/')[3];
      return { label: 'Test agent', icon: FlaskConical, path: '/dashboard/bots/' + agentId + '/preview' };
    }
    return null;
  }, [bots, pathname]);

  const selectResult = (path: string) => {
    setQuery('');
    setShowResults(false);
    navigate(path);
  };

  const handleSignOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) return toast.error('Could not sign out. Try again.');
    toast.success('Signed out');
    navigate('/auth', { replace: true });
  };

  const initials = user?.user_metadata?.full_name
    ? String(user.user_metadata.full_name).split(' ').map((part: string) => part[0]).join('').slice(0, 2).toUpperCase()
    : user?.email?.[0]?.toUpperCase() ?? 'F';

  return (
    <header className="fa-top-nav">
      <div className="fa-top-nav__brand">
        <Button variant="ghost" size="icon" className="lg:hidden" onClick={onMenuClick} aria-label="Open navigation">
          <Menu className="h-4 w-4" />
        </Button>
        <Link to="/dashboard" className="fa-brand-link" aria-label="ForgeAgent overview">
          <span className="fa-brand-mark"><ForgeMark /></span>
          <span>ForgeAgent</span>
        </Link>
      </div>

      <div className="fa-command-search">
        <Search className="pointer-events-none absolute left-3 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          ref={inputRef}
          value={query}
          aria-label="Search workspace"
          placeholder="Search agents and pages"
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
        <kbd className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 rounded border border-border bg-background px-1.5 text-[10px] text-muted-foreground">⌘K</kbd>
        {showResults && query.trim() && (
          <div className="fa-command-results" role="listbox" aria-label="Search results">
            {results.length ? results.map((item) => {
              const Icon = item.icon;
              return (
                <button key={item.path} type="button" role="option" aria-selected="false" onMouseDown={() => selectResult(item.path)}>
                  <Icon className="h-4 w-4 text-muted-foreground" />
                  <span className="min-w-0 flex-1 truncate text-sm">{item.label}</span>
                  <span className="text-[11px] text-muted-foreground">{item.detail}</span>
                </button>
              );
            }) : <p className="px-3 py-4 text-center text-xs text-muted-foreground">No results found</p>}
          </div>
        )}
      </div>

      <div className="flex items-center justify-self-end gap-1">
        {contextAction && (() => {
          const ActionIcon = contextAction.icon;
          return (
            <Button className="fa-top-nav__context-action hidden md:inline-flex" onClick={() => navigate(contextAction.path)}>
              <ActionIcon className="h-4 w-4" />
              {contextAction.label}
            </Button>
          );
        })()}
        <Button variant="ghost" size="icon" className="hidden sm:inline-flex" aria-label="Open help">
          <HelpCircle className="h-4 w-4" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="hidden sm:inline-flex"
          aria-label={'Switch to ' + (resolvedTheme === 'dark' ? 'light' : 'dark') + ' theme'}
          onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
        >
          {resolvedTheme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </Button>
        <NotificationsDropdown />
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-8 w-8 p-0" aria-label="Open account menu">
              <Avatar className="h-7 w-7">
                <AvatarImage src={user?.user_metadata?.avatar_url} />
                <AvatarFallback className="bg-primary text-xs font-semibold text-primary-foreground">
                  {isAuthenticated ? initials : 'F'}
                </AvatarFallback>
              </Avatar>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-64">
            <DropdownMenuLabel>
              <span className="block text-xs font-semibold">ForgeAgent workspace</span>
              <span className="block truncate text-xs font-normal text-muted-foreground">{user?.email ?? 'Guest'}</span>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => navigate('/dashboard/settings')}><User className="mr-2 h-4 w-4" />Profile</DropdownMenuItem>
            <DropdownMenuItem onClick={() => navigate('/dashboard/settings')}><Settings className="mr-2 h-4 w-4" />Settings</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={handleSignOut}><LogOut className="mr-2 h-4 w-4" />Log out</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
