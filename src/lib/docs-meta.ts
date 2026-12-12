import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { getGitFirstPublishedIso, getGitLastModifiedIso, REPO_ROOT } from './git-lastmod.mjs';
import { normalizeDocsHref } from './docs-href.mjs';
import { docIdToSlug } from './docs-links';
import type { DocsLocale } from './docs-nav';

const SITE_ORIGIN = 'https://ophel.app';

const KEY_LABELS: Record<string, { win: string; mac: string }> = {
  arrowup: { win: 'Up', mac: '↑' },
  arrowdown: { win: 'Down', mac: '↓' },
  arrowleft: { win: 'Left', mac: '←' },
  arrowright: { win: 'Right', mac: '→' },
  up: { win: 'Up', mac: '↑' },
  down: { win: 'Down', mac: '↓' },
  left: { win: 'Left', mac: '←' },
  right: { win: 'Right', mac: '→' },
  esc: { win: 'Esc', mac: 'Esc' },
  escape: { win: 'Esc', mac: 'Esc' },
  enter: { win: 'Enter', mac: 'Enter' },
  shift: { win: 'Shift', mac: '⇧' },
  backslash: { win: '\\', mac: '\\' },
};

const MODIFIER_LABELS: Record<string, { win: string; mac: string }> = {
  ctrl: { win: 'Ctrl', mac: '⌘' },
  control: { win: 'Ctrl', mac: '⌘' },
  cmd: { win: 'Ctrl', mac: '⌘' },
  command: { win: 'Ctrl', mac: '⌘' },
  alt: { win: 'Alt', mac: '⌥' },
  option: { win: 'Alt', mac: '⌥' },
  shift: { win: 'Shift', mac: '⇧' },
};

function formatShortcutCombo(value: string, platform: 'win' | 'mac'): string {
  return value
    .split('+')
    .map((t) => t.trim())
    .filter(Boolean)
    .map((token) => {
      const lower = token.toLowerCase();
      if (MODIFIER_LABELS[lower]) return MODIFIER_LABELS[lower][platform];
      if (KEY_LABELS[lower]) return KEY_LABELS[lower][platform];
      return token.length === 1 ? token.toUpperCase() : token;
    })
    .join(platform === 'mac' ? '' : '+');
}

function formatShortcutMarkdown(attrs: string): string {
  const comboMatch = attrs.match(/\bcombo=["']([^"']+)["']/);
  if (!comboMatch) return '';
  const macMatch = attrs.match(/\bmac=["']([^"']+)["']/);
  const sameOnMac = /\bsameOnMac(?:\s*=\s*\{?\s*true\s*\}?|\b)/.test(attrs);
  const win = formatShortcutCombo(comboMatch[1], 'win');
  const mac = sameOnMac ? win : macMatch?.[1] || formatShortcutCombo(comboMatch[1], 'mac');
  return win === mac ? `\`${win}\`` : `\`${win}\` / \`${mac}\``;
}

function dedentBlock(text: string): string {
  const lines = text.replace(/^\r?\n+|\r?\n+$/g, '').split(/\r?\n/);
  const indents = lines
    .filter((l) => l.trim().length > 0)
    .map((l) => l.match(/^(\s*)/)?.[1].length ?? 0);
  const minIndent = indents.length > 0 ? Math.min(...indents) : 0;
  return lines.map((l) => l.slice(minIndent)).join('\n');
}

function toAbsoluteUrl(rawHref: string): string {
  const normalized = normalizeDocsHref(rawHref);
  if (normalized.startsWith('/')) {
    return `${SITE_ORIGIN}${normalized}`;
  }
  return normalized;
}

function extractAttr(attrs: string, name: string): string {
  const doubleQuoted = attrs.match(new RegExp(`\\b${name}="([^"]*)"`));
  if (doubleQuoted) return doubleQuoted[1];
  const singleQuoted = attrs.match(new RegExp(`\\b${name}='([^']*)'`));
  return singleQuoted ? singleQuoted[1] : '';
}

const CALLOUT_GFM_TYPE: Record<string, string> = {
  note: 'NOTE',
  info: 'NOTE',
  tip: 'TIP',
  success: 'TIP',
  important: 'IMPORTANT',
  warning: 'WARNING',
  caution: 'CAUTION',
  danger: 'CAUTION',
};

function formatCallout(kind: string, body: string, title?: string): string {
  const gfmType = CALLOUT_GFM_TYPE[kind.toLowerCase()] ?? 'NOTE';
  const clean = dedentBlock(body).trim();
  const lines = clean.split('\n');
  const header = title ? `> [!${gfmType}] ${title}` : `> [!${gfmType}]`;
  return `${header}\n${lines.map((l) => (l.trim() ? `> ${l}` : '>')).join('\n')}`.trim();
}

