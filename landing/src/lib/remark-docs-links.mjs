// @ts-check
/**
 * Remark plugin that rewrites Mintlify root-relative internal doc links
 * (e.g. `/features/outline`, `/zh/panel-overview#...`, `/index#supported-platforms`)
 * to Astro `/docs/...` URLs during Markdown/MDX compilation.
 */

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

/** @param {string} rawHref */
function rewriteHref(rawHref) {
  if (typeof rawHref !== 'string') return rawHref;
  const href = rawHref.trim();
  if (
    !href ||
    href.startsWith('#') ||
    href.startsWith('http://') ||
    href.startsWith('https://') ||
    href.startsWith('mailto:') ||
    href.startsWith('tel:') ||
    !href.startsWith('/') ||
    STATIC_PREFIXES.some((prefix) => href.startsWith(prefix))
  ) {
    return rawHref;
  }

  const hashIdx = href.indexOf('#');
  const beforeHash = hashIdx >= 0 ? href.slice(0, hashIdx) : href;
  const hash = hashIdx >= 0 ? href.slice(hashIdx) : '';

  const queryIdx = beforeHash.indexOf('?');
  const rawPath = queryIdx >= 0 ? beforeHash.slice(0, queryIdx) : beforeHash;
  const query = queryIdx >= 0 ? beforeHash.slice(queryIdx) : '';

  const trimmedPath = rawPath.replace(/\/+$/, '') || '/';

  if (trimmedPath === '/changelog' || trimmedPath === '/docs/changelog') {
    return `/changelog/${query}${hash}`;
  }
  if (trimmedPath === '/zh/changelog' || trimmedPath === '/docs/zh/changelog') {
    return `/zh/changelog/${query}${hash}`;
  }
  if (LANDING_ROUTES.has(trimmedPath)) {
    return `${trimmedPath}/${query}${hash}`;
  }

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

  if (trimmedPath === '/' || trimmedPath === '/index') {
    return `/docs/${query}${hash}`;
  }
  if (trimmedPath === '/zh' || trimmedPath === '/zh/index') {
    return `/docs/zh/${query}${hash}`;
  }

  const clean = trimmedPath.replace(/\/index$/, '');
  return `/docs${clean}/${query}${hash}`;
}

/** @param {any} node */
function visit(node) {
  if (!node || typeof node !== 'object') return;
  if ((node.type === 'link' || node.type === 'definition') && typeof node.url === 'string') {
    node.url = rewriteHref(node.url);
  }
  if (Array.isArray(node.children)) {
    for (const child of node.children) {
      visit(child);
    }
  }
}

export function remarkDocsLinks() {
  return (/** @type {any} */ tree) => {
    visit(tree);
  };
}
