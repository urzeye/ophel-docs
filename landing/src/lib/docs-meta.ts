import { execFileSync } from 'node:child_process';
import { readFileSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import type { DocsLocale } from './docs-nav';

const lastUpdatedCache = new Map<string, string | undefined>();

/**
 * Resolves the absolute filesystem path for a docs content collection entry.
 */
export function resolveDocFilePath(filePath: string | undefined, entryId: string): string {
  if (filePath) {
    return resolve(process.cwd(), filePath);
  }
  const clean = entryId.replace(/\.mdx?$/i, '');
  return resolve(process.cwd(), 'src/content/docs', `${clean}.mdx`);
}

/**
 * Returns the ISO 8601 last-modified timestamp for a doc file using git history
 * (following renames), falling back gracefully to filesystem mtime when git is unavailable.
 */
export function getDocLastUpdatedIso(absPath: string): string | undefined {
  if (lastUpdatedCache.has(absPath)) {
    return lastUpdatedCache.get(absPath);
  }

  let iso: string | undefined;
  try {
    const out = execFileSync('git', ['log', '-1', '--follow', '--format=%cI', '--', absPath], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
    if (out && !Number.isNaN(Date.parse(out))) {
      iso = out;
    }
  } catch {
    // Ignore git lookup errors (e.g. environments without git or .git directory)
  }

  if (!iso) {
    try {
      const mtime = statSync(absPath).mtime;
      if (!Number.isNaN(mtime.getTime())) {
        iso = mtime.toISOString();
      }
    } catch {
      // Ignore stat errors
    }
  }

  lastUpdatedCache.set(absPath, iso);
  return iso;
}

/**
 * Formats an ISO timestamp for human display in EN or ZH docs.
 */
export function formatDocLastUpdated(iso: string, locale: DocsLocale): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  if (locale === 'zh') {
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
 * Extracts clean Markdown from a doc MDX source file (stripping YAML frontmatter
 * and MDX snippet import statements, and prepending the H1 title + lead description).
 */
export function getDocMarkdownSource(absPath: string, title: string, description?: string): string {
  try {
    const raw = readFileSync(absPath, 'utf8');
    // Strip frontmatter
    const withoutFrontmatter = raw.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n*/, '');
    // Strip top-level MDX import lines
    const body = withoutFrontmatter.replace(/^(?:import\s+[^\n]+\r?\n)+/m, '').trim();

    const parts = [`# ${title}`];
    if (description) parts.push(description);
    if (body) parts.push(body);
    return `${parts.join('\n\n')}\n`;
  } catch {
    return description ? `# ${title}\n\n${description}\n` : `# ${title}\n`;
  }
}
