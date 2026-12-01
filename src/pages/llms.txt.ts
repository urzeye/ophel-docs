import type { APIRoute } from 'astro';
import { getCollection, type CollectionEntry } from 'astro:content';
import { docIdToMarkdownHref } from '../lib/docs-meta';
import { flattenNavPages, resolveDocsNav } from '../lib/docs-nav';

const SITE_ORIGIN = 'https://ophel.app';

export const GET: APIRoute = async () => {
  const allDocs = await getCollection('docs');
  const enDocs = allDocs.filter((e) => e.id === 'en' || e.id.startsWith('en/'));
  const zhDocs = allDocs.filter((e) => e.id === 'zh' || e.id.startsWith('zh/'));

  const byId = new Map<string, CollectionEntry<'docs'>>();
  for (const entry of allDocs) {
    byId.set(entry.id, entry);
    byId.set(`${entry.id}/index`, entry);
  }

  const enGroups = resolveDocsNav('en', enDocs);
  const zhGroups = resolveDocsNav('zh', zhDocs);

  const lines: string[] = [
    '# Ophel Atlas',
    '',
    '> Ophel Atlas is a free, local-first, GPLv3 open-source browser extension and userscript that adds a real-time outline, chat folders and tags, reusable prompt templates, multi-format export, and global search to 16 built-in AI chat platforms plus extensible community Site Packs.',
    '',
    '- Website: https://ophel.app/',
    '- Documentation (English): https://ophel.app/docs/',
    '- Documentation (中文): https://ophel.app/docs/zh/',
    '- Full English Docs (Single File): https://ophel.app/llms-full.txt',
    '- Changelog: https://ophel.app/changelog/',
    '- Download & Install: https://ophel.app/download/',
    '- GitHub: https://github.com/urzeye/ophel',
    '',
    '## Documentation (English)',
    '',
  ];

  for (const group of enGroups) {
    lines.push(`### ${group.label}`, '');
    for (const page of flattenNavPages([group])) {
      const entry = byId.get(page.id);
      const mdUrl = `${SITE_ORIGIN}${docIdToMarkdownHref(page.id)}`;
      const title = entry?.data.title ?? page.title;
      const desc = entry?.data.description ?? '';
      lines.push(desc ? `- [${title}](${mdUrl}): ${desc}` : `- [${title}](${mdUrl})`);
    }
    lines.push('');
  }

  lines.push('## 中文文档 (Simplified Chinese)', '');
  for (const group of zhGroups) {
    lines.push(`### ${group.label}`, '');
    for (const page of flattenNavPages([group])) {
      const entry = byId.get(page.id);
      const mdUrl = `${SITE_ORIGIN}${docIdToMarkdownHref(page.id)}`;
      const title = entry?.data.title ?? page.title;
      const desc = entry?.data.description ?? '';
      lines.push(desc ? `- [${title}](${mdUrl}): ${desc}` : `- [${title}](${mdUrl})`);
    }
    lines.push('');
  }

  return new Response(`${lines.join('\n').trim()}\n`, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  });
};