/**
 * Splits text into alternating `{ code: boolean; text: string }` chunks while respecting
 * fence lengths (e.g. a 3-backtick fence nested inside a 4-backtick fence) and indented fences.
 */
function splitFencedCodeBlocks(input: string): Array<{ code: boolean; text: string }> {
  const lines = input.split('\n');
  const chunks: Array<{ code: boolean; text: string }> = [];
  let buf: string[] = [];
  let activeFenceLen = 0;
  let activeFenceIndent = 0;

  const flush = (code: boolean) => {
    if (buf.length > 0) {
      chunks.push({ code, text: buf.join('\n') });
      buf = [];
    }
  };

  for (const line of lines) {
    if (activeFenceLen === 0) {
      const open = line.match(/^(\s*)(`{3,})/);
      if (open) {
        flush(false);
        activeFenceIndent = open[1].length;
        activeFenceLen = open[2].length;
        buf.push(line.slice(activeFenceIndent));
        continue;
      }
      buf.push(line);
    } else {
      const dedented = line.startsWith(' '.repeat(activeFenceIndent))
        ? line.slice(activeFenceIndent)
        : line;
      buf.push(dedented);
      const closeRe = new RegExp(`^\\s*\`{${activeFenceLen},}\\s*$`);
      if (closeRe.test(line)) {
        flush(true);
        activeFenceLen = 0;
        activeFenceIndent = 0;
      }
    }
  }
  flush(activeFenceLen > 0);
  return chunks;
}

function transformMdxSegment(segment: string): string {
  let out = segment;

  // Strip inline <Icon ... /> UI icons
  out = out.replace(/<Icon\b[^>]*\/>\s*/g, '');

  // Convert <Shortcut ... /> to clean inline keycap Markdown
  out = out.replace(/<Shortcut\b([^>]*)\/>/g, (_, attrs: string) => formatShortcutMarkdown(attrs));

  // Convert <ShortcutLegend ... />
  out = out.replace(/<ShortcutLegend\b([^>]*)\/>/g, (_, attrs: string) => {
    const isZh = /\blang=["']zh["']/.test(attrs);
    return isZh
      ? '> **跨平台按键说明**：文档中的快捷键会同时显示 Windows/Linux 与 Mac 写法：`Ctrl` 对应 `Command`，`Alt` 对应 `Option`。唯一例外是提示词发送，`Ctrl+Enter` 在 Mac 上也使用 `Ctrl+Enter`。'
      : '> **Cross-platform key mapping:** Shortcuts show both Windows/Linux and Mac keys: `Ctrl` maps to `Command`, and `Alt` maps to `Option`. Prompt submit is the only exception: `Ctrl+Enter` remains `Ctrl+Enter` on Mac.';
  });

  // Convert <DocsVideo ... />
  out = out.replace(/<DocsVideo\b([^>]*)\/>/g, (_, attrs: string) => {
    const src = extractAttr(attrs, 'src');
    const label = extractAttr(attrs, 'label') || 'Video demo';
    return src ? `[${label}](${toAbsoluteUrl(src)})` : label;
  });

  // Convert <ThemePresetGrid ... />
  out = out.replace(/<ThemePresetGrid\b([^>]*)\/>/g, (_, attrs: string) => {
    const mode = extractAttr(attrs, 'mode') || 'light';
    const isZh = extractAttr(attrs, 'locale') === 'zh';
    if (mode === 'dark') {
      return isZh
        ? '内置 12 套深色预置主题：经典深黑（默认）、午夜蓝、暗夜森林、赛博霓虹、醇香咖啡、幻梦落日、德古拉、深海幽蓝、猩红赤月、黑客终端、代号：暴走、极光行者。'
        : '12 built-in dark presets: Classic Dark (Default), Midnight Blue, Dark Forest, Cyberpunk, Coffee House, Sunset Glow, Dracula, Deep Abyss, Crimson Moon, Retro Terminal, EVA Unit-01, Aurora.';
    }
    return isZh
      ? '内置 12 套浅色预置主题：Google 渐变（默认）、紫罗兰、海洋蓝、樱花物语、清新薄荷、北欧霜雪、柠檬苏打、羊皮卷、极致黑白、青花瓷、奶油脆饼、独角兽。'
      : '12 built-in light presets: Google Gradient (Default), Violet, Ocean Blue, Sakura Season, Fresh Mint, Nordic Frost, Lemon Soda, Ancient Scroll, Mono Pro, Porcelain, Shortbread, Unicorn Dream.';
  });

  // Convert <Card ...>...</Card>
  out = out.replace(/<Card\b([^>]*)>([\s\S]*?)<\/Card>/g, (_, attrs: string, inner: string) => {
    const title = extractAttr(attrs, 'title');
    const href = extractAttr(attrs, 'href');
    const body = dedentBlock(inner)
      .replace(/\s*\n\s*/g, ' ')
      .trim();
    const label = href ? `[**${title}**](${toAbsoluteUrl(href)})` : `**${title}**`;
    return body ? `- ${label}: ${body}` : `- ${label}`;
  });

  // Convert paired callout tags when within the same segment
  out = out.replace(
    /<(Callout|Note|Info|Tip|Important|Warning|Caution|Danger|Success)\b([^>]*)>([\s\S]*?)<\/\1>/g,
    (_, tag: string, attrs: string, inner: string) => {
      const variant = tag === 'Callout' ? extractAttr(attrs, 'variant') || 'note' : tag;
      const title = extractAttr(attrs, 'title') || undefined;
      return `\n${formatCallout(variant, inner, title)}\n`;
    },
  );

  // Convert opening/closing <Step>, <Tab>, <Accordion>, and any remaining callout tags
  // (tag-level replacement handles wrappers that span across fenced code blocks)
  out = out.replace(
    /^\s*<Step\b([^>]*)>/gm,
    (_, attrs: string) => `\n### ${extractAttr(attrs, 'title')}\n`,
  );
  out = out.replace(/^\s*<\/Step>\s*$/gm, '');
  out = out.replace(
    /^\s*<Tab\b([^>]*)>/gm,
    (_, attrs: string) => `\n#### ${extractAttr(attrs, 'title')}\n`,
  );
  out = out.replace(/^\s*<\/Tab>\s*$/gm, '');
  out = out.replace(
    /^\s*<Accordion\b([^>]*)>/gm,
    (_, attrs: string) => `\n### ${extractAttr(attrs, 'title')}\n`,
  );
  out = out.replace(/^\s*<\/Accordion>\s*$/gm, '');
  out = out.replace(
    /^\s*<(Callout|Note|Info|Tip|Important|Warning|Caution|Danger|Success)\b([^>]*)>\s*$/gm,
    (_, tag: string, attrs: string) => {
      const variant = tag === 'Callout' ? extractAttr(attrs, 'variant') || 'note' : tag;
      const gfmType = CALLOUT_GFM_TYPE[variant.toLowerCase()] ?? 'NOTE';
      const title = extractAttr(attrs, 'title');
      return title ? `\n> [!${gfmType}] ${title}\n` : `\n> [!${gfmType}]\n`;
    },
  );
  out = out.replace(
    /^\s*<\/(?:Callout|Note|Info|Tip|Important|Warning|Caution|Danger|Success)>\s*$/gm,
    '',
  );

  // Unwrap container tags
  out = out.replace(/^\s*<\/?(?:CardGroup|Steps|Tabs|AccordionGroup)\b[^>]*>\s*$/gm, '');

  // Dedent JSX-indented prose lines (e.g. tables/paragraphs previously inside <Tab> / <Step> / <Accordion>)
  out = out.replace(/^(?: {2,8})(?=\S)/gm, (indent, offset, full) => {
    const rest = full.slice(offset + indent.length);
    // Preserve nested list items (2-3 spaces before `- ` / `* ` / `1. `)
    if (/^(?:[-*]|\d+\.)\s/.test(rest) && indent.length <= 4) {
      return indent;
    }
    return '';
  });

  // Normalize internal Markdown links & images outside inline code spans
  out = out
    .split(/(`[^`\n]*`)/g)
    .map((part) => {
      if (part.startsWith('`')) return part;
      return part.replace(/(!?\[[^\]]*\])\(([^)\s]+)\)/g, (match, label: string, href: string) => {
        if (href.startsWith('/')) {
          return `${label}(${toAbsoluteUrl(href)})`;
        }
        return match;
      });
    })
    .join('');

  return out;
}

