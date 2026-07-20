import type { ReactNode } from 'react';

interface PageHeaderProps {
  eyebrow?: string;
  title: string;
  description: string;
  actions?: ReactNode;
  aside?: ReactNode;
}

export function PageHeader({ eyebrow = 'Workspace', title, description, actions, aside }: PageHeaderProps) {
  return (
    <div className="flex flex-col gap-5 border-b border-border/70 pb-6 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <p className="app-kicker">{eyebrow}</p>
        <h1 className="app-page-title mt-2 text-3xl font-semibold leading-tight sm:text-4xl">{title}</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">{description}</p>
      </div>
      {(actions || aside) && (
        <div className="flex shrink-0 flex-wrap items-center gap-2 sm:justify-end">
          {aside}
          {actions}
        </div>
      )}
    </div>
  );
}

export function PageLoadingState({ label = 'Loading workspace' }: { label?: string }) {
  return (
    <div className="flex min-h-[360px] flex-col items-center justify-center gap-4">
      <div className="relative h-11 w-11">
        <span className="absolute inset-0 rounded-2xl bg-primary/35" />
        <span className="absolute inset-2 animate-spin rounded-full border-2 border-foreground/15 border-t-foreground" />
      </div>
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">{label}</p>
    </div>
  );
}
