import { useEffect, useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Brand } from '@/components/m3/Brand';
import { useAuth } from '@/hooks/useAuth';
import { useHandoffs } from '@/hooks/useHandoffs';
import { cn } from '@/lib/utils';
import { DashboardHeader } from './DashboardHeader';
import { DashboardSidebar } from './DashboardSidebar';

function useBreakpoint() {
  const [width, setWidth] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth : 1280,
  );

  useEffect(() => {
    const onResize = () => setWidth(window.innerWidth);
    onResize();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  return {
    width,
    isMobile: width < 768,
    isTablet: width >= 768 && width < 1024,
    isDesktop: width >= 1024,
  };
}

const MOBILE_NAV: Array<{ to: string; icon: string; label: string; end?: boolean }> = [
  { to: '/dashboard', icon: 'bolt', label: 'Today', end: true },
  { to: '/dashboard/agents', icon: 'smart_toy', label: 'Agents' },
  { to: '/dashboard/inbox', icon: 'inbox', label: 'Inbox' },
  { to: '/dashboard/insights', icon: 'insights', label: 'Insights' },
  { to: '/dashboard/settings', icon: 'settings', label: 'Settings' },
];

export function DashboardLayout() {
  const { isMobile, isTablet } = useBreakpoint();
  const [collapsed, setCollapsed] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 1024 : false,
  );
  const { isAuthenticated, isLoading } = useAuth();
  const navigate = useNavigate();
  const { handoffs = [] } = useHandoffs();
  const pendingInbox = handoffs.filter((h) => h.status === 'pending').length;

  // Tablet defaults to rail; desktop expanded
  useEffect(() => {
    if (isMobile) return;
    setCollapsed(isTablet);
  }, [isMobile, isTablet]);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) navigate('/auth', { replace: true });
  }, [isLoading, isAuthenticated, navigate]);

  if (isLoading) {
    return (
      <div className="md-app md-loading" role="status" aria-live="polite">
        <Brand to={null} />
        <md-circular-progress indeterminate aria-label="Loading" />
        <p className="md-typescale-body-medium m-0">Opening workspace…</p>
      </div>
    );
  }

  if (!isAuthenticated) return null;

  // Mobile: no side rail. Tablet/desktop: permanent nav.
  const showSideNav = !isMobile;
  const overlayExpanded = isTablet && !collapsed;
  const contentMode = isMobile
    ? 'md-shell__main--mobile'
    : collapsed || isTablet
      ? 'md-shell__main--rail'
      : 'md-shell__main--expanded';

  return (
    <div className={cn('md-app md-shell', isMobile && 'md-shell--mobile')}>
      {showSideNav && (
        <DashboardSidebar
          collapsed={collapsed}
          overlayExpanded={overlayExpanded}
          onToggle={() => setCollapsed((value) => !value)}
          onNavigate={() => {
            if (isTablet) setCollapsed(true);
          }}
        />
      )}

      {overlayExpanded && (
        <button
          type="button"
          className="md-scrim"
          aria-label="Collapse navigation"
          onClick={() => setCollapsed(true)}
        />
      )}

      <div className={cn('md-shell__main', contentMode)}>
        <DashboardHeader mobile={isMobile} />
        <main className="md-content">
          <Outlet />
        </main>
      </div>

      {/* Mobile bottom navigation */}
      {isMobile && (
        <nav className="md-bottom-nav" aria-label="Primary">
          {MOBILE_NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                cn('md-bottom-nav__item', isActive && 'is-active')
              }
            >
              <span className="md-bottom-nav__icon-wrap">
                <md-icon>{item.icon}</md-icon>
                {item.label === 'Inbox' && pendingInbox > 0 && (
                  <span className="md-bottom-nav__badge">
                    {pendingInbox > 9 ? '9+' : pendingInbox}
                  </span>
                )}
              </span>
              <span className="md-bottom-nav__label">{item.label}</span>
            </NavLink>
          ))}
        </nav>
      )}

      <div className={cn('md-fab-slot', isMobile && 'md-fab-slot--mobile')}>
        <md-fab
          label={isMobile ? undefined : 'New agent'}
          size={isMobile ? 'medium' : undefined}
          variant="primary"
          aria-label="Create new agent"
          onClick={() => navigate('/dashboard/agents?create=1')}
        >
          <md-icon slot="icon">add</md-icon>
        </md-fab>
      </div>
    </div>
  );
}
