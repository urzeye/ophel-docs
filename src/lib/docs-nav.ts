import type { CollectionEntry } from 'astro:content';
import { docIdToHref } from './docs-links';

export type DocsLocale = 'en' | 'zh';

export interface NavPageSpec {
  type: 'page';
  /** Content collection id without extension, e.g. "en/features/outline" */
  id: string;
}

export interface NavGroupSpec {
  type: 'group';
  label: string;
  icon?: string;
  /** Optional clickable landing page for this group (e.g. Chat Management -> features/conversations) */
  rootId?: string;
  expanded?: boolean;
  items: NavItemSpec[];
}

export type NavItemSpec = NavPageSpec | NavGroupSpec;

export interface ResolvedNavPage {
  type: 'page';
  id: string;
  title: string;
  href: string;
  icon?: string;
}

export interface ResolvedNavGroup {
  type: 'group';
  label: string;
  icon?: string;
  root?: ResolvedNavPage;
  expanded: boolean;
  items: ResolvedNavItem[];
}

export type ResolvedNavItem = ResolvedNavPage | ResolvedNavGroup;

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export interface PrevNextLinks {
  prev?: { title: string; href: string };
  next?: { title: string; href: string };
}

const p = (id: string): NavPageSpec => ({ type: 'page', id });

export const DOCS_NAV_TREE: Record<DocsLocale, NavGroupSpec[]> = {
  en: [
    {
      type: 'group',
      label: 'Get Started',
      icon: 'rocket',
      expanded: true,
      items: [p('en/index'), p('en/installation'), p('en/panel-overview')],
    },
    {
      type: 'group',
      label: 'Core Features',
      icon: 'star',
      expanded: true,
      items: [
        p('en/features/outline'),
        {
          type: 'group',
          label: 'Chat Management',
          icon: 'folder-open',
          rootId: 'en/features/conversations',
          expanded: true,
          items: [p('en/features/export')],
        },
        p('en/features/prompts'),
        p('en/features/global-search'),
      ],
    },
    {
      type: 'group',
      label: 'Enhancements',
      icon: 'sparkles',
      expanded: true,
      items: [
        p('en/enhancements/reading'),
        p('en/enhancements/content'),
        p('en/enhancements/tab-notifications'),
        {
          type: 'group',
          label: 'Site Packs',
          icon: '/images/icons/site-packs.svg',
          expanded: false,
          items: [
            p('en/enhancements/site-extensions/index'),
            p('en/enhancements/site-extensions/installation'),
            p('en/enhancements/site-extensions/faq'),
            {
              type: 'group',
              label: 'For Pack Authors',
              icon: 'code',
              expanded: false,
              items: [
                p('en/enhancements/site-extensions/capabilities'),
                p('en/enhancements/site-extensions/authoring'),
              ],
            },
          ],
        },
      ],
    },
    {
      type: 'group',
      label: 'Customization',
      icon: '/images/icons/appearance.svg',
      expanded: true,
      items: [
        p('en/customization/appearance'),
        p('en/customization/layout'),
        p('en/customization/site-settings'),
        p('en/customization/shortcuts'),
      ],
    },
    {
      type: 'group',
      label: 'Data & Privacy',
      icon: 'shield',
      expanded: true,
      items: [
        p('en/data/backup-sync'),
        p('en/data/webdav'),
        p('en/data/privacy'),
        p('en/data/permissions'),
      ],
    },
    {
      type: 'group',
      label: 'Help',
      icon: 'circle-question',
      expanded: true,
      items: [p('en/faq'), p('en/troubleshooting')],
    },
  ],
  zh: [
    {
      type: 'group',
      label: '快速开始',
      icon: 'rocket',
      expanded: true,
      items: [p('zh/index'), p('zh/installation'), p('zh/panel-overview')],
    },
    {
      type: 'group',
      label: '核心功能',
      icon: 'star',
      expanded: true,
      items: [
        p('zh/features/outline'),
        {
          type: 'group',
          label: '对话管理',
          icon: 'folder-open',
          rootId: 'zh/features/conversations',
          expanded: true,
          items: [p('zh/features/export')],
        },
        p('zh/features/prompts'),
        p('zh/features/global-search'),
      ],
    },
    {
      type: 'group',
      label: '体验增强',
      icon: 'sparkles',
      expanded: true,
      items: [
        p('zh/enhancements/reading'),
        p('zh/enhancements/content'),
        p('zh/enhancements/tab-notifications'),
        {
          type: 'group',
          label: '适配中心',
          icon: '/images/icons/site-packs.svg',
          expanded: false,
          items: [
            p('zh/enhancements/site-extensions/index'),
            p('zh/enhancements/site-extensions/installation'),
            p('zh/enhancements/site-extensions/faq'),
            {
              type: 'group',
              label: '适配包编写与参考',
              icon: 'code',
              expanded: false,
              items: [
                p('zh/enhancements/site-extensions/capabilities'),
                p('zh/enhancements/site-extensions/authoring'),
              ],
            },
          ],
        },
      ],
    },
    {
      type: 'group',
      label: '个性化与站点设置',
      icon: '/images/icons/appearance.svg',
      expanded: true,
      items: [
        p('zh/customization/appearance'),
        p('zh/customization/layout'),
        p('zh/customization/site-settings'),
        p('zh/customization/shortcuts'),
      ],
    },
    {
      type: 'group',
      label: '数据与隐私',
      icon: 'shield',
      expanded: true,
      items: [
        p('zh/data/backup-sync'),
        p('zh/data/webdav'),
        p('zh/data/privacy'),
        p('zh/data/permissions'),
      ],
    },
    {
      type: 'group',
      label: '帮助',
      icon: 'circle-question',
      expanded: true,
      items: [p('zh/faq'), p('zh/troubleshooting')],
    },
  ],
};

