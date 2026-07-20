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
      className={cn(
        'group flex min-h-11 items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200',
        isActive
          ? 'bg-[#dfff68] text-[#0b0d0f] shadow-lg shadow-[#dfff68]/5'
          : 'text-white/45 hover:bg-white/[0.06] hover:text-white',
        collapsed && 'justify-center px-2'
      )}
    >
      <Icon className={cn('h-[18px] w-[18px] shrink-0 transition-transform group-hover:scale-105', isActive && 'stroke-[2.3]')} />
      {!collapsed && <span className="truncate">{children}</span>}
      {!collapsed && isActive && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-[#0b0d0f]" />}
    </Link>
  );
}
