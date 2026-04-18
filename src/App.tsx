import ErrorBoundary from '@/components/ErrorBoundary';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { useThemePreset } from '@/hooks/useThemePreset';
import Auth from '@/pages/Auth';
import Dashboard from '@/pages/Dashboard';
import Analytics from '@/pages/dashboard/Analytics';
import BotDocuments from '@/pages/dashboard/BotDocuments';
import BotPreview from '@/pages/dashboard/BotPreview';
import Bots from '@/pages/dashboard/Bots';
import BotSettings from '@/pages/dashboard/BotSettings';
import Documents from '@/pages/dashboard/Documents';
import Conversations from '@/pages/dashboard/Conversations';
import Handoffs from '@/pages/dashboard/Handoffs';
import Settings from '@/pages/dashboard/Settings';
import Index from '@/pages/Index';
import Embed from '@/pages/Embed';
import NotFound from '@/pages/NotFound';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from 'next-themes';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Toaster } from 'sonner';

const queryClient = new QueryClient();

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
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/auth" element={<Auth />} />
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
          </BrowserRouter>
          <Toaster position="top-right" richColors />
        </QueryClientProvider>
        </ThemePresetApplier>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
