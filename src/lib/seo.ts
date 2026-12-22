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

export function buildLandingPageJsonLd(opts: {
  locale: 'en' | 'zh';
  path: string;
  crumbLabel: string;
  title: string;
  description: string;
  faqs: Array<{ question: string; answer: string }>;
}): Record<string, unknown>[] {
  const canonicalUrl = `${SITE_ORIGIN}${opts.path}`;
  const inLanguage = opts.locale === 'zh' ? 'zh-CN' : 'en';
  const schemas: Record<string, unknown>[] = [
    buildBreadcrumbJsonLd(opts.locale, [{ name: opts.crumbLabel, path: opts.path }]),
    {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: opts.title,
      description: opts.description,
      url: canonicalUrl,
      inLanguage,
      isPartOf: { '@id': `${SITE_ORIGIN}/#website` },
      about: { '@id': `${SITE_ORIGIN}/#software` },
    },
  ];

  if (opts.faqs.length > 0) {
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      inLanguage,
      mainEntity: opts.faqs.map((item) => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: item.answer,
        },
      })),
    });
  }

  return schemas;
}
