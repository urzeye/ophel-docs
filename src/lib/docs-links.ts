export { normalizeDocsHref } from './docs-href.mjs';

export function isExternalHref(href?: string): boolean {
  if (!href) return false;
  const trimmed = href.trim();
  return (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('//') ||
    trimmed.startsWith('mailto:') ||
    trimmed.startsWith('tel:')
  );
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
