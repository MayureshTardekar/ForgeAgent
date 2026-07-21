const controls = [
  ['Purpose', 'Customer support for product and account questions'],
  ['Tone', 'Clear, concise and direct'],
  ['Welcome message', 'Ask me about plans, setup or account access.'],
  ['Source collection', 'Product guide · Plans · Account help'],
  ['Model routing', 'Gemini primary → Groq fallback'],
  ['Appearance', 'Neutral theme · bottom right'],
  ['Embed configuration', 'docs.example · support.example'],
];

export function ControlAndReliability() {
  return (
    <section className="forge-section reliability" id="control" aria-labelledby="control-title">
      <div className="forge-section__intro">
        <p className="forge-kicker">Product control</p>
        <div>
          <h2 className="forge-display" id="control-title">Control the knowledge, voice and deployment.</h2>
          <p>Configure the agent’s job and presentation without losing sight of its source boundary or model route.</p>
        </div>
      </div>

      <div className="control-panel">
        <aside className="control-panel__index" aria-label="Agent configuration groups">
          <div><span className="forge-mono">AGENT / 01</span><strong>Support agent</strong><small>Configuration draft</small></div>
          <ol>
            {['Behavior', 'Knowledge', 'Model route', 'Appearance', 'Embed'].map((item, index) => (
              <li className={index === 0 ? 'is-active' : undefined} key={item}><span>0{index + 1}</span>{item}</li>
            ))}
          </ol>
        </aside>

        <div className="control-panel__content">
          <header><div><span className="forge-label">Configuration</span><h3>Support agent</h3></div><span className="forge-status"><i aria-hidden="true" /> Draft saved</span></header>
          <dl className="control-fields">
            {controls.map(([title, detail], index) => (
              <div key={title}>
                <dt><span className="forge-mono">{String(index + 1).padStart(2, '0')}</span>{title}</dt>
                <dd>{detail}</dd>
              </div>
            ))}
          </dl>
          <footer><span>Knowledge sources are scoped to this agent.</span><strong>Configuration ready</strong></footer>
        </div>
      </div>
    </section>
  );
}
