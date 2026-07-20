import {
  LayoutDashboard,
  Bot,
  BarChart3,
  FileText,
  MessageSquare,
  Users,
  Settings,
  ChevronLeft,
  ChevronRight,
  Github,
  Sparkles,
} from 'lucide-react';
import { NavLink } from './NavLink';
import { cn } from '@/lib/utils';
import { Link } from 'react-router-dom';

interface DashboardSidebarProps {
  collapsed: boolean;
  onToggle: () => void;
  onNavigate?: () => void;
}

export function DashboardSidebar({ collapsed, onToggle, onNavigate }: DashboardSidebarProps) {
  return (
    <aside
      className={cn(
        'fixed left-0 top-0 z-40 flex h-screen flex-col overflow-hidden border-r border-white/10 bg-[#0b0d0f] text-white shadow-2xl shadow-black/15 transition-all duration-200',
        collapsed ? 'w-[5.25rem]' : 'w-[17rem]'
      )}
    >
      <div className={cn('flex h-[73px] items-center border-b border-white/10 px-4', collapsed ? 'justify-center' : 'justify-between')}>
        <Link to="/dashboard" className="flex min-w-0 items-center gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#dfff68] text-[#0b0d0f]">
            <Bot className="h-[18px] w-[18px]" />
          </span>
          {!collapsed && (
            <span className="min-w-0">
              <span className="block truncate text-sm font-semibold tracking-[-0.02em]">ForgeAgent</span>
              <span className="block text-[9px] font-semibold uppercase tracking-[0.16em] text-white/30">Workspace</span>
            </span>
          )}
        </Link>
      </div>

      <nav data-tour="sidebar-nav" onClick={() => onNavigate?.()} className="flex flex-1 flex-col gap-1.5 px-3 py-5">
        {!collapsed && <p className="mb-2 px-3 text-[9px] font-semibold uppercase tracking-[0.18em] text-white/25">Operate</p>}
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

        <div className="my-3 border-t border-white/10" />

        {!collapsed && <p className="mb-2 px-3 text-[9px] font-semibold uppercase tracking-[0.18em] text-white/25">System</p>}

        <NavLink to="/dashboard/settings" icon={Settings} collapsed={collapsed}>
          Settings
        </NavLink>
      </nav>

      <div className="border-t border-white/10 p-3">
        {!collapsed && (
          <a
            href="https://github.com/MayureshTardekar/ForgeAgent"
            target="_blank"
            rel="noreferrer"
            className="mb-3 block rounded-2xl border border-white/10 bg-white/[0.04] p-3 transition-colors hover:bg-white/[0.07]"
          >
            <div className="flex items-center gap-2 text-[10px] font-semibold text-[#dfff68]">
              <Sparkles className="h-3.5 w-3.5" />
              Open source
            </div>
            <p className="mt-2 text-[10px] leading-4 text-white/35">Inspect the stack or contribute on GitHub.</p>
            <div className="mt-3 flex items-center gap-1.5 text-[10px] text-white/60">
              <Github className="h-3.5 w-3.5" />
              View repository
            </div>
          </a>
        )}
        <button
          type="button"
          onClick={onToggle}
          title={collapsed ? 'Expand navigation' : 'Collapse navigation'}
          className={cn(
            'flex h-10 w-full items-center rounded-xl border border-white/10 text-xs font-medium text-white/45 transition-colors hover:bg-white/[0.06] hover:text-white',
            collapsed ? 'justify-center' : 'justify-between px-3'
          )}
        >
          {!collapsed && <span>Collapse</span>}
          {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </button>
      </div>
    </aside>
  );
}