/**
 * Resolves the absolute filesystem path for a docs content collection entry.
 */
export function resolveDocFilePath(filePath: string | undefined, entryId: string): string {
  if (filePath) {
    return resolve(REPO_ROOT, filePath);
  }
  const clean = entryId.replace(/\.mdx?$/i, '');
  return resolve(REPO_ROOT, 'src/content/docs', `${clean}.mdx`);
}

/**
 * Returns the static `.md` endpoint URL for a docs content collection entry
 * (e.g. `en/index` -> `/docs/index.md`, `zh/features/outline` -> `/docs/zh/features/outline.md`).
 */
export function docIdToMarkdownHref(entryId: string): string {
  const isZh = entryId === 'zh' || entryId.startsWith('zh/');
  const slug = docIdToSlug(entryId) ?? 'index';
  return isZh ? `/docs/zh/${slug}.md` : `/docs/${slug}.md`;
}

/**
 * Returns the ISO 8601 first-published timestamp for a doc file using real git history.
 * Returns `undefined` in shallow 1-commit clones so unrelated deploys never fabricate `datePublished`.
 */
export function getDocPublishedIso(absPath: string): string | undefined {
  return getGitFirstPublishedIso(absPath);
}

/**
 * Returns the ISO 8601 last-modified timestamp for a doc file using real git history.
 * Returns `undefined` in shallow 1-commit clones so unrelated deploys never overwrite `dateModified`.
 */
