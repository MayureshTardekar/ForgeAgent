import { ForgeIcon } from './ForgeIcon';
import { ForgeTrace, type ForgeTraceStep } from './ForgeTrace';

const process = [
  ['01', 'Add knowledge', 'PDF, Markdown and text enter a source collection.', 'source'],
  ['02', 'Index the sources', 'Text becomes addressable chunks and searchable embeddings.', 'index'],
  ['03', 'Retrieve evidence', 'A question is matched to relevant passages before generation.', 'retrieval'],
  ['04', 'Deploy the agent', 'The same knowledge boundary follows the agent into your site.', 'embed'],
];

const trace: ForgeTraceStep[] = [
  { label: 'Source', detail: 'owned documents', icon: 'source' },
  { label: 'Chunk', detail: 'bounded passages', icon: 'chunk' },
  { label: 'Index', detail: 'pgvector + text', icon: 'index' },
  { label: 'Retrieve', detail: 'ranked candidates', icon: 'retrieval' },
  { label: 'Evidence', detail: 'selected context', icon: 'evidence' },
  { label: 'Answer', detail: 'claims + citations', icon: 'answer' },
];

export function RetrievalProcess() {
  return (
    <section className="forge-section retrieval-process" id="how-it-works" aria-labelledby="how-title">
      <div className="forge-section__intro">
        <p className="forge-kicker"><span>Chapter 01–02</span> / The forge</p>
        <div>
          <h2 className="forge-display" id="how-title">Raw knowledge enters. Evidence comes out.</h2>
          <p>Each stage has a visible input and output. Generation only starts after ForgeAgent has found source material relevant to the question.</p>
        </div>
      </div>
      <div className="source-ledger" aria-label="Example source material">
        <span className="forge-label">Source collection / support_docs</span>
        <div><ForgeIcon name="document" /><strong>shipping-policy.md</strong><small>18 chunks · indexed</small></div>
        <div><ForgeIcon name="document" /><strong>orders-guide.pdf</strong><small>42 chunks · indexed</small></div>
        <div><ForgeIcon name="document" /><strong>returns.txt</strong><small>9 chunks · indexed</small></div>
      </div>
      <ol className="retrieval-list">
        {process.map(([number, title, detail, icon]) => (
          <li key={number}>
            <span className="forge-mono">{number}</span>
            <ForgeIcon name={icon as 'source' | 'index' | 'retrieval' | 'embed'} />
            <h3>{title}</h3>
            <p>{detail}</p>
          </li>
        ))}
      </ol>
      <ForgeTrace
        caption="The Forge Trace"
        description="A shared axis keeps the source-to-answer transformation inspectable."
        steps={trace}
      />
    </section>
  );
}
