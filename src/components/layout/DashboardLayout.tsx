import { useEffect, useState } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Brand } from '@/components/m3/Brand';
import { useAuth } from '@/hooks/useAuth';
import { cn } from '@/lib/utils';
import { DashboardHeader } from './DashboardHeader';
import { DashboardSidebar } from './DashboardSidebar';

export function DashboardLayout() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { isAuthenticated, isLoading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) navigate('/auth', { replace: true });
  }, [isLoading, isAuthenticated, navigate]);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const close = (event: KeyboardEvent) => event.key === 'Escape' && setMobileMenuOpen(false);
    window.addEventListener('keydown', close);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', close);
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen]);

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

  return (
    <div className="md-app md-shell">
      <div className="hidden lg:block">
        <DashboardSidebar
          collapsed={sidebarCollapsed}
          onToggle={() => setSidebarCollapsed((value) => !value)}
        />
      </div>

      <AnimatePresence>
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.button
              className="md-scrim absolute inset-0 h-full w-full"
              type="button"
              aria-label="Close navigation"
              onClick={() => setMobileMenuOpen(false)}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
            />
            <motion.div
              className="absolute inset-y-0 left-0 max-w-[calc(100vw-32px)]"
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'tween', ease: [0.2, 0, 0, 1], duration: 0.24 }}
            >
              <DashboardSidebar
                collapsed={false}
                mobile
                onToggle={() => setMobileMenuOpen(false)}
                onNavigate={() => setMobileMenuOpen(false)}
              />
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <div
        className={cn(
          'md-shell__main',
          sidebarCollapsed ? 'md-shell__main--rail' : 'md-shell__main--expanded',
        )}
      >
        <DashboardHeader onMenuClick={() => setMobileMenuOpen(true)} />
        <main className="md-content">
          <Outlet />
        </main>
      </div>

      {/* M3 FAB: always-available primary create action */}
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
