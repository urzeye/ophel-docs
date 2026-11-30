// @ts-check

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
 * - Leaves external URLs, protocol-relative URLs, fragment-only links, and static asset paths untouched.
 * - Preserves landing-page routes (e.g. /changelog/, /download/).
 * - Rewrites legacy Mintlify root-relative doc paths (e.g. /features/outline, /zh/panel-overview)
 *   to /docs/... with trailing slashes and preserved query/hash fragments.
 *
 * @param {string} rawHref
 * @returns {string}
 */
export function normalizeDocsHref(rawHref) {
  if (typeof rawHref !== 'string' || !rawHref) return rawHref;
  const href = rawHref.trim();
  if (
    !href ||
    href.startsWith('#') ||
    href.startsWith('//') ||
    href.startsWith('http://') ||
    href.startsWith('https://') ||
    href.startsWith('mailto:') ||
    href.startsWith('tel:') ||
    !href.startsWith('/') ||
    STATIC_PREFIXES.some((prefix) => href.startsWith(prefix))
  ) {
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
