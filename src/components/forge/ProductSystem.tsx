import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { ArrowRight, ChevronRight, Send, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { cn } from '@/lib/utils';

export type ForgeStatusTone = 'neutral' | 'success' | 'warning' | 'danger' | 'info' | 'ai';

export function ForgeStatus({ children, tone = 'neutral' }: { children: ReactNode; tone?: ForgeStatusTone }) {
  return <span className={cn('fa-status', tone !== 'neutral' && `fa-status--${tone}`)}>{children}</span>;
}

export function MetricCell({ label, value, meta, icon: Icon }: { label: string; value: ReactNode; meta?: string; icon?: LucideIcon }) {
  return (
    <div className="fa-stat-card">
      <div className="fa-stat-card__head">
        <span className="fa-stat-card__label">{label}</span>
        {Icon && <span className="fa-stat-card__icon"><Icon /></span>}
      </div>
      <strong className="fa-stat-card__value">{value}</strong>
      {meta && <span className="fa-stat-card__meta">{meta}</span>}
    </div>
  );
}

interface AttentionItemProps {
  icon: LucideIcon;
  title: string;
  description: string;
  href: string;
  action: string;
  tone?: 'neutral' | 'warning' | 'danger' | 'ai';
}

export function AttentionItem({ icon: Icon, title, description, href, action, tone = 'neutral' }: AttentionItemProps) {
  return (
    <Link className="fa-attention-item" to={href}>
      <span className={cn('fa-attention-item__icon', tone !== 'neutral' && `fa-attention-item__icon--${tone}`)}>
        <Icon />
      </span>
      <span>
        <strong>{title}</strong>
        <p>{description}</p>
      </span>
      <span className="inline-flex items-center gap-1 text-xs font-medium text-primary">
        {action}<ArrowRight className="h-3.5 w-3.5" />
      </span>
    </Link>
  );
}

export function Panel({
  title,
  description,
  action,
  children,
  flush = false,
  ai = false,
  active = false,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  children: ReactNode;
  flush?: boolean;
  ai?: boolean;
  active?: boolean;
}) {
  return (
    <section className={cn('fa-panel', ai && 'fa-ai-surface')} data-active={ai ? active : undefined}>
      <header className="fa-panel__header">
        <div>
          <h2 className="fa-section-heading">{title}</h2>
          {description && <p className="fa-section-copy">{description}</p>}
        </div>
        {action}
      </header>
      <div className={cn('fa-panel__body', flush && 'fa-panel__body--flush')}>{children}</div>
    </section>
  );
}

export function EvidenceRow({ index, text, score }: { index: string; text: string; score: string }) {
  return (
    <div className="fa-evidence-row">
      <span className="fa-evidence-row__index">[{index}]</span>
      <p>{text}</p>
      <span className="fa-evidence-row__score">{score}</span>
    </div>
  );
}

export function ModelRoute({ primary, fallback }: { primary: string; fallback: string }) {
  return <span className="fa-model-route"><b>{primary}</b><i /><span>fallback</span><i /><b>{fallback}</b></span>;
}

export function AIActionTrigger({ children, onClick, disabled = false }: { children: ReactNode; onClick?: () => void; disabled?: boolean }) {
  return (
    <button type="button" className="inline-flex h-8 items-center gap-2 rounded-md bg-[var(--fa-ai-soft)] px-3 text-xs font-medium text-[var(--fa-ai)] hover:brightness-95 disabled:opacity-50" onClick={onClick} disabled={disabled}>
      <Sparkles className="h-3.5 w-3.5" />{children}
    </button>
  );
}

export function PromptInput({ value, onChange, onSubmit, placeholder = 'Ask a test question…', disabled = false }: {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  placeholder?: string;
  disabled?: boolean;
}) {
  return (
    <div className="flex items-end gap-2 rounded-lg border border-border bg-card p-2 focus-within:ring-2 focus-within:ring-ring/25">
      <textarea
        className="min-h-10 flex-1 resize-none border-0 bg-transparent px-2 py-2 text-sm outline-none"
        value={value}
        placeholder={placeholder}
        disabled={disabled}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); onSubmit(); }
        }}
      />
      <button type="button" className="grid h-8 w-8 place-items-center rounded-md bg-primary text-primary-foreground disabled:opacity-50" disabled={disabled || !value.trim()} onClick={onSubmit} aria-label="Run test">
        <Send className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

