import { EvidenceTrace } from './EvidenceTrace';

const process = [
  ['01', 'Add knowledge', 'Upload PDF, Markdown and text sources to the agent workspace.'],
  ['02', 'Index the sources', 'ForgeAgent extracts text, creates chunks and stores searchable embeddings.'],
  ['03', 'Retrieve evidence', 'Each question is matched to relevant passages before a model writes the answer.'],
  ['04', 'Embed the agent', 'Copy one script into your site and keep the same controlled knowledge boundary.'],
];

export function RetrievalProcess() {
  return (
    <section className="forge-section retrieval-process" id="how-it-works" aria-labelledby="how-title">
      <div className="forge-section__intro">
        <p className="forge-kicker">How it works</p>
        <div>
          <h2 className="forge-display" id="how-title">A controlled path from documents to an embedded answer.</h2>
          <p>Each step has a visible input and output. The model only answers after ForgeAgent has found source material relevant to the question.</p>
        </div>
      </div>
      <ol className="retrieval-list">
        {process.map(([number, title, detail]) => (
          <li key={number}>
            <span className="forge-mono">{number}</span>
            <h3>{title}</h3>
            <p>{detail}</p>
          </li>
        ))}
      </ol>
      <EvidenceTrace />
    </section>
  );
}
