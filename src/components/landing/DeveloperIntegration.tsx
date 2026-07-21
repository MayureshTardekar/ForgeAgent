import { Check, Copy } from 'lucide-react';
import { useState } from 'react';

const snippet = `<script
  src="https://your-domain.example/widget.js"
  data-bot="support"
></script>`;

export function DeveloperIntegration() {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try { await navigator.clipboard.writeText(snippet); setCopied(true); window.setTimeout(() => setCopied(false), 1600); }
    catch { setCopied(false); }
  };

  return (
    <section className="forge-section developer-integration" id="deployment" aria-labelledby="deployment-title">
      <div className="forge-section__intro">
        <p className="forge-kicker">Deployment</p>
        <div>
          <h2 className="forge-display" id="deployment-title">Deploy with one script.</h2>
          <p>The loader connects a website to the chosen agent configuration, source collection and conversation history.</p>
        </div>
      </div>

      <div className="deployment-flow">
        <div className="deployment-node deployment-node--workspace">
          <span className="forge-label">01 / Workspace</span>
          <strong>Support agent</strong>
          <dl><div><dt>Sources</dt><dd>3 indexed</dd></div><div><dt>State</dt><dd>Ready</dd></div></dl>
        </div>
        <span className="deployment-flow__arrow" aria-hidden="true">→</span>
        <div className="code-panel">
          <div className="code-panel__bar"><span className="forge-mono">02 / Example embed code</span><span>HTML</span></div>
          <pre className="forge-code"><code>{snippet}</code></pre>
          <div className="code-panel__actions">
            <small>Replace the example host and bot identifier.</small>
            <button type="button" onClick={copy} aria-label={copied ? 'Embed code copied' : 'Copy example embed code'}>{copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}{copied ? 'Copied' : 'Copy'}</button>
          </div>
          <span className="sr-only" aria-live="polite">{copied ? 'Example embed code copied to clipboard.' : ''}</span>
        </div>
        <span className="deployment-flow__arrow" aria-hidden="true">→</span>
        <div className="deployment-node deployment-node--site">
          <span className="forge-label">03 / Your website</span>
          <div className="site-preview">
            <div><strong>Product docs</strong><span>Installation</span><span>Plans</span></div>
            <aside aria-label="Embedded support agent preview"><b>Support</b><p>Ask about setup or plans.</p><span>Type a question…</span></aside>
          </div>
        </div>
      </div>
    </section>
  );
}