export function RetrievalResultCard({ title, passage, score, selected = false }: { title: string; passage: string; score: string; selected?: boolean }) {
  return (
    <article className={cn('rounded-md border bg-card p-3', selected ? 'border-[var(--fa-ai)] ring-1' : 'border-border')}>
      <div className="flex items-center justify-between gap-3"><strong className="truncate text-xs font-semibold">{title}</strong><code className="text-[11px] text-muted-foreground">{score}</code></div>
      <p className="mt-2 line-clamp-3 text-xs leading-[18px] text-muted-foreground">{passage}</p>
    </article>
  );
}

export function KnowledgeGapAlert({ question, onReview }: { question: string; onReview?: () => void }) {
  return (
    <div className="flex items-start gap-3 rounded-lg border border-[var(--fa-warning)]/35 bg-[var(--fa-warning-soft)] p-3 text-[var(--fa-warning)]">
      <span className="mt-0.5 text-xs font-semibold">GAP</span>
      <div className="min-w-0 flex-1"><strong className="block text-xs">No supporting evidence found</strong><p className="mt-1 text-xs leading-[18px] opacity-90">{question}</p></div>
      {onReview && <button type="button" className="inline-flex items-center text-xs font-medium" onClick={onReview}>Review<ChevronRight className="h-3.5 w-3.5" /></button>}
    </div>
  );
}

export function ToolTag({ children }: { children: ReactNode }) {
  return <span className="inline-flex h-6 items-center rounded-md border border-border bg-muted/60 px-2 font-mono text-[11px] text-muted-foreground">{children}</span>;
}

export function InlineAIExplanation({ summary, children }: { summary: string; children: ReactNode }) {
  return <details className="rounded-lg border border-border bg-card"><summary className="cursor-pointer px-3 py-2 text-xs font-medium">{summary}</summary><div className="border-t border-border px-3 py-3 text-xs leading-[18px] text-muted-foreground">{children}</div></details>;
}

export function ActivityTimeline({ items }: { items: Array<{ label: string; detail: string; time?: string; tone?: ForgeStatusTone }> }) {
  return (
    <ol className="grid gap-0">
      {items.map((item, index) => (
        <li key={`${item.label}-${index}`} className="relative grid grid-cols-[16px_minmax(0,1fr)_auto] gap-2 pb-4 last:pb-0">
          <span className={cn('relative z-10 mt-1 h-2 w-2 rounded-full bg-muted-foreground', item.tone && item.tone !== 'neutral' && `fa-timeline-dot--${item.tone}`)} />
          {index < items.length - 1 && <span className="absolute bottom-0 left-[3px] top-2 w-px bg-border" />}
          <span><strong className="block text-xs font-medium">{item.label}</strong><span className="block text-xs text-muted-foreground">{item.detail}</span></span>
          {item.time && <time className="text-[11px] text-muted-foreground">{item.time}</time>}
        </li>
      ))}
    </ol>
  );
}

export function ForgeEmptyState({ title, description, action }: { title: string; description: string; action?: ReactNode }) {
  return <div className="flex min-h-56 flex-col items-center justify-center rounded-lg border border-dashed border-border bg-card/45 p-8 text-center"><span className="mb-3 grid h-9 w-9 place-items-center rounded-md bg-[var(--fa-ai-soft)] text-[var(--fa-ai)]"><Sparkles className="h-4 w-4" /></span><h3 className="text-sm font-semibold">{title}</h3><p className="mt-1 max-w-sm text-sm leading-5 text-muted-foreground">{description}</p>{action && <div className="mt-4">{action}</div>}</div>;
}
