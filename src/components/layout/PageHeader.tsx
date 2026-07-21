import type { ReactNode } from 'react';
import { ChevronRight } from 'lucide-react';
import { ForgeMark } from '@/components/forge/ForgeMark';

interface PageHeaderProps {
  eyebrow?: string;
  title: string;
  description: string;
  actions?: ReactNode;
  aside?: ReactNode;
}

export function PageHeader({ eyebrow = 'Workspace', title, description, actions, aside }: PageHeaderProps) {
  return (
    <header className="app-page-header">
      <div className="min-w-0 flex-1">
        <div className="app-page-breadcrumb" aria-label="Breadcrumb">
          <span>ForgeAgent</span>
          <ChevronRight aria-hidden="true" />
          <span>{eyebrow}</span>
        </div>
        <h1 className="app-page-title">{title}</h1>
        <p className="app-page-description">{description}</p>
      </div>
      {(actions || aside) && (
        <div className="app-page-header-actions flex w-full min-w-0 flex-wrap items-center gap-2 sm:w-auto sm:justify-end">
          {aside}{actions}
        </div>
      )}
    </header>
  );
}

export function PageLoadingState({ label = 'Loading workspace' }: { label?: string }) {
  return (
    <div className="flex min-h-[320px] flex-col items-center justify-center gap-3" role="status" aria-live="polite">
      <span className="fa-brand-mark h-9 w-9"><ForgeMark /></span>
      <span className="h-1 w-28 overflow-hidden rounded-full bg-muted"><span className="block h-full w-1/2 animate-pulse bg-primary" /></span>
      <p className="text-xs text-muted-foreground">{label}…</p>
    </div>
  );
}
