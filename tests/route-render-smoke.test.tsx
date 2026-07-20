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
      primary_color: '#dfff68',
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
      if (key === 'notification-prefs') return {
        data: { email_notifications: true, handoff_alerts: true, weekly_digest: false },
        isLoading: false,
      };
      return { data: [], isLoading: false, isError: false, error: null };
    },
    useMutation: mutation,
    useQueryClient: () => ({ invalidateQueries: vi.fn() }),
  };
});

vi.mock('@/hooks/useAuth', () => ({
  useAuth: () => ({
    user: { id: 'user-1', email: 'designer@example.com', user_metadata: {} },
    isAuthenticated: true,
    isLoading: false,
  }),
}));

vi.mock('@/hooks/useBots', () => {
  const mutation = () => ({ mutate: vi.fn(), isPending: false });
  const bot = {
    id: 'agent-1',
    user_id: 'user-1',
    name: 'Support agent',
    template_type: 'support',
    is_active: true,
    created_at: '2026-01-01T00:00:00.000Z',
    bot_configs: {
      welcome_message: 'Hello! How can I help?',
      personality: 'professional',
      primary_color: '#dfff68',
      widget_theme: 'classic',
    },
  };
  return {
    useBots: () => ({ data: [bot], isLoading: false }),
    useCreateBot: mutation,
    useDeleteBot: mutation,
    useToggleBotActive: mutation,
    useUpdateBotConfig: mutation,
  };
});

vi.mock('@/hooks/useDashboardStats', () => ({
  useDashboardStats: () => ({ data: { totalConversations: 77, totalDocuments: 4, pendingHandoffs: 1 } }),
}));
vi.mock('@/hooks/useDashboardTour', () => ({
  useDashboardTour: () => ({ run: false, steps: [], handleCallback: vi.fn(), restart: vi.fn() }),
}));
vi.mock('@/hooks/useAnalytics', () => ({
  exportAnalyticsCSV: vi.fn(),
  useAnalytics: () => ({
    isLoading: false,
    data: {
      totalConversations: 77,
      totalMessages: 154,
      avgMessagesPerConversation: 2,
      pendingHandoffs: 1,
      satisfactionRate: 96,
      conversationsByDay: [],
      messagesByDay: [],
      messagesByBot: [],
      topBots: [],
      providerBreakdown: [],
      documentStats: [],
      hourlyActivity: [],
      availableBots: [],
      handoffRate: 1,
      topQueries: [],
    },
  }),
}));
vi.mock('@/hooks/useKnowledgeGaps', () => ({
  useKnowledgeGaps: () => ({ data: { gaps: [], stats: { total: 0, unanswered: 0, low: 0 } } }),
}));
vi.mock('@/hooks/useConversations', () => ({
  useConversations: () => ({ data: [], isLoading: false }),
  useConversationMessages: () => ({ data: [], isLoading: false }),
}));
vi.mock('@/hooks/useDocuments', () => {
  const mutation = () => ({ mutate: vi.fn(), isPending: false });
  return {
    useDocuments: () => ({ data: [], isLoading: false }),
    useUploadDocument: mutation,
    useDeleteDocument: mutation,
    useScrapeUrl: mutation,
  };
});
vi.mock('@/hooks/useHandoffs', () => {
  const mutation = { mutate: vi.fn(), isPending: false };
  return {
    useHandoffs: () => ({ handoffs: [], isLoading: false, updateStatus: mutation }),
    useAgentReply: () => ({ sendReply: mutation }),
  };
});
vi.mock('@/hooks/useProfile', () => ({
  useProfile: () => ({
    profile: { id: 'user-1', email: 'designer@example.com', full_name: 'Forge Designer', avatar_url: null },
    isLoading: false,
    isError: false,
    updateProfile: { mutate: vi.fn(), isPending: false },
  }),
}));
vi.mock('@/hooks/useNotifications', () => ({
  useNotifications: () => ({ notifications: [], unreadCount: 0, markAsRead: vi.fn(), markAllAsRead: vi.fn(), clearAll: vi.fn() }),
}));
vi.mock('@/hooks/useActions', () => {
  const mutation = () => ({ mutate: vi.fn(), isPending: false });
  return { useActions: () => ({ data: [], isLoading: false }), useCreateAction: mutation, useDeleteAction: mutation, useUpdateAction: mutation };
});
vi.mock('@/hooks/useDomainWhitelist', () => ({
  useDomainWhitelist: () => ({ domains: [], isLoading: false, addDomain: { mutate: vi.fn(), isPending: false }, removeDomain: { mutate: vi.fn(), isPending: false } }),
}));
vi.mock('@/hooks/useWebhooks', () => {
  const mutation = () => ({ mutate: vi.fn(), isPending: false });
  return {
    WEBHOOK_EVENTS: [],
    useWebhooks: () => ({ data: [], isLoading: false }),
    useCreateWebhook: mutation,
    useDeleteWebhook: mutation,
    useToggleWebhook: mutation,
  };
});
vi.mock('@/hooks/useThemePreset', () => ({
  useThemePreset: () => ({ preset: 'default', setPreset: vi.fn() }),
}));
vi.mock('@/integrations/supabase/client', () => ({
  supabase: {
    auth: {
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe: vi.fn() } } }),
      getSession: async () => ({ data: { session: null } }),
      getUser: async () => ({ data: { user: { id: 'user-1', email: 'designer@example.com', user_metadata: {} } } }),
      signOut: vi.fn(),
    },
    channel: () => ({ on() { return this; }, subscribe() { return this; } }),
    removeChannel: vi.fn(),
  },
}));

