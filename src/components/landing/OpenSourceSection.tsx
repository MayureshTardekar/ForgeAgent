import { ArrowUpRight, Github } from 'lucide-react';

const GITHUB_URL = 'https://github.com/MayureshTardekar/ForgeAgent';
const stack = ['React 18', 'TypeScript', 'Vite', 'Supabase', 'Postgres + pgvector', 'Edge Functions'];

export function OpenSourceSection() {
  return (
    <section className="forge-section forge-section--ruled open-source">
      <div>
        <p className="forge-kicker">Open source / inspect the implementation</p>
        <h2 className="forge-display">The credibility is in the repository.</h2>
        <p>Read the retrieval function, inspect the schema, run the stack yourself, or contribute to the product. No fake customer logos and no invented usage metrics.</p>
        <a href={GITHUB_URL} target="_blank" rel="noreferrer"><Github aria-hidden="true" /> View MayureshTardekar/ForgeAgent <ArrowUpRight aria-hidden="true" /></a>
      </div>
      <ul>{stack.map((item, index) => <li key={item}><span className="forge-mono">{String(index + 1).padStart(2, '0')}</span>{item}</li>)}</ul>
    </section>
  );
}

