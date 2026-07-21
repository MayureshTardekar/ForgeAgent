import { ForgeIcon, type ForgeIconName } from './ForgeIcon';

const GITHUB_URL = 'https://github.com/MayureshTardekar/ForgeAgent';
const architecture: Array<[ForgeIconName, string, string]> = [
  ['workspace', 'Multi-tenant separation', 'Row-level security policies scope agents, documents and conversations to their owners.'],
  ['retrieval', 'Source-grounded retrieval', 'Relevant passages are selected before generation, and citations remain attached to claims.'],
  ['routing', 'Model fallback', 'Provider routing can move from Gemini to a configured Groq fallback when required.'],
  ['source', 'User-controlled knowledge', 'The agent answers from source collections configured in the workspace.'],
];

const layers: Array<[ForgeIconName, string, string]> = [
  ['document', 'Knowledge', 'PDF · Markdown · text'],
  ['index', 'Retrieval store', 'Postgres · pgvector'],
  ['retrieval', 'Retrieval layer', 'Supabase Edge Functions'],
  ['routing', 'Model route', 'Gemini → Groq fallback'],
  ['embed', 'Delivery', 'React workspace · widget'],
];

export function OpenSourceSection() {
  return (
    <section className="forge-section open-source" id="architecture" aria-labelledby="trust-title">
      <div className="forge-section__intro">
        <p className="forge-kicker"><span>Chapter 07</span> / Open architecture</p>
        <div>
          <h2 className="forge-display" id="trust-title">Built for control, not black-box magic.</h2>
          <p>The trust story comes from inspectable boundaries in the repository—not a promise that models never fail.</p>
        </div>
      </div>

      <div className="architecture-system">
        <header><span className="forge-label">System map / agent boundary</span><span className="forge-status"><i aria-hidden="true" /> Workspace isolated</span></header>
        <div className="architecture-system__body">
          <aside><span>Tenant boundary</span><strong>Row-level security</strong><small>Agents · documents · conversations</small></aside>
          <ol className="architecture-rail">
            {layers.map(([icon, label, detail], index) => (
              <li key={label}>
                <span className="forge-mono">L{index + 1}</span>
                <i aria-hidden="true"><ForgeIcon name={icon} /></i>
                <div><strong>{label}</strong><small>{detail}</small></div>
              </li>
            ))}
          </ol>
        </div>
        <footer><span>Open source stack</span><strong>React · TypeScript · Supabase · Postgres · pgvector · Edge Functions</strong></footer>
      </div>

      <div className="architecture-list">
        {architecture.map(([icon, title, detail], index) => (
          <article key={title}>
            <span className="forge-mono">A{index + 1}</span>
            <ForgeIcon name={icon} />
            <h3>{title}</h3>
            <p>{detail}</p>
          </article>
        ))}
      </div>

      <a className="open-source__link" href={GITHUB_URL} target="_blank" rel="noreferrer">
        <span><ForgeIcon name="source" /> Inspect MayureshTardekar/ForgeAgent</span><ForgeIcon name="external" />
      </a>
    </section>
  );
}
