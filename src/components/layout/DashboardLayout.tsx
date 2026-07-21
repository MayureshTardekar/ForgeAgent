import { useEffect, useState } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { ForgeMark } from '@/components/forge/ForgeMark';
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
      <div className="app-shell flex min-h-screen items-center justify-center">
        <div className="flex flex-col items-center gap-3" role="status" aria-live="polite">
          <span className="fa-brand-mark h-9 w-9"><ForgeMark /></span>
          <span className="h-1 w-32 overflow-hidden rounded-full bg-muted">
            <span className="block h-full w-1/2 animate-pulse rounded-full bg-primary" />
          </span>
          <span className="text-xs text-muted-foreground">Opening workspace…</span>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) return null;

  return (
    <div className="app-shell min-h-screen">
      <a className="app-skip-link" href="#main-content">Skip to main content</a>
      <DashboardHeader onMenuClick={() => setMobileMenuOpen(true)} />

      <div className="hidden lg:block">
        <DashboardSidebar
          collapsed={sidebarCollapsed}
          onToggle={() => setSidebarCollapsed((value) => !value)}
        />
      </div>

      {mobileMenuOpen && (
        <div className="fixed inset-x-0 bottom-0 top-14 z-50 lg:hidden">
          <button
            className="absolute inset-0 h-full w-full bg-black/45"
            type="button"
            aria-label="Close navigation"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="absolute inset-y-0 left-0 w-64 max-w-[calc(100vw-32px)] animate-in slide-in-from-left duration-150">
            <DashboardSidebar
              collapsed={false}
              mobile
              onToggle={() => setMobileMenuOpen(false)}
              onNavigate={() => setMobileMenuOpen(false)}
            />
          </div>
        </div>
      )}

      <div className={cn('min-h-[calc(100vh-56px)] transition-[margin] duration-200', sidebarCollapsed ? 'lg:ml-16' : 'lg:ml-64')}>
        <main id="main-content" className="app-main" tabIndex={-1}>
          <div className="app-content mx-auto w-full">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
