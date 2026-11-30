import React, { useEffect, useRef, useState } from 'react';
import {
  Anchor,
  Check,
  ChevronRight,
  Folder,
  ListTree,
  Loader2,
  MessageSquareText,
  MoveHorizontal,
  Pause,
  Play,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Sparkles,
  Star,
  Video,
} from 'lucide-react';
import { WorkspaceWindow } from './WorkspaceWindow';

type Locale = 'en' | 'zh';

interface FeatureItem {
  code?: string;
  title: string;
  desc: string;
}

interface FeaturesProps {
  featuresTitle: string;
  featuresSubtitle: string;
  items: readonly FeatureItem[];
  locale?: Locale;
}

interface DemoChapter {
  id: string;
  label: string;
  startSec: number;
  endSec: number;
}

const DURATION_SEC = 24.6;

const VIDEO_CHAPTERS: Record<Locale, DemoChapter[]> = {
  zh: [
    { id: 'outline', label: '实时目录树', startSec: 0, endSec: 8 },
    { id: 'search', label: '关键词秒筛', startSec: 8, endSec: 14 },
    { id: 'anchor', label: '星标与锚点', startSec: 14, endSec: 21 },
    { id: 'theme', label: '圆形切主题', startSec: 21, endSec: DURATION_SEC },
  ],
  en: [
    { id: 'outline', label: 'Live Outline', startSec: 0, endSec: 8 },
    { id: 'search', label: 'Instant Filter', startSec: 8, endSec: 14 },
    { id: 'anchor', label: 'Stars & Anchors', startSec: 14, endSec: 21 },
    { id: 'theme', label: 'Radial Theme', startSec: 21, endSec: DURATION_SEC },
  ],
};

const SEARCH_RESULTS: Record<
  Locale,
  Array<{
    id: string;
    type: 'outline' | 'chats' | 'prompts';
    typeLabel: string;
    title: string;
    meta: string;
    site: string;
  }>
> = {
  zh: [
    {
      id: 'r1',
      type: 'outline',
      typeLabel: '当前大纲',
      title: '2. 多租户数据隔离方案 · PostgreSQL RLS',
      meta: '当前对话 · H2',
      site: 'DeepSeek',
    },
    {
      id: 'r2',
      type: 'chats',
      typeLabel: '历史对话',
      title: 'Kafka 分区重平衡与消息幂等消费实践',
      meta: '文件夹：后端架构 · 2 天前',
      site: 'ChatGPT',
    },
    {
      id: 'r3',
      type: 'chats',
      typeLabel: '历史对话',
      title: 'Claude 长文档对比分析：隐私合规条款',
      meta: '文件夹：法务与合规 · 本周',
      site: 'Claude',
    },
    {
      id: 'r4',
      type: 'prompts',
      typeLabel: '提示词',
      title: '系统容灾评审清单（含 {{service}} 变量）',
      meta: '分类：研发 · 可一键队列发送',
      site: 'Prompt 词库',
    },
    {
      id: 'r5',
      type: 'outline',
      typeLabel: '当前大纲',
      title: '3.1 脑裂防护与租约切换手册',
      meta: '当前对话 · 已加星标',
      site: 'DeepSeek',
    },
  ],
  en: [
    {
      id: 'r1',
      type: 'outline',
      typeLabel: 'Outline',
      title: '2. Multi-Tenant Isolation Model · PostgreSQL RLS',
      meta: 'Current thread · H2',
      site: 'DeepSeek',
    },
    {
      id: 'r2',
      type: 'chats',
      typeLabel: 'Chat',
      title: 'Kafka rebalance tuning & idempotent consumers',
      meta: 'Folder: Backend · 2d ago',
      site: 'ChatGPT',
    },
    {
      id: 'r3',
      type: 'chats',
      typeLabel: 'Chat',
      title: 'Privacy policy diff review across jurisdictions',
      meta: 'Folder: Compliance · This week',
      site: 'Claude',
    },
    {
      id: 'r4',
      type: 'prompts',
      typeLabel: 'Prompt',
      title: 'Failover runbook checklist ({{service}} template)',
      meta: 'Category: Engineering · Queue ready',
      site: 'Prompts',
    },
    {
      id: 'r5',
      type: 'outline',
      typeLabel: 'Outline',
      title: '3.1 Split-Brain Mitigation Runbook',
      meta: 'Current thread · Starred',
      site: 'DeepSeek',
    },
  ],
};

