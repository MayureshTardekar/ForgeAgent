import { useEffect, useMemo } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DocsLayout } from '@/components/docs/DocsLayout';
import { DocsMarkdown } from '@/components/docs/DocsMarkdown';
import { defaultDocSlug, getAdjacentDocs, getDoc } from '@/content/docs';
import { extractHeadings } from '@/lib/docs';

export default function Docs() {
  const params = useParams();
  const location = useLocation();
  const slug = params['*'] || defaultDocSlug;
  const doc = getDoc(slug);
  const { previous, next } = useMemo(() => getAdjacentDocs(slug), [slug]);
  const headings = useMemo(() => (doc ? extractHeadings(doc.content) : []), [doc]);

  useEffect(() => {
    if (location.hash) {
      const id = decodeURIComponent(location.hash.slice(1));
      const frame = window.requestAnimationFrame(() => {
        document.getElementById(id)?.scrollIntoView({ block: 'start' });
      });
      return () => window.cancelAnimationFrame(frame);
    }
    window.scrollTo({ top: 0 });
  }, [slug, location.hash]);

  if (!doc) {
    return (
      <DocsLayout headings={[]}>
        <p className="text-sm font-medium text-primary">404</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground">Page not found</h1>
        <p className="mt-3 text-muted-foreground">
          The page <code className="rounded bg-muted px-1.5 py-0.5 text-sm">{slug}</code> does not
          exist. It may have been renamed or removed.
        </p>
        <Button asChild className="mt-6">
          <Link to="/docs">Back to the introduction</Link>
        </Button>
      </DocsLayout>
    );
  }

  return (
    <DocsLayout headings={headings}>
      <nav aria-label="Breadcrumb" className="mb-5 flex items-center gap-1.5 text-xs text-muted-foreground">
        <Link to="/docs" className="transition-colors hover:text-foreground">
          Docs
        </Link>
        <ChevronRight className="h-3 w-3" />
        <span>{doc.group}</span>
        <ChevronRight className="h-3 w-3" />
        <span className="text-foreground">{doc.title}</span>
      </nav>

      <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">{doc.title}</h1>
      <p className="mt-3 text-base leading-relaxed text-muted-foreground">{doc.description}</p>

      <div className="mt-8">
        <DocsMarkdown content={doc.content} />
      </div>

      <div className="mt-12 flex flex-col gap-3 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted-foreground">Something missing or incorrect?</p>
        <Button variant="outline" size="sm" asChild>
          <a
            href="https://github.com/MayureshTardekar/ForgeAgent/issues/new"
            target="_blank"
            rel="noopener noreferrer"
          >
            Open an issue
          </a>
        </Button>
      </div>

      <nav aria-label="Pagination" className="mt-8 grid gap-3 sm:grid-cols-2">
        {previous ? (
          <Link
            to={`/docs/${previous.slug}`}
            className="group rounded-lg border border-border p-4 transition-colors hover:border-primary/40 hover:bg-muted/40"
          >
            <span className="flex items-center gap-1 text-xs text-muted-foreground">
              <ArrowLeft className="h-3 w-3" />
              Previous
            </span>
            <span className="mt-1 block text-sm font-medium text-foreground">{previous.title}</span>
          </Link>
        ) : (
          <span />
        )}

        {next ? (
          <Link
            to={`/docs/${next.slug}`}
            className="group rounded-lg border border-border p-4 text-right transition-colors hover:border-primary/40 hover:bg-muted/40 sm:col-start-2"
          >
            <span className="flex items-center justify-end gap-1 text-xs text-muted-foreground">
              Next
              <ArrowRight className="h-3 w-3" />
            </span>
            <span className="mt-1 block text-sm font-medium text-foreground">{next.title}</span>
          </Link>
        ) : null}
      </nav>
    </DocsLayout>
  );
}
