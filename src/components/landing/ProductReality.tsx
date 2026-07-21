import { useState } from 'react';
import { BarChart3, Bot, Braces, FileText, MessageSquare } from 'lucide-react';

const surfaces = [
  { id: 'documents', label: 'Documents', icon: FileText, title: 'Knowledge stays attached to an agent.', copy: 'Upload files or scrape a URL, watch processing status, and manage each source from the same workspace.', meta: ['PDF / MD / TXT', 'processing state', 'source ownership'] },
  { id: 'configuration', label: 'Configuration', icon: Bot, title: 'Behavior is configured, not implied.', copy: 'Set personality, welcome message, business context, brand voice, actions, access domains, and widget theme.', meta: ['agent settings', 'actions', 'domain whitelist'] },
  { id: 'conversations', label: 'Conversations', icon: MessageSquare, title: 'Review the answers users actually received.', copy: 'Filter conversations by agent, inspect message history, and export records for follow-up or quality review.', meta: ['message history', 'agent filter', 'TXT / JSON export'] },
  { id: 'analytics', label: 'Analytics', icon: BarChart3, title: 'Operational signals stay visible.', copy: 'Track conversations, messages, provider distribution, document health, knowledge gaps, and handoff rate.', meta: ['provider usage', 'knowledge gaps', 'handoff rate'] },
  { id: 'embed', label: 'Embed', icon: Braces, title: 'Deployment is one explicit script.', copy: 'Generate the widget snippet, configure its presentation, and restrict the domains allowed to host it.', meta: ['script snippet', 'theme', 'allowed domains'] },
];

export function ProductReality() {
  const [active, setActive] = useState(surfaces[0].id);
  const selected = surfaces.find((surface) => surface.id === active) ?? surfaces[0];
  const Icon = selected.icon;

  return (
    <section className="forge-section forge-section--dark product-reality" id="product">
      <div className="forge-section__intro forge-section__intro--light">
        <p className="forge-kicker">Product reality / existing dashboard</p>
        <h2 className="forge-display">The landing page matches what ships.</h2>
        <p>These are the real surfaces already present in ForgeAgent—not a fabricated dashboard or unsupported roadmap.</p>
      </div>
      <div className="product-instrument">
        <div className="product-instrument__tabs" role="tablist" aria-label="Product surfaces">
          {surfaces.map((surface) => (
            <button key={surface.id} type="button" role="tab" aria-selected={active === surface.id} onClick={() => setActive(surface.id)}>
              <span className="forge-mono">{String(surfaces.indexOf(surface) + 1).padStart(2, '0')}</span>{surface.label}
            </button>
          ))}
        </div>
        <div className="product-instrument__display" role="tabpanel">
          <div className="product-instrument__icon"><Icon aria-hidden="true" /></div>
          <div><p className="forge-kicker">dashboard / {selected.id}</p><h3>{selected.title}</h3><p>{selected.copy}</p></div>
          <dl>{selected.meta.map((item, index) => <div key={item}><dt>{String(index + 1).padStart(2, '0')}</dt><dd>{item}</dd></div>)}</dl>
        </div>
      </div>
    </section>
  );
}

