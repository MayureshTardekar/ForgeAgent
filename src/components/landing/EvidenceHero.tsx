import { ArrowRight, Github } from 'lucide-react';
import { Link } from 'react-router-dom';
import { EvidenceTrace } from './EvidenceTrace';
import { LandingNavigation } from './LandingNavigation';

const GITHUB_URL = 'https://github.com/MayureshTardekar/ForgeAgent';

export function EvidenceHero() {
  return (
    <section className="forge-hero" id="top">
      <LandingNavigation />
      <div className="forge-hero__content">
        <div className="forge-hero__copy">
          <p className="forge-kicker forge-hero__eyebrow">Open-source retrieval infrastructure / React + Supabase</p>
          <h1 className="forge-display">Build agents whose answers can be traced back to their sources.</h1>
          <p className="forge-hero__lede">ForgeAgent turns documents into inspectable retrieval pipelines—so you can see what was found, what was selected, and which sources support every answer.</p>
          <div className="forge-action-row">
            <Link className="forge-button" to="/auth">Build an agent <ArrowRight aria-hidden="true" /></Link>
            <a className="forge-button forge-button--secondary" href={GITHUB_URL} target="_blank" rel="noreferrer"><Github aria-hidden="true" /> Inspect the source</a>
          </div>
        </div>
        <div className="forge-hero__facts" aria-label="Supported product capabilities">
          <span><b>Input</b> PDF · Markdown · text · URL</span>
          <span><b>Retrieval</b> pgvector + full-text search</span>
          <span><b>Routing</b> Gemini → NVIDIA → Groq</span>
        </div>
      </div>
      <div className="forge-hero__trace"><EvidenceTrace /></div>
    </section>
  );
}

