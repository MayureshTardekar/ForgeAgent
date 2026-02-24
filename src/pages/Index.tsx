import { CTA } from '@/components/landing/CTA';
import { Features } from '@/components/landing/Features';
import { Footer } from '@/components/landing/Footer';
import { Hero } from '@/components/landing/Hero';
import { SmoothScrollProvider } from '@/components/providers/SmoothScrollProvider';

const Index = () => {
  return (
    <SmoothScrollProvider>
      <div className="min-h-screen">
        <Hero />
        <Features />
        <CTA />
        <Footer />
      </div>
    </SmoothScrollProvider>
  );
};

export default Index;
