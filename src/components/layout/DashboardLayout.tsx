import { useState, useEffect } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { DashboardSidebar } from './DashboardSidebar';
import { DashboardHeader } from './DashboardHeader';
import { cn } from '@/lib/utils';
import { useAuth } from '@/hooks/useAuth';
import { Bot } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';

export function DashboardLayout() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { isAuthenticated, isLoading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      navigate('/auth', { replace: true });
    }
  }, [isLoading, isAuthenticated, navigate]);

  useEffect(() => {
    if (!mobileMenuOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileMenuOpen(false);
    };
    const desktopQuery = window.matchMedia('(min-width: 1024px)');
    const closeOnDesktop = () => {
      if (desktopQuery.matches) setMobileMenuOpen(false);
    };

    window.addEventListener('keydown', handleKeyDown);
    desktopQuery.addEventListener('change', closeOnDesktop);
    document.body.style.overflow = 'hidden';

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      desktopQuery.removeEventListener('change', closeOnDesktop);
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen]);

  if (isLoading) {
    return (
      <div className="app-shell flex min-h-screen flex-col items-center justify-center gap-4 bg-background">
        <div className="grid h-12 w-12 place-items-center rounded-2xl bg-primary text-primary-foreground shadow-xl shadow-primary/20">
          <Bot className="h-5 w-5" />
        </div>
        <div className="h-1.5 w-28 overflow-hidden rounded-full bg-muted">
          <div className="h-full w-1/2 animate-pulse rounded-full bg-primary" />
        </div>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">Opening workspace</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null; // Will redirect via useEffect
  }

  return (
    <div className="app-shell min-h-screen bg-background">
      {/* Sidebar - hidden on mobile, shown on desktop */}
      <div className="hidden lg:block">
        <DashboardSidebar
          collapsed={sidebarCollapsed}
          onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
        />
      </div>

      {/* Mobile and tablet sidebar overlay */}
      <AnimatePresence initial={false}>
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.button
              type="button"
              aria-label="Close navigation"
              className="absolute inset-0 h-full w-full bg-[#0b0d0f]/55 backdrop-blur-sm"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22 }}
              onClick={() => setMobileMenuOpen(false)}
            />
            <motion.div
              role="dialog"
              aria-label="Workspace navigation"
              aria-modal="true"
              className="absolute inset-y-0 left-0 w-[17rem] max-w-[calc(100vw-2rem)]"
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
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

      {/* Main content */}
      <div
        className={cn(
          'min-h-screen transition-[margin] duration-300 ease-out',
          'lg:ml-[17rem]',
          sidebarCollapsed && 'lg:ml-[5.25rem]'
        )}
      >
        <DashboardHeader onMenuClick={() => setMobileMenuOpen(true)} />
        <main className="app-main px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <div className="app-content mx-auto w-full max-w-[1540px]">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
