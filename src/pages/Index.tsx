import { ControlAndReliability } from '@/components/landing/ControlAndReliability';
import { DeveloperIntegration } from '@/components/landing/DeveloperIntegration';
import { EvidenceHero } from '@/components/landing/EvidenceHero';
import { LandingCTA } from '@/components/landing/LandingCTA';
import { LandingFooter } from '@/components/landing/LandingFooter';
import { OpenSourceSection } from '@/components/landing/OpenSourceSection';
import { ProductReality } from '@/components/landing/ProductReality';
import { RetrievalProcess } from '@/components/landing/RetrievalProcess';

const Index = () => {
  return (
      <div className="forge-landing">
        <a
          href="#main-content"
          className="forge-skip-link"
        >
          Skip to content
        </a>
        <main id="main-content">
          <EvidenceHero />
          <RetrievalProcess />
          <ProductReality />
          <ControlAndReliability />
          <DeveloperIntegration />
          <OpenSourceSection />
          <LandingCTA />
        </main>
        <LandingFooter />
      </div>
  );
};

export default Index;
