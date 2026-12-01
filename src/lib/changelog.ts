import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { REPO_ROOT } from './git-lastmod.mjs';

export type ChangelogCategory = 'added' | 'improved' | 'fixed' | 'breaking' | 'note' | 'other';

export const CHANGELOG_INITIAL_PAGE_SIZE = 15;

export interface ChangelogBullet {
  html: string;
  children?: ChangelogBullet[];
}

export type ChangelogBlock =
  | { type: 'list'; items: ChangelogBullet[] }
  | { type: 'subheading'; text: string }
  | { type: 'paragraph'; html: string }
  | { type: 'blockquote'; html: string }
  | {
      type: 'notice';
      tone: 'warning' | 'info';
      label: string;
      html: string;
    }
  | { type: 'image'; src: string; alt: string };

export interface ChangelogSection {
  category: ChangelogCategory;
  title: string;
  blocks: ChangelogBlock[];
  itemCount: number;
}

export interface ChangelogRelease {
  version: string;
  id: string;
  date?: string;
  series: string;
  isLatest: boolean;
  isMinor: boolean;
  isInitial: boolean;
  releaseUrl: string;
  contributors: string[];
  sections: ChangelogSection[];
  counts: {
    added: number;
    improved: number;
    fixed: number;
    breaking: number;
    other: number;
    total: number;
  };
  searchText: string;
}

const OPHEL_ISSUE_PREFIX = 'https://github.com/urzeye/ophel/issues/';
const OPHEL_RELEASE_PREFIX = 'https://github.com/urzeye/ophel/releases/tag/v';
const GITHUB_PROFILE_PREFIX = 'https://github.com/';
const MENTION_RE = /(^|[^\w/.-])@([A-Za-z0-9](?:[A-Za-z0-9-]{0,37}[A-Za-z0-9])?)(?![\w./-])/g;

/**
 * Reads the first released version from src/data/changelog-en.mdx at build time.
 * Only matches semantic version numbers (e.g. "1.0.52"), skipping non-version
 * entries like weekly summaries ("Week of ...").
 * Returns the version string without a leading "v", e.g. "1.0.50".
 * Falls back to an empty string if no valid version is found.
 */
export function getLatestVersion(): string {
  try {
    const changelogPath = resolve(REPO_ROOT, 'src/data/changelog-en.mdx');
    const raw = readFileSync(changelogPath, 'utf-8');
    const match = raw.match(/<Update label="v(\d+\.\d+\.\d+)"/);
    return match?.[1] ?? '';
  } catch {
    return '';
  }
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function stripLeadingEmoji(text: string): string {
  return text
    .replace(
      /^[\p{Emoji_Presentation}\p{Extended_Pictographic}\uFE0F\u200D\u2139\u26A0\u2728\s]+/u,
      '',
    )
    .trim();
}

function classifyHeading(cleanHeading: string): ChangelogCategory {
  const h = cleanHeading.toLowerCase();
  if (/breaking|破坏性/.test(h)) return 'breaking';
  if (/new feature|added|initial release|core feature|新增功能|首次发布|核心功能/.test(h)) {
    return 'added';
  }
  if (/improv|optim|ui\s*&|功能优化|交互升级/.test(h)) return 'improved';
  if (/bug fix|fix|问题修复|修复/.test(h)) return 'fixed';
  if (/note|known limit|提醒|已知限制/.test(h)) return 'note';
  return 'other';
}

function toPlainText(md: string): string {
  return md
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\*\*(.+?)\*\*/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

function renderInlineMarkdown(md: string): string {
  // 1. Protect inline code spans before escaping & replacing links/bold
  const codeSpans: string[] = [];
  let text = md.replace(/`([^`\n]+)`/g, (_, code: string) => {
    const token = `\u0000CODE${codeSpans.length}\u0000`;
    codeSpans.push(`<code class="cl-code">${escapeHtml(code)}</code>`);
    return token;
  });

  // 2. Protect markdown links before escaping text
  const links: string[] = [];
  text = text.replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, (_, label: string, url: string) => {
    const token = `\u0000LINK${links.length}\u0000`;
    const isIssue = /^#\d+$/.test(label.trim());
    const cls = isIssue ? 'cl-issue-link' : 'cl-inline-link';
    links.push(
      `<a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer" class="${cls}">${escapeHtml(label)}</a>`,
    );
    return token;
  });

  // 3. Escape remaining HTML safely
  text = escapeHtml(text);

  // 4. Legacy bare (#123) references outside existing markdown links
  text = text.replace(
    /\(#(\d+)\)/g,
    (_, num: string) =>
      `(<a href="${OPHEL_ISSUE_PREFIX}${num}" target="_blank" rel="noopener noreferrer" class="cl-issue-link">#${num}</a>)`,
  );

  // 4b. Link @username mentions to GitHub profiles
  text = text.replace(
    MENTION_RE,
    (_, prefix: string, login: string) =>
      `${prefix}<a href="${GITHUB_PROFILE_PREFIX}${escapeHtml(login)}" target="_blank" rel="noopener noreferrer" class="cl-mention">@${escapeHtml(login)}</a>`,
  );

  // 5. Bold lead-ins & emphasis
  text = text.replace(/\*\*(.+?)\*\*/g, '<strong class="cl-lead">$1</strong>');

  // 6. Restore protected links and inline code spans
  text = text.replace(/\u0000LINK(\d+)\u0000/g, (_, idx: string) => links[Number(idx)] ?? '');
  text = text.replace(/\u0000CODE(\d+)\u0000/g, (_, idx: string) => codeSpans[Number(idx)] ?? '');

  return text;
}

