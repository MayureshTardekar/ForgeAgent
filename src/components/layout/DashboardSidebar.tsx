import {
  LayoutDashboard,
  Bot,
  BarChart3,
  FileText,
  MessageSquare,
  Users,
  Settings,
  BookOpen,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { NavLink } from './NavLink';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface DashboardSidebarProps {
  collapsed: boolean;
  onToggle: () => void;
}

export function DashboardSidebar({ collapsed, onToggle }: DashboardSidebarProps) {
  return (
    <aside
      className={cn(
        'fixed left-0 top-0 z-40 h-screen border-r bg-card transition-all duration-300',
        collapsed ? 'w-16' : 'w-64'
      )}
    >
      {/* Logo */}
      <div className="flex h-16 items-center justify-between border-b px-4">
        {!collapsed && (
          <span className="text-xl font-bold text-primary">ForgeAgent</span>
        )}
        <Button
          variant="ghost"
          size="icon"
          onClick={onToggle}
          className="h-8 w-8"
        >
          {collapsed ? (
            <ChevronRight className="h-4 w-4" />
          ) : (
            <ChevronLeft className="h-4 w-4" />
          )}
        </Button>
      </div>

      {/* Navigation */}
      <nav data-tour="sidebar-nav" className="flex flex-col gap-1 p-3">
        <NavLink to="/dashboard" icon={LayoutDashboard} collapsed={collapsed}>
          Overview
        </NavLink>
        <NavLink to="/dashboard/bots" icon={Bot} collapsed={collapsed}>
          My Bots
        </NavLink>
        <NavLink to="/dashboard/conversations" icon={MessageSquare} collapsed={collapsed}>
          Conversations
        </NavLink>
        <NavLink to="/dashboard/analytics" icon={BarChart3} collapsed={collapsed}>
          Analytics
        </NavLink>
        <NavLink to="/dashboard/documents" icon={FileText} collapsed={collapsed}>
          Documents
        </NavLink>
        <NavLink to="/dashboard/handoffs" icon={Users} collapsed={collapsed}>
          Handoffs
        </NavLink>

        <div className="my-4 border-t" />

        <NavLink to="/docs" icon={BookOpen} collapsed={collapsed}>
          Documentation
        </NavLink>
        <NavLink to="/dashboard/settings" icon={Settings} collapsed={collapsed}>
          Settings
        </NavLink>
      </nav>
    </aside>
  );
}
