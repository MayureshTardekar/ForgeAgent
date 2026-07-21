import { useState } from 'react';
import { ForgeIcon } from './ForgeIcon';
import { ForgeTrace, type ForgeTraceStep } from './ForgeTrace';

const snippet = `<script
  src="https://your-domain.example/widget.js"
  data-bot="support"
></script>`;

const deploymentTrace: ForgeTraceStep[] = [
  { label: 'Workspace', detail: 'configured agent', icon: 'workspace' },
  { label: 'Script', detail: 'example embed', icon: 'embed' },
  { label: 'Website', detail: 'active agent', icon: 'agent' },
  { label: 'Conversation', detail: 'returns insight', icon: 'conversation' },
];

export function DeveloperIntegration() {
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'failed'>('idle');
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(snippet);
      setCopyStatus('copied');
      window.setTimeout(() => setCopyStatus('idle'), 1600);
    } catch {
      setCopyStatus('failed');
      window.setTimeout(() => setCopyStatus('idle'), 2200);
    }
  };

  return (
    <section className="forge-section developer-integration" id="deployment" aria-labelledby="deployment-title">
      <div className="forge-section__intro">
        <p className="forge-kicker"><span>Chapter 05</span> / Deployment</p>
        <div>
          <h2 className="forge-display" id="deployment-title">From workspace to website. One controlled connection.</h2>
          <p>The loader carries the chosen agent configuration and source boundary into an embedded experience—without turning the code sample into decoration.</p>
        </div>
      </div>

      <ForgeTrace
        caption="Deployment trace"
        description="The same agent boundary continues from configuration to live conversations."
        steps={deploymentTrace}
        variant="deployment"
      />

      <div className="deployment-flow">
        <div className="deployment-node deployment-node--workspace">
          <span className="forge-label">01 / Workspace</span>
          <ForgeIcon name="workspace" />
          <strong>Support agent</strong>
          <dl><div><dt>Sources</dt><dd>3 indexed</dd></div><div><dt>State</dt><dd>Ready</dd></div></dl>
        </div>

        <div className="code-panel">
          <div className="code-panel__bar"><span className="forge-mono">02 / Example embed code</span><span>HTML</span></div>
          <pre className="forge-code"><code>{snippet}</code></pre>
          <div className="code-panel__actions">
            <small>Replace the example host and bot identifier.</small>
            <button type="button" onClick={copy} aria-label={copyStatus === 'copied' ? 'Embed code copied' : copyStatus === 'failed' ? 'Copy failed; try again' : 'Copy example embed code'}><ForgeIcon name={copyStatus === 'copied' ? 'check' : 'copy'} />{copyStatus === 'copied' ? 'Copied' : copyStatus === 'failed' ? 'Try again' : 'Copy'}</button>
          </div>
          <span className="sr-only" aria-live="polite">{copyStatus === 'copied' ? 'Example embed code copied to clipboard.' : copyStatus === 'failed' ? 'The example embed code could not be copied. Try again.' : ''}</span>
        </div>

        <div className="deployment-node deployment-node--site">
          <span className="forge-label">03 / Your website</span>
          <div className="site-preview">
            <div><strong>Product docs</strong><span>Installation</span><span>Plans</span><span>Account</span></div>
            <aside aria-label="Embedded support agent preview"><b><ForgeIcon name="agent" /> Support</b><p>Ask about setup or plans.</p><span>Type a question…</span></aside>
          </div>
        </div>
      </div>
    </section>
  );
}
