import { useEffect, useState } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { Brand } from '@/components/m3/Brand';
import { useAuth } from '@/hooks/useAuth';
import { cn } from '@/lib/utils';
import { DashboardHeader } from './DashboardHeader';
import { DashboardSidebar } from './DashboardSidebar';

function useNarrowViewport() {
  const [narrow, setNarrow] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 1024 : false,
  );

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 1023px)');
    const apply = () => setNarrow(mq.matches);
    apply();
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, []);

  return narrow;
}

export function DashboardLayout() {
  const narrow = useNarrowViewport();
  const [collapsed, setCollapsed] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 1024 : false,
  );
  const { isAuthenticated, isLoading } = useAuth();
  const navigate = useNavigate();

  // When crossing the breakpoint, prefer rail on narrow and expanded on desktop
  useEffect(() => {
    setCollapsed(narrow);
  }, [narrow]);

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

  // On narrow screens, expanded nav floats over content (scrim); rail always reserves space.
  const overlayExpanded = narrow && !collapsed;
  const contentRail = narrow || collapsed;

  return (
    <div className="md-app md-shell">
      <DashboardSidebar
        collapsed={collapsed}
        overlayExpanded={overlayExpanded}
        onToggle={() => setCollapsed((value) => !value)}
        onNavigate={() => {
          if (narrow) setCollapsed(true);
        }}
      />

      {overlayExpanded && (
        <button
          type="button"
          className="md-scrim"
          aria-label="Collapse navigation"
          onClick={() => setCollapsed(true)}
        />
      )}

      <div
        className={cn(
          'md-shell__main',
          contentRail ? 'md-shell__main--rail' : 'md-shell__main--expanded',
        )}
      >
        <DashboardHeader />
        <main className="md-content">
          <Outlet />
        </main>
      </div>

      <div className="md-fab-slot">
        <md-fab
          label="New agent"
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
