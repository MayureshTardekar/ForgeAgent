import { lazy, Suspense } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from 'next-themes';
import { Toaster } from 'sonner';
import ErrorBoundary from '@/components/ErrorBoundary';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { PageLoadingState } from '@/components/layout/PageHeader';
import { useThemePreset } from '@/hooks/useThemePreset';

const Index = lazy(() => import('@/pages/Index'));
const Auth = lazy(() => import('@/pages/Auth'));
const Prototype = lazy(() => import('@/pages/Prototype'));
const Dashboard = lazy(() => import('@/pages/Dashboard'));
const Bots = lazy(() => import('@/pages/dashboard/Bots'));
const BotSettings = lazy(() => import('@/pages/dashboard/BotSettings'));
const BotPreview = lazy(() => import('@/pages/dashboard/BotPreview'));
const BotDocuments = lazy(() => import('@/pages/dashboard/BotDocuments'));
const Documents = lazy(() => import('@/pages/dashboard/Documents'));
const Conversations = lazy(() => import('@/pages/dashboard/Conversations'));
const Analytics = lazy(() => import('@/pages/dashboard/Analytics'));
const Handoffs = lazy(() => import('@/pages/dashboard/Handoffs'));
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

function RouteFallback() {
  return <div className="md-app md-loading"><PageLoadingState label="Opening view" /></div>;
}

export default function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
        <ThemePresetApplier>
          <QueryClientProvider client={queryClient}>
            <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
              <Suspense fallback={<RouteFallback />}>
                <Routes>
                  <Route path="/" element={<Index />} />
                  <Route path="/auth" element={<Auth />} />
                  <Route path="/prototype" element={<Prototype />} />
                  <Route path="/dashboard" element={<DashboardLayout />}>
                    <Route index element={<Dashboard />} />
                    <Route path="bots" element={<Bots />} />
                    <Route path="bots/:id" element={<BotSettings />} />
                    <Route path="bots/:id/preview" element={<BotPreview />} />
                    <Route path="bots/:id/docs" element={<BotDocuments />} />
                    <Route path="documents" element={<Documents />} />
                    <Route path="conversations" element={<Conversations />} />
                    <Route path="analytics" element={<Analytics />} />
                    <Route path="handoffs" element={<Handoffs />} />
                    <Route path="settings" element={<Settings />} />
                  </Route>
                  <Route path="/embed/:botId" element={<Embed />} />
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </Suspense>
            </BrowserRouter>
            <Toaster position="top-right" richColors />
          </QueryClientProvider>
        </ThemePresetApplier>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
