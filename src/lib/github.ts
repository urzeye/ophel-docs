const SHIELDS_STARS_JSON = 'https://img.shields.io/github/stars/urzeye/ophel.json';
const UNGH_REPO_API = 'https://ungh.cc/repos/urzeye/ophel';

export interface GitHubStarsInfo {
  count: number | null;
  exactLabel: string | null;
  compactLabel: string | null;
}

let cachedBuildStars: Promise<GitHubStarsInfo> | null = null;

/**
 * Format a numeric GitHub star count compactly (e.g. 1095 -> "1.1k", 980 -> "980").
 */
export function formatStarCount(count: number): string {
  if (!Number.isFinite(count) || count < 0) return '';
  if (count >= 1000) {
    return `${(count / 1000).toFixed(1).replace(/\.0$/, '')}k`;
  }
  return String(Math.round(count));
}

/**
 * Format a numeric GitHub star count with exact comma separators (e.g. 1095 -> "1,095").
 */
export function formatExactStarCount(count: number): string {
  if (!Number.isFinite(count) || count < 0) return '';
  return new Intl.NumberFormat('en-US').format(Math.round(count));
}

/**
 * Dynamically fetch live GitHub stars at build time:
 * - Prefers ungh.cc (returns exact integer star count without GitHub API 403 rate limits)
 *   so Hero can render exact "1,095" while Navbar keeps compact "1.1k".
 * - Falls back to Shields JSON if ungh.cc is unavailable.
 * - Returns null fields gracefully when offline — never fabricates a number.
 */
export function getGitHubStars(): Promise<GitHubStarsInfo> {
  if (cachedBuildStars) return cachedBuildStars;

  cachedBuildStars = (async () => {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 4500);
      const res = await fetch(UNGH_REPO_API, {
        headers: { Accept: 'application/json' },
        signal: controller.signal,
      });
      clearTimeout(timer);
      if (res.ok) {
        const data = (await res.json()) as { repo?: { stars?: unknown } };
        if (typeof data.repo?.stars === 'number' && data.repo.stars > 0) {
          return {
            count: Math.round(data.repo.stars),
            exactLabel: formatExactStarCount(data.repo.stars),
            compactLabel: formatStarCount(data.repo.stars),
          };
        }
      }
    } catch {
      // Fall through to Shields CDN JSON
    }

    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 4500);
      const res = await fetch(SHIELDS_STARS_JSON, {
        headers: { Accept: 'application/json' },
        signal: controller.signal,
      });
      clearTimeout(timer);
      if (res.ok) {
        const data = (await res.json()) as { value?: unknown; message?: unknown };
        const raw =
          typeof data.value === 'string'
            ? data.value
            : typeof data.message === 'string'
              ? data.message
              : '';
        if (raw && /^\d+(?:\.\d+)?[kKmM]?$/.test(raw.trim())) {
          const compact = raw.trim();
          return {
            count: null,
            exactLabel: compact,
            compactLabel: compact,
          };
        }
      }
    } catch {
      // Offline fallback: omit badge cleanly
    }

    return { count: null, exactLabel: null, compactLabel: null };
  })();

  return cachedBuildStars;
}

/**
 * Backward-compatible helper returning the compact GitHub stars label (e.g. "1.1k").
 */
export async function getGitHubStarLabel(): Promise<string | null> {
  const stars = await getGitHubStars();
  return stars.compactLabel;
}
