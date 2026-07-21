import { type CSSProperties, useEffect, useRef, useState } from 'react';
import { ForgeIcon, type ForgeIconName } from './ForgeIcon';

export type ForgeTraceStep = {
  detail: string;
  icon: ForgeIconName;
  label: string;
};

type ForgeTraceProps = {
  activeIndex?: number;
  caption?: string;
  className?: string;
  description?: string;
  steps: ForgeTraceStep[];
  variant?: 'hero' | 'system' | 'deployment' | 'loop' | 'final';
};

export function ForgeTrace({
  activeIndex,
  caption = 'The Forge Trace',
  className = '',
  description = 'Source material becomes selected evidence and a grounded answer.',
  steps,
  variant = 'system',
}: ForgeTraceProps) {
  const traceRef = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);
  const resolvedIndex = Math.max(0, Math.min(activeIndex ?? steps.length - 1, steps.length - 1));
  const progress = steps.length > 1 ? (resolvedIndex / (steps.length - 1)) * 100 : 100;
  const style = { '--forge-trace-progress': `${progress}%` } as CSSProperties;

  useEffect(() => {
    if (!('IntersectionObserver' in window)) {
      setVisible(true);
      return undefined;
    }

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setVisible(true);
      observer.disconnect();
    }, { threshold: 0.28 });

    if (traceRef.current) observer.observe(traceRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <figure
      ref={traceRef}
      className={`forge-trace forge-trace--${variant}${visible ? ' is-visible' : ''} ${className}`.trim()}
      style={style}
      aria-label={`${caption}: ${steps.map((step) => step.label).join(' to ')}`}
    >
      <figcaption className="forge-trace__caption">
        <span>{caption}</span>
        <small>{description}</small>
      </figcaption>
      <div className="forge-trace__rail" aria-hidden="true">
        <span />
      </div>
      <ol className="forge-trace__nodes">
        {steps.map((step, index) => {
          const state = index < resolvedIndex ? 'complete' : index === resolvedIndex ? 'active' : 'pending';
          return (
            <li className={`forge-trace__node is-${state}`} key={`${step.label}-${index}`}>
              <span className="forge-trace__index">{String(index + 1).padStart(2, '0')}</span>
              <span className="forge-trace__point" aria-hidden="true"><ForgeIcon name={step.icon} /></span>
              <strong>{step.label}</strong>
              <small>{step.detail}</small>
            </li>
          );
        })}
      </ol>
    </figure>
  );
}
