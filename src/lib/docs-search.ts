import { getCollection, render, type CollectionEntry } from 'astro:content';
import { getDocMarkdownSource, resolveDocFilePath } from './docs-meta';
import { flattenNavPages, getBreadcrumbs, resolveDocsNav, type DocsLocale } from './docs-nav';

export interface DocsSearchSection {
  /** Heading anchor slug (empty string for page intro) */
  a: string;
  /** Heading text (empty string for page intro) */
  h: string;
  /** Plain text content for substring/token matching and snippet extraction */
  c: string;
}

export interface DocsSearchDoc {
  /** Canonical page href, e.g. "/docs/features/outline/" */
  u: string;
  /** Page title */
  t: string;
  /** Breadcrumb section group label, e.g. "Core Features" */
  g: string;
  /** Meta description */
  d: string;
  /** Curated keywords joined with spaces */
  k: string;
  /** Page intro + H2/H3 sections */
  s: DocsSearchSection[];
}

function stripMarkdownToPlainText(md: string): string {
  return md
    .replace(/```[^\n]*\n([\s\S]*?)```/g, ' $1 ')
    .replace(/!\[[^\]]*\]\([^)]+\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/^\|?(?:\s*:?-{3,}:?\s*\|)+\s*$/gm, ' ')
    .replace(/\|/g, ' ')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/^>\s?/gm, '')
    .replace(/\[!(?:NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]\s*/gi, '')
    .replace(/^\s*(?:[-*+]|\d+\.)\s+/gm, '')
    .replace(/[*_~`]+/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function normalizeHeadingForMatch(raw: string): string {
  return stripMarkdownToPlainText(raw).toLowerCase().replace(/\s+/g, ' ').trim();
}

/**
 * Splits clean Markdown body into page intro + H2/H3 sections aligned with Astro's
 * exact rendered heading slugs so search results always deep-link to valid `#anchors`.
 */
function buildSections(
  cleanMarkdown: string,
  headings: Array<{ depth: number; slug: string; text: string }>,
): DocsSearchSection[] {
  // Drop prepended H1 title line
  const lines = cleanMarkdown.replace(/^# [^\n]+\n*/, '').split('\n');
  const h23 = headings.filter((h) => h.depth === 2 || h.depth === 3);

  const usedHeadingIndices = new Set<number>();
  const findSlugForHeading = (
    depth: number,
    rawText: string,
  ): { slug: string; text: string } | null => {
    const target = normalizeHeadingForMatch(rawText);
    for (let i = 0; i < h23.length; i += 1) {
      if (usedHeadingIndices.has(i)) continue;
      if (h23[i].depth === depth && normalizeHeadingForMatch(h23[i].text) === target) {
        usedHeadingIndices.add(i);
        return { slug: h23[i].slug, text: h23[i].text };
      }
    }
    return null;
  };

  const sections: DocsSearchSection[] = [];
  let currentAnchor = '';
  let currentHeading = '';
  let buf: string[] = [];
  let inFence = false;

  const flush = () => {
    const text = stripMarkdownToPlainText(buf.join('\n'));
    if (text || currentHeading) {
      sections.push({
        a: currentAnchor,
        h: currentHeading,
        c: text,
      });
    }
    buf = [];
  };

  for (const line of lines) {
    if (/^\s*`{3,}/.test(line)) {
      inFence = !inFence;
      buf.push(line);
      continue;
    }

    if (!inFence) {
      const m = line.match(/^(#{2,3})\s+(.+)$/);
      if (m) {
        const depth = m[1].length;
        const matched = findSlugForHeading(depth, m[2]);
        if (matched) {
          flush();
          currentAnchor = matched.slug;
          currentHeading = matched.text;
          continue;
        }
      }
    }

    buf.push(line);
  }
  flush();

  return sections;
}

export async function buildDocsSearchIndex(locale: DocsLocale): Promise<DocsSearchDoc[]> {
  const allDocs = await getCollection('docs');
  const prefix = `${locale}/`;
  const localeDocs = allDocs.filter((e) => e.id === locale || e.id.startsWith(prefix));

  const byId = new Map<string, CollectionEntry<'docs'>>();
  for (const entry of localeDocs) {
    byId.set(entry.id, entry);
    byId.set(`${entry.id}/index`, entry);
  }

  const navGroups = resolveDocsNav(locale, localeDocs);
  const orderedPages = flattenNavPages(navGroups);
  const results: DocsSearchDoc[] = [];

  for (const page of orderedPages) {
    const entry = byId.get(page.id);
    if (!entry) continue;

    const { headings } = await render(entry);
    const absPath = resolveDocFilePath(entry.filePath, entry.id);
    const cleanMd = getDocMarkdownSource(absPath, entry.data.title, entry.data.description);
    const breadcrumbs = getBreadcrumbs(navGroups, page.href);
    const groupLabel = breadcrumbs.map((b) => b.label).join(' · ');

    results.push({
      u: page.href,
      t: entry.data.title,
      g: groupLabel,
      d: entry.data.description,
      k: (entry.data.keywords ?? []).join(' '),
      s: buildSections(cleanMd, headings),
    });
  }

  return results;
}
