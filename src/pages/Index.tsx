import { CTA } from '@/components/landing/CTA';
import { Features } from '@/components/landing/Features';
import { Footer } from '@/components/landing/Footer';
import { Hero } from '@/components/landing/Hero';
import { AgentShowcase } from '@/components/landing/AgentShowcase';
import { LandingNav } from '@/components/landing/LandingNav';
// import { Pricing } from '@/components/landing/Pricing';
import { SmoothScrollProvider } from '@/components/providers/SmoothScrollProvider';

const Index = () => {
  return (
    <SmoothScrollProvider>
      <div className="min-h-screen">
        <LandingNav />
        <Hero />
        <AgentShowcase />
        <Features />
        {/* <Pricing /> */}
        <CTA />
        <Footer />
      </div>
    </SmoothScrollProvider>
  );
};

export default Index;
