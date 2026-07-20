import { CTA } from '@/components/landing/CTA';
import { Features } from '@/components/landing/Features';
import { Footer } from '@/components/landing/Footer';
import { Hero } from '@/components/landing/Hero';
import { AgentShowcase } from '@/components/landing/AgentShowcase';
import { SmoothScrollProvider } from '@/components/providers/SmoothScrollProvider';

const Index = () => {
  return (
    <SmoothScrollProvider>
      <div className="landing-shell min-h-screen overflow-x-hidden bg-[#f4f1e8]">
        <a
          href="#main-content"
          className="fixed left-4 top-4 z-[100] -translate-y-24 rounded-lg bg-[#dfff68] px-4 py-2 text-sm font-semibold text-[#0b0d0f] transition-transform focus:translate-y-0"
        >
          Skip to content
        </a>
        <main id="main-content">
          <Hero />
          <AgentShowcase />
          <Features />
          <CTA />
        </main>
        <Footer />
      </div>
    </SmoothScrollProvider>
  );
};

export default Index;
