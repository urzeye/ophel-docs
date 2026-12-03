import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  Check,
  Info,
  Link2,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import type {
  ChangelogBlock,
  ChangelogCategory,
  ChangelogRelease,
  ChangelogSection,
} from '../lib/changelog';

interface ChangelogViewProps {
  releases: ChangelogRelease[];
  locale: 'en' | 'zh';
  totalCount?: number;
  allSeries?: string[];
  releasesUrl?: string;
}

type CategoryFilter = 'all' | 'added' | 'improved' | 'fixed';

const INITIAL_PAGE_SIZE = 15;
const LOAD_MORE_STEP = 20;

const changelogArchiveCache = new Map<string, ChangelogRelease[]>();
const changelogArchivePromiseCache = new Map<string, Promise<ChangelogRelease[] | null>>();

function fetchChangelogArchive(url: string): Promise<ChangelogRelease[] | null> {
  const cached = changelogArchiveCache.get(url);
  if (cached) return Promise.resolve(cached);
  const inflight = changelogArchivePromiseCache.get(url);
  if (inflight) return inflight;

  const p = fetch(url)
    .then((res) => (res.ok ? (res.json() as Promise<ChangelogRelease[]>) : null))
    .then((data) => {
      if (Array.isArray(data) && data.length > 0) {
        changelogArchiveCache.set(url, data);
        return data;
      }
      return null;
    })
    .catch(() => null)
    .finally(() => {
      if (!changelogArchiveCache.has(url)) changelogArchivePromiseCache.delete(url);
    });

  changelogArchivePromiseCache.set(url, p);
  return p;
}

function htmlToPlainLower(html: string): string {
  return html
    .replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .toLowerCase();
}

const COPY = {
  zh: {
    title: '更新日志',
    lede: 'Ophel Atlas 每个版本的新增、优化与修复，最新在前。',
    releaseSummary: (total: number, latest: string) => `共 ${total} 个版本 · 当前最新 v${latest}`,
    githubReleases: 'GitHub Releases',
    githubSource: '查看源码',
    sourceHref: 'https://github.com/urzeye/ophel/blob/main/CHANGELOG.zh-CN.md',
    downloadHref: '/zh/download/',
    allSeries: '全部',
    categories: [
      { id: 'all' as const, label: '全部类型' },
      { id: 'added' as const, label: '新增' },
      { id: 'improved' as const, label: '优化' },
      { id: 'fixed' as const, label: '修复' },
    ],
    searchPlaceholder: '搜索功能、站点或 #编号',
    searchAria: '搜索更新日志',
    clearSearch: '清除搜索',
    latestBadge: '最新',
    minorBadge: '次版本',
    initialBadge: '首个版本',
    copyAnchor: (v: string) => `复制 v${v} 链接`,
    copiedAnchor: '已复制',
    copiedAnnouncement: (v: string) => `已复制 v${v} 的页面链接`,
    paginationProgress: (shown: number, total: number) => `已显示最新 ${shown} / ${total} 个版本`,
    countAdded: (n: number) => `${n} 新增`,
    countImproved: (n: number) => `${n} 优化`,
    countFixed: (n: number) => `${n} 修复`,
    countBreaking: (n: number) => `${n} 破坏性变更`,
    downloadLatest: (v: string) => `下载 v${v}`,
    releaseLink: 'GitHub Release',
    thanksLabel: '感谢贡献者',
    thanksAria: '本版本贡献者',
    filterStatus: (relCount: number, itemCount: number) =>
      `筛选结果：${relCount} 个版本，共 ${itemCount} 项记录`,
    resetFilters: '重置筛选',
    emptyTitle: (q: string) =>
      q ? `没有找到包含「${q}」的更新记录` : '当前筛选条件下没有匹配的记录',
    emptyHint: '试试切换版本系列，或搜索常见站点与功能关键词：',
    suggestions: ['DeepSeek', 'ChatGPT', 'WebDAV', 'Safari', '大纲', '导出'],
    loadMore: (remaining: number) => `加载更多历史版本（还剩 ${remaining} 个）`,
    loadingMore: '正在加载历史版本…',
    archiveError: '历史版本归档加载失败，当前仅显示近期版本。',
    retryLoad: '重试加载',
    showAll: '展开全部',
    allLoaded: (total: number) => `已展示全部 ${total} 个历史版本`,
    backToTop: '返回顶部',
  },
  en: {
    title: 'Changelog',
    lede: 'Every new feature, refinement, and platform fix in Ophel Atlas, newest first.',
    releaseSummary: (total: number, latest: string) => `${total} releases · Latest v${latest}`,
    githubReleases: 'GitHub Releases',
    githubSource: 'Source',
    sourceHref: 'https://github.com/urzeye/ophel/blob/main/CHANGELOG.md',
    downloadHref: '/download/',
    allSeries: 'All',
    categories: [
      { id: 'all' as const, label: 'All types' },
      { id: 'added' as const, label: 'Features' },
      { id: 'improved' as const, label: 'Improvements' },
      { id: 'fixed' as const, label: 'Fixes' },
    ],
    searchPlaceholder: 'Search changes, sites, #id',
    searchAria: 'Search changelog',
    clearSearch: 'Clear search',
    latestBadge: 'Latest',
    minorBadge: 'Minor',
    initialBadge: 'Initial',
    copyAnchor: (v: string) => `Copy link to v${v}`,
    copiedAnchor: 'Copied',
    copiedAnnouncement: (v: string) => `Copied link to v${v}`,
    paginationProgress: (shown: number, total: number) => `Showing ${shown} of ${total} releases`,
    countAdded: (n: number) => `${n} new`,
    countImproved: (n: number) => `${n} improved`,
    countFixed: (n: number) => `${n} fixed`,
    countBreaking: (n: number) => `${n} breaking`,
    downloadLatest: (v: string) => `Download v${v}`,
    releaseLink: 'GitHub Release',
    thanksLabel: 'Thanks to contributors',
    thanksAria: 'Release contributors',
    filterStatus: (relCount: number, itemCount: number) =>
      `Showing ${relCount} ${relCount === 1 ? 'release' : 'releases'} · ${itemCount} ${itemCount === 1 ? 'change' : 'changes'}`,
    resetFilters: 'Reset filters',
    emptyTitle: (q: string) =>
      q ? `No release notes matching "${q}"` : 'No releases match the current filters',
    emptyHint: 'Try another release series or search a feature or AI platform:',
    suggestions: ['DeepSeek', 'ChatGPT', 'WebDAV', 'Safari', 'Outline', 'Export'],
    loadMore: (remaining: number) => `Load older releases (${remaining} remaining)`,
    loadingMore: 'Loading older releases…',
    archiveError: 'Could not load older releases — showing recent versions only.',
    retryLoad: 'Retry',
    showAll: 'Show all',
    allLoaded: (total: number) => `Showing all ${total} releases`,
    backToTop: 'Back to top',
  },
} as const;

