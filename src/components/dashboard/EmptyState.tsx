import { Bot, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface EmptyStateProps {
  onCreateBot: () => void;
}

export function EmptyState({ onCreateBot }: EmptyStateProps) {
  return (
    <div className="relative flex min-h-[420px] flex-col items-center justify-center overflow-hidden rounded-2xl border border-dashed border-foreground/15 bg-card/45 p-8 text-center">
      <div aria-hidden="true" className="absolute -top-20 h-56 w-56 rounded-full bg-primary/20 blur-3xl" />
      <div className="relative mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-foreground text-primary shadow-xl">
        <Bot className="h-7 w-7" />
      </div>
      <p className="relative mt-6 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">Empty workspace</p>
      <h3 className="relative mt-2 text-2xl font-semibold tracking-[-0.04em]">Create your first agent</h3>
      <p className="relative mt-2 max-w-sm text-sm leading-6 text-muted-foreground">
        Choose a focused template, add your knowledge, and launch a source-grounded assistant.
      </p>
      <Button onClick={onCreateBot} size="lg" className="relative mt-7">
        <Plus className="mr-2 h-4 w-4" />
        Create your first agent
      </Button>
    </div>
  );
}
