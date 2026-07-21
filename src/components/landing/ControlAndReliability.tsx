import { useState } from 'react';
import { ForgeIcon, type ForgeIconName } from './ForgeIcon';

const controlGroups: Array<{
  icon: ForgeIconName;
  label: string;
  rows: Array<[string, string]>;
}> = [
  {
    icon: 'agent',
    label: 'Behavior',
    rows: [
      ['Purpose', 'Customer support for product and account questions'],
      ['Tone', 'Clear, concise and direct'],
      ['Welcome message', 'Ask me about plans, setup or account access.'],
    ],
  },
  {
    icon: 'source',
    label: 'Knowledge',
    rows: [
      ['Source collection', 'Product guide · Plans · Account help'],
      ['Source boundary', 'Only answer from selected collections'],
      ['Index state', '69 chunks · ready for retrieval'],
    ],
  },
  {
    icon: 'routing',
    label: 'Model route',
    rows: [
      ['Primary model', 'Gemini'],
      ['Fallback', 'Groq'],
      ['No-answer behavior', 'Stop when relevant context is missing'],
    ],
  },
  {
    icon: 'agent',
    label: 'Appearance',
    rows: [
      ['Theme', 'Neutral surface · signal-lime status'],
      ['Placement', 'Bottom right'],
      ['Launcher label', 'Ask Support'],
    ],
  },
  {
    icon: 'embed',
    label: 'Embed',
    rows: [
      ['Allowed domains', 'docs.example · support.example'],
      ['Agent key', 'support'],
      ['Loader', 'Framework-independent script'],
    ],
  },
];

export function ControlAndReliability() {
  const [activeGroup, setActiveGroup] = useState(0);
  const group = controlGroups[activeGroup];

  return (
    <section className="forge-section reliability" id="control" aria-labelledby="control-title">
      <div className="forge-section__intro">
        <p className="forge-kicker"><span>Chapter 04</span> / Control</p>
        <div>
          <h2 className="forge-display" id="control-title">Control the knowledge. Control the voice. Control the route.</h2>
          <p>Shape the agent through a bounded set of explicit decisions. Configuration remains separate from the source material and retrieval evidence.</p>
        </div>
      </div>

      <div className="control-panel">
        <aside className="control-panel__index" aria-label="Agent configuration groups">
          <div className="control-panel__agent">
            <ForgeIcon name="agent" />
            <span><small className="forge-mono">AGENT / 01</small><strong>Support agent</strong><i>Configuration draft</i></span>
          </div>
          <ol>
            {controlGroups.map((item, index) => (
              <li key={item.label}>
                <button
                  className={index === activeGroup ? 'is-active' : undefined}
                  type="button"
                  aria-pressed={index === activeGroup}
                  onClick={() => setActiveGroup(index)}
                >
                  <span>0{index + 1}</span><ForgeIcon name={item.icon} /><strong>{item.label}</strong>
                </button>
              </li>
            ))}
          </ol>
        </aside>

        <div className="control-panel__content" key={group.label}>
          <header>
            <div><span className="forge-label">Configuration / {String(activeGroup + 1).padStart(2, '0')}</span><h3>{group.label}</h3></div>
            <span className="forge-status"><i aria-hidden="true" /> Draft saved</span>
          </header>
          <dl className="control-fields">
            {group.rows.map(([title, detail], index) => (
              <div key={title}>
                <dt><span className="forge-mono">{String(index + 1).padStart(2, '0')}</span>{title}</dt>
                <dd>{detail}</dd>
                <span className="control-fields__handle" aria-hidden="true" />
              </div>
            ))}
          </dl>
          <div className="control-boundary">
            <ForgeIcon name="evidence" />
            <p><strong>Knowledge boundary active</strong><span>Answers must resolve to retrieved passages from this agent’s selected sources.</span></p>
          </div>
          <footer><span>Changes affect this agent only.</span><strong><ForgeIcon name="check" /> Configuration ready</strong></footer>
        </div>
      </div>
    </section>
  );
}