function SectionIconSprite() {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      style={{
        position: 'absolute',
        width: 0,
        height: 0,
        overflow: 'hidden',
        pointerEvents: 'none',
      }}
    >
      <defs>
        <symbol id="cl-icon-added" viewBox="0 0 1024 1024">
          <path
            fill="currentColor"
            d="M1008 29.184l-2.56-10.496-10.624-2.688c-178.688-47.104-454.784 0-689.92 273.536-110.336-2.56-199.68 36.736-289.152 125.824L0 430.976l216.832 145.28c-28.8 52.352-11.776 129.664 43.52 184.576 55.04 55.04 132.608 72.064 183.808 44.544L590.08 1024l15.744-15.744c92.032-91.52 131.456-180.48 127.616-291.84C1006.72 480.64 1055.36 207.232 1008 29.056z m-295.68 380.288a102.784 102.784 0 0 1-97.792-106.752 102.912 102.912 0 0 1 106.752-97.792c56.32 2.176 100.096 50.56 97.792 106.752a102.912 102.912 0 0 1-106.752 97.792zM68.608 850.816C26.24 893.312 0 1024 0 1024s125.824-21.248 173.184-68.608c35.968-35.84 42.496-88.32 13.056-117.76-29.44-29.44-81.664-22.784-117.632 13.184z"
          />
        </symbol>
        <symbol id="cl-icon-improved" viewBox="112 112 800 800">
          <path
            fill="currentColor"
            d="M252.885333 467.413333l156.586667-57.941333 57.941333-156.586667Q478.933333 221.866667 512 221.866667q33.066667 0 44.586667 31.018666l57.941333 156.586667 156.586667 57.941333q31.018667 11.52 31.018666 44.586667 0 33.066667-31.018666 44.586667l-156.586667 57.941333-57.941333 156.586667q-11.52 31.018667-44.586667 31.018666-33.066667 0-44.586667-31.018666l-57.941333-156.586667-156.586667-57.941333Q221.866667 545.066667 221.866667 512q0-33.066667 31.018666-44.586667z m194.986667 0.64L329.173333 512l133.418667 49.408L512 694.826667l49.408-133.418667L694.826667 512l-133.418667-49.408L512 329.173333l-49.408 133.418667-14.72 5.461333zM200.021333 200.021333l-20.650666 7.637334-12.586667 4.693333-35.285333 13.013333a5.376 5.376 0 0 0 0 10.069334l35.285333 13.056 12.586667 4.693333 20.650666 7.594667 7.637334 20.650666 4.693333 12.586667 13.013333 35.285333c1.706667 4.693333 8.32 4.693333 10.069334 0l13.056-35.285333 4.693333-12.586667 7.594667-20.650666 20.650666-7.637334 12.586667-4.693333 35.285333-13.013333a5.376 5.376 0 0 0 0-10.069334l-35.285333-13.056-12.586667-4.693333-20.650666-7.594667-7.637334-20.650666-17.706666-47.872a5.376 5.376 0 0 0-10.069334 0l-13.056 35.285333-4.693333 12.586667-7.594667 20.650666zM772.010667 771.754667l-20.608 7.637333-12.629334 4.693333-35.285333 13.013334a5.376 5.376 0 0 0 0 10.069333l35.285333 13.056 12.629334 4.650667 20.608 7.637333 7.68 20.608 4.650666 12.629333 13.056 35.285334c1.706667 4.693333 8.32 4.693333 10.026667 0l13.056-35.285334 4.693333-12.629333 7.594667-20.608 20.650667-7.637333 12.629333-4.693334 35.242667-13.013333a5.376 5.376 0 0 0 0-10.069333l-35.242667-13.056-12.629333-4.693334-20.650667-7.594666-7.637333-20.650667-17.706667-47.872a5.376 5.376 0 0 0-10.026667 0l-13.056 35.242667-4.693333 12.629333-7.637333 20.650667z"
          />
        </symbol>
        <symbol id="cl-icon-fixed" viewBox="0 0 1024 1024">
          <path
            fill="currentColor"
            d="M502.530325 671.835064l293.559931-294.327742 67.823349-19.195288 113.636103-153.5623-75.501465-76.78115-153.5623 113.892039-16.635916 70.638658-318.385836 321.201146-10.237487-9.98155a46.836502 46.836502 0 0 0-60.401172 6.398429L98.1496 875.305113a40.69401 40.69401 0 0 0-3.071246 55.794302l81.643957 81.899894a44.533067 44.533067 0 0 0 58.609611 0L480.263791 767.811502a48.116187 48.116187 0 0 0 6.142492-61.168983l-7.422178-7.422178 22.778408-27.385277M632.034532 639.842919l14.332481 14.588418c25.593717 25.593717 17.659665 73.709904-3.071246 104.422364l217.034718 217.034718a41.461821 41.461821 0 0 0 29.688711 12.540922 42.229633 42.229633 0 0 0 29.944649-12.540922l79.852396-79.852396a42.741507 42.741507 0 0 0 0-59.889297L713.422551 550.26491 676.055724 588.655485l-44.021192 51.187434z m226.504393 191.952875a44.789004 44.789004 0 0 1 32.248083-12.796858 46.06869 46.06869 0 1 1 0 91.881443 45.812753 45.812753 0 0 1-32.248083-78.316773zM449.295394 460.686901l19.707162 19.707162 87.018637-87.274574-76.78115-76.78115a240.069063 240.069063 0 0 0-55.794303-246.979367 242.372498 242.372498 0 0 0-261.055911-51.187433l125.66515 125.921086a91.881443 91.881443 0 0 1-129.504207 130.016081L32.629685 148.18762a243.652183 243.652183 0 0 0 51.187434 262.847471 238.789377 238.789377 0 0 0 261.567785 51.187433c30.71246-20.219036 76.78115-27.12934 102.374867-1.79156z"
          />
        </symbol>
      </defs>
    </svg>
  );
}

