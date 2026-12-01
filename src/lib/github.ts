const SHIELDS_STARS_JSON = 'https://img.shields.io/github/stars/urzeye/ophel.json';
const UNGH_REPO_API = 'https://ungh.cc/repos/urzeye/ophel';

let cachedBuildStarLabel: Promise<string | null> | null = null;

/**
 * Format a numeric GitHub star count compactly (e.g. 1055 -> "1.1k", 980 -> "980").
 */
export function formatStarCount(count: number): string {
  if (!Number.isFinite(count) || count < 0) return '';
  if (count >= 1000) {
    return `${(count / 1000).toFixed(1).replace(/\.0$/, '')}k`;
  }
  return String(Math.round(count));
}

/**
 * Dynamically fetch live GitHub stars label (e.g. "1.1k") at build time via
 * CDN-cached Shields JSON endpoint (no GitHub 403 rate limits), with ungh.cc fallback.
 * Returns null gracefully when offline — never fabricates a number.
 */
export function getGitHubStarLabel(): Promise<string | null> {
  if (cachedBuildStarLabel) return cachedBuildStarLabel;

  cachedBuildStarLabel = (async () => {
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
          return raw.trim();
        }
      }
    } catch {
      // Fall through to secondary mirror
    }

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
          return formatStarCount(data.repo.stars);
        }
      }
    } catch {
      // Offline fallback: omit badge cleanly
    }

    return null;
  })();

  return cachedBuildStarLabel;
}
