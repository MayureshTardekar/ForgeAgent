import React, { Suspense, lazy } from 'react';
import ErrorBoundary from '@/components/ErrorBoundary';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { useThemePreset } from '@/hooks/useThemePreset';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from 'next-themes';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Toaster } from 'sonner';

// Eager load critical entry pages
import Index from '@/pages/Index';
import Auth from '@/pages/Auth';
import NotFound from '@/pages/NotFound';

// Lazy load dashboard subpages and heavy tools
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
const Docs = lazy(() => import('@/pages/Docs'));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60 * 1000,
      refetchOnWindowFocus: false,
    },
  },
});

function RouteLoadingFallback() {
  return (
    <div className="flex h-[50vh] w-full items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        <div className="h-7 w-7 animate-spin rounded-full border-2 border-primary border-t-transparent" />
        <span className="text-xs text-muted-foreground">Loading view...</span>
      </div>
    </div>
  );
}

// Keeps the saved theme preset applied globally across all pages
function ThemePresetApplier({ children }: { children: React.ReactNode }) {
  useThemePreset();
  return <>{children}</>;
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
        <ThemePresetApplier>
          <QueryClientProvider client={queryClient}>
            <BrowserRouter
              future={{
                v7_startTransition: true,
                v7_relativeSplatPath: true,
              }}
            >
              <Suspense fallback={<RouteLoadingFallback />}>
                <Routes>
                  <Route path="/" element={<Index />} />
                  <Route path="/auth" element={<Auth />} />
                  <Route path="/docs" element={<Docs />} />
                  <Route path="/docs/*" element={<Docs />} />
                  <Route path="/dashboard" element={<DashboardLayout />}>
                    <Route index element={<Dashboard />} />
                    <Route path="bots" element={<Bots />} />
                    <Route path="bots/:id" element={<BotSettings />} />
                    <Route path="bots/:id/preview" element={<BotPreview />} />
                    <Route path="bots/:id/docs" element={<BotDocuments />} />
                    <Route path="documents" element={<Documents />} />
                    
                    {/* Additional pages */}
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

export default App;