import { DashboardLayout } from '@/components/layout/DashboardLayout';
import Auth from '@/pages/Auth';
import Dashboard from '@/pages/Dashboard';
import Embed from '@/pages/Embed';
import Index from '@/pages/Index';
import NotFound from '@/pages/NotFound';
import Analytics from '@/pages/dashboard/Analytics';
import BotDocuments from '@/pages/dashboard/BotDocuments';
import BotPreview from '@/pages/dashboard/BotPreview';
import BotSettings from '@/pages/dashboard/BotSettings';
import Bots from '@/pages/dashboard/Bots';
import Conversations from '@/pages/dashboard/Conversations';
import Documents from '@/pages/dashboard/Documents';
import Handoffs from '@/pages/dashboard/Handoffs';
import Settings from '@/pages/dashboard/Settings';

const routeCases = [
  { name: 'landing', entry: '/', publicElement: <Index /> },
  { name: 'authentication', entry: '/auth', publicElement: <Auth /> },
  { name: 'overview', entry: '/dashboard', childPath: '', childElement: <Dashboard /> },
  { name: 'agents', entry: '/dashboard/bots', childPath: 'bots', childElement: <Bots /> },
  { name: 'agent settings', entry: '/dashboard/bots/agent-1', childPath: 'bots/:id', childElement: <BotSettings /> },
  { name: 'agent preview', entry: '/dashboard/bots/agent-1/preview', childPath: 'bots/:id/preview', childElement: <BotPreview /> },
  { name: 'agent knowledge', entry: '/dashboard/bots/agent-1/docs', childPath: 'bots/:id/docs', childElement: <BotDocuments /> },
  { name: 'documents', entry: '/dashboard/documents', childPath: 'documents', childElement: <Documents /> },
  { name: 'conversations', entry: '/dashboard/conversations', childPath: 'conversations', childElement: <Conversations /> },
  { name: 'analytics', entry: '/dashboard/analytics', childPath: 'analytics', childElement: <Analytics /> },
  { name: 'handoffs', entry: '/dashboard/handoffs', childPath: 'handoffs', childElement: <Handoffs /> },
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
