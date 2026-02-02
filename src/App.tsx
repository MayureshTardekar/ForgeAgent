import { DashboardLayout } from '@/components/layout/DashboardLayout';
import Dashboard from '@/pages/Dashboard';
import BotDocuments from '@/pages/dashboard/BotDocuments';
import BotPreview from '@/pages/dashboard/BotPreview';
import BotSettings from '@/pages/dashboard/BotSettings';
import Index from '@/pages/Index';
import NotFound from '@/pages/NotFound';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Toaster } from 'sonner';

const queryClient = new QueryClient();

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/dashboard" element={<DashboardLayout />}>
            <Route index element={<Dashboard />} />
            {/* Placeholder routes - pages coming in later phases */}
            <Route path="bots" element={<Dashboard />} />
            <Route path="bots/:id" element={<BotSettings />} />
            <Route path="bots/:id/preview" element={<BotPreview />} />
            <Route path="bots/:id/docs" element={<BotDocuments />} />
            <Route path="analytics" element={<Dashboard />} />
            <Route path="documents" element={<Dashboard />} />
            <Route path="handoffs" element={<Dashboard />} />
            <Route path="settings" element={<Dashboard />} />
          </Route>
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
      <Toaster position="top-right" richColors />
    </QueryClientProvider>
  );
}

export default App;