function SectionIcon({ category }: { category: ChangelogCategory }) {
  switch (category) {
    case 'added':
      return (
        <svg
          viewBox="0 0 1024 1024"
          className="h-3.5 w-3.5 shrink-0 text-[color:var(--accent-vivid)]"
          aria-hidden="true"
        >
          <use href="#cl-icon-added" />
        </svg>
      );
    case 'improved':
      return (
        <svg
          viewBox="112 112 800 800"
          className="h-[15px] w-[15px] shrink-0 text-[color:var(--tag-violet)]"
          aria-hidden="true"
        >
          <use href="#cl-icon-improved" />
        </svg>
      );
    case 'fixed':
      return (
        <svg
          viewBox="0 0 1024 1024"
          className="h-3.5 w-3.5 shrink-0 text-[color:var(--tag-blue)]"
          aria-hidden="true"
        >
          <use href="#cl-icon-fixed" />
        </svg>
      );
    case 'breaking':
      return (
        <AlertTriangle
          className="h-3.5 w-3.5 shrink-0 text-[color:var(--danger)]"
          aria-hidden="true"
        />
      );
    case 'note':
      return <Info className="h-3.5 w-3.5 shrink-0 text-[color:var(--muted)]" aria-hidden="true" />;
    default:
      return (
        <Sparkles className="h-3.5 w-3.5 shrink-0 text-[color:var(--faint)]" aria-hidden="true" />
      );
  }
}

function buildCountPills(rel: ChangelogRelease, ui: (typeof COPY)[keyof typeof COPY]): string[] {
  const items: string[] = [];
  if (rel.counts.breaking > 0) items.push(ui.countBreaking(rel.counts.breaking));
  if (rel.counts.added > 0) items.push(ui.countAdded(rel.counts.added));
  if (rel.counts.improved > 0) items.push(ui.countImproved(rel.counts.improved));
  if (rel.counts.fixed > 0) items.push(ui.countFixed(rel.counts.fixed));
  return items;
}

function highlightHtmlMatches(html: string, query: string): string {
  const q = query.trim();
  if (!q) return html;
  const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp(`(${escaped})`, 'gi');
  // Split by HTML tags so we never mutate tag names, attributes, or URLs
  return html
    .split(/(<[^>]+>)/g)
    .map((part) =>
      part.startsWith('<') ? part : part.replace(re, '<mark class="cl-mark">$1</mark>'),
    )
    .join('');
}

function filterReleaseSections(
  rel: ChangelogRelease,
  category: CategoryFilter,
  queryLower: string,
): ChangelogSection[] {
  const versionMatched =
    queryLower.length > 0 &&
    (rel.version.toLowerCase().includes(queryLower) || rel.id.toLowerCase().includes(queryLower));

  const out: ChangelogSection[] = [];

  for (const sec of rel.sections) {
    if (category !== 'all' && sec.category !== category) continue;

    if (!queryLower || versionMatched || sec.title.toLowerCase().includes(queryLower)) {
      out.push(sec);
      continue;
    }

    // Filter individual blocks/bullets matching the search query
    const filteredBlocks: ChangelogBlock[] = [];
    let matchedCount = 0;

    for (const blk of sec.blocks) {
      if (blk.type === 'list') {
        const matchedItems = blk.items.filter((item) => {
          if (htmlToPlainLower(item.html).includes(queryLower)) return true;
          return Boolean(item.children?.some((c) => htmlToPlainLower(c.html).includes(queryLower)));
        });
        if (matchedItems.length > 0) {
          filteredBlocks.push({ type: 'list', items: matchedItems });
          matchedCount += matchedItems.length;
        }
      } else if (blk.type === 'paragraph' || blk.type === 'blockquote') {
        if (htmlToPlainLower(blk.html).includes(queryLower)) {
          filteredBlocks.push(blk);
          matchedCount += 1;
        }
      } else if (blk.type === 'notice') {
        if (`${blk.label.toLowerCase()} ${htmlToPlainLower(blk.html)}`.includes(queryLower)) {
          filteredBlocks.push(blk);
          matchedCount += 1;
        }
      } else if (blk.type === 'subheading') {
        if (blk.text.toLowerCase().includes(queryLower)) {
          filteredBlocks.push(blk);
        }
      }
    }

    if (filteredBlocks.length > 0) {
      out.push({ ...sec, blocks: filteredBlocks, itemCount: matchedCount || sec.itemCount });
    }
  }

  return out;
}