function normalizeCollectionId(id: string): string {
  return id.replace(/\.mdx?$/i, '');
}

export function resolveDocsNav(
  locale: DocsLocale,
  entries: CollectionEntry<'docs'>[],
): ResolvedNavGroup[] {
  const entryMap = new Map<string, CollectionEntry<'docs'>>();
  for (const entry of entries) {
    const clean = normalizeCollectionId(entry.id);
    entryMap.set(clean, entry);
    // Astro 6 glob loader strips trailing `/index` from ids (e.g. `en/index.mdx` -> `en`,
    // `en/enhancements/site-extensions/index.mdx` -> `en/enhancements/site-extensions`).
    // Index both forms so lookups by either id succeed reliably.
    entryMap.set(`${clean}/index`, entry);
  }

  const resolvePage = (id: string): ResolvedNavPage => {
    const entry = entryMap.get(id);
    return {
      type: 'page',
      id,
      title: entry?.data.sidebarTitle || entry?.data.title || id,
      href: docIdToHref(id),
      icon: entry?.data.icon,
    };
  };

  const resolveItem = (spec: NavItemSpec): ResolvedNavItem => {
    if (spec.type === 'page') {
      return resolvePage(spec.id);
    }
    return {
      type: 'group',
      label: spec.label,
      icon: spec.icon,
      root: spec.rootId ? resolvePage(spec.rootId) : undefined,
      expanded: spec.expanded ?? true,
      items: spec.items.map(resolveItem),
    };
  };

  return DOCS_NAV_TREE[locale].map((group) => resolveItem(group) as ResolvedNavGroup);
}

export function flattenNavPages(groups: ResolvedNavGroup[]): ResolvedNavPage[] {
  const result: ResolvedNavPage[] = [];
  const walk = (item: ResolvedNavItem) => {
    if (item.type === 'page') {
      result.push(item);
      return;
    }
    if (item.root) {
      result.push(item.root);
    }
    for (const child of item.items) {
      walk(child);
    }
  };
  for (const group of groups) {
    walk(group);
  }
  return result;
}

export function getPrevNextLinks(groups: ResolvedNavGroup[], currentHref: string): PrevNextLinks {
  const pages = flattenNavPages(groups);
  const idx = pages.findIndex((item) => item.href === currentHref);
  if (idx === -1) return {};
  const prev = idx > 0 ? { title: pages[idx - 1].title, href: pages[idx - 1].href } : undefined;
  const next =
    idx < pages.length - 1 ? { title: pages[idx + 1].title, href: pages[idx + 1].href } : undefined;
  return { prev, next };
}

export function getBreadcrumbs(groups: ResolvedNavGroup[], currentHref: string): BreadcrumbItem[] {
  const search = (item: ResolvedNavItem, trail: BreadcrumbItem[]): BreadcrumbItem[] | null => {
    if (item.type === 'page') {
      return item.href === currentHref ? trail : null;
    }
    if (item.root && item.root.href === currentHref) {
      return trail;
    }
    const nextTrail = [...trail, { label: item.label, href: item.root?.href }];
    for (const child of item.items) {
      const found = search(child, nextTrail);
      if (found) return found;
    }
    return null;
  };

  for (const group of groups) {
    const found = search(group, []);
    if (found) return found;
  }
  return [];
}

export function groupContainsHref(group: ResolvedNavGroup, currentHref: string): boolean {
  if (group.root?.href === currentHref) return true;
  for (const item of group.items) {
    if (item.type === 'page' && item.href === currentHref) return true;
    if (item.type === 'group' && groupContainsHref(item, currentHref)) return true;
  }
  return false;
}
