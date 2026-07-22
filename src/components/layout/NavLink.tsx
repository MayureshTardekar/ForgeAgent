import {
  BarChart3,
  Bot,
  FileText,
  FlaskConical,
  Home,
  LayoutDashboard,
  MessageSquare,
  Settings,
  Users,
  Wrench,
  type LucideIcon,
} from 'lucide-react';
import { NavLink as RouterNavLink } from 'react-router-dom';
import { cn } from '@/lib/utils';

const icons: Record<string, LucideIcon> = {
  overview: Home,
  agents: Bot,
  knowledge: FileText,
  conversations: MessageSquare,
  analytics: BarChart3,
  handoffs: Users,
  builder: Wrench,
  test: FlaskConical,
  settings: Settings,
  dashboard: LayoutDashboard,
};

interface NavLinkProps {
  to: string;
  icon: keyof typeof icons | string;
  children: React.ReactNode;
  collapsed?: boolean;
  end?: boolean;
}

export function NavLink({ to, icon, children, end }: NavLinkProps) {
  const Icon = icons[icon] ?? LayoutDashboard;

  return (
    <RouterNavLink
      to={to}
      end={end ?? to === '/dashboard'}
      className={({ isActive }) => cn('md-nav-item', isActive && 'is-active')}
      title={typeof children === 'string' ? children : undefined}
    >
      <Icon aria-hidden="true" className="md-nav-item__icon" />
      <span>{children}</span>
    </RouterNavLink>
  );
}
