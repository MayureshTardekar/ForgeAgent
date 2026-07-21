const process = [
  ['01', 'Ingest', 'Extract PDF, Markdown, text, or URL content. PDF OCR is available through the document processor.'],
  ['02', 'Chunk', 'Split on sentence boundaries at roughly 512 tokens with overlap, then prepend document context.'],
  ['03', 'Index', 'Generate embeddings and store chunks in Postgres with pgvector and a full-text index.'],
  ['04', 'Retrieve', 'Combine semantic and keyword ranks with reciprocal-rank fusion across a 12-candidate pool.'],
  ['05', 'Select', 'Optionally rerank with Cohere, reject weak matches, and cap model context at five chunks.'],
  ['06', 'Verify', 'Require structured answer and citation IDs; return no-answer states instead of filling gaps.'],
];

export function RetrievalProcess() {
  return (
    <section className="forge-section retrieval-process" id="how-it-works">
      <div className="forge-section__intro">
        <p className="forge-kicker">How it works / repository behavior</p>
        <h2 className="forge-display">Retrieval is a sequence you can inspect.</h2>
        <p>Every stage has a job, an output, and a failure boundary. ForgeAgent does not hide the path behind a decorative “AI” layer.</p>
      </div>
      <ol className="retrieval-list">
        {process.map(([number, title, detail]) => (
          <li key={number}>
            <span className="forge-mono">{number}</span>
            <h3>{title}</h3>
            <p>{detail}</p>
            <i aria-hidden="true" />
          </li>
        ))}
      </ol>
    </section>
  );
}

