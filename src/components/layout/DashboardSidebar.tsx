import { Brand } from '@/components/m3/Brand';
import { useBots } from '@/hooks/useBots';
import { cn } from '@/lib/utils';
import { useNavigate } from 'react-router-dom';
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
  const isRail = collapsed && !mobile;
  const firstAgent = bots[0];

  return (
    <aside
      id={mobile ? 'dashboard-navigation-mobile' : 'dashboard-navigation'}
      className={cn(
        'md-nav',
        mobile ? 'md-nav--modal' : 'md-nav--standard',
        isRail && 'md-nav--rail',
      )}
    >
      <div className="md-nav__header">
        <Brand
          to="/dashboard"
          meta={isRail ? undefined : (bots.length ? `${bots.length} agent${bots.length === 1 ? '' : 's'}` : 'Empty workspace')}
          onClick={onNavigate}
          className={cn(isRail && 'mx-auto')}
        />
      </div>

      {!isRail && bots.length > 0 && (
        <div className="px-4 pb-2">
          <md-outlined-select
            label="Jump to agent"
            style={{ width: '100%' }}
            onChange={(event) => {
              const value = (event.target as HTMLElement & { value?: string }).value;
              if (value) {
                navigate(`/dashboard/bots/${value}`);
                onNavigate?.();
              }
            }}
          >
            {bots.map((bot) => (
              <md-select-option key={bot.id} value={bot.id}>
                <div slot="headline">{bot.name}</div>
              </md-select-option>
            ))}
          </md-outlined-select>
        </div>
      )}

      <nav className="md-nav__section" onClick={() => onNavigate?.()}>
        {!isRail && <p className="md-nav__label">Workspace</p>}
        <NavLink to="/dashboard" icon="overview" end>Overview</NavLink>
        <NavLink to="/dashboard/bots" icon="agents">Agents</NavLink>
        <NavLink to="/dashboard/documents" icon="knowledge">Knowledge</NavLink>
        <NavLink to="/dashboard/conversations" icon="conversations">Conversations</NavLink>
        <NavLink to="/dashboard/analytics" icon="analytics">Analytics</NavLink>
        <NavLink to="/dashboard/handoffs" icon="handoffs">Handoffs</NavLink>

        {!isRail && <p className="md-nav__label">Build</p>}
        <NavLink
          to={firstAgent ? `/dashboard/bots/${firstAgent.id}` : '/dashboard/bots'}
          icon="builder"
        >
          Builder
        </NavLink>
        <NavLink
          to={firstAgent ? `/dashboard/bots/${firstAgent.id}/preview` : '/dashboard/bots'}
          icon="test"
        >
          Test
        </NavLink>

        <div className="mt-auto pt-3">
          <NavLink to="/dashboard/settings" icon="settings">Settings</NavLink>
        </div>
      </nav>

      <div className="md-nav__footer">
        {isRail ? (
          <md-fab
            size="small"
            variant="primary"
            aria-label="Create new agent"
            style={{ marginInline: 'auto' }}
            onClick={() => {
              navigate('/dashboard/bots?create=1');
              onNavigate?.();
            }}
          >
            <md-icon slot="icon">add</md-icon>
          </md-fab>
        ) : (
          <md-filled-button
            type="button"
            style={{ width: '100%' }}
            onClick={() => {
              navigate('/dashboard/bots?create=1');
              onNavigate?.();
            }}
          >
            <md-icon slot="icon">add</md-icon>
            New agent
          </md-filled-button>
        )}
        <md-text-button
          type="button"
          style={{ width: '100%' }}
          onClick={onToggle}
          aria-label={mobile ? 'Close navigation' : isRail ? 'Expand navigation' : 'Collapse navigation'}
        >
          <md-icon slot="icon">{mobile ? 'close' : isRail ? 'keyboard_double_arrow_right' : 'keyboard_double_arrow_left'}</md-icon>
          {!isRail && (mobile ? 'Close' : 'Collapse')}
        </md-text-button>
      </div>
    </aside>
  );
}
