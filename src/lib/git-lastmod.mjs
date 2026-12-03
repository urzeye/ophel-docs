// @ts-check
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * Reliably locates the repository root both when imported directly from source
 * (`astro.config.mjs` / `astro dev`) and when bundled into Vite/Astro server build chunks (`dist/`).
 * @returns {string}
 */
function findRepoRoot() {
  const cwd = process.cwd();
  if (existsSync(resolve(cwd, 'src/content/docs'))) return cwd;

  let dir = dirname(fileURLToPath(import.meta.url));
  for (let i = 0; i < 8; i += 1) {
    if (existsSync(resolve(dir, 'src/content/docs'))) return dir;
    const parent = dirname(dir);
    if (parent === dir) break;
    dir = parent;
  }

  return cwd;
}

export const REPO_ROOT = findRepoRoot();

/** @type {boolean | null} */
let shallowSingleCommitCache = null;

/** @type {Map<string, { lastModified: string | undefined; firstPublished: string | undefined }>} */
const fileDatesCache = new Map();

/**
 * Detects a single-commit shallow clone (e.g. default Cloudflare Pages `--depth=1` checkout)
 * where `git log -1` would falsely report the latest repo commit timestamp for every file.
 * @returns {boolean}
 */
export function isShallowSingleCommit() {
  if (shallowSingleCommitCache !== null) return shallowSingleCommitCache;
  try {
    const isShallow = execFileSync('git', ['rev-parse', '--is-shallow-repository'], {
      cwd: REPO_ROOT,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
    if (isShallow !== 'true') {
      shallowSingleCommitCache = false;
      return false;
    }
    const count = Number.parseInt(
      execFileSync('git', ['rev-list', '--count', 'HEAD'], {
        cwd: REPO_ROOT,
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'ignore'],
      }).trim(),
      10,
    );
    shallowSingleCommitCache = !Number.isNaN(count) && count <= 1;
    return shallowSingleCommitCache;
  } catch {
    shallowSingleCommitCache = true;
    return true;
  }
}

/**
 * Queries git history once (following renames) for a repository file and extracts:
 * - `lastModified`: newest commit that actually changed file content (skipping pure `R100`/`C100` moves)
 * - `firstPublished`: earliest commit that introduced the file
 *
 * Returns `undefined` dates when git history is unavailable or truncated to a 1-commit shallow clone,
 * preventing misleading deploy-time or bulk-relocation timestamps in `dateModified` / `<lastmod>`.
 * @param {string} absPath
 * @returns {{ lastModified: string | undefined; firstPublished: string | undefined }}
 */
function getGitFileDates(absPath) {
  const cached = fileDatesCache.get(absPath);
  if (cached) {
    return cached;
  }

  if (isShallowSingleCommit() || !existsSync(absPath)) {
    const empty = { lastModified: undefined, firstPublished: undefined };
    fileDatesCache.set(absPath, empty);
    return empty;
  }

  /** @type {string | undefined} */
  let lastModified;
  /** @type {string | undefined} */
  let firstPublished;

  try {
    const out = execFileSync(
      'git',
      ['log', '--follow', '--format=COMMIT:%cI', '--name-status', '--', absPath],
      {
        cwd: REPO_ROOT,
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'ignore'],
      },
    );

    /** @type {{ iso: string; statuses: string[] }[]} */
    const commits = [];
    /** @type {{ iso: string; statuses: string[] } | null} */
    let current = null;

    for (const rawLine of out.split(/\r?\n/)) {
      if (rawLine.startsWith('COMMIT:')) {
        const iso = rawLine.slice('COMMIT:'.length).trim();
        current = iso && !Number.isNaN(Date.parse(iso)) ? { iso, statuses: [] } : null;
        if (current) commits.push(current);
      } else if (current && rawLine.trim()) {
        const status = rawLine.split('\t')[0]?.trim();
        if (status) current.statuses.push(status);
      }
    }

    if (commits.length > 0) {
      firstPublished = commits[commits.length - 1].iso;
      const contentCommit = commits.find((commit) =>
        commit.statuses.some((status) => !/^[RC]100$/.test(status)),
      );
      lastModified = contentCommit?.iso;
    }
  } catch {
    // Ignore git lookup errors
  }

  const result = { lastModified, firstPublished };
  fileDatesCache.set(absPath, result);
  return result;
}

/**
 * Returns the real ISO 8601 last-modified timestamp for a repository file via `git log`,
 * skipping pure 100%-similarity renames/moves (`R100`/`C100`) so bulk directory refactors
 * do not bump `dateModified` / `<lastmod>` on unchanged content.
 * @param {string} absPath
 * @returns {string | undefined}
 */
export function getGitLastModifiedIso(absPath) {
  return getGitFileDates(absPath).lastModified;
}

/**
 * Returns the ISO 8601 timestamp of the earliest git commit that introduced a file (following renames).
 * Returns `undefined` in single-commit shallow clones so `datePublished` is never fabricated.
 * @param {string} absPath
 * @returns {string | undefined}
 */
export function getGitFirstPublishedIso(absPath) {
  return getGitFileDates(absPath).firstPublished;
}

