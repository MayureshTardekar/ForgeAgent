import { useMemo, useState, type ReactNode } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Link } from 'react-router-dom';
import { AlertCircle, AlertTriangle, Check, Copy, Info, Lightbulb } from 'lucide-react';
import { cn } from '@/lib/utils';
import { extractHeadings, slugify } from '@/lib/docs';

function propsOf(node: ReactNode): { children?: ReactNode; className?: string } | null {
  if (typeof node === 'object' && node !== null && 'props' in node) {
    return (node as { props: { children?: ReactNode; className?: string } }).props;
  }
  return null;
}

function textOf(node: ReactNode): string {
  if (node == null || typeof node === 'boolean') return '';
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(textOf).join('');
  const props = propsOf(node);
  if (props) return textOf(props.children);
  return '';
}

function Heading({
  level,
  id,
  children,
}: {
  level: 2 | 3;
  id: string;
  children: ReactNode;
}) {
  const Tag = (level === 2 ? 'h2' : 'h3') as 'h2' | 'h3';
  return (
    <Tag id={id} className="group">
      {children}
      <a href={`#${id}`} className="docs-heading-anchor" aria-label="Link to this section">
        #
      </a>
    </Tag>
  );
}

function CodeBlock({ code, language }: { code: string; language?: string }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="my-4 overflow-hidden rounded-lg border border-border bg-muted/60">
      <div className="flex items-center justify-between border-b border-border px-3 py-1.5">
        <span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
          {language || 'text'}
        </span>
        <button
          type="button"
          onClick={copy}
          className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-[11px] font-medium text-muted-foreground transition-colors hover:bg-background hover:text-foreground"
          aria-label="Copy code"
        >
          {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <pre className="overflow-x-auto p-4">
        <code>{code}</code>
      </pre>
    </div>
  );
}

const CALLOUTS = {
  note: {
    icon: Info,
    className: 'border-sky-500/40 bg-sky-500/5',
    iconClass: 'text-sky-600 dark:text-sky-400',
  },
  tip: {
    icon: Lightbulb,
    className: 'border-emerald-500/40 bg-emerald-500/5',
    iconClass: 'text-emerald-600 dark:text-emerald-400',
  },
  important: {
    icon: AlertCircle,
    className: 'border-violet-500/40 bg-violet-500/5',
    iconClass: 'text-violet-600 dark:text-violet-400',
  },
  warning: {
    icon: AlertTriangle,
    className: 'border-amber-500/50 bg-amber-500/5',
    iconClass: 'text-amber-600 dark:text-amber-400',
  },
} as const;

type CalloutKind = keyof typeof CALLOUTS;

function Callout({ children }: { children: ReactNode }) {
  const text = textOf(children).trim();
  const match = /^(note|tip|important|warning)\b/i.exec(text);
  const kind = (match?.[1].toLowerCase() as CalloutKind | undefined) ?? 'note';
  const { icon: Icon, className, iconClass } = CALLOUTS[kind];

  return (
    <div className={cn('my-4 flex gap-3 rounded-lg border-l-4 px-4 py-3', className)}>
      <Icon className={cn('mt-0.5 h-4 w-4 shrink-0', iconClass)} />
      <div className="min-w-0 text-sm [&_p]:my-0 [&_p+p]:mt-2">{children}</div>
    </div>
  );
}

export function DocsMarkdown({ content }: { content: string }) {
  // Precompute ids from the source so ids stay stable even when React renders a
  // heading component more than once (StrictMode double-invokes render).
  const headingIds = useMemo(() => {
    const map = new Map<number, string>();
    for (const heading of extractHeadings(content)) {
      map.set(heading.line, heading.id);
    }
    return map;
  }, [content]);

  const idFor = (node: { position?: { start: { line: number } } } | undefined, children: ReactNode) => {
    const line = node?.position?.start.line;
    return (line ? headingIds.get(line) : undefined) ?? (slugify(textOf(children)) || 'section');
  };

  return (
    <div className="docs-prose">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          h2: ({ children, node }) => (
            <Heading level={2} id={idFor(node, children)}>
              {children}
            </Heading>
          ),
          h3: ({ children, node }) => (
            <Heading level={3} id={idFor(node, children)}>
              {children}
            </Heading>
          ),
          pre: ({ children }) => {
            const child = Array.isArray(children) ? children[0] : children;
            const className = propsOf(child)?.className ?? '';
            const language = /language-([\w-]+)/.exec(className)?.[1];
            return <CodeBlock code={textOf(children).replace(/\n$/, '')} language={language} />;
          },
          table: ({ children }) => (
            <div className="docs-table-wrap my-4">
              <table>{children}</table>
            </div>
          ),
          blockquote: ({ children }) => <Callout>{children}</Callout>,
          a: ({ href, children }) => {
            const target = href ?? '#';
            if (target.startsWith('/')) {
              return (
                <Link to={target}>
                  {children}
                </Link>
              );
            }
            const external = target.startsWith('http');
            return (
              <a
                href={target}
                target={external ? '_blank' : undefined}
                rel={external ? 'noopener noreferrer' : undefined}
              >
                {children}
              </a>
            );
          },
          img: ({ src, alt }) => (
            <img src={src} alt={alt ?? ''} loading="lazy" className="my-4" />
          ),
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