const COPY = {
  zh: {
    sliderLight: '浅色',
    sliderHint: '拖动对比浅色与深色',
    sliderDark: '深色',
    sliderAria: '拖动对比 Ophel 浅色与深色界面',
    detailCards: [
      { title: '24 套预置主题', desc: '12 套浅色与 12 套深色方案，与宿主 AI 界面自然同步。' },
      { title: '圆形扩散切换', desc: '按 ⌥D 从光标位置平滑切换深浅色，夜间阅读不刺眼。' },
      { title: '全键盘流操作', desc: '⌘K 全局秒搜、双击 Shift 唤起，手不用离开键盘。' },
    ],
    outlineTitle: '万字长回复，想看哪一段，一眼找到',
    outlineSub: '自动解析每轮提问与 H1–H6 多级标题，不必在百屏滚轮里反复迷路。',
    outlineModes: [
      {
        id: 'depth',
        title: '提问 + 1–6 级深度滑块',
        desc: '0 级只看每轮用户提问，1–6 级按需展开或收起次级小节，整篇长聊结构瞬间清晰。',
        videoSec: 0,
      },
      {
        id: 'stars',
        title: '星标只看关键结论',
        desc: '给重要回复点亮星标，复盘时一键滤掉中间寒暄与草稿。',
        videoSec: 14,
      },
      {
        id: 'anchor',
        title: '返回锚点一键回溯',
        desc: '跳去翻看上文后，点一下底部锚点立刻回到刚才的阅读坐标。',
        videoSec: 17,
      },
    ],
    outlineModeInteractive: '交互式大纲',
    outlineModeVideo: '24 秒实机录屏',
    outlineDemoHeadings: [
      {
        id: 'q1',
        level: 0,
        turn: 1,
        label: '从 0 到 1 设计全球多活多租户知识引擎（RPO = 0）',
        starred: false,
      },
      { id: 'h1', level: 1, turn: 1, label: '1. 产品背景与核心指标', starred: false },
      { id: 'h2', level: 2, turn: 1, label: '1.1 关键延迟约束 (P99 < 120ms)', starred: true },
      { id: 'h3', level: 1, turn: 1, label: '2. 多租户隔离与路由设计', starred: true },
      { id: 'h4', level: 2, turn: 1, label: '2.1 行级安全策略与连接池隔离', starred: false },
      { id: 'h5', level: 3, turn: 1, label: '2.1.1 租户上下文注入边界', starred: false },
      { id: 'q2', level: 0, turn: 2, label: '补充跨可用区故障切换演练与回滚清单', starred: false },
      { id: 'h6', level: 1, turn: 2, label: '3. 故障切换演练与回滚清单', starred: true },
    ],
    anchorStatus: (from: string) => `已记录原阅读位：${from} · 点击锚点可秒回`,
    anchorJumpBtn: '返回原位',
    searchTitle: '按下 ⌘K，搜遍所有对话',
    searchSub: '无需来回切标签页。一次搜遍当前大纲、各平台已同步对话、提示词词库与设置。',
    searchBullets: [
      '支持按当前大纲、历史对话、提示词快速分流',
      '支持 folder:、tag: 与关键词组合，按项目精准召回',
      '随时按 ⌘K 或双击 Shift 唤起，手不用离开键盘',
    ],
    searchShortcutNote: '⌘K / 双击 Shift',
    searchInputPlaceholder: '试试输入“隔离”、“Kafka”或“变量”…',
    filterAll: '全部',
    filterOutline: '大纲',
    filterChats: '对话',
    filterPrompts: '提示词',
    videoBadge: 'DeepSeek 真实录屏 · 24 秒',
    videoPlay: '播放演示视频',
    videoPause: '暂停演示视频',
    videoRestart: '从头重播',
    videoLoading: '加载演示视频…',
  },
  en: {
    sliderLight: 'Light',
    sliderHint: 'Drag to compare light & dark',
    sliderDark: 'Dark',
    sliderAria: 'Compare Ophel light and dark themes',
    detailCards: [
      {
        title: '24 built-in themes',
        desc: '12 light and 12 dark presets that stay in sync with the host site.',
      },
      {
        title: 'Radial theme switch',
        desc: 'Press ⌥D for a smooth circular light-to-dark transition from your cursor.',
      },
      {
        title: 'Keyboard-first controls',
        desc: '⌘K Global Search, double-Shift invoke, and Escape to dismiss.',
      },
    ],
    outlineTitle: 'Hundred-screen threads, mapped at a glance',
    outlineSub:
      'Every prompt and H1–H6 heading parses live beside your chat so you never lose your spot.',
    outlineModes: [
      {
        id: 'depth',
        title: 'Prompts + H1–H6 depth slider',
        desc: 'Drop to level 0 for user prompts only, or expand H1–H6 headings on demand.',
        videoSec: 0,
      },
      {
        id: 'stars',
        title: 'Starred-only focus view',
        desc: 'Bookmark decisive conclusions and filter out intermediate drafts in one click.',
        videoSec: 14,
      },
      {
        id: 'anchor',
        title: 'Return anchor bounce-back',
        desc: 'Jump up to check context, then click the bottom anchor to land right back where you left off.',
        videoSec: 17,
      },
    ],
    outlineModeInteractive: 'Interactive outline',
    outlineModeVideo: '24s live recording',
    outlineDemoHeadings: [
      {
        id: 'q1',
        level: 0,
        turn: 1,
        label: 'Design a multi-region, multi-tenant engine (RPO = 0)',
        starred: false,
      },
      { id: 'h1', level: 1, turn: 1, label: '1. Goals & Latency Budget', starred: false },
      { id: 'h2', level: 2, turn: 1, label: '1.1 P99 Constraint (< 120ms)', starred: true },
      { id: 'h3', level: 1, turn: 1, label: '2. Multi-Tenant Isolation Model', starred: true },
      { id: 'h4', level: 2, turn: 1, label: '2.1 Row-Level Policies & Pool Scope', starred: false },
      { id: 'h5', level: 3, turn: 1, label: '2.1.1 Context Injection Guards', starred: false },
      {
        id: 'q2',
        level: 0,
        turn: 2,
        label: 'Add cross-AZ failover drill & rollback checklist',
        starred: false,
      },
      { id: 'h6', level: 1, turn: 2, label: '3. Failover Drill & Rollback List', starred: true },
    ],
    anchorStatus: (from: string) => `Saved spot: ${from} · Click anchor to bounce back`,
    anchorJumpBtn: 'Bounce back',
    searchTitle: 'Press ⌘K, find anything across sites',
    searchSub:
      'Search your live outline, synced chats across platforms, prompts, and settings from one bar.',
    searchBullets: [
      'Filter instantly by outline headings, saved chats, or prompts',
      'Combine folder:, tag:, and keywords to narrow multi-site history',
      'Invoke anytime with ⌘K or double-tap Shift — no tab hunting',
    ],
    searchShortcutNote: '⌘K / Double Shift',
    searchInputPlaceholder: 'Try “RLS”, “Kafka”, or “template”…',
    filterAll: 'All',
    filterOutline: 'Outline',
    filterChats: 'Chats',
    filterPrompts: 'Prompts',
    videoBadge: 'Real DeepSeek recording · 24s',
    videoPlay: 'Play demo video',
    videoPause: 'Pause demo video',
    videoRestart: 'Replay from start',
    videoLoading: 'Loading demo…',
  },
} as const;

