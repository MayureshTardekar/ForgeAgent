import type { ReactNode } from 'react';

interface PageHeaderProps {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: ReactNode;
  aside?: ReactNode;
}

export function PageHeader({ eyebrow, title, description, actions, aside }: PageHeaderProps) {
  return (
    <header className="md-page-header">
      <div className="md-page-header__copy">
        {eyebrow ? <p className="md-page-header__eyebrow">{eyebrow}</p> : null}
        <h1 className="md-typescale-headline-small m-0">{title}</h1>
        {description ? (
          <p className="md-typescale-body-large m-0" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
            {description}
          </p>
        ) : null}
        {aside ? <div className="mt-2">{aside}</div> : null}
      </div>
      {actions ? <div className="md-page-header__actions">{actions}</div> : null}
    </header>
  );
}

export function PageLoadingState({ label = 'Loading' }: { label?: string }) {
  return (
    <div className="grid min-h-[40vh] place-items-center gap-3" role="status" aria-live="polite">
      <md-circular-progress indeterminate aria-label={label} />
      <p className="md-typescale-body-medium m-0" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
        {label}
      </p>
    </div>
  );
}
