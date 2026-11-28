import { useState, type ReactNode } from 'react';
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet';
import type { DocHeading } from '@/lib/docs';
import { DocsHeader } from './DocsHeader';
import { DocsSidebar } from './DocsSidebar';
import { DocsToc } from './DocsToc';
import './docs.css';

interface DocsLayoutProps {
  headings: DocHeading[];
  children: ReactNode;
}

export function DocsLayout({ headings, children }: DocsLayoutProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background">
      <DocsHeader onMenuClick={() => setMobileOpen(true)} />

      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left" className="w-72 overflow-y-auto p-0">
          <SheetTitle className="sr-only">Documentation menu</SheetTitle>
          <div className="border-b border-border px-5 py-4">
            <span className="text-sm font-semibold text-foreground">Documentation</span>
          </div>
          <div className="px-3 py-4">
            <DocsSidebar onNavigate={() => setMobileOpen(false)} />
          </div>
        </SheetContent>
      </Sheet>

      <div className="mx-auto flex max-w-[1440px]">
        <aside className="sticky top-16 hidden h-[calc(100vh-4rem)] w-64 shrink-0 overflow-y-auto border-r border-border px-4 py-8 lg:block docs-scroll">
          <DocsSidebar />
        </aside>

        <main className="min-w-0 flex-1 px-4 py-8 sm:px-6 lg:px-10 lg:py-10">
          <div className="mx-auto max-w-3xl">{children}</div>
        </main>

        <aside className="sticky top-16 hidden h-[calc(100vh-4rem)] w-60 shrink-0 overflow-y-auto py-10 pl-4 pr-6 xl:block docs-scroll">
          <DocsToc headings={headings} />
        </aside>
      </div>
    </div>
  );
}
