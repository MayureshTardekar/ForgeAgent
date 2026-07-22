import { NavLink as RouterNavLink } from 'react-router-dom';
import { cn } from '@/lib/utils';

interface NavLinkProps {
  to: string;
  icon: string;
  children: React.ReactNode;
  end?: boolean;
  badge?: number;
}

export function NavLink({ to, icon, children, end, badge }: NavLinkProps) {
  return (
    <RouterNavLink
      to={to}
      end={end ?? to === '/dashboard'}
      className={({ isActive }) => cn('md-nav-item', isActive && 'is-active')}
      title={typeof children === 'string' ? children : undefined}
    >
      <md-icon className="md-nav-item__icon" aria-hidden="true">{icon}</md-icon>
      <span className="min-w-0 flex-1 truncate">{children}</span>
      {typeof badge === 'number' && badge > 0 && (
        <span
          className="md-chip md-chip--error shrink-0"
          style={{ minHeight: '1.25rem', padding: '0 0.4rem', fontSize: '0.7rem' }}
        >
          {badge > 9 ? '9+' : badge}
        </span>
      )}
    </RouterNavLink>
  );
}
