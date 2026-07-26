import { lazy, Suspense } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from 'next-themes';
import { Toaster } from 'sonner';
import ErrorBoundary from '@/components/ErrorBoundary';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { PageLoadingState } from '@/components/layout/PageHeader';
import {
  RedirectBotToStudio,
  RedirectDocuments,
  RedirectTo,
  RedirectWithTab,
} from '@/components/layout/Redirect';
import { useThemePreset } from '@/hooks/useThemePreset';
// Eager public surfaces — never flash the app (md-loading) shell on marketing/auth
import Index from '@/pages/Index';
import Auth from '@/pages/Auth';

const Prototype = lazy(() => import('@/pages/Prototype'));
const Dashboard = lazy(() => import('@/pages/Dashboard'));
const Agents = lazy(() => import('@/pages/dashboard/Agents'));
const AgentStudio = lazy(() => import('@/pages/dashboard/AgentStudio'));
const Inbox = lazy(() => import('@/pages/dashboard/Inbox'));
const Insights = lazy(() => import('@/pages/dashboard/Insights'));
const Settings = lazy(() => import('@/pages/dashboard/Settings'));
const Embed = lazy(() => import('@/pages/Embed'));
const NotFound = lazy(() => import('@/pages/NotFound'));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 20_000, refetchOnWindowFocus: false },
  },
});

function ThemePresetApplier({ children }: { children: React.ReactNode }) {
  useThemePreset();
  return <>{children}</>;
}

/** App-shell loader — only for authenticated / lazy product routes */
function AppRouteFallback() {
  return (
    <div className="md-app md-loading">
      <PageLoadingState label="Opening view" />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
        <ThemePresetApplier>
          <QueryClientProvider client={queryClient}>
            <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
              <Routes>
                {/* Public: no Suspense app loader */}
                <Route path="/" element={<Index />} />
                <Route path="/auth" element={<Auth />} />

                {/* Product / lazy: keep Material loading only here */}
                <Route
                  path="/*"
                  element={
                    <Suspense fallback={<AppRouteFallback />}>
                      <Routes>
                        <Route path="/prototype" element={<Prototype />} />
                        <Route path="/dashboard" element={<DashboardLayout />}>
                          <Route index element={<Dashboard />} />
                          <Route path="agents" element={<Agents />} />
                          <Route path="agents/:id" element={<AgentStudio />} />
                          <Route path="inbox" element={<Inbox />} />
                          <Route path="insights" element={<Insights />} />
                          <Route path="settings" element={<Settings />} />

                          {/* Legacy routes → new IA */}
                          <Route path="bots" element={<RedirectTo to="/dashboard/agents" />} />
                          <Route path="bots/:id" element={<RedirectBotToStudio step="setup" />} />
                          <Route path="bots/:id/docs" element={<RedirectBotToStudio step="knowledge" />} />
                          <Route path="bots/:id/preview" element={<RedirectBotToStudio step="play" />} />
                          <Route path="documents" element={<RedirectDocuments />} />
                          <Route path="conversations" element={<RedirectWithTab base="/dashboard/insights" tab="threads" />} />
                          <Route path="analytics" element={<RedirectWithTab base="/dashboard/insights" tab="usage" />} />
                          <Route path="handoffs" element={<RedirectTo to="/dashboard/inbox" />} />
                        </Route>
                        <Route path="/embed/:botId" element={<Embed />} />
                        <Route path="*" element={<NotFound />} />
                      </Routes>
                    </Suspense>
                  }
                />
              </Routes>
            </BrowserRouter>
            <Toaster position="top-right" richColors />
          </QueryClientProvider>
        </ThemePresetApplier>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
