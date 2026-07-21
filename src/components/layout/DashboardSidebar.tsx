import { ChevronDown, ChevronLeft, Plus, X } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { ForgeMark } from '@/components/forge/ForgeMark';
import { useBots } from '@/hooks/useBots';
import { cn } from '@/lib/utils';
import { NavLink } from './NavLink';

interface DashboardSidebarProps {
  collapsed: boolean;
  onToggle: () => void;
  onNavigate?: () => void;
  mobile?: boolean;
}

export function DashboardSidebar({ collapsed, onToggle, onNavigate, mobile = false }: DashboardSidebarProps) {
  const { data: bots = [] } = useBots();
  const navigate = useNavigate();
  const isCompact = collapsed && !mobile;
  const firstAgent = bots[0];

  return (
    <aside
      id={mobile ? 'dashboard-navigation-mobile' : 'dashboard-navigation'}
      aria-label="Primary navigation"
      className={cn(
        'app-sidebar flex flex-col overflow-hidden border-r text-sidebar-foreground transition-[width] duration-200',
        mobile ? 'absolute inset-0 h-full w-full' : 'fixed bottom-0 left-0 top-14 z-40',
        !mobile && (isCompact ? 'w-16' : 'w-64'),
      )}
    >
      <div className="fa-sidebar-workspace">
        {isCompact ? (
          <Link to="/dashboard" className="fa-workspace-switcher__mark mx-auto" aria-label="ForgeAgent overview">
            <ForgeMark />
          </Link>
        ) : (
          <div className="fa-workspace-switcher">
            <span className="fa-workspace-switcher__mark" aria-hidden="true"><ForgeMark /></span>
            <label className="fa-workspace-switcher__copy" htmlFor={mobile ? 'agent-switcher-mobile' : 'agent-switcher'}>
              <strong>My workspace</strong>
              <span>{bots.length ? bots.length + (bots.length === 1 ? ' agent' : ' agents') : 'No agents yet'}</span>
            </label>
            <div className="relative grid place-items-center">
              <select
                id={mobile ? 'agent-switcher-mobile' : 'agent-switcher'}
                aria-label="Switch agent"
                className="absolute inset-0 cursor-pointer opacity-0"
                defaultValue=""
                onChange={(event) => {
                  if (event.target.value) navigate('/dashboard/bots/' + event.target.value);
                  onNavigate?.();
                }}
              >
                <option value="" disabled>Switch agent</option>
                {bots.map((bot) => <option key={bot.id} value={bot.id}>{bot.name}</option>)}
              </select>
              <ChevronDown className="h-4 w-4 text-muted-foreground" />
            </div>
          </div>
        )}
      </div>

      <nav className="flex min-h-0 flex-1 flex-col overflow-y-auto px-2 pb-2" onClick={() => onNavigate?.()}>
        {!isCompact && <p className="fa-sidebar-label">Workspace</p>}
        <NavLink to="/dashboard" icon="overview" collapsed={isCompact}>Overview</NavLink>
        <NavLink to="/dashboard/bots" icon="agents" collapsed={isCompact}>Agents</NavLink>
        <NavLink to="/dashboard/documents" icon="knowledge" collapsed={isCompact}>Knowledge</NavLink>
        <NavLink to="/dashboard/conversations" icon="conversations" collapsed={isCompact}>Conversations</NavLink>
        <NavLink to="/dashboard/analytics" icon="analytics" collapsed={isCompact}>Analytics</NavLink>
        <NavLink to="/dashboard/handoffs" icon="handoffs" collapsed={isCompact}>Human handoffs</NavLink>

        {!isCompact && <p className="fa-sidebar-label">Build and test</p>}
        <NavLink to={firstAgent ? '/dashboard/bots/' + firstAgent.id : '/dashboard/bots'} icon="builder" collapsed={isCompact}>Agent builder</NavLink>
        <NavLink to={firstAgent ? '/dashboard/bots/' + firstAgent.id + '/preview' : '/dashboard/bots'} icon="test" collapsed={isCompact}>Test agent</NavLink>

        <div className="mt-auto pt-4">
          <NavLink to="/dashboard/settings" icon="settings" collapsed={isCompact}>Settings</NavLink>
        </div>
      </nav>

      <div className="border-t border-sidebar-border p-2">
        {!isCompact && (
          <Link
            to="/dashboard/bots?create=1"
            onClick={onNavigate}
            className="mb-1 flex h-9 items-center justify-center gap-2 rounded-md bg-primary px-3 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            <Plus className="h-4 w-4" />
            Create agent
          </Link>
        )}
        <button
          type="button"
          onClick={onToggle}
          className={cn(
            'flex h-9 w-full items-center rounded-md px-2 text-xs text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
            isCompact ? 'justify-center' : 'justify-between',
          )}
          aria-label={mobile ? 'Close navigation' : isCompact ? 'Expand navigation' : 'Collapse navigation'}
        >
          {!isCompact && <span>{mobile ? 'Close navigation' : 'Collapse sidebar'}</span>}
          {mobile ? <X className="h-4 w-4" /> : <ChevronLeft className={cn('h-4 w-4 transition-transform', isCompact && 'rotate-180')} />}
        </button>
      </div>
    </aside>
  );
}
