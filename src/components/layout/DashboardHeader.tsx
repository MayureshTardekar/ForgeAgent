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
import { Bot, LogOut, Menu, Search, Settings, User } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { NotificationsDropdown } from './NotificationsDropdown';

interface DashboardHeaderProps {
  onMenuClick?: () => void;
}

export function DashboardHeader({ onMenuClick }: DashboardHeaderProps) {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { data: bots = [] } = useBots();
  const [query, setQuery] = useState('');
  const [showResults, setShowResults] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      if (event.key !== '/' || event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (target?.tagName === 'INPUT' || target?.tagName === 'TEXTAREA') return;
      event.preventDefault();
      inputRef.current?.focus();
    };
    window.addEventListener('keydown', handleShortcut);
    return () => window.removeEventListener('keydown', handleShortcut);
  }, []);

  const filtered = query.trim().length > 0
    ? bots.filter(b => b.name.toLowerCase().includes(query.toLowerCase())).slice(0, 5)
    : [];

  const handleSelect = (botId: string) => {
    setQuery('');
    setShowResults(false);
    navigate(`/dashboard/bots/${botId}`);
  };

  const handleSignOut = async () => {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) {
        toast.error('Failed to sign out');
        return;
      }
      toast.success('Signed out successfully');
      navigate('/auth', { replace: true });
    } catch (error) {
      toast.error('An unexpected error occurred');
    }
  };

  const routeLabel = (() => {
    const path = location.pathname;
    if (path === '/dashboard') return 'Overview';
    if (path.includes('/preview')) return 'Preview';
    if (path.includes('/docs')) return 'Agent knowledge';
    if (/\/dashboard\/bots\/[^/]+$/.test(path)) return 'Agent settings';
    if (path.startsWith('/dashboard/bots')) return 'Agents';
    if (path.startsWith('/dashboard/conversations')) return 'Conversations';
    if (path.startsWith('/dashboard/analytics')) return 'Analytics';
    if (path.startsWith('/dashboard/documents')) return 'Documents';
    if (path.startsWith('/dashboard/handoffs')) return 'Handoffs';
    if (path.startsWith('/dashboard/settings')) return 'Settings';
    return 'Workspace';
  })();

  return (
    <header className="sticky top-0 z-30 h-[73px] border-b border-border/70 bg-background/90 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
      <div className="mx-auto grid h-full w-full max-w-[1540px] grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2.5 sm:grid-cols-[minmax(7.5rem,1fr)_minmax(14rem,32rem)_minmax(7.5rem,1fr)] sm:gap-4">
        <div className="flex min-w-0 items-center gap-3">
          {/* Mobile and tablet menu button */}
          <Button
            variant="ghost"
            size="icon"
            className="shrink-0 lg:hidden"
            onClick={onMenuClick}
            aria-label="Open navigation"
            aria-controls="dashboard-navigation-mobile"
          >
            <Menu className="h-5 w-5" />
          </Button>

          <div className="hidden min-w-0 sm:block">
            <p className="truncate text-[9px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">ForgeAgent</p>
            <p className="mt-0.5 truncate text-sm font-semibold tracking-[-0.02em]">{routeLabel}</p>
          </div>
        </div>

      <div data-tour="search" className="relative min-w-0 w-full justify-self-center">
        <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          ref={inputRef}
          placeholder="Search agents…"
          aria-label="Search agents"
          className="h-10 border-transparent bg-muted/65 pl-10 pr-12 shadow-none focus-visible:border-border"
          value={query}
          onChange={(e) => { setQuery(e.target.value); setShowResults(true); }}
          onFocus={() => setShowResults(true)}
          onBlur={() => setTimeout(() => setShowResults(false), 200)}
        />

        {/* Search Results Dropdown */}
        {showResults && query.trim().length > 0 && (
          <div className="absolute left-0 right-0 top-full z-50 mt-2 overflow-hidden rounded-2xl border border-border bg-popover p-1.5 shadow-2xl">
            {filtered.length > 0 ? (
              filtered.map((bot) => (
                <button
                  key={bot.id}
                  className="group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition-colors hover:bg-accent"
                  onMouseDown={() => handleSelect(bot.id)}
                >
                  <Bot className="h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200 group-hover:-rotate-3 group-hover:scale-110" />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">{bot.name}</p>
                    <p className="text-xs text-muted-foreground">{bot.template_type}</p>
                  </div>
                </button>
              ))
            ) : (
              <div className="px-3 py-4 text-sm text-muted-foreground text-center">
                No agents found for “{query}”
              </div>
            )}
          </div>
        )}
        <span className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 rounded-md border border-border bg-card px-1.5 py-0.5 text-[9px] font-semibold text-muted-foreground sm:block">/</span>
      </div>

      <div className="flex items-center justify-self-end gap-1 sm:gap-1.5">
        {/* Notifications */}
        <NotificationsDropdown />

        {/* User menu */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button data-tour="user-menu" variant="ghost" className="relative h-10 w-10 rounded-xl p-0">
              <Avatar className="h-9 w-9 rounded-xl">
                <AvatarImage src={user?.user_metadata?.avatar_url} />
                <AvatarFallback className="rounded-xl bg-primary text-primary-foreground">
                  {isAuthenticated ? user?.email?.[0].toUpperCase() : 'G'}
                </AvatarFallback>
              </Avatar>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-64">
            <DropdownMenuLabel className="px-3 py-2.5">
              <span className="block text-[9px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">Signed in as</span>
              <span className="mt-1 block truncate text-sm font-medium">
              {isAuthenticated ? user?.email : 'Guest Mode'}
              </span>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => navigate('/dashboard/settings')}>
              <User className="mr-2 h-4 w-4" />
              Profile
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => navigate('/dashboard/settings')}>
              <Settings className="mr-2 h-4 w-4" />
              Settings
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={handleSignOut}>
              <LogOut className="mr-2 h-4 w-4" />
              Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      </div>
    </header>
  );
}
