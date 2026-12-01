import type { APIRoute } from 'astro';
import { getCollection, type CollectionEntry } from 'astro:content';
import { getDocMarkdownSource, resolveDocFilePath } from '../lib/docs-meta';
import { flattenNavPages, resolveDocsNav } from '../lib/docs-nav';

const SITE_ORIGIN = 'https://ophel.app';

export const GET: APIRoute = async () => {
  const allDocs = await getCollection('docs');
  const enDocs = allDocs.filter((e) => e.id === 'en' || e.id.startsWith('en/'));

  const byId = new Map<string, CollectionEntry<'docs'>>();
  for (const entry of enDocs) {
    byId.set(entry.id, entry);
    byId.set(`${entry.id}/index`, entry);
  }

  const enPages = flattenNavPages(resolveDocsNav('en', enDocs));

  const sections: string[] = [
    '# Ophel Atlas — Complete Documentation',
    '',
    '> Source: https://ophel.app/docs/',
    '> Index: https://ophel.app/llms.txt',
    '',
  ];

  for (const page of enPages) {
    const entry = byId.get(page.id);
    if (!entry) continue;
    const absPath = resolveDocFilePath(entry.filePath, entry.id);
    const md = getDocMarkdownSource(absPath, entry.data.title, entry.data.description).trim();
    sections.push(`---\n\nURL: ${SITE_ORIGIN}${page.href}\n\n${md}\n`);
  }

  return new Response(`${sections.join('\n').trim()}\n`, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  });
};
