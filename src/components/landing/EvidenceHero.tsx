import { ArrowRight, FileText, Github } from 'lucide-react';
import { Link } from 'react-router-dom';

const GITHUB_URL = 'https://github.com/MayureshTardekar/ForgeAgent';

export function EvidenceHero() {
  return (
    <section className="forge-hero" id="top" aria-labelledby="hero-title">
      <div className="forge-hero__layout">
        <div className="forge-hero__copy">
          <p className="forge-kicker forge-hero__eyebrow">Open-source RAG agents</p>
          <h1 className="forge-display" id="hero-title">Turn your documentation into an agent that can show its sources.</h1>
          <p className="forge-hero__lede">Upload PDFs, Markdown and text. Configure the agent, embed it with one script, and keep every answer tied to knowledge you control.</p>
          <div className="forge-action-row">
            <Link className="forge-button" to="/auth">Build an agent <ArrowRight aria-hidden="true" /></Link>
            <a className="forge-button forge-button--secondary" href={GITHUB_URL} target="_blank" rel="noreferrer"><Github aria-hidden="true" /> View source</a>
          </div>
          <dl className="forge-hero__metadata" aria-label="Supported formats and stack">
            <div><dt>Knowledge</dt><dd>PDF · Markdown · text</dd></div>
            <div><dt>Models</dt><dd>Gemini · Groq fallback</dd></div>
            <div><dt>Storage</dt><dd>Supabase · pgvector</dd></div>
            <div><dt>License</dt><dd>Open source</dd></div>
          </dl>
        </div>

        <figure className="hero-evidence" aria-labelledby="hero-evidence-title">
          <figcaption className="hero-evidence__header">
            <span><b id="hero-evidence-title">Support agent</b><small>Answer preview</small></span>
            <span className="forge-status forge-status--grounded"><i aria-hidden="true" /> Grounded · 1 source</span>
          </figcaption>

          <div className="hero-evidence__question">
            <span className="forge-label">Question</span>
            <p>Does the Starter plan include custom domains?</p>
          </div>

          <div className="hero-evidence__body">
            <div className="hero-evidence__source" id="hero-source-plan">
              <div className="hero-evidence__source-meta">
                <span><FileText aria-hidden="true" /> plans.md</span>
                <strong>Selected passage</strong>
              </div>
              <blockquote>“Custom domains are available on Pro and higher plans. Starter workspaces use the default widget domain.”</blockquote>
              <span className="hero-evidence__relevance">94% relevance</span>
            </div>

            <div className="hero-evidence__answer">
              <span className="forge-label">Answer</span>
              <p>No. Starter workspaces use the default widget domain. Custom domains are available on Pro and higher plans. <a href="#hero-source-plan" aria-label="Citation 1: plans.md">[1]</a></p>
              <div className="hero-evidence__claim"><span>Claim 01</span><strong>linked to plans.md</strong></div>
            </div>
          </div>

          <div className="hero-evidence__footer">
            <span className="forge-mono">source → passage → evidence → answer</span>
            <span>1 of 1 claims cited</span>
          </div>
        </figure>
      </div>
    </section>
  );
}