function extractContributors(rawBody: string): string[] {
  const sanitized = rawBody
    .replace(/\{\/\*[\s\S]*?\*\/\}/g, '')
    .replace(/^\s*\[[^\]]+\]:\s*https?:\/\/\S+\s*$/gm, '')
    .replace(/```[\s\S]*?```/g, '')
    .replace(/`[^`\n]+`/g, '')
    .replace(/\]\(https?:\/\/[^)\s]+\)/g, ']()');

  const contributors: string[] = [];
  const seen = new Set<string>();
  for (const m of sanitized.matchAll(MENTION_RE)) {
    const login = m[2];
    const key = login.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      contributors.push(login);
    }
  }
  return contributors;
}

function parseReleaseBody(rawBody: string): {
  sections: ChangelogSection[];
  plainChunks: string[];
} {
  // Strip MDX comments and trailing reference-style link definitions
  const cleaned = rawBody
    .replace(/\{\/\*[\s\S]*?\*\/\}/g, '')
    .replace(/^\s*\[[^\]]+\]:\s*https?:\/\/\S+\s*$/gm, '')
    .replace(/\r\n/g, '\n');

  // Dedent the standard 2-space MDX <Update> block indent
  const lines = cleaned.split('\n').map((line) => (line.startsWith('  ') ? line.slice(2) : line));

  const sections: ChangelogSection[] = [];
  const plainChunks: string[] = [];
  let currentSection: ChangelogSection | null = null;

  const ensureSection = () => {
    if (!currentSection) {
      currentSection = {
        category: 'note',
        title: '',
        blocks: [],
        itemCount: 0,
      };
      sections.push(currentSection);
    }
    return currentSection;
  };

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();
    if (!trimmed || trimmed === '---') continue;

    // ### Category Heading
    const h3Match = trimmed.match(/^###\s+(.+)$/);
    if (h3Match) {
      const cleanTitle = stripLeadingEmoji(h3Match[1]) || h3Match[1].trim();
      currentSection = {
        category: classifyHeading(cleanTitle),
        title: cleanTitle,
        blocks: [],
        itemCount: 0,
      };
      sections.push(currentSection);
      continue;
    }

    // #### Subheading (used in v1.0.0)
    const h4Match = trimmed.match(/^####\s+(.+)$/);
    if (h4Match) {
      const sec = ensureSection();
      const text = stripLeadingEmoji(h4Match[1]) || h4Match[1].trim();
      sec.blocks.push({ type: 'subheading', text });
      plainChunks.push(text);
      continue;
    }

    // Markdown image
    const imgMatch = trimmed.match(/^!\[([^\]]*)\]\((https?:\/\/[^)\s]+)\)$/);
    if (imgMatch) {
      const sec = ensureSection();
      sec.blocks.push({ type: 'image', alt: imgMatch[1].trim(), src: imgMatch[2].trim() });
      continue;
    }

    // Blockquote
    const bqMatch = trimmed.match(/^>\s?(.*)$/);
    if (bqMatch) {
      const sec = ensureSection();
      const bqText = bqMatch[1].trim();
      if (bqText) {
        sec.blocks.push({
          type: 'blockquote',
          html: renderInlineMarkdown(bqText),
        });
        plainChunks.push(toPlainText(bqText));
      }
      continue;
    }

    // List item (top-level or nested)
    const bulletMatch = rawLine.match(/^(\s*)[-*]\s+(.+)$/);
    if (bulletMatch) {
      const sec = ensureSection();
      const indent = bulletMatch[1].length;
      const content = bulletMatch[2].trim();
      const bullet: ChangelogBullet = {
        html: renderInlineMarkdown(content),
      };
      plainChunks.push(toPlainText(content));

      const lastBlock = sec.blocks[sec.blocks.length - 1];
      if (indent >= 2 && lastBlock?.type === 'list' && lastBlock.items.length > 0) {
        const parent = lastBlock.items[lastBlock.items.length - 1];
        if (!parent.children) parent.children = [];
        parent.children.push(bullet);
      } else {
        if (lastBlock?.type === 'list') {
          lastBlock.items.push(bullet);
        } else {
          sec.blocks.push({ type: 'list', items: [bullet] });
        }
        sec.itemCount += 1;
      }
      continue;
    }

    // Leading release notice / announcement paragraph (e.g. **⚠️ Notice — ...**)
    const noticeMatch = trimmed.match(/^\*\*(⚠️|📢)\s*(公告|Notice)\s*[—–-]\s*([\s\S]+?)\*\*$/u);
    if (noticeMatch) {
      const sec = ensureSection();
      const tone: 'warning' | 'info' = noticeMatch[1] === '⚠️' ? 'warning' : 'info';
      const label = noticeMatch[2].trim();
      const bodyMd = noticeMatch[3].trim();
      sec.blocks.push({
        type: 'notice',
        tone,
        label,
        html: renderInlineMarkdown(bodyMd),
      });
      plainChunks.push(`${label} ${toPlainText(bodyMd)}`);
      continue;
    }

    // Plain paragraph
    const sec = ensureSection();
    sec.blocks.push({
      type: 'paragraph',
      html: renderInlineMarkdown(trimmed),
    });
    plainChunks.push(toPlainText(trimmed));
  }

  return { sections: sections.filter((s) => s.blocks.length > 0), plainChunks };
}

export function getChangelogSeriesList(releases: ChangelogRelease[]): string[] {
  const seen = new Set<string>();
  const list: string[] = [];
  for (const r of releases) {
    if (!seen.has(r.series)) {
      seen.add(r.series);
      list.push(r.series);
    }
  }
  return list;
}

export function getChangelogReleases(locale: 'en' | 'zh'): ChangelogRelease[] {
  const relPath = locale === 'zh' ? 'src/data/changelog-zh.mdx' : 'src/data/changelog-en.mdx';
  const changelogPath = resolve(REPO_ROOT, relPath);

  let rawContent = '';
  try {
    rawContent = readFileSync(changelogPath, 'utf-8');
  } catch {
    return [];
  }

  const regex = /<Update\s+([^>]+)>([\s\S]*?)<\/Update>/g;
  const parsed: ChangelogRelease[] = [];
  let match: RegExpExecArray | null;

  while ((match = regex.exec(rawContent)) !== null) {
    const attrs = match[1];
    const labelMatch = attrs.match(/label="([^"]+)"/);
    if (!labelMatch) continue;
    const rawLabel = labelMatch[1].trim();
    if (rawLabel.toLowerCase().includes('unreleased')) continue;
    const descMatch = attrs.match(/description="(\d{4}-\d{2}-\d{2})"/);
    const date = descMatch?.[1];
    const version = rawLabel.replace(/^v/i, '');
    const parts = version.split('.');
    const series = parts.length >= 2 ? `${parts[0]}.${parts[1]}` : version;
    const isInitial = version === '1.0.0';
    const isMinor = !isInitial && parts.length === 3 && parts[2] === '0';

    const contributors = extractContributors(match[2]);
    const { sections, plainChunks } = parseReleaseBody(match[2]);
    const counts = { added: 0, improved: 0, fixed: 0, breaking: 0, other: 0, total: 0 };
    const textChunks: string[] = [
      `v${version}`,
      version,
      ...(date ? [date] : []),
      ...contributors,
      ...plainChunks,
    ];

    for (const sec of sections) {
      if (sec.title) textChunks.push(sec.title);
      if (sec.category === 'added') counts.added += sec.itemCount;
      else if (sec.category === 'improved') counts.improved += sec.itemCount;
      else if (sec.category === 'fixed') counts.fixed += sec.itemCount;
      else if (sec.category === 'breaking') counts.breaking += sec.itemCount;
      else counts.other += sec.itemCount;
      counts.total += sec.itemCount;
    }

    parsed.push({
      version,
      id: `v${version}`,
      date,
      series,
      isLatest: parsed.length === 0,
      isMinor,
      isInitial,
      releaseUrl: `${OPHEL_RELEASE_PREFIX}${version}`,
      contributors,
      sections,
      counts,
      searchText: textChunks.join(' ').toLowerCase(),
    });
  }

  return parsed;
}
