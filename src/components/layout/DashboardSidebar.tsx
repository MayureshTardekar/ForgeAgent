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
  /** Full drawer floating over content (narrow viewports) */
  overlayExpanded?: boolean;
}

export function DashboardSidebar({
  collapsed,
  onToggle,
  onNavigate,
  overlayExpanded = false,
}: DashboardSidebarProps) {
  const { data: bots = [] } = useBots();
  const { handoffs = [] } = useHandoffs();
  const navigate = useNavigate();
  const showRail = collapsed && !overlayExpanded;

  const pendingInbox = handoffs.filter((h) => h.status === 'pending').length;

  return (
    <aside
      id="dashboard-navigation"
      className={cn(
        'md-nav md-nav--standard',
        showRail && 'md-nav--rail',
        overlayExpanded && 'md-nav--overlay',
      )}
    >
      <div className="md-nav__header">
        <Brand
          to="/dashboard"
          meta={showRail ? undefined : (bots.length ? `${bots.length} agent${bots.length === 1 ? '' : 's'}` : 'Ship your first agent')}
          onClick={onNavigate}
          className={cn(showRail && 'mx-auto')}
        />
      </div>

      <nav className="md-nav__section" onClick={() => onNavigate?.()}>
        {!showRail && <p className="md-nav__label">Workspace</p>}
        <NavLink to="/dashboard" icon="bolt" end>Today</NavLink>
        <NavLink to="/dashboard/agents" icon="smart_toy">Agents</NavLink>
        <NavLink to="/dashboard/inbox" icon="inbox" badge={pendingInbox}>Inbox</NavLink>
        <NavLink to="/dashboard/insights" icon="insights">Insights</NavLink>

        <div className="mt-auto pt-3">
          <NavLink to="/dashboard/settings" icon="settings">Settings</NavLink>
        </div>
      </nav>

      <div className="md-nav__footer">
        {showRail ? (
          <md-icon-button
            type="button"
            aria-label="Create new agent"
            onClick={() => {
              navigate('/dashboard/agents?create=1');
              onNavigate?.();
            }}
          >
            <md-icon>add</md-icon>
          </md-icon-button>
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

        {showRail ? (
          <md-icon-button
            type="button"
            aria-label="Expand navigation"
            title="Expand"
            onClick={onToggle}
          >
            <md-icon>keyboard_double_arrow_right</md-icon>
          </md-icon-button>
        ) : (
          <md-text-button type="button" style={{ width: '100%' }} onClick={onToggle}>
            <md-icon slot="icon">keyboard_double_arrow_left</md-icon>
            Collapse
          </md-text-button>
        )}
      </div>
    </aside>
  );
}
