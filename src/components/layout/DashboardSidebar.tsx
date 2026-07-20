import {
  LayoutDashboard,
  Bot,
  BarChart3,
  FileText,
  MessageSquare,
  Users,
  Settings,
  ChevronLeft,
  Github,
  Sparkles,
  X,
} from 'lucide-react';
import { NavLink } from './NavLink';
import { cn } from '@/lib/utils';
import { Link } from 'react-router-dom';

interface DashboardSidebarProps {
  collapsed: boolean;
  onToggle: () => void;
  onNavigate?: () => void;
  mobile?: boolean;
}

export function DashboardSidebar({ collapsed, onToggle, onNavigate, mobile = false }: DashboardSidebarProps) {
  const isCompact = collapsed && !mobile;

  return (
    <aside
      id={mobile ? 'dashboard-navigation-mobile' : 'dashboard-navigation'}
      className={cn(
        'app-sidebar flex h-dvh flex-col overflow-hidden border-r border-sidebar-border bg-sidebar text-sidebar-foreground shadow-2xl shadow-black/10 transition-[width,background-color,border-color,box-shadow] duration-300 ease-out dark:shadow-black/30',
        mobile ? 'absolute inset-0 w-full' : 'fixed left-0 top-0 z-40',
        !mobile && (isCompact ? 'w-[5.25rem]' : 'w-[17rem]')
      )}
    >
      <div className={cn('flex h-[73px] shrink-0 items-center border-b border-sidebar-border px-4', isCompact ? 'justify-center' : 'justify-between')}>
        <Link to="/dashboard" aria-label="ForgeAgent overview" onClick={onNavigate} className="group flex min-w-0 items-center gap-3">
          <span className="app-icon-tile grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-sidebar-primary text-sidebar-primary-foreground shadow-sm">
            <Bot className="h-[18px] w-[18px]" />
          </span>
          <span
            aria-hidden={isCompact}
            className={cn(
              'min-w-0 overflow-hidden whitespace-nowrap transition-[max-width,opacity,transform] duration-300 ease-out',
              isCompact ? 'max-w-0 -translate-x-2 opacity-0' : 'max-w-[11rem] translate-x-0 opacity-100'
            )}
          >
              <span className="block truncate text-sm font-semibold tracking-[-0.02em]">ForgeAgent</span>
              <span className="block text-[9px] font-semibold uppercase tracking-[0.16em] text-sidebar-foreground/40">Workspace</span>
          </span>
        </Link>
      </div>

      <nav data-tour="sidebar-nav" onClick={() => onNavigate?.()} className="flex flex-1 flex-col gap-1.5 px-3 py-5">
        <p className={cn(
          'mb-2 h-3 overflow-hidden whitespace-nowrap px-3 text-[9px] font-semibold uppercase tracking-[0.18em] text-sidebar-foreground/40 transition-[height,margin,opacity,transform] duration-300',
          isCompact && 'mb-0 h-0 -translate-x-2 opacity-0'
        )}>Operate</p>
        <NavLink to="/dashboard" icon={LayoutDashboard} collapsed={collapsed}>
          Overview
        </NavLink>
        <NavLink to="/dashboard/bots" icon={Bot} collapsed={collapsed}>
          Agents
        </NavLink>
        <NavLink to="/dashboard/conversations" icon={MessageSquare} collapsed={collapsed}>
          Conversations
        </NavLink>
        <NavLink to="/dashboard/analytics" icon={BarChart3} collapsed={collapsed}>
          Analytics
        </NavLink>
        <NavLink to="/dashboard/documents" icon={FileText} collapsed={collapsed}>
          Documents
        </NavLink>
        <NavLink to="/dashboard/handoffs" icon={Users} collapsed={collapsed}>
          Handoffs
        </NavLink>

        <div className="my-3 border-t border-sidebar-border" />

        <p className={cn(
          'mb-2 h-3 overflow-hidden whitespace-nowrap px-3 text-[9px] font-semibold uppercase tracking-[0.18em] text-sidebar-foreground/40 transition-[height,margin,opacity,transform] duration-300',
          isCompact && 'mb-0 h-0 -translate-x-2 opacity-0'
        )}>System</p>

        <NavLink to="/dashboard/settings" icon={Settings} collapsed={collapsed}>
          Settings
        </NavLink>
      </nav>

      <div className="border-t border-sidebar-border p-3">
        <div className={cn(
          'grid transition-[grid-template-rows,margin,opacity] duration-300 ease-out',
          isCompact ? 'mb-0 grid-rows-[0fr] opacity-0' : 'mb-3 grid-rows-[1fr] opacity-100'
        )}>
          <div className="overflow-hidden">
            <a
              href="https://github.com/MayureshTardekar/ForgeAgent"
              target="_blank"
              rel="noreferrer"
              className="group block rounded-2xl border border-sidebar-border bg-sidebar-accent/60 p-3 transition-colors hover:bg-sidebar-accent"
            >
              <div className="flex items-center gap-2 text-[10px] font-semibold text-sidebar-foreground">
                <span className="app-icon-tile grid h-6 w-6 place-items-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
                  <Sparkles className="h-3.5 w-3.5" />
                </span>
                Open source
              </div>
              <p className="mt-2 text-[10px] leading-4 text-sidebar-foreground/45">Inspect the stack or contribute on GitHub.</p>
              <div className="mt-3 flex items-center gap-1.5 text-[10px] text-sidebar-foreground/65">
                <Github className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-rotate-6 group-hover:scale-110" />
                View repository
              </div>
            </a>
          </div>
        </div>
        <button
          type="button"
          onClick={onToggle}
          title={mobile ? 'Close navigation' : isCompact ? 'Expand navigation' : 'Collapse navigation'}
          aria-label={mobile ? 'Close navigation' : isCompact ? 'Expand navigation' : 'Collapse navigation'}
          aria-expanded={mobile ? true : !isCompact}
          className={cn(
            'group flex h-10 w-full items-center rounded-xl border border-sidebar-border text-xs font-medium text-sidebar-foreground/55 transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
            isCompact ? 'justify-center' : 'justify-between px-3'
          )}
        >
          <span className={cn(
            'overflow-hidden whitespace-nowrap transition-[max-width,opacity] duration-300',
            isCompact ? 'max-w-0 opacity-0' : 'max-w-[8rem] opacity-100'
          )}>{mobile ? 'Close menu' : 'Collapse'}</span>
          {mobile ? (
            <X className="h-4 w-4 transition-transform duration-200 group-hover:rotate-90" />
          ) : (
            <ChevronLeft className={cn('h-4 w-4 transition-transform duration-300', isCompact && 'rotate-180')} />
          )}
        </button>
      </div>
    </aside>
  );
}
