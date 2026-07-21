import { Check, Copy } from 'lucide-react';
import { useState } from 'react';

const snippet = '<script src="https://forgeagent.in/widget.js" data-bot-id="YOUR_BOT_ID"></script>';

export function DeveloperIntegration() {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try { await navigator.clipboard.writeText(snippet); setCopied(true); window.setTimeout(() => setCopied(false), 1600); }
    catch { setCopied(false); }
  };

  return (
    <section className="forge-section developer-integration">
      <div className="forge-section__intro">
        <p className="forge-kicker">Developer integration / public widget</p>
        <h2 className="forge-display">One explicit boundary between your site and the agent.</h2>
        <p>The repository ships a framework-independent widget loader. The bot ID connects the embed to configuration, sources, access controls, and conversations.</p>
      </div>
      <div className="code-panel">
        <div className="code-panel__bar"><span className="forge-mono">embed.html</span><span>HTML</span></div>
        <pre className="forge-code"><code>{snippet}</code></pre>
        <button type="button" onClick={copy} aria-label={copied ? 'Embed code copied' : 'Copy embed code'}>{copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}{copied ? 'Copied' : 'Copy snippet'}</button>
      </div>
    </section>
  );
}