export function getDocLastUpdatedIso(absPath: string): string | undefined {
  return getGitLastModifiedIso(absPath);
}

export interface DocFaqItem {
  question: string;
  answer: string;
}

/**
 * Extracts clean plain-text question/answer pairs from `<Accordion title="...">` blocks
 * for Schema.org `FAQPage` structured data on FAQ documentation routes.
 */
export function extractDocFaqItems(absPath: string): DocFaqItem[] {
  try {
    const raw = readFileSync(absPath, 'utf8').replace(/\r\n/g, '\n');
    const items: DocFaqItem[] = [];
    const re = /<Accordion\b([^>]*)>([\s\S]*?)<\/Accordion>/g;
    let m: RegExpExecArray | null;
    while ((m = re.exec(raw)) !== null) {
      const question = extractAttr(m[1], 'title').trim();
      if (!question) continue;
      let answer = dedentBlock(m[2]);
      answer = answer
        .replace(/<Icon\b[^>]*\/>\s*/g, '')
        .replace(/<Shortcut\b([^>]*)\/>/g, (_, attrs: string) =>
          formatShortcutMarkdown(attrs).replace(/`/g, ''),
        )
        .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
        .replace(/\*\*(.+?)\*\*/g, '$1')
        .replace(/`([^`]+)`/g, '$1')
        .replace(/^\s*[-*]\s+/gm, '• ')
        .replace(/\n{2,}/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
      if (answer) {
        items.push({ question, answer });
      }
    }
    return items;
  } catch {
    return [];
  }
}

/**
 * Formats an ISO timestamp for human display in EN or ZH docs.
 */
export function formatDocLastUpdated(iso: string, locale: DocsLocale): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  if (locale === 'zh') {
    const parts = new Intl.DateTimeFormat('zh-CN', {
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
      timeZone: 'Asia/Shanghai',
    }).formatToParts(date);
    const year = parts.find((p) => p.type === 'year')?.value;
    const month = parts.find((p) => p.type === 'month')?.value;
    const day = parts.find((p) => p.type === 'day')?.value;
    if (year && month && day) {
      return `${year} 年 ${month} 月 ${day} 日`;
    }
    return new Intl.DateTimeFormat('zh-CN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      timeZone: 'Asia/Shanghai',
    }).format(date);
  }
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}

/**
 * Converts a docs MDX source file into clean, portable Markdown
 * (stripping YAML frontmatter/imports, turning custom MDX components into standard Markdown,
 * and rewriting relative paths to absolute `https://ophel.app/...` URLs).
 */
export function getDocMarkdownSource(absPath: string, title: string, description?: string): string {
  try {
    const raw = readFileSync(absPath, 'utf8').replace(/\r\n/g, '\n');
    const withoutFrontmatter = raw.replace(/^---\n[\s\S]*?\n---\n*/, '');
    const withoutImports = withoutFrontmatter.replace(/^(?:import\s+[^\n]+\n|\s*\n)+/, '');

    const chunks = splitFencedCodeBlocks(withoutImports);
    const cleanedBody = chunks
      .map((chunk) => (chunk.code ? chunk.text : transformMdxSegment(chunk.text)))
      .join('\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim();

    const parts = [`# ${title}`];
    if (description) parts.push(description);
    if (cleanedBody) parts.push(cleanedBody);
    return `${parts.join('\n\n')}\n`;
  } catch {
    return description ? `# ${title}\n\n${description}\n` : `# ${title}\n`;
  }
}
