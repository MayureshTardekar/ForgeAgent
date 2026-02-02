import { CTA } from '@/components/landing/CTA';
import { Features } from '@/components/landing/Features';
import { Footer } from '@/components/landing/Footer';
import { Hero } from '@/components/landing/Hero';

const Index = () => {
    return (
        <div className="min-h-screen">
            <Hero />
            <Features />
            <CTA />
            <Footer />
        </div>
    );
};

export default Index;
