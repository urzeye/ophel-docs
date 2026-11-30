const LANDING_ROUTES = new Set([
  '/changelog',
  '/zh/changelog',
  '/download',
  '/zh/download',
  '/sponsor',
  '/zh/sponsor',
  '/thanks',
  '/zh/thanks',
  '/privacy',
  '/zh/privacy',
  '/uninstall',
]);

const STATIC_PREFIXES = ['/images/', '/icons/', '/media/', '/favicon'];

/**
 * Normalizes a documentation link into a unified Astro route.
 * - Leaves external URLs, fragment-only links, and static asset paths untouched.
 * - Preserves landing-page routes (e.g. /changelog/, /download/).
 * - Rewrites legacy Mintlify root-relative doc paths (e.g. /features/outline, /zh/panel-overview)
 *   to /docs/... with trailing slashes and preserved query/hash fragments.
 */
export function normalizeDocsHref(rawHref: string): string {
  if (!rawHref) return rawHref;
  const href = rawHref.trim();
  if (
    !href ||
    href.startsWith('#') ||
    href.startsWith('http://') ||
    href.startsWith('https://') ||
    href.startsWith('mailto:') ||
    href.startsWith('tel:')
  ) {
    return href;
  }

  if (STATIC_PREFIXES.some((prefix) => href.startsWith(prefix))) {
    return href;
  }

  if (!href.startsWith('/')) {
    return href;
  }

  // Split path, query, and hash
  const hashIdx = href.indexOf('#');
  const beforeHash = hashIdx >= 0 ? href.slice(0, hashIdx) : href;
  const hash = hashIdx >= 0 ? href.slice(hashIdx) : '';

  const queryIdx = beforeHash.indexOf('?');
  const rawPath = queryIdx >= 0 ? beforeHash.slice(0, queryIdx) : beforeHash;
  const query = queryIdx >= 0 ? beforeHash.slice(queryIdx) : '';

  const trimmedPath = rawPath.replace(/\/+$/, '') || '/';

  // Redirect legacy changelog doc links directly to the unified landing changelog
  if (trimmedPath === '/changelog' || trimmedPath === '/docs/changelog') {
    return `/changelog/${query}${hash}`;
  }
  if (trimmedPath === '/zh/changelog' || trimmedPath === '/docs/zh/changelog') {
    return `/zh/changelog/${query}${hash}`;
  }

  // Preserve other landing-page routes
  if (LANDING_ROUTES.has(trimmedPath)) {
    return `${trimmedPath}/${query}${hash}`;
  }

  // Already prefixed with /docs
  if (trimmedPath === '/docs' || trimmedPath === '/docs/index') {
    return `/docs/${query}${hash}`;
  }
  if (trimmedPath === '/docs/zh' || trimmedPath === '/docs/zh/index') {
    return `/docs/zh/${query}${hash}`;
  }
  if (trimmedPath.startsWith('/docs/')) {
    const clean = trimmedPath.replace(/\/index$/, '');
    return `${clean}/${query}${hash}`;
  }

  // Legacy Mintlify root-relative doc routes
  if (trimmedPath === '/' || trimmedPath === '/index') {
    return `/docs/${query}${hash}`;
  }
  if (trimmedPath === '/zh' || trimmedPath === '/zh/index') {
    return `/docs/zh/${query}${hash}`;
  }

  const clean = trimmedPath.replace(/\/index$/, '');
  return `/docs${clean}/${query}${hash}`;
}

export function isExternalHref(href?: string): boolean {
  if (!href) return false;
  return href.startsWith('http://') || href.startsWith('https://') || href.startsWith('mailto:');
}

/**
 * Converts a content collection entry id (e.g. "en/index", "en/features/outline",
 * "zh/enhancements/site-extensions/index") to its canonical URL path.
 */
export function docIdToHref(id: string): string {
  const cleanId = id.replace(/\.mdx?$/i, '');
  const isZh = cleanId === 'zh' || cleanId.startsWith('zh/');
  const withoutLocale = cleanId.replace(/^(en|zh)\/?/, '').replace(/(^|\/)index$/, '');
  if (isZh) {
    return withoutLocale ? `/docs/zh/${withoutLocale}/` : '/docs/zh/';
  }
  return withoutLocale ? `/docs/${withoutLocale}/` : '/docs/';
}

/**
 * Returns the canonical slug segment under /docs/ (EN) or /docs/zh/ (ZH).
 * Root index returns undefined so Astro optional rest routes [...slug] match /docs/ and /docs/zh/.
 */
export function docIdToSlug(id: string): string | undefined {
  const cleanId = id
    .replace(/\.mdx?$/i, '')
    .replace(/^(en|zh)\/?/, '')
    .replace(/(^|\/)index$/, '');
  return cleanId || undefined;
}
