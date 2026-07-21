import { CredibilityStrip } from '@/components/landing/CredibilityStrip';
import { ControlAndReliability } from '@/components/landing/ControlAndReliability';
import { DeveloperIntegration } from '@/components/landing/DeveloperIntegration';
import { EvidenceHero } from '@/components/landing/EvidenceHero';
import { ForgeLoader } from '@/components/landing/ForgeLoader';
import { ImprovementLoop } from '@/components/landing/ImprovementLoop';
import { LandingCTA } from '@/components/landing/LandingCTA';
import { LandingFooter } from '@/components/landing/LandingFooter';
import { LandingNavigation } from '@/components/landing/LandingNavigation';
import { LandingTheme } from '@/components/landing/LandingTheme';
import { OpenSourceSection } from '@/components/landing/OpenSourceSection';
import { ProductReality } from '@/components/landing/ProductReality';
import { RetrievalProcess } from '@/components/landing/RetrievalProcess';

const Index = () => {
  return (
    <LandingTheme>
      <ForgeLoader />
      <a href="#main-content" className="forge-skip-link">
        Skip to content
      </a>
      <LandingNavigation />
      <main id="main-content" tabIndex={-1}>
        <EvidenceHero />
        <CredibilityStrip />
        <RetrievalProcess />
        <ProductReality />
        <ControlAndReliability />
        <DeveloperIntegration />
        <ImprovementLoop />
        <OpenSourceSection />
        <LandingCTA />
      </main>
      <LandingFooter />
    </LandingTheme>
  );
};

export default Index;
