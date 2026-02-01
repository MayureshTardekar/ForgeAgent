import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'sonner';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import Dashboard from '@/pages/Dashboard';
import Index from '@/pages/Index';
import NotFound from '@/pages/NotFound';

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
            <Route path="bots/:id" element={<Dashboard />} />
            <Route path="bots/:id/preview" element={<Dashboard />} />
            <Route path="bots/:id/docs" element={<Dashboard />} />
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
