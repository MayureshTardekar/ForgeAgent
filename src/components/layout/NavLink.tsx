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
      <span className="md-nav-item__label">{children}</span>
      {typeof badge === 'number' && badge > 0 && (
        <span className="md-nav-item__badge" aria-label={`${badge} unread`}>
          {badge > 9 ? '9+' : badge}
        </span>
      )}
    </RouterNavLink>
  );
}
