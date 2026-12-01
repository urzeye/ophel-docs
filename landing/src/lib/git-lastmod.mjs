// @ts-check
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * Reliably locates the `landing/` project root both when imported directly from source
 * (`astro.config.mjs` / `astro dev`) and when bundled into Vite/Astro server build chunks (`dist/`).
 * @returns {string}
 */
function findLandingRoot() {
  const cwd = process.cwd();
  if (existsSync(resolve(cwd, 'src/content/docs'))) return cwd;
  if (existsSync(resolve(cwd, 'landing/src/content/docs'))) return resolve(cwd, 'landing');

  let dir = dirname(fileURLToPath(import.meta.url));
  for (let i = 0; i < 8; i += 1) {
    if (existsSync(resolve(dir, 'src/content/docs'))) return dir;
    if (existsSync(resolve(dir, 'landing/src/content/docs'))) return resolve(dir, 'landing');
    const parent = dirname(dir);
    if (parent === dir) break;
    dir = parent;
  }

  return cwd;
}

export const LANDING_ROOT = findLandingRoot();
export const REPO_ROOT = resolve(LANDING_ROOT, '..');

/** @type {boolean | null} */
let shallowSingleCommitCache = null;

/** @type {Map<string, string | undefined>} */
const fileIsoCache = new Map();

/** @type {Map<string, string | undefined>} */
const filePublishedIsoCache = new Map();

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
 * Returns the real ISO 8601 last-modified timestamp for a repository file via `git log`.
 * Returns `undefined` when git history is unavailable or truncated to a 1-commit shallow clone,
 * preventing misleading deploy-time timestamps in `dateModified` / `<lastmod>`.
 * @param {string} absPath
 * @returns {string | undefined}
 */
export function getGitLastModifiedIso(absPath) {
  if (fileIsoCache.has(absPath)) {
    return fileIsoCache.get(absPath);
  }

  if (isShallowSingleCommit() || !existsSync(absPath)) {
    fileIsoCache.set(absPath, undefined);
    return undefined;
  }

  /** @type {string | undefined} */
  let iso;
  try {
    const out = execFileSync('git', ['log', '-1', '--follow', '--format=%cI', '--', absPath], {
      cwd: REPO_ROOT,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
    if (out && !Number.isNaN(Date.parse(out))) {
      iso = out;
    }
  } catch {
    // Ignore git lookup errors
  }

  fileIsoCache.set(absPath, iso);
  return iso;
}

/**
 * Returns the ISO 8601 timestamp of the earliest git commit that introduced a file (following renames).
 * Returns `undefined` in single-commit shallow clones so `datePublished` is never fabricated.
 * @param {string} absPath
 * @returns {string | undefined}
 */
export function getGitFirstPublishedIso(absPath) {
  if (filePublishedIsoCache.has(absPath)) {
    return filePublishedIsoCache.get(absPath);
  }

  if (isShallowSingleCommit() || !existsSync(absPath)) {
    filePublishedIsoCache.set(absPath, undefined);
    return undefined;
  }

  /** @type {string | undefined} */
  let iso;
  try {
    const out = execFileSync('git', ['log', '--follow', '--format=%cI', '--', absPath], {
      cwd: REPO_ROOT,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
    const lines = out.split(/\r?\n/).filter(Boolean);
    const oldest = lines[lines.length - 1];
    if (oldest && !Number.isNaN(Date.parse(oldest))) {
      iso = oldest;
    }
  } catch {
    // Ignore git lookup errors
  }

  filePublishedIsoCache.set(absPath, iso);
  return iso;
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
    return getGitLastModifiedIso(resolve(LANDING_ROOT, 'src/content/docs/en/index.mdx'));
  }
  if (clean === '/docs/zh') {
    return getGitLastModifiedIso(resolve(LANDING_ROOT, 'src/content/docs/zh/index.mdx'));
  }
  if (clean.startsWith('/docs/zh/')) {
    const slug = clean.slice('/docs/zh/'.length);
    const direct = resolve(LANDING_ROOT, 'src/content/docs/zh', `${slug}.mdx`);
    if (existsSync(direct)) return getGitLastModifiedIso(direct);
    const indexFile = resolve(LANDING_ROOT, 'src/content/docs/zh', slug, 'index.mdx');
    if (existsSync(indexFile)) return getGitLastModifiedIso(indexFile);
    return undefined;
  }
  if (clean.startsWith('/docs/')) {
    const slug = clean.slice('/docs/'.length);
    const direct = resolve(LANDING_ROOT, 'src/content/docs/en', `${slug}.mdx`);
    if (existsSync(direct)) return getGitLastModifiedIso(direct);
    const indexFile = resolve(LANDING_ROOT, 'src/content/docs/en', slug, 'index.mdx');
    if (existsSync(indexFile)) return getGitLastModifiedIso(indexFile);
    return undefined;
  }

  /** @type {Record<string, string[]>} */
  const landingSourceMap = {
    '/': [resolve(LANDING_ROOT, 'src/pages/index.astro'), resolve(LANDING_ROOT, 'src/i18n.ts')],
    '/zh': [
      resolve(LANDING_ROOT, 'src/pages/zh/index.astro'),
      resolve(LANDING_ROOT, 'src/i18n.ts'),
    ],
    '/changelog': [
      resolve(REPO_ROOT, 'changelog.mdx'),
      resolve(LANDING_ROOT, 'src/pages/changelog/index.astro'),
    ],
    '/zh/changelog': [
      resolve(REPO_ROOT, 'zh/changelog.mdx'),
      resolve(LANDING_ROOT, 'src/pages/zh/changelog/index.astro'),
    ],
    '/download': [
      resolve(LANDING_ROOT, 'src/pages/download/index.astro'),
      resolve(LANDING_ROOT, 'src/components/DownloadPage.astro'),
    ],
    '/zh/download': [
      resolve(LANDING_ROOT, 'src/pages/zh/download/index.astro'),
      resolve(LANDING_ROOT, 'src/components/DownloadPage.astro'),
    ],
    '/sponsor': [
      resolve(LANDING_ROOT, 'src/pages/sponsor/index.astro'),
      resolve(LANDING_ROOT, 'src/data/supporters.json'),
    ],
    '/zh/sponsor': [
      resolve(LANDING_ROOT, 'src/pages/zh/sponsor/index.astro'),
      resolve(LANDING_ROOT, 'src/data/supporters.json'),
    ],
    '/thanks': [
      resolve(LANDING_ROOT, 'src/pages/thanks/index.astro'),
      resolve(LANDING_ROOT, 'src/data/contributors.json'),
      resolve(LANDING_ROOT, 'src/data/supporters.json'),
    ],
    '/zh/thanks': [
      resolve(LANDING_ROOT, 'src/pages/zh/thanks/index.astro'),
      resolve(LANDING_ROOT, 'src/data/contributors.json'),
      resolve(LANDING_ROOT, 'src/data/supporters.json'),
    ],
    '/privacy': [
      resolve(LANDING_ROOT, 'src/pages/privacy/index.astro'),
      resolve(LANDING_ROOT, 'src/i18n.ts'),
    ],
    '/zh/privacy': [
      resolve(LANDING_ROOT, 'src/pages/zh/privacy/index.astro'),
      resolve(LANDING_ROOT, 'src/i18n.ts'),
    ],
  };

  const candidates = landingSourceMap[clean];
  return candidates ? getNewestGitLastModifiedIso(candidates) : undefined;
}
