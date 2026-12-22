import type { APIRoute } from 'astro';
import { getCollection, type CollectionEntry } from 'astro:content';
import { docIdToMarkdownHref } from '../lib/docs-meta';
import { flattenNavPages, resolveDocsNav } from '../lib/docs-nav';
import {
  BUILTIN_PLATFORM_COUNT,
  SITE_PACK_COUNT,
  TOTAL_SUPPORTED_SITES,
} from '../lib/supported-platforms';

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
    '# Ophel Atlas (Ophel)',
    '',
    `> Ophel Atlas (also known as Ophel) is a free, local-first, GPLv3 open-source browser extension and userscript that adds a real-time outline, unlimited chat folders and tags, reusable prompt templates with queues, multi-format export, and Ctrl/Cmd+K global search across ${BUILTIN_PLATFORM_COUNT} built-in AI chat platforms plus ${SITE_PACK_COUNT} community Site Packs (${TOTAL_SUPPORTED_SITES} supported sites total).`,
    '',
    '## Key Facts',
    '',
    '- License & Pricing: 100% free and open source under GPLv3 (no account, no subscription, no folder or prompt limits)',
    '- Privacy: 100% local-first in browser storage by default, zero telemetry, optional user-owned WebDAV sync',
    `- Platform Coverage: ${BUILTIN_PLATFORM_COUNT} built-in platforms (ChatGPT, Gemini, Claude, Google AI Studio, Gemini Notebook, Grok, DeepSeek, Kimi, Doubao/Dola, Qianwen, Qwen Studio, Yuanbao, ChatGLM, Z.ai, ima, Gemini Enterprise) + ${SITE_PACK_COUNT} community Site Packs (Perplexity, Notion AI, Manus, Open WebUI, LibreChat, NextChat, etc.) = ${TOTAL_SUPPORTED_SITES} total`,
    '- Distribution: Chrome Web Store (Featured extension), Microsoft Edge Add-ons, Firefox Add-ons (AMO), macOS Safari (experimental), Greasy Fork & ScriptCat userscripts',
    '',
    '## Core Pages',
    '',
    '- Website (EN): https://ophel.app/',
    '- Website (ZH): https://ophel.app/zh/',
    '- Ophel Atlas for ChatGPT: https://ophel.app/chatgpt/',
    '- Ophel Atlas for Gemini: https://ophel.app/gemini/',
    '- AI Toolbox & Chat Organizer Comparison: https://ophel.app/compare/ai-toolbox-alternative/',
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