/**
 * Returns the newest ISO 8601 git timestamp across one or more candidate files.
 * @param {string[]} absPaths
 * @returns {string | undefined}
 */
export function getNewestGitLastModifiedIso(absPaths) {
  /** @type {string | undefined} */
  let newest;
  let newestMs = -Infinity;
  for (const p of absPaths) {
    const iso = getGitLastModifiedIso(p);
    if (!iso) continue;
    const ms = Date.parse(iso);
    if (!Number.isNaN(ms) && ms > newestMs) {
      newestMs = ms;
      newest = iso;
    }
  }
  return newest;
}

/**
 * Maps a canonical site pathname (e.g. `/docs/installation/`, `/zh/changelog/`, `/`)
 * to its primary source file(s) and returns their real git lastmod ISO timestamp.
 * @param {string} pathname
 * @returns {string | undefined}
 */
export function getRouteLastModifiedIso(pathname) {
  const clean = pathname.replace(/\/+$/, '') || '/';

  if (clean === '/docs') {
    return getGitLastModifiedIso(resolve(REPO_ROOT, 'src/content/docs/en/index.mdx'));
  }
  if (clean === '/docs/zh') {
    return getGitLastModifiedIso(resolve(REPO_ROOT, 'src/content/docs/zh/index.mdx'));
  }
  if (clean.startsWith('/docs/zh/')) {
    const slug = clean.slice('/docs/zh/'.length);
    const direct = resolve(REPO_ROOT, 'src/content/docs/zh', `${slug}.mdx`);
    if (existsSync(direct)) return getGitLastModifiedIso(direct);
    const indexFile = resolve(REPO_ROOT, 'src/content/docs/zh', slug, 'index.mdx');
    if (existsSync(indexFile)) return getGitLastModifiedIso(indexFile);
    return undefined;
  }
  if (clean.startsWith('/docs/')) {
    const slug = clean.slice('/docs/'.length);
    const direct = resolve(REPO_ROOT, 'src/content/docs/en', `${slug}.mdx`);
    if (existsSync(direct)) return getGitLastModifiedIso(direct);
    const indexFile = resolve(REPO_ROOT, 'src/content/docs/en', slug, 'index.mdx');
    if (existsSync(indexFile)) return getGitLastModifiedIso(indexFile);
    return undefined;
  }

  /** @type {Record<string, string[]>} */
  const landingSourceMap = {
    '/': [resolve(REPO_ROOT, 'src/pages/index.astro'), resolve(REPO_ROOT, 'src/i18n.ts')],
    '/zh': [resolve(REPO_ROOT, 'src/pages/zh/index.astro'), resolve(REPO_ROOT, 'src/i18n.ts')],
    '/changelog': [
      resolve(REPO_ROOT, 'src/data/changelog-en.mdx'),
      resolve(REPO_ROOT, 'src/pages/changelog/index.astro'),
    ],
    '/zh/changelog': [
      resolve(REPO_ROOT, 'src/data/changelog-zh.mdx'),
      resolve(REPO_ROOT, 'src/pages/zh/changelog/index.astro'),
    ],
    '/download': [
      resolve(REPO_ROOT, 'src/pages/download/index.astro'),
      resolve(REPO_ROOT, 'src/components/DownloadPage.astro'),
    ],
    '/zh/download': [
      resolve(REPO_ROOT, 'src/pages/zh/download/index.astro'),
      resolve(REPO_ROOT, 'src/components/DownloadPage.astro'),
    ],
    '/sponsor': [
      resolve(REPO_ROOT, 'src/pages/sponsor/index.astro'),
      resolve(REPO_ROOT, 'src/data/supporters.json'),
    ],
    '/zh/sponsor': [
      resolve(REPO_ROOT, 'src/pages/zh/sponsor/index.astro'),
      resolve(REPO_ROOT, 'src/data/supporters.json'),
    ],
    '/thanks': [
      resolve(REPO_ROOT, 'src/pages/thanks/index.astro'),
      resolve(REPO_ROOT, 'src/components/CommunityChannels.astro'),
      resolve(REPO_ROOT, 'src/data/contributors.json'),
      resolve(REPO_ROOT, 'src/data/supporters.json'),
    ],
    '/zh/thanks': [
      resolve(REPO_ROOT, 'src/pages/zh/thanks/index.astro'),
      resolve(REPO_ROOT, 'src/components/CommunityChannels.astro'),
      resolve(REPO_ROOT, 'src/data/contributors.json'),
      resolve(REPO_ROOT, 'src/data/supporters.json'),
    ],
    '/privacy': [
      resolve(REPO_ROOT, 'src/pages/privacy/index.astro'),
      resolve(REPO_ROOT, 'src/i18n.ts'),
    ],
    '/zh/privacy': [
      resolve(REPO_ROOT, 'src/pages/zh/privacy/index.astro'),
      resolve(REPO_ROOT, 'src/i18n.ts'),
    ],
  };

  const candidates = landingSourceMap[clean];
  return candidates ? getNewestGitLastModifiedIso(candidates) : undefined;
}
