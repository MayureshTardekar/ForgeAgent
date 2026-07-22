import { Brand } from '@/components/m3/Brand';
import { useBots } from '@/hooks/useBots';
import { useHandoffs } from '@/hooks/useHandoffs';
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
  const { handoffs = [] } = useHandoffs();
  const navigate = useNavigate();
  const isRail = collapsed && !mobile;
  const pendingInbox = handoffs.filter((h) => h.status === 'pending').length;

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
          meta={isRail ? undefined : (bots.length ? `${bots.length} agent${bots.length === 1 ? '' : 's'}` : 'Ship your first agent')}
          onClick={onNavigate}
          className={cn(isRail && 'mx-auto')}
        />
      </div>

      <nav className="md-nav__section" onClick={() => onNavigate?.()}>
        {!isRail && <p className="md-nav__label">Workspace</p>}
        <NavLink to="/dashboard" icon="bolt" end>Today</NavLink>
        <NavLink to="/dashboard/agents" icon="smart_toy">Agents</NavLink>
        <NavLink to="/dashboard/inbox" icon="inbox" badge={pendingInbox}>Inbox</NavLink>
        <NavLink to="/dashboard/insights" icon="insights">Insights</NavLink>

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
              navigate('/dashboard/agents?create=1');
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
              navigate('/dashboard/agents?create=1');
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
