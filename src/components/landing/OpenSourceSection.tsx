import { ArrowUpRight, Github } from 'lucide-react';

const GITHUB_URL = 'https://github.com/MayureshTardekar/ForgeAgent';
const architecture = [
  ['Multi-tenant separation', 'Row-level security policies scope agents, documents and conversations to their owners.'],
  ['Source-grounded retrieval', 'Relevant passages are selected before the answer is generated, and citations stay attached to claims.'],
  ['Model fallback', 'Provider routing can move from the primary model to a configured fallback when required.'],
  ['User-controlled knowledge', 'The agent answers from source collections configured in the workspace.'],
  ['Open-source stack', 'React, TypeScript, Supabase, Postgres, pgvector and Edge Functions are visible in the repository.'],
];

export function OpenSourceSection() {
  return (
    <section className="forge-section open-source" id="open-source" aria-labelledby="trust-title">
      <div className="forge-section__intro">
        <p className="forge-kicker">Architecture and trust</p>
        <div>
          <h2 className="forge-display" id="trust-title">Built for control, not black-box magic.</h2>
          <p>The trust story comes from inspectable boundaries in the repository—not a promise that models never fail.</p>
        </div>
      </div>

      <div className="architecture-list">
        {architecture.map(([title, detail], index) => (
          <article key={title}>
            <span className="forge-mono">A{index + 1}</span>
            <h3>{title}</h3>
            <p>{detail}</p>
          </article>
        ))}
      </div>

      <a className="open-source__link" href={GITHUB_URL} target="_blank" rel="noreferrer">
        <Github aria-hidden="true" /> Inspect MayureshTardekar/ForgeAgent <ArrowUpRight aria-hidden="true" />
      </a>
    </section>
  );
}
