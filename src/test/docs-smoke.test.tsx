import { StrictMode, act } from 'react';
import { createRoot } from 'react-dom/client';
import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { DocsMarkdown } from '@/components/docs/DocsMarkdown';
import { allDocs } from '@/content/docs';
import { extractHeadings } from '@/lib/docs';

describe('docs content', () => {
  it('renders every page without throwing', () => {
    for (const doc of allDocs) {
      expect(() =>
        renderToStaticMarkup(
          <MemoryRouter>
            <DocsMarkdown content={doc.content} />
          </MemoryRouter>,
        ),
      ).not.toThrow();
    }
  });

  it('renders heading ids that match the table of contents', () => {
    for (const doc of allDocs) {
      const headings = extractHeadings(doc.content);
      const html = renderToStaticMarkup(
        <MemoryRouter>
          <DocsMarkdown content={doc.content} />
        </MemoryRouter>,
      );

      for (const heading of headings) {
        expect(html, `${doc.slug} is missing #${heading.id}`).toContain(`id="${heading.id}"`);
      }
    }
  });

  it('keeps heading ids stable when React renders twice in StrictMode', async () => {
    for (const doc of allDocs) {
      const container = document.createElement('div');
      document.body.appendChild(container);
      const root = createRoot(container);

      await act(async () => {
        root.render(
          <StrictMode>
            <MemoryRouter>
              <DocsMarkdown content={doc.content} />
            </MemoryRouter>
          </StrictMode>,
        );
      });

      const rendered = Array.from(container.querySelectorAll('h2[id], h3[id]')).map(
        (heading) => heading.id,
      );

      expect(rendered, `${doc.slug} heading ids drifted`).toEqual(
        extractHeadings(doc.content).map((heading) => heading.id),
      );

      await act(async () => root.unmount());
      container.remove();
    }
  });
});
