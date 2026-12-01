const SITE_ORIGIN = 'https://ophel.app';

export interface BreadcrumbCrumb {
  name: string;
  path: string;
}

/**
 * Builds a valid Schema.org `BreadcrumbList` JSON-LD object with absolute canonical URLs.
 */
export function buildBreadcrumbJsonLd(
  locale: 'en' | 'zh',
  crumbs: BreadcrumbCrumb[],
): Record<string, unknown> {
  const homeCrumb: BreadcrumbCrumb =
    locale === 'zh' ? { name: '首页', path: '/zh/' } : { name: 'Home', path: '/' };

  const allCrumbs = [homeCrumb, ...crumbs];
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: allCrumbs.map((crumb, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: crumb.name,
      item: `${SITE_ORIGIN}${crumb.path}`,
    })),
  };
}
