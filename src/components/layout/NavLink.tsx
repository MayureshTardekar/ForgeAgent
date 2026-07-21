import type { ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { ForgeIcon, type ForgeIconName } from '@/components/forge/ForgeIcon';

interface NavLinkProps {
  to: string;
  icon: ForgeIconName;
  children: ReactNode;
  collapsed?: boolean;
}

export function NavLink({ to, icon, children, collapsed = false }: NavLinkProps) {
  const { pathname } = useLocation();
  const isActive = pathname === to || (to !== '/dashboard' && pathname.startsWith(to));

  return (
    <Link
      to={to}
      title={collapsed ? String(children) : undefined}
      aria-current={isActive ? 'page' : undefined}
      className={cn('fa-sidebar-nav-link', collapsed && 'justify-center px-2')}
    >
      <ForgeIcon name={icon} />
      <span className={cn('min-w-0 truncate', collapsed && 'sr-only')}>{children}</span>
    </Link>
  );
}
