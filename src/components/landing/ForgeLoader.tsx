import { useEffect, useState } from 'react';
import { ForgeMark } from './ForgeIcon';

const stages = [
  'Reading sources',
  'Splitting knowledge',
  'Mapping evidence',
  'Grounding answer',
  'Forge ready',
];

function shouldShowLoader() {
  if (typeof window === 'undefined') return false;
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return false;

  try {
    return window.sessionStorage.getItem('forgeagent-loader-seen') !== 'true';
  } catch {
    return true;
  }
}

export function ForgeLoader() {
  const [visible, setVisible] = useState(shouldShowLoader);
  const [stage, setStage] = useState(0);

  useEffect(() => {
    if (!visible) return undefined;

    try {
      window.sessionStorage.setItem('forgeagent-loader-seen', 'true');
    } catch {
      // The animation can still complete without session persistence.
    }

    const stageTimer = window.setInterval(() => {
      setStage((current) => Math.min(current + 1, stages.length - 1));
    }, 280);
    const exitTimer = window.setTimeout(() => setVisible(false), 1600);

    return () => {
      window.clearInterval(stageTimer);
      window.clearTimeout(exitTimer);
    };
  }, [visible]);

  if (!visible) return null;

  return (
    <div className="forge-loader">
      <span className="sr-only" role="status" aria-live="polite">{stages[stage]}</span>
      <div className="forge-loader__frame">
        <header>
          <span className="forge-mono">FORGE_BOOT / 01</span>
          <button type="button" onClick={() => setVisible(false)}>Skip introduction</button>
        </header>
        <div className="forge-loader__sequence" aria-hidden="true">
          <div className="forge-loader__sources"><span>SOURCE_01</span><span>SOURCE_02</span><span>SOURCE_03</span></div>
          <div className="forge-loader__line"><i /><i /><i /><b /></div>
          <div className="forge-loader__chunks"><span>CHUNK</span><span className="is-selected">EVIDENCE</span><span>CHUNK</span></div>
          <div className="forge-loader__answer"><span>ANSWER</span><i>[01]</i><i>[02]</i></div>
        </div>
        <footer>
          <ForgeMark />
          <div><strong>{stages[stage]}</strong><span><i style={{ width: `${((stage + 1) / stages.length) * 100}%` }} /></span></div>
          <span className="forge-mono">0{stage + 1} / 0{stages.length}</span>
        </footer>
      </div>
    </div>
  );
}
