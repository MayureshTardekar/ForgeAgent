import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FileText, Search } from 'lucide-react';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { allDocs, docGroups } from '@/content/docs';
import { extractHeadings } from '@/lib/docs';

interface SearchEntry {
  key: string;
  title: string;
  subtitle: string;
  group: string;
  url: string;
}

export function DocsSearch() {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  const index = useMemo<SearchEntry[]>(() => {
    return allDocs.flatMap((page) => {
      const pageEntry: SearchEntry = {
        key: page.slug,
        title: page.title,
        subtitle: page.description,
        group: page.group,
        url: `/docs/${page.slug}`,
      };

      const headingEntries = extractHeadings(page.content).map((heading) => ({
        key: `${page.slug}#${heading.id}`,
        title: heading.text,
        subtitle: page.title,
        group: page.group,
        url: `/docs/${page.slug}#${heading.id}`,
      }));

      return [pageEntry, ...headingEntries];
    });
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setOpen((value) => !value);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const select = (url: string) => {
    setOpen(false);
    navigate(url);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex h-9 w-full items-center gap-2 rounded-md border border-border bg-muted/40 px-3 text-sm text-muted-foreground transition-colors hover:border-border hover:bg-muted sm:w-64"
      >
        <Search className="h-4 w-4 shrink-0" />
        <span className="flex-1 text-left">Search docs</span>
        <kbd className="hidden rounded border border-border bg-background px-1.5 py-0.5 text-[10px] font-medium sm:inline-block">
          Ctrl K
        </kbd>
      </button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-xl gap-0 overflow-hidden p-0 [&>button]:hidden">
          <DialogTitle className="sr-only">Search documentation</DialogTitle>
          <Command className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-[11px] [&_[cmdk-group-heading]]:font-semibold [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-wider [&_[cmdk-group-heading]]:text-muted-foreground">
            <CommandInput
              autoFocus
              placeholder="Search guides, API reference and concepts..."
              className="h-12"
            />
            <CommandList className="max-h-[420px] overflow-y-auto p-2">
              <CommandEmpty className="py-10 text-center text-sm text-muted-foreground">
                No results found.
              </CommandEmpty>
              {docGroups.map((group) => (
                <CommandGroup key={group.title} heading={group.title}>
                  {index
                    .filter((entry) => entry.group === group.title)
                    .map((entry) => (
                      <CommandItem
                        key={entry.key}
                        value={`${entry.title} ${entry.subtitle} ${entry.group}`}
                        onSelect={() => select(entry.url)}
                        className="flex cursor-pointer items-start gap-2.5 rounded-md px-2 py-2 text-sm aria-selected:bg-muted"
                      >
                        <FileText className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                        <span className="min-w-0">
                          <span className="block truncate font-medium text-foreground">
                            {entry.title}
                          </span>
                          <span className="block truncate text-xs text-muted-foreground">
                            {entry.subtitle}
                          </span>
                        </span>
                      </CommandItem>
                    ))}
                </CommandGroup>
              ))}
            </CommandList>
          </Command>
        </DialogContent>
      </Dialog>
    </>
  );
}
