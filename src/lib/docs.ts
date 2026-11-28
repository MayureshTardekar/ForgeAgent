export interface DocHeading {
  id: string;
  text: string;
  level: number;
  /** 1-based line in the markdown source, used to match rendered headings. */
  line: number;
}

/** Turn heading text into a stable, URL-safe anchor. */
export function slugify(raw: string): string {
  return raw
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[`*_~]/g, '')
    .replace(/&[a-z]+;/gi, ' ')
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

/** Slugger that suffixes duplicate headings the same way the renderer does. */
export function createSlugger() {
  const seen = new Map<string, number>();
  return (raw: string): string => {
    const base = slugify(raw) || 'section';
    const count = seen.get(base) ?? 0;
    seen.set(base, count + 1);
    return count === 0 ? base : `${base}-${count}`;
  };
}

/**
 * Pull h2/h3 headings out of a markdown source, skipping fenced code blocks.
 * The ids produced here must match the ids produced by the renderer, which uses
 * the same slugger over the same source order.
 */
export function extractHeadings(markdown: string): DocHeading[] {
  const slug = createSlugger();
  const headings: DocHeading[] = [];
  const lines = markdown.split('\n');
  let inFence = false;
  let fenceMarker = '';

  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index];
    const fence = line.match(/^\s*(```+|~~~+)/);
    if (fence) {
      if (!inFence) {
        inFence = true;
        fenceMarker = fence[1][0];
      } else if (fence[1][0] === fenceMarker) {
        inFence = false;
      }
      continue;
    }
    if (inFence) continue;

    const match = line.match(/^(#{2,3})\s+(.+?)\s*#*\s*$/);
    if (!match) continue;

    const level = match[1].length;
    const text = match[2]
      .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
      .replace(/[`*_~]/g, '')
      .trim();

    headings.push({ id: slug(text), text, level, line: index + 1 });
  }

  return headings;
}

/** Plain text version of a markdown snippet, used for search results. */
export function stripMarkdown(markdown: string): string {
  return markdown
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/[*_~>|]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}
