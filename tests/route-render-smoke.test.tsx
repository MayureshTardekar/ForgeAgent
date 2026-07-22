// @vitest-environment jsdom
import React from 'react';
import { renderToString } from 'react-dom/server';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeAll, describe, expect, it, vi } from 'vitest';

vi.mock('react-joyride', () => ({ default: () => null }));
vi.mock('@studio-freight/lenis', () => ({ default: class { raf() {} destroy() {} } }));
vi.mock('remark-gfm', () => ({ default: () => null }));
vi.mock('react-markdown', () => ({ default: ({ children }: { children: React.ReactNode }) => <>{children}</> }));
vi.mock('@/components/chat/ChatWidget', () => ({ ChatWidget: () => <div data-testid="chat-widget" /> }));
vi.mock('framer-motion', async () => {
  const ReactModule = await import('react');
  const motion = new Proxy({}, {
    get: (_target, tag: string | symbol) => {
      if (tag === 'then' || typeof tag !== 'string') return undefined;
      return ReactModule.forwardRef<HTMLElement, Record<string, unknown>>((props, ref) => {
      const { children, initial: _initial, animate: _animate, exit: _exit, transition: _transition, whileInView: _whileInView, viewport: _viewport, ...rest } = props;
      return ReactModule.createElement(tag, { ...rest, ref }, children as React.ReactNode);
      });
    },
  });
  return {
    motion,
    AnimatePresence: ({ children }: { children: React.ReactNode }) => children,
    useReducedMotion: () => true,
    useScroll: () => ({ scrollYProgress: 0 }),
    useTransform: () => 0,
  };
});
vi.mock('recharts', async () => {
  const ReactModule = await import('react');
  const Stub = ({ children }: { children?: React.ReactNode }) => ReactModule.createElement('div', null, children);
  return {
    Area: Stub,
    AreaChart: Stub,
    Bar: Stub,
    BarChart: Stub,
    CartesianGrid: Stub,
    Cell: Stub,
    Pie: Stub,
    PieChart: Stub,
    ResponsiveContainer: Stub,
    Tooltip: Stub,
    XAxis: Stub,
    YAxis: Stub,
  };
});
vi.mock('next-themes', () => ({
  useTheme: () => ({ theme: 'light', resolvedTheme: 'light', setTheme: vi.fn() }),
  ThemeProvider: ({ children }: { children: React.ReactNode }) => children,
}));

vi.mock('@tanstack/react-query', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@tanstack/react-query')>();
  const mutation = () => ({ mutate: vi.fn(), mutateAsync: vi.fn(), isPending: false });
  const sampleBot = {
    id: 'agent-1',
    user_id: 'user-1',
    name: 'Support agent',
    template_type: 'support',
    is_active: true,
    created_at: '2026-01-01T00:00:00.000Z',
    bot_configs: {
      welcome_message: 'Hello! How can I help?',
      personality: 'professional',
      primary_color: '#c53628',
      widget_theme: 'classic',
    },
  };

  return {
    ...actual,
    useQuery: ({ queryKey }: { queryKey?: unknown[] }) => {
      const key = queryKey?.[0];
      if (key === 'bot') return { data: sampleBot, isLoading: false, isError: false, error: null };
      if (key === 'usage-today') return {
        data: { plan: 'free', dailyLimit: 50, usedToday: 7, providerBreakdown: [] },
        isLoading: false,
      };
      if (key === 'bots') return { data: [sampleBot], isLoading: false, isError: false };
      if (key === 'documents') return { data: [], isLoading: false };
      if (key === 'conversations') return { data: [], isLoading: false };
      if (key === 'messages') return { data: [], isLoading: false };
      if (key === 'handoffs') return { data: [], isLoading: false };
      if (key === 'analytics') return {
        data: {
          totalConversations: 0,
          totalMessages: 0,
          avgMessagesPerConversation: 0,
          satisfactionRate: 0,
          handoffRate: 0,
          pendingHandoffs: 0,
          conversationsOverTime: [],
          messagesOverTime: [],
          messagesByBot: [],
          peakHours: [],
          topQueries: [],
          knowledgeBase: [],
          topAgents: [],
          providerUsage: [],
          availableBots: [],
        },
        isLoading: false,
      };
      if (key === 'dashboard-stats') return {
        data: { totalConversations: 0, totalDocuments: 0, pendingHandoffs: 0 },
        isLoading: false,
      };
      if (key === 'knowledge-gaps') return { data: [], isLoading: false };
      if (key === 'profile') return { data: { email: 't@example.com', full_name: 'Test' }, isLoading: false, isError: false };
      if (key === 'user-api-keys') return { data: [], isLoading: false };
      if (key === 'notification-prefs') return { data: {}, isLoading: false };
      if (key === 'webhooks') return { data: [], isLoading: false };
      if (key === 'actions') return { data: [], isLoading: false };
      if (key === 'domain-whitelist') return { data: [], isLoading: false };
      return { data: undefined, isLoading: false, isError: false };
    },
    useMutation: () => mutation(),
    useQueryClient: () => ({ invalidateQueries: vi.fn(), setQueryData: vi.fn() }),
  };
});

