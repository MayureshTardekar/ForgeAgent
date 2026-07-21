import { useEffect, useRef, useState } from 'react';

const stages = ['Source found', 'Knowledge chunked', 'Evidence selected', 'Citation locked', 'Interface ready'];

type ForgeLoaderProps = {
  label?: string;
  persistKey?: string;
  onComplete?: () => void;
};

function canAnimate(key: string) {
  if (typeof window === 'undefined') return false;
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return false;

  try {
    return window.sessionStorage.getItem(key) !== 'true';
  } catch {
    return true;
  }
}

/** A reusable, lightweight rendering of the ForgeAgent retrieval signature. */
export function ForgeLoader({
  label = 'Grounding the interface',
  persistKey = 'forgeagent-loader-v2',
  onComplete,
}: ForgeLoaderProps) {
  const [visible, setVisible] = useState(() => canAnimate(persistKey));
  const [stage, setStage] = useState(0);
  const completed = useRef(false);

  useEffect(() => {
    if (!visible) return undefined;

    try {
      window.sessionStorage.setItem(persistKey, 'true');
    } catch {
      // Session persistence is optional; the loader can still finish normally.
    }

    const stageTimer = window.setInterval(() => {
      setStage((current) => Math.min(current + 1, stages.length - 1));
    }, 190);

    const exitTimer = window.setTimeout(() => {
      completed.current = true;
      setVisible(false);
      onComplete?.();
    }, 1120);

    return () => {
      window.clearInterval(stageTimer);
      window.clearTimeout(exitTimer);
    };
  }, [onComplete, persistKey, visible]);

  const skip = () => {
    if (!completed.current) onComplete?.();
    completed.current = true;
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div className="fa-loader" role="presentation">
      <span className="fa-sr-only" role="status" aria-live="polite">{stages[stage]}</span>
      <div className="fa-loader__inner">
        <div className="fa-loader__topline">
          <span>{label}</span>
          <button type="button" onClick={skip}>Skip</button>
        </div>
        <svg className="fa-loader__sequence" viewBox="0 0 520 126" aria-hidden="true">
          <path className="fa-loader__source" d="M18 31H208" />
          <g className="fa-loader__chunks">
            <rect x="18" y="58" width="44" height="12" />
            <rect x="70" y="58" width="44" height="12" />
            <rect className="fa-loader__selected" x="122" y="58" width="44" height="12" />
            <rect x="174" y="58" width="34" height="12" />
          </g>
          <path className="fa-loader__route" d="M144 70V98H414" />
          <g className="fa-loader__citation">
            <path d="M420 86h-8v24h8M450 86h8v24h-8" />
            <text x="426" y="103">01</text>
          </g>
          <path className="fa-loader__reveal" d="M482 20V116" />
        </svg>
        <div className="fa-loader__status">
          <span>0{stage + 1}</span>
          <div><i style={{ width: `${((stage + 1) / stages.length) * 100}%` }} /></div>
          <strong>{stages[stage]}</strong>
        </div>
      </div>
    </div>
  );
}