export function ChangelogView({
  releases: initialReleases,
  locale,
  totalCount,
  allSeries,
  releasesUrl,
}: ChangelogViewProps) {
  const ui = COPY[locale];
  const [releases, setReleases] = useState<ChangelogRelease[]>(initialReleases);
  const [hasFullArchive, setHasFullArchive] = useState<boolean>(
    !releasesUrl || initialReleases.length >= (totalCount ?? initialReleases.length),
  );
  const [isLoadingArchive, setIsLoadingArchive] = useState(false);
  const [archiveLoadFailed, setArchiveLoadFailed] = useState(false);

  const effectiveTotal = Math.max(releases.length, totalCount ?? releases.length);
  const latestVersion = releases[0]?.version ?? '';

  const seriesList = useMemo(() => {
    if (allSeries && allSeries.length > 0) return allSeries;
    const seen = new Set<string>();
    const list: string[] = [];
    for (const r of releases) {
      if (!seen.has(r.series)) {
        seen.add(r.series);
        list.push(r.series);
      }
    }
    return list;
  }, [allSeries, releases]);

  const [selectedSeries, setSelectedSeries] = useState<string>('all');
  const [selectedCategory, setSelectedCategory] = useState<CategoryFilter>('all');
  const [query, setQuery] = useState('');
  const [visibleLimit, setVisibleLimit] = useState(INITIAL_PAGE_SIZE);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [highlightedId, setHighlightedId] = useState<string | null>(null);
  const [pendingHashTarget, setPendingHashTarget] = useState<{
    id: string;
    instant: boolean;
  } | null>(null);
  const [showBackTop, setShowBackTop] = useState(false);

  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const copyTimerRef = useRef<number | null>(null);
  const highlightTimerRef = useRef<number | null>(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const ensureFullArchive = useCallback(async (): Promise<ChangelogRelease[]> => {
    if (hasFullArchive || !releasesUrl) return releases;
    const cached = changelogArchiveCache.get(releasesUrl);
    if (cached) {
      setReleases(cached);
      setHasFullArchive(true);
      setArchiveLoadFailed(false);
      return cached;
    }
    setIsLoadingArchive(true);
    setArchiveLoadFailed(false);
    const data = await fetchChangelogArchive(releasesUrl);
    if (mountedRef.current) {
      setIsLoadingArchive(false);
      if (data) {
        setReleases(data);
        setHasFullArchive(true);
        setArchiveLoadFailed(false);
        return data;
      }
      setArchiveLoadFailed(true);
    }
    return releases;
  }, [hasFullArchive, releases, releasesUrl]);

  const preloadFullArchive = useCallback(() => {
    if (!hasFullArchive && releasesUrl) {
      void fetchChangelogArchive(releasesUrl);
    }
  }, [hasFullArchive, releasesUrl]);

  const queryLower = query.trim().toLowerCase();
  const isFiltered =
    selectedSeries !== 'all' || selectedCategory !== 'all' || queryLower.length > 0;

  // Automatically fetch full release archive whenever any filter/search is active
  useEffect(() => {
    if (isFiltered && !hasFullArchive && !archiveLoadFailed) {
      void ensureFullArchive();
    }
  }, [isFiltered, hasFullArchive, archiveLoadFailed, ensureFullArchive]);

  // Filtered releases with per-release filtered sections
  const filteredReleases = useMemo(() => {
    const result: { release: ChangelogRelease; sections: ChangelogSection[] }[] = [];
    for (const rel of releases) {
      if (selectedSeries !== 'all' && rel.series !== selectedSeries) continue;
      if (queryLower && !rel.searchText.includes(queryLower)) continue;
      const sections = filterReleaseSections(rel, selectedCategory, queryLower);
      if (sections.length > 0) {
        result.push({ release: rel, sections });
      }
    }
    return result;
  }, [releases, selectedSeries, selectedCategory, queryLower]);

  const totalMatchedItems = useMemo(
    () =>
      filteredReleases.reduce(
        (sum, entry) => sum + entry.sections.reduce((s, sec) => s + sec.itemCount, 0),
        0,
      ),
    [filteredReleases],
  );

  // When filtering/searching, show all matching results; otherwise paginate cleanly
  const displayedReleases = isFiltered ? filteredReleases : filteredReleases.slice(0, visibleLimit);
  const remainingCount = isFiltered ? 0 : Math.max(0, effectiveTotal - displayedReleases.length);

  // Press "/" to focus search input, Escape to clear/blur
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === '/' && !e.metaKey && !e.ctrlKey && !e.altKey) {
        const tag = (document.activeElement?.tagName ?? '').toLowerCase();
        if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Show back-to-top button once scrolled past first ~2 screens
  useEffect(() => {
    const onScroll = () => setShowBackTop(window.scrollY > 900);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Support deep links like /zh/changelog/#v1.1.0 even if filtered or past initial pagination limit
  useEffect(() => {
    const handleHash = async (isInitial: boolean) => {
      const hash = window.location.hash.replace(/^#/, '');
      if (!hash) return;
      let list = releases;
      let idx = list.findIndex((r) => r.id.toLowerCase() === hash.toLowerCase());
      if (idx === -1 && !hasFullArchive) {
        list = await ensureFullArchive();
        if (!mountedRef.current) return;
        idx = list.findIndex((r) => r.id.toLowerCase() === hash.toLowerCase());
      }
      if (idx === -1) return;
      const targetId = list[idx].id;
      setSelectedSeries('all');
      setSelectedCategory('all');
      setQuery('');
      setVisibleLimit((cur) => (idx >= cur ? idx + 5 : cur));
      setHighlightedId(targetId);
      const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      setPendingHashTarget({
        id: targetId,
        instant: isInitial || idx > 3 || Boolean(reduceMotion),
      });
    };

    const onHashChange = () => {
      void handleHash(false);
    };
    void handleHash(true);
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [releases, hasFullArchive, ensureFullArchive]);

  // Execute scroll only after React commits any expanded pagination / cleared filters
  useEffect(() => {
    if (!pendingHashTarget) return;
    const el = document.getElementById(pendingHashTarget.id);
    if (!el) return;

    const { id, instant } = pendingHashTarget;
    el.scrollIntoView({
      behavior: instant ? ('instant' as ScrollBehavior) : 'smooth',
      block: 'start',
    });
    setPendingHashTarget(null);

    if (highlightTimerRef.current) window.clearTimeout(highlightTimerRef.current);
    highlightTimerRef.current = window.setTimeout(
      () => setHighlightedId((cur) => (cur === id ? null : cur)),
      2200,
    );
  }, [pendingHashTarget, visibleLimit, selectedSeries, selectedCategory, query, releases]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
      if (highlightTimerRef.current) window.clearTimeout(highlightTimerRef.current);
    };
  }, []);

  const handleLoadMore = async () => {
    const nextLimit = visibleLimit + LOAD_MORE_STEP;
    if (!hasFullArchive) {
      await ensureFullArchive();
    }
    setVisibleLimit(nextLimit);
  };

  const handleShowAll = async () => {
    const list = hasFullArchive ? releases : await ensureFullArchive();
    setVisibleLimit(Math.max(list.length, effectiveTotal));
  };

  const handleCopyVersionLink = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    const url = `${window.location.origin}${window.location.pathname}#${id}`;
    window.history.replaceState(null, '', `#${id}`);
    navigator.clipboard?.writeText(url).catch(() => {});
    setCopiedId(id);
    if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => setCopiedId(null), 1800);
  };

  const resetAllFilters = () => {
    setSelectedSeries('all');
    setSelectedCategory('all');
    setQuery('');
  };

  return (
    <div className="cl-wrap">
      <SectionIconSprite />
      {/* Centered Editorial Masthead */}
      <header className="cl-masthead">
        <h1 className="op-h1">{ui.title}</h1>
        <p className="op-lede mt-4">
          {locale === 'zh' && ui.lede.includes('，')
            ? ui.lede.split('，').map((part, idx, arr) => (
                <span key={idx} className="inline-block">
                  {part}
                  {idx < arr.length - 1 ? '，' : ''}
                </span>
              ))
            : ui.lede}
        </p>

        <div className="mt-5 flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 text-[13px] text-[color:var(--faint)] tabular-nums">
          <span>{ui.releaseSummary(effectiveTotal, latestVersion)}</span>
          <span className="hidden sm:inline" aria-hidden="true">
            ·
          </span>
          <span className="inline-flex items-center gap-3">
            <a
              href="https://github.com/urzeye/ophel/releases"
              target="_blank"
              rel="noopener noreferrer"
              className="cl-masthead-link group"
            >
              <span>{ui.githubReleases}</span>
              <ArrowUpRight className="cl-ext-arrow h-3.5 w-3.5 opacity-70" aria-hidden="true" />
            </a>
            <span aria-hidden="true">·</span>
            <a
              href={ui.sourceHref}
              target="_blank"
              rel="noopener noreferrer"
              className="cl-masthead-link group"
            >
              <span>{ui.githubSource}</span>
              <ArrowUpRight className="cl-ext-arrow h-3.5 w-3.5 opacity-70" aria-hidden="true" />
            </a>
          </span>
        </div>
      </header>

      {/* Quiet Inline Filter & Wayfinding Bar */}
      <div
        className="cl-toolbar"
        role="search"
        aria-label={ui.searchAria}
        onMouseEnter={preloadFullArchive}
        onFocus={preloadFullArchive}
      >
        <div className="cl-toolbar-filters">
          {/* Left: Series segmented switcher */}
          <div
            className="flex min-w-0 flex-nowrap items-center gap-1 overflow-x-auto no-scrollbar"
            role="group"
            aria-label={locale === 'zh' ? '按版本系列筛选' : 'Filter by release series'}
          >
            <button
              type="button"
              aria-pressed={selectedSeries === 'all'}
              onClick={() => setSelectedSeries('all')}
              className={`cl-tab ${selectedSeries === 'all' ? 'cl-tab--active' : ''}`}
            >
              {ui.allSeries}
            </button>
            {seriesList.map((series) => {
              const active = selectedSeries === series;
              return (
                <button
                  key={series}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setSelectedSeries(series);
                    if (!hasFullArchive) void ensureFullArchive();
                  }}
                  className={`cl-tab font-mono ${active ? 'cl-tab--active' : ''}`}
                >
                  v{series}
                </button>
              );
            })}
          </div>

          <span className="cl-toolbar-divider" aria-hidden="true" />

          {/* Middle/Right: Category filter chips */}
          <div
            className="flex flex-nowrap items-center gap-1 overflow-x-auto no-scrollbar"
            role="group"
            aria-label={locale === 'zh' ? '按变更类型筛选' : 'Filter by change type'}
          >
            {ui.categories.map((cat) => {
              const active = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setSelectedCategory(cat.id);
                    if (cat.id !== 'all' && !hasFullArchive) void ensureFullArchive();
                  }}
                  className={`cl-chip ${active ? 'cl-chip--active' : ''}`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Keyword search box */}
        <div className="cl-search-box">
          <Search className="h-3.5 w-3.5 shrink-0 text-[color:var(--faint)]" aria-hidden="true" />
          <input
            ref={searchInputRef}
            type="text"
            value={query}
            onChange={(e) => {
              const nextVal = e.target.value;
              setQuery(nextVal);
              if (nextVal.trim() && !hasFullArchive) void ensureFullArchive();
            }}
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                if (query) setQuery('');
                else e.currentTarget.blur();
              }
            }}
            placeholder={ui.searchPlaceholder}
            aria-label={ui.searchAria}
            className="w-full min-w-0 bg-transparent text-[16px] text-[color:var(--title)] outline-none placeholder:text-[color:var(--faint)] md:text-[13px]"
          />
          {query ? (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                searchInputRef.current?.focus();
              }}
              aria-label={ui.clearSearch}
              className="inline-flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-[6px] text-[color:var(--faint)] transition-colors hover:bg-[color:var(--wash)] hover:text-[color:var(--title)]"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          ) : (
            <kbd aria-hidden="true" className="cl-search-kbd">
              /
            </kbd>
          )}
        </div>
      </div>

      {/* Screen-reader live region for copy & filter feedback */}
      <div className="sr-only" role="status" aria-live="polite">
        {copiedId
          ? ui.copiedAnnouncement(copiedId.replace(/^v/, ''))
          : isFiltered
            ? ui.filterStatus(filteredReleases.length, totalMatchedItems)
            : ''}
      </div>

      {/* Archive Load Failure Recovery Banner */}
      {archiveLoadFailed && !hasFullArchive && (
        <div
          role="alert"
          className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-[10px] bg-[color:var(--bg-soft)] px-4 py-3 text-[13.5px] text-[color:var(--muted)] [box-shadow:inset_0_0_0_0.5px_var(--line-strong)]"
        >
          <span className="inline-flex items-center gap-2">
            <AlertTriangle
              className="h-4 w-4 shrink-0 text-[color:var(--danger)]"
              aria-hidden="true"
            />
            <span>{ui.archiveError}</span>
          </span>
          <button
            type="button"
            disabled={isLoadingArchive}
            onClick={() => void ensureFullArchive()}
            className="op-btn-secondary op-btn-sm shrink-0"
          >
            {isLoadingArchive ? ui.loadingMore : ui.retryLoad}
          </button>
        </div>
      )}

      {/* Active filter summary line */}
      {isFiltered && filteredReleases.length > 0 && (
        <div className="mb-8 flex flex-wrap items-center justify-between gap-2 text-[13px] text-[color:var(--faint)]">
          <span className="tabular-nums">
            {ui.filterStatus(filteredReleases.length, totalMatchedItems)}
          </span>
          <button
            type="button"
            onClick={resetAllFilters}
            className="cursor-pointer font-medium text-[color:var(--muted)] underline decoration-[color:var(--line-strong)] underline-offset-[4px] transition-colors hover:text-[color:var(--title)] hover:decoration-current"
          >
            {ui.resetFilters}
          </button>
        </div>
      )}

      {/* Empty Search / Filter State (wait if archive is still loading or about to load) */}
      {displayedReleases.length === 0 ? (
        isLoadingArchive || (isFiltered && !hasFullArchive && !archiveLoadFailed) ? (
          <div className="op-surface my-8 flex flex-col items-center px-6 py-14 text-center">
            <p className="m-0 text-[14px] text-[color:var(--muted)]">{ui.loadingMore}</p>
          </div>
        ) : (
          <div className="op-surface my-8 flex flex-col items-center px-6 py-14 text-center">
            <p className="m-0 text-[16px] font-semibold text-[color:var(--title)]">
              {ui.emptyTitle(query.trim())}
            </p>
            <p className="mt-2 mb-5 text-[14px] text-[color:var(--muted)]">{ui.emptyHint}</p>
            <div className="flex flex-wrap items-center justify-center gap-2">
              {ui.suggestions.map((kw) => (
                <button
                  key={kw}
                  type="button"
                  onClick={() => {
                    setSelectedSeries('all');
                    setSelectedCategory('all');
                    setQuery(kw);
                  }}
                  className="op-btn-secondary op-btn-sm"
                >
                  {kw}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={resetAllFilters}
              className="mt-6 cursor-pointer text-[13.5px] font-medium text-[color:var(--title)] underline decoration-[color:var(--line-strong)] underline-offset-4 transition-colors hover:decoration-current"
            >
              {ui.resetFilters}
            </button>
          </div>
        )
      ) : (
        /* 3-Column Sticky Editorial Timeline */
        <div className="cl-timeline">
          {displayedReleases.map(({ release: rel, sections }, idx) => {
            const countPills = buildCountPills(rel, ui);
            const isCopied = copiedId === rel.id;
            const isHighlighted = highlightedId === rel.id;
            const isLast = idx === displayedReleases.length - 1;

            return (
              <article
                key={rel.id}
                id={rel.id}
                data-latest={rel.isLatest ? 'true' : 'false'}
                data-highlight={isHighlighted ? 'true' : 'false'}
                className={`cl-release ${isLast ? 'cl-release--last' : ''}`}
              >
                {/* Column 1 (Desktop Sticky): Version + Badge + Truthful Change Counts */}
                <aside className="cl-when">
                  <div className="cl-when-sticky">
                    <a
                      href={`#${rel.id}`}
                      onClick={(e) => handleCopyVersionLink(e, rel.id)}
                      title={ui.copyAnchor(rel.version)}
                      className="cl-ver-link group"
                    >
                      <span>v{rel.version}</span>
                      {isCopied ? (
                        <>
                          <Check
                            className="h-3.5 w-3.5 shrink-0 text-[color:var(--ok)]"
                            aria-hidden="true"
                          />
                          <span className="cl-copy-pill">{ui.copiedAnchor}</span>
                        </>
                      ) : (
                        <Link2
                          className="h-3.5 w-3.5 shrink-0 opacity-0 transition-opacity group-hover:opacity-65 group-focus-visible:opacity-65"
                          aria-hidden="true"
                        />
                      )}
                    </a>

                    {(rel.date || rel.isLatest || rel.isMinor || rel.isInitial) && (
                      <div className="cl-meta-row">
                        {rel.date && (
                          <time dateTime={rel.date} className="cl-date">
                            {rel.date}
                          </time>
                        )}
                        {rel.isLatest && (
                          <span className="cl-badge cl-badge--latest">{ui.latestBadge}</span>
                        )}
                        {rel.isMinor && !rel.isLatest && (
                          <span className="cl-badge cl-badge--minor">{ui.minorBadge}</span>
                        )}
                        {rel.isInitial && (
                          <span className="cl-badge cl-badge--minor">{ui.initialBadge}</span>
                        )}
                      </div>
                    )}

                    {countPills.length > 0 && (
                      <div className="cl-counts" aria-label={countPills.join(', ')}>
                        {countPills.join(' · ')}
                      </div>
                    )}
                  </div>
                </aside>

                {/* Column 2: Continuous Vertical Timeline Rail & Dot */}
                <div className="cl-rail" aria-hidden="true">
                  <span
                    className={`cl-dot ${
                      rel.isLatest
                        ? 'cl-dot--latest'
                        : rel.isMinor || rel.isInitial
                          ? 'cl-dot--minor'
                          : ''
                    }`}
                  />
                </div>

                {/* Column 3: Calm Editorial Reading Column */}
                <div className="cl-body">
                  {/* Mobile inline release header */}
                  <div className="cl-mobile-head">
                    <div className="flex flex-wrap items-center gap-2">
                      <a
                        href={`#${rel.id}`}
                        onClick={(e) => handleCopyVersionLink(e, rel.id)}
                        className="cl-ver-link"
                      >
                        <span>v{rel.version}</span>
                        {isCopied && (
                          <>
                            <Check
                              className="h-3.5 w-3.5 shrink-0 text-[color:var(--ok)]"
                              aria-hidden="true"
                            />
                            <span className="cl-copy-pill">{ui.copiedAnchor}</span>
                          </>
                        )}
                      </a>
                      {rel.isLatest && (
                        <span className="cl-badge cl-badge--latest">{ui.latestBadge}</span>
                      )}
                      {rel.isMinor && !rel.isLatest && (
                        <span className="cl-badge cl-badge--minor">{ui.minorBadge}</span>
                      )}
                      {rel.isInitial && (
                        <span className="cl-badge cl-badge--minor">{ui.initialBadge}</span>
                      )}
                      {rel.date && (
                        <time dateTime={rel.date} className="cl-date">
                          {rel.date}
                        </time>
                      )}
                    </div>
                    {countPills.length > 0 && (
                      <div className="text-[12.5px] text-[color:var(--faint)] tabular-nums">
                        {countPills.join(' · ')}
                      </div>
                    )}
                  </div>

                  {/* Structured Category Sections */}
                  <div className="space-y-6">
                    {sections.map((sec, sIdx) => (
                      <section key={`${rel.id}-${sec.title}-${sIdx}`} className="cl-section">
                        {sec.title && (
                          <h2 className="cl-cat-head">
                            <SectionIcon category={sec.category} />
                            <span>{sec.title}</span>
                          </h2>
                        )}

                        {sec.blocks.map((blk, bIdx) => {
                          if (blk.type === 'subheading') {
                            return (
                              <h3
                                key={bIdx}
                                className="cl-subhead"
                                dangerouslySetInnerHTML={{
                                  __html: highlightHtmlMatches(blk.text, queryLower),
                                }}
                              />
                            );
                          }
                          if (blk.type === 'notice') {
                            return (
                              <div
                                key={bIdx}
                                className={`cl-notice cl-notice--${blk.tone}`}
                                role="note"
                              >
                                {blk.tone === 'warning' ? (
                                  <AlertTriangle className="cl-notice-icon" aria-hidden="true" />
                                ) : (
                                  <Info className="cl-notice-icon" aria-hidden="true" />
                                )}
                                <p className="m-0 min-w-0 flex-1">
                                  <span className="cl-notice-label">{blk.label} — </span>
                                  <span
                                    dangerouslySetInnerHTML={{
                                      __html: highlightHtmlMatches(blk.html, queryLower),
                                    }}
                                  />
                                </p>
                              </div>
                            );
                          }
                          if (blk.type === 'paragraph') {
                            return (
                              <p
                                key={bIdx}
                                className="cl-para"
                                dangerouslySetInnerHTML={{
                                  __html: highlightHtmlMatches(blk.html, queryLower),
                                }}
                              />
                            );
                          }
                          if (blk.type === 'blockquote') {
                            return (
                              <blockquote
                                key={bIdx}
                                className="cl-quote"
                                dangerouslySetInnerHTML={{
                                  __html: highlightHtmlMatches(blk.html, queryLower),
                                }}
                              />
                            );
                          }
                          if (blk.type === 'image') {
                            return (
                              <figure key={bIdx} className="my-4">
                                <img
                                  src={blk.src}
                                  alt={blk.alt}
                                  loading="lazy"
                                  decoding="async"
                                  className="max-w-full rounded-[12px] border border-[color:var(--line)]"
                                />
                              </figure>
                            );
                          }
                          return (
                            <ul key={bIdx} className="cl-list">
                              {blk.items.map((item, iIdx) => (
                                <li key={iIdx} className="cl-item">
                                  <span className="cl-bullet" aria-hidden="true" />
                                  <div className="min-w-0 flex-1">
                                    <span
                                      dangerouslySetInnerHTML={{
                                        __html: highlightHtmlMatches(item.html, queryLower),
                                      }}
                                    />
                                    {item.children && item.children.length > 0 && (
                                      <ul className="cl-sublist">
                                        {item.children.map((sub, subIdx) => (
                                          <li key={subIdx} className="cl-subitem">
                                            <span className="cl-subbullet" aria-hidden="true" />
                                            <span
                                              className="min-w-0 flex-1"
                                              dangerouslySetInnerHTML={{
                                                __html: highlightHtmlMatches(sub.html, queryLower),
                                              }}
                                            />
                                          </li>
                                        ))}
                                      </ul>
                                    )}
                                  </div>
                                </li>
                              ))}
                            </ul>
                          );
                        })}
                      </section>
                    ))}
                  </div>

                  {/* Per-release contributors mentioned via @username */}
                  {rel.contributors.length > 0 && (
                    <div className="cl-thanks" aria-label={ui.thanksAria}>
                      <span className="cl-thanks-label">{ui.thanksLabel}</span>
                      <div className="cl-people">
                        {rel.contributors.map((login) => (
                          <a
                            key={login}
                            href={`https://github.com/${login}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`@${login}`}
                            data-login={`@${login}`}
                            className="cl-person"
                          >
                            <span className="cl-person-fb" aria-hidden="true">
                              {login.slice(0, 1).toUpperCase()}
                            </span>
                            <img
                              src={`https://avatars.githubusercontent.com/${login}?s=64`}
                              alt=""
                              width={24}
                              height={24}
                              loading="lazy"
                              decoding="async"
                              referrerPolicy="no-referrer"
                              className="cl-person-img"
                              onError={(e) => {
                                e.currentTarget.style.display = 'none';
                              }}
                            />
                          </a>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Quiet Release Footer Links */}
                  <div className="cl-rel-foot">
                    {rel.isLatest && (
                      <>
                        <a href={ui.downloadHref} className="cl-foot-link cl-foot-link--primary">
                          <span>{ui.downloadLatest(rel.version)}</span>
                          <ArrowRight className="cl-dir-arrow h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                        <span className="text-[color:var(--line-strong)]" aria-hidden="true">
                          ·
                        </span>
                      </>
                    )}
                    <a
                      href={rel.releaseUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="cl-foot-link"
                    >
                      <span>{ui.releaseLink}</span>
                      <ArrowUpRight
                        className="cl-ext-arrow h-3.5 w-3.5 opacity-70"
                        aria-hidden="true"
                      />
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Progressive Pagination Footer */}
      {!isFiltered && displayedReleases.length > 0 && (
        <div
          className="mt-8 flex flex-col items-center gap-3 border-t border-[color:var(--line)] pt-8 text-center"
          onMouseEnter={preloadFullArchive}
        >
          {remainingCount > 0 ? (
            <>
              <p className="m-0 text-[12.5px] text-[color:var(--faint)] tabular-nums">
                {ui.paginationProgress(displayedReleases.length, effectiveTotal)}
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  disabled={isLoadingArchive}
                  onClick={() => void handleLoadMore()}
                  className="op-btn-secondary"
                >
                  {isLoadingArchive ? ui.loadingMore : ui.loadMore(remainingCount)}
                </button>
                <button
                  type="button"
                  disabled={isLoadingArchive}
                  onClick={() => void handleShowAll()}
                  className="cursor-pointer rounded-[6px] px-2.5 py-1.5 text-[13.5px] font-medium text-[color:var(--faint)] transition-colors hover:bg-[color:var(--wash)] hover:text-[color:var(--title)]"
                >
                  {ui.showAll}
                </button>
              </div>
            </>
          ) : (
            <p className="m-0 text-[13px] text-[color:var(--faint)] tabular-nums">
              {ui.allLoaded(effectiveTotal)}
            </p>
          )}
        </div>
      )}

      {/* Subtle Back-to-Top Floating Action */}
      {showBackTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label={ui.backToTop}
          className="op-btn-secondary op-btn-sm cl-back-top"
        >
          <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="hidden sm:inline">{ui.backToTop}</span>
        </button>
      )}
    </div>
  );
}
