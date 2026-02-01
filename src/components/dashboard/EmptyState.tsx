import { Bot, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface EmptyStateProps {
  onCreateBot: () => void;
}

export function EmptyState({ onCreateBot }: EmptyStateProps) {
  return (
    <div className="flex min-h-[400px] flex-col items-center justify-center rounded-lg border border-dashed bg-muted/30 p-8 text-center">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
        <Bot className="h-8 w-8 text-primary" />
      </div>
      <h3 className="mt-4 text-lg font-semibold">No bots yet</h3>
      <p className="mt-2 max-w-sm text-sm text-muted-foreground">
        Get started by creating your first AI chatbot. Choose from 8 templates or build a custom bot from scratch.
      </p>
      <Button onClick={onCreateBot} className="mt-6">
        <Plus className="mr-2 h-4 w-4" />
        Create Your First Bot
      </Button>
    </div>
  );
}
