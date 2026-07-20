import { Link, useLocation } from 'react-router-dom';
import { cn } from '@/lib/utils';
import type { LucideIcon } from 'lucide-react';

interface NavLinkProps {
  to: string;
  icon: LucideIcon;
  children: React.ReactNode;
  collapsed?: boolean;
}

export function NavLink({ to, icon: Icon, children, collapsed }: NavLinkProps) {
  const location = useLocation();
  const isActive = location.pathname === to || 
    (to !== '/dashboard' && location.pathname.startsWith(to));

  return (
    <Link
      to={to}
      title={collapsed ? String(children) : undefined}
      aria-current={isActive ? 'page' : undefined}
      className={cn(
        'group flex min-h-11 items-center gap-3 overflow-hidden rounded-xl px-3 py-2.5 text-sm font-medium transition-[background-color,color,box-shadow] duration-200',
        isActive
          ? 'bg-sidebar-primary text-sidebar-primary-foreground shadow-lg shadow-black/5'
          : 'text-sidebar-foreground/55 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
        collapsed && 'justify-center px-2'
      )}
    >
      <Icon className={cn('h-[18px] w-[18px] shrink-0 transition-transform duration-200 group-hover:-rotate-3 group-hover:-translate-y-0.5 group-hover:scale-110', isActive && 'stroke-[2.3]')} />
      <span
        aria-hidden={collapsed}
        className={cn(
          'truncate whitespace-nowrap transition-[max-width,opacity,transform] duration-300 ease-out',
          collapsed ? 'max-w-0 -translate-x-2 opacity-0' : 'max-w-[12rem] translate-x-0 opacity-100'
        )}
      >{children}</span>
      {isActive && (
        <span className={cn(
          'ml-auto h-1.5 w-1.5 shrink-0 rounded-full bg-sidebar-primary-foreground transition-opacity duration-200',
          collapsed && 'hidden'
        )} />
      )}
    </Link>
  );
}