export function Features({ featuresTitle, featuresSubtitle, locale = 'en' }: FeaturesProps) {
  const ui = COPY[locale];
  const chapters = VIDEO_CHAPTERS[locale];

  // ── 1. Light/Dark Comparison Slider state ──
  const [splitPct, setSplitPct] = useState(50);
  const sliderRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef(false);

  const updateSplitFromClientX = (clientX: number) => {
    const el = sliderRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const raw = ((clientX - rect.left) / rect.width) * 100;
    setSplitPct(Math.max(8, Math.min(92, Math.round(raw * 10) / 10)));
  };

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (!draggingRef.current) return;
      updateSplitFromClientX(e.clientX);
    };
    const onUp = () => {
      draggingRef.current = false;
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
  }, []);

  // ── 2. Clean 24s Outline Recording (default) + Interactive Outline Explorer state ──
  const [outlineView, setOutlineView] = useState<'video' | 'interactive'>('video');
  const [outlineFocusMode, setOutlineFocusMode] = useState<'depth' | 'stars' | 'anchor'>('depth');
  const [explorerDepth, setExplorerDepth] = useState(6);
  const [showExplorerQueries, setShowExplorerQueries] = useState(true);
  const [explorerStarOnly, setExplorerStarOnly] = useState(false);
  const [explorerActive, setExplorerActive] = useState('h3');
  const [explorerAnchorFrom, setExplorerAnchorFrom] = useState('h6');

  // Video player controls (lazy-loads when Section 3 approaches viewport)
  const outlineSectionRef = useRef<HTMLElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const pendingSeekRef = useRef<number | null>(null);
  const userPausedRef = useRef(false);
  const [hasLoadedVideo, setHasLoadedVideo] = useState(false);
  const [isVideoInView, setIsVideoInView] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);
  const [videoTime, setVideoTime] = useState(0);
  const [activeChapter, setActiveChapter] = useState(0);

  useEffect(() => {
    const el = outlineSectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setHasLoadedVideo(true);
      setIsVideoInView(true);
      return;
    }

    const preloadObserver = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setHasLoadedVideo(true);
          preloadObserver.disconnect();
        }
      },
      { rootMargin: '260px 0px' },
    );

    const visibilityObserver = new IntersectionObserver(
      (entries) => {
        setIsVideoInView(Boolean(entries[0]?.isIntersecting));
      },
      { threshold: 0.2 },
    );

    preloadObserver.observe(el);
    visibilityObserver.observe(el);
    return () => {
      preloadObserver.disconnect();
      visibilityObserver.disconnect();
    };
  }, []);

  const openVideoMode = (seekSec?: number) => {
    setOutlineView('video');
    userPausedRef.current = false;
    if (typeof seekSec === 'number') {
      pendingSeekRef.current = seekSec;
      setVideoTime(seekSec);
    }
    if (!hasLoadedVideo) {
      setHasLoadedVideo(true);
      setIsBuffering(true);
    } else if (
      typeof seekSec === 'number' &&
      videoRef.current &&
      videoRef.current.readyState >= 1
    ) {
      videoRef.current.currentTime = seekSec;
      pendingSeekRef.current = null;
      videoRef.current.play().catch(() => setIsBuffering(false));
    }
  };

  useEffect(() => {
    if (outlineView !== 'video' || !hasLoadedVideo) return;
    const v = videoRef.current;
    if (!v) return;
    if (v.networkState === 0 || v.readyState === 0) {
      v.load();
    }
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (isVideoInView && !prefersReduced && !userPausedRef.current) {
      v.play().catch(() => setIsBuffering(false));
    } else if (!isVideoInView && !v.paused) {
      v.pause();
    }
  }, [outlineView, hasLoadedVideo, isVideoInView]);

  const togglePlay = () => {
    if (!hasLoadedVideo) {
      userPausedRef.current = false;
      setHasLoadedVideo(true);
      setIsBuffering(true);
      return;
    }
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      userPausedRef.current = false;
      v.play().catch(() => setIsBuffering(false));
    } else {
      userPausedRef.current = true;
      v.pause();
    }
  };

  const seekToSeconds = (targetSec: number) => {
    userPausedRef.current = false;
    setVideoTime(targetSec);
    const matched = chapters.findIndex((c) => targetSec >= c.startSec && targetSec < c.endSec);
    if (matched !== -1) setActiveChapter(matched);
    if (!hasLoadedVideo) {
      pendingSeekRef.current = targetSec;
      setHasLoadedVideo(true);
      setIsBuffering(true);
      return;
    }
    const v = videoRef.current;
    if (!v) return;
    if (v.readyState >= 1) {
      v.currentTime = targetSec;
      pendingSeekRef.current = null;
    } else {
      pendingSeekRef.current = targetSec;
    }
    v.play().catch(() => setIsBuffering(false));
  };

  const seekChapter = (idx: number) => {
    const target = chapters[idx];
    if (!target) return;
    setActiveChapter(idx);
    seekToSeconds(target.startSec);
  };

  const activateOutlineMode = (mode: 'depth' | 'stars' | 'anchor', videoSec: number) => {
    setOutlineFocusMode(mode);
    if (outlineView === 'video') {
      seekToSeconds(videoSec);
      return;
    }
    if (mode === 'depth') {
      setExplorerStarOnly(false);
      setShowExplorerQueries(true);
      setExplorerDepth((prev) => (prev === 2 ? 6 : 2));
    } else if (mode === 'stars') {
      setExplorerDepth(6);
      setExplorerStarOnly(true);
    } else {
      setExplorerStarOnly(false);
      setShowExplorerQueries(true);
      setExplorerDepth(6);
      setExplorerAnchorFrom('h6');
      setExplorerActive('q1');
    }
  };

  const visibleExplorerHeadings = ui.outlineDemoHeadings.filter((h) => {
    if (h.level === 0 && !showExplorerQueries) return false;
    if (h.level > explorerDepth) return false;
    if (explorerStarOnly && !h.starred) return false;
    return true;
  });

  const anchorSourceLabel =
    ui.outlineDemoHeadings.find((h) => h.id === explorerAnchorFrom)?.label ??
    ui.outlineDemoHeadings[ui.outlineDemoHeadings.length - 1].label;

  // ── 3. Pure Global Search ⌘K state ──
  const [searchText, setSearchText] = useState('');
  const [searchFilter, setSearchFilter] = useState<'all' | 'outline' | 'chats' | 'prompts'>('all');
  const [searchActiveIdx, setSearchActiveIdx] = useState(0);
  const [selectedJumpTitle, setSelectedJumpTitle] = useState<string | null>(null);

  const filteredResults = SEARCH_RESULTS[locale].filter((item) => {
    if (searchFilter !== 'all' && item.type !== searchFilter) return false;
    if (!searchText.trim()) return true;
    const q = searchText.trim().toLowerCase();
    return (
      item.title.toLowerCase().includes(q) ||
      item.meta.toLowerCase().includes(q) ||
      item.site.toLowerCase().includes(q)
    );
  });

  useEffect(() => {
    setSearchActiveIdx(0);
  }, [searchText, searchFilter]);

  const triggerSearchSelect = (idx: number) => {
    const picked = filteredResults[idx];
    if (!picked) return;
    setSearchActiveIdx(idx);
    setSelectedJumpTitle(picked.title);
  };

  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      setSearchText('');
      setSelectedJumpTitle(null);
      return;
    }
    if (filteredResults.length === 0) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSearchActiveIdx((i) => (i + 1) % filteredResults.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSearchActiveIdx((i) => (i - 1 + filteredResults.length) % filteredResults.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      triggerSearchSelect(searchActiveIdx);
    }
  };

  return (
    <div id="features">
      {/* ─── Section 2: Every detail, considered (Light / Dark Comparison Slider) ─── */}
      <section className="k-sec">
        <div className="k-wrap">
          <div className="k-sec-head">
            <h2 className="k-h2">{featuresTitle}</h2>
            <p className="k-lede">{featuresSubtitle}</p>
          </div>

          {/* Interactive split slider */}
          <div
            ref={sliderRef}
            onPointerDown={(e) => {
              draggingRef.current = true;
              updateSplitFromClientX(e.clientX);
            }}
            className="k-stage-frame relative cursor-ew-resize touch-none"
          >
            {/* Base layer: Light theme */}
            <div aria-hidden="true" className="relative z-0 isolate">
              <WorkspaceWindow locale={locale} forcedTheme="light" interactive={false} compact />
            </div>

            {/* Overlay layer: Dark theme clipped from splitPct to 100% */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-10 isolate"
              style={{ clipPath: `inset(0 0 0 ${splitPct}%)` }}
            >
              <WorkspaceWindow locale={locale} forcedTheme="dark" interactive={false} compact />
            </div>

            {/* Center hairline divider + crisp drag handle */}
            <div
              className="pointer-events-none absolute inset-y-0 z-20"
              style={{ left: `${splitPct}%` }}
            >
              <div className="h-full w-[1.5px] -translate-x-1/2 bg-white/85 shadow-[0_0_12px_rgba(0,0,0,0.45)]" />
              <div
                role="slider"
                tabIndex={0}
                aria-label={ui.sliderAria}
                aria-valuemin={8}
                aria-valuemax={92}
                aria-valuenow={Math.round(splitPct)}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowLeft') {
                    e.preventDefault();
                    setSplitPct((p) => Math.max(8, p - 5));
                  } else if (e.key === 'ArrowRight') {
                    e.preventDefault();
                    setSplitPct((p) => Math.min(92, p + 5));
                  }
                }}
                className="pointer-events-auto absolute top-1/2 left-0 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 cursor-ew-resize items-center justify-center rounded-full bg-white text-zinc-900 shadow-[0_2px_12px_rgba(0,0,0,0.28)] transition-shadow hover:ring-2 hover:ring-[color:var(--accent)]/60"
              >
                <MoveHorizontal className="h-4 w-4" aria-hidden="true" />
              </div>
            </div>
          </div>

          {/* Caption bar below slider */}
          <div className="mt-3 flex items-center justify-between px-1 text-[13px] text-[color:var(--faint)]">
            <button
              type="button"
              onClick={() => setSplitPct(86)}
              className="cursor-pointer transition-colors hover:text-[color:var(--title)]"
            >
              {ui.sliderLight}
            </button>
            <span className="hidden sm:inline">{ui.sliderHint}</span>
            <button
              type="button"
              onClick={() => setSplitPct(14)}
              className="cursor-pointer transition-colors hover:text-[color:var(--title)]"
            >
              {ui.sliderDark}
            </button>
          </div>

          {/* 3-column quiet detail cards */}
          <div className="mt-6 grid grid-cols-1 gap-3 md:grid-cols-3">
            {ui.detailCards.map((card) => (
              <div key={card.title} className="k-surface p-5">
                <h3 className="text-[15px] font-semibold text-[color:var(--title)]">
                  {card.title}
                </h3>
                <p className="mt-1.5 text-[14px] leading-relaxed text-[color:var(--muted)]">
                  {card.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Section 3: 24s Live Outline Recording (default) + Interactive Outline Explorer ─── */}
      <section ref={outlineSectionRef} className="k-sec">
        <div className="k-wrap">
          <div className="k-sec-head">
            <h2 className="k-h2">{ui.outlineTitle}</h2>
            <p className="k-lede">{ui.outlineSub}</p>

            {/* Clean segmented toggle between real 24s DeepSeek recording (default) & interactive outline */}
            <div className="mt-2 inline-flex items-center gap-1 rounded-[10px] bg-[color:var(--bg-soft)] p-1 [box-shadow:inset_0_0_0_0.5px_var(--line)]">
              <button
                type="button"
                onClick={() => openVideoMode()}
                aria-pressed={outlineView === 'video'}
                className={`inline-flex h-8.5 cursor-pointer items-center gap-1.5 rounded-[7px] px-3.5 text-[13.5px] font-medium transition-all ${
                  outlineView === 'video'
                    ? 'bg-[color:var(--card)] text-[color:var(--title)] [box-shadow:var(--shadow)]'
                    : 'text-[color:var(--muted)] hover:text-[color:var(--title)]'
                }`}
              >
                <Video
                  className={`h-3.5 w-3.5 ${outlineView === 'video' ? 'text-[color:var(--accent)]' : ''}`}
                  aria-hidden="true"
                />
                <span>{ui.outlineModeVideo}</span>
              </button>
              <button
                type="button"
                onClick={() => setOutlineView('interactive')}
                aria-pressed={outlineView === 'interactive'}
                className={`inline-flex h-8.5 cursor-pointer items-center gap-1.5 rounded-[7px] px-3.5 text-[13.5px] font-medium transition-all ${
                  outlineView === 'interactive'
                    ? 'bg-[color:var(--card)] text-[color:var(--title)] [box-shadow:var(--shadow)]'
                    : 'text-[color:var(--muted)] hover:text-[color:var(--title)]'
                }`}
              >
                <ListTree
                  className={`h-3.5 w-3.5 ${outlineView === 'interactive' ? 'text-[color:var(--accent)]' : ''}`}
                  aria-hidden="true"
                />
                <span>{ui.outlineModeInteractive}</span>
              </button>
            </div>
          </div>

          <div
            className={`k-panel-card grid grid-cols-1 ${
              outlineView === 'video'
                ? 'lg:grid-cols-[minmax(0,1.28fr)_minmax(0,0.72fr)]'
                : 'lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]'
            }`}
          >
            {/* Left: Interactive outline panel OR clean 24s DeepSeek recording */}
            {outlineView === 'interactive' ? (
              <div className="flex flex-col justify-between border-b border-[color:var(--line)] lg:border-r lg:border-b-0">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[color:var(--line)] px-5 py-3.5">
                  <span className="inline-flex items-center gap-2 text-[13.5px] font-medium text-[color:var(--title)]">
                    <ListTree className="h-4 w-4 text-[color:var(--accent)]" aria-hidden="true" />
                    <span>{locale === 'zh' ? '实时大纲' : 'Live Outline'}</span>
                  </span>

                  <div className="flex items-center gap-1.5">
                    <div
                      className="inline-flex items-center gap-0.5 rounded-[7px] bg-[color:var(--bg-soft)] px-2 py-1 text-[12px] font-mono text-[color:var(--muted)]"
                      role="group"
                      aria-label={
                        locale === 'zh' ? '用户提问与 H1–H6 深度层级' : 'Prompts & H1–H6 depth'
                      }
                    >
                      <SlidersHorizontal className="mr-1 h-3 w-3 shrink-0" aria-hidden="true" />
                      {[0, 1, 2, 3, 4, 5, 6].map((d) => {
                        const isSelected = explorerDepth === d && !explorerStarOnly;
                        const isIncluded = d < explorerDepth && !explorerStarOnly;
                        return (
                          <button
                            key={d}
                            type="button"
                            title={
                              d === 0
                                ? locale === 'zh'
                                  ? '0 级：仅看用户提问'
                                  : 'Level 0: Prompts only'
                                : locale === 'zh'
                                  ? `展开至 H${d} 标题`
                                  : `Expand through H${d}`
                            }
                            onClick={() => {
                              setExplorerDepth(d);
                              setExplorerStarOnly(false);
                              if (d === 0) setShowExplorerQueries(true);
                              setOutlineFocusMode('depth');
                            }}
                            aria-pressed={isSelected}
                            className={`h-5 w-5 cursor-pointer rounded text-[12px] transition-colors ${
                              isSelected
                                ? 'bg-[color:var(--accent-tint)] font-semibold text-[color:var(--accent)]'
                                : isIncluded
                                  ? 'text-[color:var(--muted)] hover:bg-[color:var(--wash)] hover:text-[color:var(--title)]'
                                  : 'text-[color:var(--faint)] opacity-65 hover:bg-[color:var(--wash)] hover:text-[color:var(--title)] hover:opacity-100'
                            }`}
                          >
                            {d === 0 ? 'Q' : d}
                          </button>
                        );
                      })}
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setShowExplorerQueries((prev) => {
                          const next = !prev;
                          if (!next && explorerDepth === 0) setExplorerDepth(6);
                          return next;
                        });
                      }}
                      aria-pressed={showExplorerQueries}
                      aria-label={locale === 'zh' ? '显示/隐藏用户提问' : 'Show/hide user prompts'}
                      title={locale === 'zh' ? '显示/隐藏用户提问' : 'Show/hide user prompts'}
                      className={`inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-[7px] transition-colors ${
                        showExplorerQueries
                          ? 'bg-[color:var(--accent-tint)] text-[color:var(--accent)]'
                          : 'bg-[color:var(--bg-soft)] text-[color:var(--muted)] hover:text-[color:var(--title)]'
                      }`}
                    >
                      <MessageSquareText className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setExplorerStarOnly((s) => !s);
                        setOutlineFocusMode('stars');
                      }}
                      aria-pressed={explorerStarOnly}
                      aria-label={locale === 'zh' ? '切换只看星标' : 'Toggle starred only'}
                      className={`inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-[7px] transition-colors ${
                        explorerStarOnly
                          ? 'bg-[color:var(--accent-tint)] text-[color:var(--accent)]'
                          : 'bg-[color:var(--bg-soft)] text-[color:var(--muted)] hover:text-[color:var(--title)]'
                      }`}
                    >
                      <Star
                        className={`h-3.5 w-3.5 ${explorerStarOnly ? 'fill-current' : ''}`}
                        aria-hidden="true"
                      />
                    </button>
                  </div>
                </div>

                <div className="flex-1 p-4">
                  <ul className="space-y-0.5">
                    {visibleExplorerHeadings.map((item, idx) => {
                      const active = item.id === explorerActive;
                      const isQuestion = item.level === 0;
                      const pad = isQuestion
                        ? 'pl-2.5'
                        : item.level === 1
                          ? 'pl-3.5'
                          : item.level === 2
                            ? 'pl-7'
                            : 'pl-10';
                      return (
                        <li key={item.id} className={isQuestion && idx > 0 ? 'pt-1.5' : undefined}>
                          <button
                            type="button"
                            onClick={() => {
                              if (item.id !== explorerActive) {
                                setExplorerAnchorFrom(explorerActive);
                                setExplorerActive(item.id);
                              }
                            }}
                            className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-[8px] py-2 pr-3 text-left text-[13.5px] transition-colors ${pad} ${
                              active
                                ? 'bg-[color:var(--accent-tint)] font-medium text-[color:var(--accent)]'
                                : isQuestion
                                  ? 'bg-[color:var(--bg-soft)] font-medium text-[color:var(--title)] hover:bg-[color:var(--wash)]'
                                  : 'text-[color:var(--ink)] hover:bg-[color:var(--wash)]'
                            }`}
                          >
                            <span className="flex min-w-0 items-center gap-1.5">
                              {isQuestion && (
                                <>
                                  <span
                                    className="h-3.5 w-[2px] shrink-0 rounded-full bg-[color:var(--accent)]"
                                    aria-hidden="true"
                                  />
                                  <MessageSquareText
                                    className="h-3.5 w-3.5 shrink-0 text-[color:var(--accent)]"
                                    aria-hidden="true"
                                  />
                                  <span className="shrink-0 font-mono text-[12px] font-semibold text-[color:var(--accent)]">
                                    Q{item.turn}
                                  </span>
                                </>
                              )}
                              <span className="truncate">{item.label}</span>
                            </span>
                            {item.starred && (
                              <Star
                                className="h-3.5 w-3.5 shrink-0 fill-amber-500 text-amber-500"
                                aria-hidden="true"
                              />
                            )}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>

                {/* Interactive return anchor footer */}
                <div className="flex items-center justify-between gap-3 border-t border-[color:var(--line)] bg-[color:var(--bg-soft)] px-5 py-3 text-[12.5px]">
                  <span className="truncate text-[color:var(--muted)]">
                    {ui.anchorStatus(anchorSourceLabel)}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      const next = explorerAnchorFrom;
                      setExplorerAnchorFrom(explorerActive);
                      setExplorerActive(next);
                      setOutlineFocusMode('anchor');
                    }}
                    className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-[7px] bg-[color:var(--accent-tint)] px-2.5 py-1 text-[12px] font-medium text-[color:var(--accent)] transition-opacity hover:opacity-85"
                  >
                    <Anchor className="h-3 w-3" aria-hidden="true" />
                    <span>{ui.anchorJumpBtn}</span>
                  </button>
                </div>
              </div>
            ) : (
              /* Clean 24s DeepSeek recording focused on outline navigation */
              <div className="flex flex-col justify-between border-b border-[color:var(--line)] lg:border-r lg:border-b-0">
                <div className="flex items-center justify-between border-b border-[color:var(--line)] px-4 py-2.5">
                  <span className="inline-flex items-center gap-2 text-[12.5px] font-medium text-[color:var(--muted)]">
                    <span
                      className={`h-2 w-2 rounded-full ${
                        isPlaying ? 'bg-[color:var(--accent)]' : 'bg-[color:var(--faint)]'
                      }`}
                      aria-hidden="true"
                    />
                    <span>{ui.videoBadge}</span>
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={togglePlay}
                      aria-label={isPlaying ? ui.videoPause : ui.videoPlay}
                      className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-[7px] bg-[color:var(--bg-soft)] text-[color:var(--title)] [box-shadow:inset_0_0_0_0.5px_var(--line)] hover:bg-[color:var(--wash)]"
                    >
                      {isPlaying ? (
                        <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => seekChapter(0)}
                      aria-label={ui.videoRestart}
                      className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-[7px] bg-[color:var(--bg-soft)] text-[color:var(--muted)] [box-shadow:inset_0_0_0_0.5px_var(--line)] hover:text-[color:var(--title)]"
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                <div className="relative bg-[color:var(--bg-soft)]">
                  <video
                    ref={videoRef}
                    width="1200"
                    height="676"
                    className="block aspect-[1200/676] w-full cursor-pointer object-contain"
                    poster="/media/ophel-demo-poster.webp"
                    muted
                    playsInline
                    loop
                    preload="none"
                    onLoadedMetadata={() => {
                      const v = videoRef.current;
                      if (v && pendingSeekRef.current !== null) {
                        v.currentTime = pendingSeekRef.current;
                        pendingSeekRef.current = null;
                      }
                    }}
                    onCanPlay={() => {
                      setIsBuffering(false);
                      const v = videoRef.current;
                      if (v && pendingSeekRef.current !== null) {
                        v.currentTime = pendingSeekRef.current;
                        pendingSeekRef.current = null;
                      }
                    }}
                    onWaiting={() => setIsBuffering(true)}
                    onPlaying={() => {
                      setIsBuffering(false);
                      setIsPlaying(true);
                    }}
                    onPlay={() => setIsPlaying(true)}
                    onPause={() => setIsPlaying(false)}
                    onTimeUpdate={() => {
                      const v = videoRef.current;
                      if (!v) return;
                      const t = v.currentTime;
                      setVideoTime(t);
                      const idx = chapters.findIndex((c) => t >= c.startSec && t < c.endSec);
                      if (idx !== -1) setActiveChapter(idx);
                      if (t < 14) setOutlineFocusMode('depth');
                      else if (t < 17) setOutlineFocusMode('stars');
                      else if (t < 21) setOutlineFocusMode('anchor');
                    }}
                    onClick={togglePlay}
                  >
                    {hasLoadedVideo && (
                      <>
                        <source src="/media/ophel-demo.webm" type="video/webm" />
                        <source src="/media/ophel-demo.mp4" type="video/mp4" />
                      </>
                    )}
                  </video>

                  {isBuffering && (
                    <div className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-black/75 px-3 py-1 text-[12px] text-white backdrop-blur-sm">
                        <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
                        <span>{ui.videoLoading}</span>
                      </span>
                    </div>
                  )}
                </div>

                {/* Minimal 4-chapter hairline progress bar */}
                <div className="grid grid-cols-4 gap-2 border-t border-[color:var(--line)] p-3">
                  {chapters.map((ch, idx) => {
                    let pct = 0;
                    if (idx < activeChapter) pct = 100;
                    else if (idx === activeChapter) {
                      pct = Math.min(
                        100,
                        Math.max(0, ((videoTime - ch.startSec) / (ch.endSec - ch.startSec)) * 100),
                      );
                    }
                    return (
                      <button
                        key={ch.id}
                        type="button"
                        onClick={() => seekChapter(idx)}
                        className="group cursor-pointer text-left"
                      >
                        <div className="h-1 w-full overflow-hidden rounded-full bg-[color:var(--line)]">
                          <div
                            className="h-full rounded-full bg-[color:var(--accent)] transition-[width] duration-150"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <span
                          className={`mt-1.5 block truncate text-[12px] transition-colors ${
                            idx === activeChapter
                              ? 'font-medium text-[color:var(--title)]'
                              : 'text-[color:var(--faint)] group-hover:text-[color:var(--title)]'
                          }`}
                        >
                          {ch.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Right: 3 interactive state explainer rows (synced with both outline & recording) */}
            <div className="flex flex-col justify-center gap-2 bg-[color:var(--bg-soft)] p-5 sm:p-7">
              {ui.outlineModes.map((mode) => {
                const selected = outlineFocusMode === mode.id;
                const Icon =
                  mode.id === 'depth' ? SlidersHorizontal : mode.id === 'stars' ? Star : Anchor;
                return (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() =>
                      activateOutlineMode(mode.id as 'depth' | 'stars' | 'anchor', mode.videoSec)
                    }
                    className={`flex w-full cursor-pointer items-start gap-3.5 rounded-[12px] p-4 text-left transition-colors ${
                      selected ? 'bg-[color:var(--card)]' : 'hover:bg-[color:var(--wash)]'
                    }`}
                  >
                    <span
                      className={`mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[9px] ${
                        selected
                          ? 'bg-[color:var(--accent-tint)] text-[color:var(--accent)]'
                          : 'bg-[color:var(--chip)] text-[color:var(--muted)]'
                      }`}
                      aria-hidden="true"
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <div className="text-[14.5px] font-semibold text-[color:var(--title)]">
                        {mode.title}
                      </div>
                      <p className="mt-1 text-[13.5px] leading-relaxed text-[color:var(--muted)]">
                        {mode.desc}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ─── Section 4: Pure Asymmetric Global Search ⌘K ─── */}
      <section className="k-sec">
        <div className="k-wrap">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-[minmax(0,0.44fr)_minmax(0,0.56fr)] lg:gap-14">
            {/* Left column: Pure Global Search copy */}
            <div>
              <div className="k-sec-head k-sec-head--left">
                <h2 className="k-h2">{ui.searchTitle}</h2>
                <p className="k-lede">{ui.searchSub}</p>
              </div>

              <ul className="space-y-3 text-[14.5px] text-[color:var(--muted)]">
                {ui.searchBullets.map((bullet) => (
                  <li key={bullet} className="flex items-start gap-2.5">
                    <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[color:var(--accent-tint)] text-[color:var(--accent)]">
                      <Check className="h-3 w-3" aria-hidden="true" />
                    </span>
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Right column: Pure Interactive ⌘K Global Search Card */}
            <div className="min-w-0">
              <div className="k-card overflow-hidden">
                {/* Search input row */}
                <div className="flex items-center gap-2.5 border-b border-[color:var(--line)] px-4 py-3.5">
                  <Search
                    className="h-4 w-4 shrink-0 text-[color:var(--faint)]"
                    aria-hidden="true"
                  />
                  <input
                    type="text"
                    value={searchText}
                    onChange={(e) => {
                      setSearchText(e.target.value);
                      setSelectedJumpTitle(null);
                    }}
                    onKeyDown={handleSearchKeyDown}
                    placeholder={ui.searchInputPlaceholder}
                    aria-label={ui.searchInputPlaceholder}
                    className="w-full bg-transparent text-[14px] text-[color:var(--title)] outline-none placeholder:text-[color:var(--faint)]"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setSearchText('');
                      setSelectedJumpTitle(null);
                    }}
                    className="hidden shrink-0 cursor-pointer rounded-[5px] bg-[color:var(--bg-soft)] px-1.5 py-0.5 font-mono text-[12px] text-[color:var(--faint)] [box-shadow:inset_0_0_0_0.5px_var(--line)] hover:text-[color:var(--title)] sm:inline-block"
                  >
                    ESC
                  </button>
                </div>

                {/* Scope filter bar */}
                <div className="flex items-center gap-1.5 border-b border-[color:var(--line)] bg-[color:var(--bg-soft)] px-4 py-2">
                  {(
                    [
                      { id: 'all', label: ui.filterAll },
                      { id: 'outline', label: ui.filterOutline },
                      { id: 'chats', label: ui.filterChats },
                      { id: 'prompts', label: ui.filterPrompts },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setSearchFilter(tab.id)}
                      className={`cursor-pointer rounded-[6px] px-2.5 py-1 text-[12px] font-medium transition-colors ${
                        searchFilter === tab.id
                          ? 'bg-[color:var(--card)] text-[color:var(--title)] [box-shadow:var(--shadow)]'
                          : 'text-[color:var(--muted)] hover:text-[color:var(--title)]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                {/* Live results with empty state and click/keyboard selection */}
                {filteredResults.length === 0 ? (
                  <div className="px-4 py-10 text-center text-[13.5px] text-[color:var(--muted)]">
                    {locale === 'zh'
                      ? `未找到匹配「${searchText}」的结果，按 ESC 清空筛选`
                      : `No matches for “${searchText}”. Press ESC to clear.`}
                  </div>
                ) : (
                  <ul className="divide-y divide-[color:var(--line)]">
                    {filteredResults.map((res, idx) => {
                      const TypeIcon =
                        res.type === 'outline'
                          ? ListTree
                          : res.type === 'chats'
                            ? Folder
                            : Sparkles;
                      const isSelected = idx === searchActiveIdx;
                      return (
                        <li key={res.id}>
                          <button
                            type="button"
                            onClick={() => triggerSearchSelect(idx)}
                            onMouseEnter={() => setSearchActiveIdx(idx)}
                            className={`flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-3 text-left transition-colors ${
                              isSelected ? 'bg-[color:var(--wash)]' : 'hover:bg-[color:var(--wash)]'
                            }`}
                          >
                            <div className="flex min-w-0 items-center gap-3">
                              <span
                                className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] [box-shadow:inset_0_0_0_0.5px_var(--line)] ${
                                  isSelected
                                    ? 'bg-[color:var(--accent-tint)] text-[color:var(--accent)]'
                                    : 'bg-[color:var(--bg-soft)] text-[color:var(--muted)]'
                                }`}
                              >
                                <TypeIcon className="h-4 w-4" aria-hidden="true" />
                              </span>
                              <div className="min-w-0">
                                <div className="truncate text-[13.5px] font-medium text-[color:var(--title)]">
                                  {res.title}
                                </div>
                                <div className="mt-0.5 flex items-center gap-2 text-[12px] text-[color:var(--faint)]">
                                  <span>{res.meta}</span>
                                  <span aria-hidden="true">·</span>
                                  <span>{res.site}</span>
                                </div>
                              </div>
                            </div>
                            <ChevronRight
                              className="h-4 w-4 shrink-0 text-[color:var(--faint)]"
                              aria-hidden="true"
                            />
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}

                {/* Quiet keyboard hint footer + jump feedback */}
                <div className="flex items-center justify-between gap-3 border-t border-[color:var(--line)] bg-[color:var(--bg-soft)] px-4 py-2 font-mono text-[12px] text-[color:var(--faint)]">
                  <span className="truncate">
                    {selectedJumpTitle
                      ? locale === 'zh'
                        ? `已定位：${selectedJumpTitle}`
                        : `Jumped: ${selectedJumpTitle}`
                      : locale === 'zh'
                        ? '↑↓ 选择 · ↵ 跳转'
                        : '↑↓ navigate · ↵ jump'}
                  </span>
                  <span className="shrink-0">{ui.searchShortcutNote}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