vi.mock('@/hooks/useAuth', () => ({
  useAuth: () => ({ user: { id: 'user-1', email: 't@example.com' }, isAuthenticated: true, isLoading: false }),
}));
vi.mock('@/hooks/useBots', () => ({
  useBots: () => ({ data: [], isLoading: false }),
  useCreateBot: () => ({ mutate: vi.fn(), isPending: false }),
  useDeleteBot: () => ({ mutate: vi.fn(), isPending: false }),
  useToggleBotActive: () => ({ mutate: vi.fn(), isPending: false }),
  useUpdateBotConfig: () => ({ mutate: vi.fn(), isPending: false }),
}));
vi.mock('@/hooks/useDashboardStats', () => ({
  useDashboardStats: () => ({ data: { totalConversations: 0, totalDocuments: 0, pendingHandoffs: 0 }, isLoading: false }),
}));
vi.mock('@/hooks/useDashboardTour', () => ({
  useDashboardTour: () => ({ run: false, steps: [], handleCallback: vi.fn(), restart: vi.fn() }),
}));
vi.mock('@/hooks/useDocuments', () => ({
  useDocuments: () => ({ data: [], isLoading: false }),
  useUploadDocument: () => ({ mutate: vi.fn(), isPending: false }),
  useDeleteDocument: () => ({ mutate: vi.fn(), isPending: false }),
  useScrapeUrl: () => ({ mutate: vi.fn(), isPending: false }),
}));
vi.mock('@/hooks/useConversations', () => ({
  useConversations: () => ({ data: [], isLoading: false }),
  useConversationMessages: () => ({ data: [], isLoading: false }),
}));
vi.mock('@/hooks/useHandoffs', () => ({
  useHandoffs: () => ({
    handoffs: [],
    isLoading: false,
    updateStatus: { mutate: vi.fn(), isPending: false },
  }),
  useAgentReply: () => ({ sendReply: { mutate: vi.fn(), isPending: false } }),
}));
vi.mock('@/hooks/useAnalytics', () => ({
  useAnalytics: () => ({
    data: {
      totalConversations: 0,
      totalMessages: 0,
      avgMessagesPerConversation: 0,
      pendingHandoffs: 0,
      satisfactionRate: 0,
      handoffRate: 0,
      conversationsByDay: [],
      messagesByDay: [],
      messagesByBot: [],
      topBots: [],
      providerBreakdown: [],
      documentStats: [],
      hourlyActivity: [],
      availableBots: [],
      topQueries: [],
    },
    isLoading: false,
  }),
  exportAnalyticsCSV: vi.fn(),
}));
vi.mock('@/hooks/useKnowledgeGaps', () => ({
  useKnowledgeGaps: () => ({
    data: { gaps: [], stats: { unanswered: 0, low: 0, total: 0 } },
    isLoading: false,
  }),
}));
vi.mock('@/hooks/useNotifications', () => ({
  useNotifications: () => ({ notifications: [], unreadCount: 0, markAsRead: vi.fn(), markAllAsRead: vi.fn(), clearAll: vi.fn() }),
}));
vi.mock('@/hooks/useProfile', () => ({
  useProfile: () => ({ profile: { email: 't@example.com' }, isLoading: false, updateProfile: { mutate: vi.fn(), isPending: false }, isError: false }),
}));
vi.mock('@/hooks/useThemePreset', () => ({
  useThemePreset: () => ({ preset: 'default', setPreset: vi.fn() }),
}));
vi.mock('@/hooks/useWebhooks', () => {
  return {
    useWebhooks: () => ({ data: [], isLoading: false }),
    useCreateWebhook: () => ({ mutate: vi.fn(), isPending: false }),
    useDeleteWebhook: () => ({ mutate: vi.fn(), isPending: false }),
    useToggleWebhook: () => ({ mutate: vi.fn(), isPending: false }),
    WEBHOOK_EVENTS: [],
  };
});
vi.mock('@/integrations/supabase/client', () => ({
  supabase: {
    auth: { getUser: async () => ({ data: { user: null } }), getSession: async () => ({ data: { session: null } }), signOut: async () => ({}) },
    from: () => ({ select: () => ({ eq: () => ({ single: async () => ({ data: null, error: null }), order: () => ({ data: [], error: null }) }), order: () => ({ data: [], error: null }) }) }),
    channel: () => ({ on: () => ({ subscribe: () => ({}) }), subscribe: () => ({}) }),
    removeChannel: vi.fn(),
  },
}));

import { DashboardLayout } from '@/components/layout/DashboardLayout';
import Auth from '@/pages/Auth';
import Dashboard from '@/pages/Dashboard';
import Embed from '@/pages/Embed';
import Index from '@/pages/Index';
import NotFound from '@/pages/NotFound';
import Agents from '@/pages/dashboard/Agents';
import AgentStudio from '@/pages/dashboard/AgentStudio';
import Inbox from '@/pages/dashboard/Inbox';
import Insights from '@/pages/dashboard/Insights';
import Settings from '@/pages/dashboard/Settings';

const routeCases = [
  { name: 'landing', entry: '/', publicElement: <Index /> },
  { name: 'authentication', entry: '/auth', publicElement: <Auth /> },
  { name: 'today', entry: '/dashboard', childPath: '', childElement: <Dashboard /> },
  { name: 'agents', entry: '/dashboard/agents', childPath: 'agents', childElement: <Agents /> },
  { name: 'agent studio', entry: '/dashboard/agents/agent-1', childPath: 'agents/:id', childElement: <AgentStudio /> },
  { name: 'inbox', entry: '/dashboard/inbox', childPath: 'inbox', childElement: <Inbox /> },
  { name: 'insights', entry: '/dashboard/insights', childPath: 'insights', childElement: <Insights /> },
  { name: 'settings', entry: '/dashboard/settings', childPath: 'settings', childElement: <Settings /> },
  { name: 'embedded widget', entry: '/embed/agent-1', publicElement: <Embed /> },
  { name: 'not found', entry: '/missing', publicElement: <NotFound /> },
] as const;

function renderCase(route: (typeof routeCases)[number]) {
  if ('publicElement' in route) {
    return renderToString(
      <MemoryRouter initialEntries={[route.entry]}>{route.publicElement}</MemoryRouter>,
    );
  }

  return renderToString(
    <MemoryRouter initialEntries={[route.entry]}>
      <Routes>
        <Route path="/dashboard" element={<DashboardLayout />}>
          {route.childPath === '' ? (
            <Route index element={route.childElement} />
          ) : (
            <Route path={route.childPath} element={route.childElement} />
          )}
        </Route>
      </Routes>
    </MemoryRouter>,
  );
}

beforeAll(() => {
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: { getItem: vi.fn(() => null), setItem: vi.fn(), removeItem: vi.fn(), clear: vi.fn() },
  });
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    value: vi.fn(() => ({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() })),
  });
});

describe.each([
  ['mobile', 320],
  ['tablet', 768],
  ['desktop', 1440],
] as const)('%s render (%ipx)', (_viewport, width) => {
  describe.each(['light', 'dark'] as const)('%s mode', (theme) => {
    it.each(routeCases)('renders $name without crashing', (route) => {
      Object.defineProperty(window, 'innerWidth', { configurable: true, value: width });
      document.documentElement.classList.toggle('dark', theme === 'dark');
      const html = renderCase(route);
      expect(html.length).toBeGreaterThan(40);
    });
  });
});
