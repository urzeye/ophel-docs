import React, { useEffect, useRef, useState } from 'react';
import {
  Anchor,
  ArrowUpRight,
  Check,
  Loader2,
  Maximize2,
  Pause,
  Play,
  RotateCcw,
  SlidersHorizontal,
  Star,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { ThemeShowcase } from './ThemeShowcase';
import { GlobalSearchDemo } from './GlobalSearchDemo';
import { getRealDemoMedia, openPromoFilm } from '../lib/media';
import { getShortcuts, useIsMac } from '../lib/platform';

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

const DURATION_SEC = 24.4;

const VIDEO_CHAPTERS: Record<Locale, DemoChapter[]> = {
  zh: [
    { id: 'outline', label: '实时目录与层级', startSec: 0, endSec: 6 },
    { id: 'search', label: '关键词秒筛', startSec: 6, endSec: 10 },
    { id: 'anchor', label: '星标与返回锚点', startSec: 10, endSec: 21.5 },
    { id: 'theme', label: '深浅换肤', startSec: 21.5, endSec: DURATION_SEC },
  ],
  en: [
    { id: 'outline', label: 'Live Outline', startSec: 0, endSec: 6 },
    { id: 'search', label: 'Keyword Filter', startSec: 6, endSec: 10 },
    { id: 'anchor', label: 'Stars & Anchor', startSec: 10, endSec: 21.5 },
    { id: 'theme', label: 'Theme Switch', startSec: 21.5, endSec: DURATION_SEC },
  ],
};

const getCopy = (locale: Locale, searchKey: string, themeKey: string) =>
  locale === 'zh'
    ? {
        chapters: {
          outline: { num: '01', label: '实时大纲' },
          search: { num: '02', label: '全局搜索' },
          themes: { num: '03', label: '外观主题' },
        },
        outlineTags: ['H1–H6 深度滑块', '星标只看重点', '返回锚点回溯'],
        searchTags: [searchKey, '双击 Shift', '模糊高亮匹配'],
        themeTags: ['12 浅 / 12 深预置', '原站深浅同步', '自定义 CSS'],
        detailCards: [
          {
            title: '24 套预置主题',
            desc: '12 套浅色与 12 套深色方案按站点独立记忆，还支持自定义 CSS 精调细节。',
          },
          {
            title: '深浅一键同步',
            desc: `按 ${themeKey} 或跟随系统切换深浅色，AI 原生页面自动同步，夜间阅读不刺眼。`,
          },
          {
            title: '全键盘流操作',
            desc: `${searchKey} 全局秒搜、双击 Shift 唤起，手不用离开键盘。`,
          },
        ],
        outlineTitle: '百屏长对话，像翻目录一样轻松',
        outlineSub: '真实 DeepSeek 长对话实机录屏：大纲分级、星标聚焦与锚点回溯一气呵成。',
        outlineModes: [
          {
            id: 'depth' as const,
            title: '提问 + 1–6 级深度滑块',
            desc: '0 级只看每轮用户提问，1–6 级按需展开或收起次级小节，整篇长聊结构瞬间清晰。',
            videoSec: 0,
          },
          {
            id: 'stars' as const,
            title: '星标只看关键结论',
            desc: '给重要回复点亮星标，复盘时一键滤掉中间寒暄与草稿。',
            videoSec: 10,
          },
          {
            id: 'anchor' as const,
            title: '返回锚点一键回溯',
            desc: '跳去翻看上文后，点一下底部锚点立刻回到刚才的阅读坐标。',
            videoSec: 15.5,
          },
        ],
        searchTitle: `按下 ${searchKey}，跨平台捞回那句结论`,
        searchSub: '无需来回切标签页。一次搜遍当前大纲、各平台已同步对话、提示词词库与设置。',
        searchBullets: [
          '支持按当前大纲、历史对话、提示词与设置实时计数分流',
          '支持精确高亮与模糊匹配，跨平台站外对话标注清晰一目了然',
          `随时按 ${searchKey} 或双击 Shift 唤起，↑↓ 选择、Tab 切分类全程纯键盘`,
        ],
        videoBadge: 'DeepSeek 实机录屏 · 60fps 中文字幕',
        videoPlay: '播放演示视频',
        videoPause: '暂停演示视频',
        videoMute: '静音',
        videoUnmute: '开启配音与音效',
        videoFullscreen: '全屏观看',
        videoRestart: '从头重播',
        videoLoading: '加载高清演示…',
        videoFullFilm: '80s 完整宣传片',
      }
    : {
        chapters: {
          outline: { num: '01', label: 'Live Outline' },
          search: { num: '02', label: 'Global Search' },
          themes: { num: '03', label: 'Appearance' },
        },
        outlineTags: ['H1–H6 Depth Slider', 'Starred Focus', 'Return Anchor'],
        searchTags: [searchKey, 'Double Shift', 'Fuzzy Highlight'],
        themeTags: ['12 Light / 12 Dark', 'Host-Site Sync', 'Custom CSS'],
        detailCards: [
          {
            title: '24 built-in themes',
            desc: '12 light and 12 dark presets remembered per site, plus live Custom CSS.',
          },
          {
            title: 'Instant light & dark sync',
            desc: `Press ${themeKey} or follow system mode — the host AI site switches with Ophel.`,
          },
          {
            title: 'Keyboard-first controls',
            desc: `${searchKey} Global Search, double-Shift invoke, and Escape to dismiss.`,
          },
        ],
        outlineTitle: 'Hundred-screen threads, mapped like a book.',
        outlineSub:
          'Watch a real DeepSeek session: live H1–H6 depth control, star focus, and anchor bounce-back.',
        outlineModes: [
          {
            id: 'depth' as const,
            title: 'Prompts + H1–H6 depth slider',
            desc: 'Drop to level 0 for user prompts only, or expand H1–H6 headings on demand.',
            videoSec: 0,
          },
          {
            id: 'stars' as const,
            title: 'Starred-only focus view',
            desc: 'Bookmark decisive conclusions and filter out intermediate drafts in one click.',
            videoSec: 10,
          },
          {
            id: 'anchor' as const,
            title: 'Return anchor bounce-back',
            desc: 'Jump up to check context, then click the bottom anchor to land right back where you left off.',
            videoSec: 15.5,
          },
        ],
        searchTitle: `Press ${searchKey}, find any answer across sites.`,
        searchSub:
          'Search your live outline, synced chats across platforms, prompts, and settings from one bar.',
        searchBullets: [
          'Live hit counts across Outline, Chats, Prompts, and Settings',
          'Instant exact & fuzzy keyword highlighting with clear offsite platform badges',
          `Invoke anytime with ${searchKey} or double-Shift — navigate with ↑↓ and Tab`,
        ],
        videoBadge: 'Real DeepSeek demo · 60fps Captions',
        videoPlay: 'Play demo video',
        videoPause: 'Pause demo video',
        videoMute: 'Mute audio',
        videoUnmute: 'Unmute audio',
        videoFullscreen: 'Fullscreen',
        videoRestart: 'Replay from start',
        videoLoading: 'Loading HD demo…',
        videoFullFilm: '80s full film',
      };

export function Features({ featuresTitle, featuresSubtitle, locale = 'en' }: FeaturesProps) {
  const isMac = useIsMac();
  const shortcuts = getShortcuts(isMac);
  const ui = getCopy(locale, shortcuts.search, shortcuts.theme);
  const chapters = VIDEO_CHAPTERS[locale];
  const demoMedia = getRealDemoMedia(locale);

  // ── 24.4s Live DeepSeek Recording Player state ──
  const [outlineFocusMode, setOutlineFocusMode] = useState<'depth' | 'stars' | 'anchor'>('depth');
  const outlineSectionRef = useRef<HTMLElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const pendingSeekRef = useRef<number | null>(null);
  const userPausedRef = useRef(false);
  const [hasLoadedVideo, setHasLoadedVideo] = useState(false);
  const [isVideoInView, setIsVideoInView] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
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

  useEffect(() => {
    if (!hasLoadedVideo) return;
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
  }, [hasLoadedVideo, isVideoInView]);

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

  const toggleMute = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    const v = videoRef.current;
    if (v) {
      v.muted = nextMuted;
      if (!nextMuted && v.paused) {
        userPausedRef.current = false;
        v.play().catch(() => setIsBuffering(false));
      }
    }
  };

  const openFullscreen = () => {
    const v = videoRef.current as
      | (HTMLVideoElement & { webkitEnterFullscreen?: () => void })
      | null;
    if (!v) return;
    if (typeof v.requestFullscreen === 'function') {
      v.requestFullscreen().catch(() => {});
    } else if (typeof v.webkitEnterFullscreen === 'function') {
      v.webkitEnterFullscreen();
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
    seekToSeconds(videoSec);
  };

  return (
    <div id="features">
      {/* ─── Chapter 01: Real DeepSeek Recording + Synced Chapter Cards (breaks Hero WorkspaceWindow cadence) ─── */}
      <section ref={outlineSectionRef} id="outline-demo" className="op-sec">
        <div className="op-wrap">
          <div data-reveal className="op-sec-head">
            <div className="op-chapter-kicker">
              <span className="op-chapter-num">{ui.chapters.outline.num}</span>
              <span className="op-chapter-rule" aria-hidden="true" />
              <span>{ui.chapters.outline.label}</span>
            </div>
            <h2 className="op-h2">
              {locale === 'zh' && ui.outlineTitle.includes('，')
                ? ui.outlineTitle.split('，').map((part, idx, arr) => (
                    <span key={idx} className="inline-block">
                      {part}
                      {idx < arr.length - 1 ? '，' : ''}
                    </span>
                  ))
                : ui.outlineTitle}
            </h2>
            <p className="op-lede">{ui.outlineSub}</p>
            <div className="op-spec-tags">
              {ui.outlineTags.map((tag) => (
                <span key={tag} className="op-spec-tag">
                  {tag}
                </span>
              ))}
            </div>
          </div>

          <div
            data-reveal
            data-reveal-delay="1"
            className="op-panel-card grid grid-cols-1 lg:grid-cols-[minmax(0,1.28fr)_minmax(0,0.72fr)]"
          >
            {/* Left: Clean DeepSeek real screen recording */}
            <div className="flex flex-col justify-between border-b border-[color:var(--line)] lg:border-r lg:border-b-0">
              <div className="flex items-center justify-between border-b border-[color:var(--line)] px-4 py-2.5">
                <span className="inline-flex items-center gap-2 text-[12.5px] font-medium text-[color:var(--muted)]">
                  <span
                    className={`h-2 w-2 rounded-full ${
                      isPlaying ? 'bg-[color:var(--accent-vivid)]' : 'bg-[color:var(--faint)]'
                    }`}
                    aria-hidden="true"
                  />
                  <span>{ui.videoBadge}</span>
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => openPromoFilm(0)}
                    className="mr-1 hidden cursor-pointer items-center gap-1 rounded-full bg-[color:var(--bg-soft)] px-2.5 py-1 text-[11.5px] font-medium text-[color:var(--accent)] [box-shadow:inset_0_0_0_0.5px_var(--line)] transition-colors hover:bg-[color:var(--wash)] sm:inline-flex"
                  >
                    <span>{ui.videoFullFilm}</span>
                    <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                  </button>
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
                    onClick={toggleMute}
                    aria-label={isMuted ? ui.videoUnmute : ui.videoMute}
                    className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-[7px] bg-[color:var(--bg-soft)] text-[color:var(--muted)] [box-shadow:inset_0_0_0_0.5px_var(--line)] hover:text-[color:var(--title)]"
                  >
                    {isMuted ? (
                      <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <Volume2
                        className="h-3.5 w-3.5 text-[color:var(--accent)]"
                        aria-hidden="true"
                      />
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
                  <button
                    type="button"
                    onClick={openFullscreen}
                    aria-label={ui.videoFullscreen}
                    className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-[7px] bg-[color:var(--bg-soft)] text-[color:var(--muted)] [box-shadow:inset_0_0_0_0.5px_var(--line)] hover:text-[color:var(--title)]"
                  >
                    <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="relative bg-[color:var(--bg-soft)] p-2 sm:p-2.5">
                <div className="overflow-hidden rounded-[10px] bg-[#141311] [box-shadow:inset_0_0_0_0.5px_var(--line)]">
                  <video
                    ref={videoRef}
                    src={hasLoadedVideo ? demoMedia.mp4 : undefined}
                    width="1920"
                    height="1080"
                    className="block aspect-video w-full cursor-pointer object-cover"
                    poster={demoMedia.poster}
                    muted={isMuted}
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
                    onError={() => {
                      setIsBuffering(false);
                      setIsPlaying(false);
                    }}
                    onTimeUpdate={() => {
                      const v = videoRef.current;
                      if (!v) return;
                      const t = v.currentTime;
                      setVideoTime(t);
                      const idx = chapters.findIndex((c) => t >= c.startSec && t < c.endSec);
                      if (idx !== -1) setActiveChapter(idx);
                      if (t < 10) setOutlineFocusMode('depth');
                      else if (t < 15.5) setOutlineFocusMode('stars');
                      else if (t < 21.5) setOutlineFocusMode('anchor');
                    }}
                    onClick={togglePlay}
                  />
                </div>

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
                          className="h-full rounded-full bg-[color:var(--accent-vivid)] transition-[width] duration-150"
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

            {/* Right: 3 interactive chapter explainer cards synced with recording */}
            <div className="flex flex-col justify-center gap-2 bg-[color:var(--bg-soft)] p-5 sm:p-7">
              {ui.outlineModes.map((mode) => {
                const selected = outlineFocusMode === mode.id;
                const Icon =
                  mode.id === 'depth' ? SlidersHorizontal : mode.id === 'stars' ? Star : Anchor;
                return (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => activateOutlineMode(mode.id, mode.videoSec)}
                    className={`flex w-full cursor-pointer items-start gap-3.5 rounded-[12px] p-4 text-left transition-colors ${
                      selected
                        ? 'bg-[color:var(--card)] [box-shadow:var(--shadow)]'
                        : 'hover:bg-[color:var(--wash)]'
                    }`}
                  >
                    <span
                      className={`mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[9px] ${
                        selected
                          ? 'bg-[color:var(--solid)] text-[color:var(--on-solid)]'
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

      {/* ─── Chapter 02: 1:1 Authentic Ophel Global Search ⌘K ─── */}
      <section id="global-search" className="op-sec--divided">
        <div className="op-wrap">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-[minmax(0,0.42fr)_minmax(0,0.58fr)] lg:gap-12">
            {/* Left column: Editorial Global Search copy */}
            <div data-reveal>
              <div className="op-sec-head op-sec-head--left">
                <div className="op-chapter-kicker">
                  <span className="op-chapter-num">{ui.chapters.search.num}</span>
                  <span className="op-chapter-rule" aria-hidden="true" />
                  <span>{ui.chapters.search.label}</span>
                </div>
                <h2 className="op-h2">
                  {locale === 'zh' && ui.searchTitle.includes('，')
                    ? ui.searchTitle.split('，').map((part, idx, arr) => (
                        <span key={idx} className="inline-block">
                          {part}
                          {idx < arr.length - 1 ? '，' : ''}
                        </span>
                      ))
                    : ui.searchTitle}
                </h2>
                <p className="op-lede">{ui.searchSub}</p>
                <div className="op-spec-tags">
                  {ui.searchTags.map((tag) => (
                    <span key={tag} className="op-spec-tag">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              <ul className="space-y-3 text-[14.5px] text-[color:var(--muted)]">
                {ui.searchBullets.map((bullet) => (
                  <li key={bullet} className="flex items-start gap-2.5">
                    <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[color:var(--chip)] text-[color:var(--title)]">
                      <Check className="h-3 w-3" aria-hidden="true" />
                    </span>
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Right column: 1:1 Interactive Ophel Global Search (fixed height + keyword highlight) */}
            <div data-reveal data-reveal-delay="1" className="min-w-0">
              <GlobalSearchDemo locale={locale} />
            </div>
          </div>
        </div>
      </section>

      {/* ─── Chapter 03: Live 24-Theme Studio on Warm Tonal Band (separated from Hero stage) ─── */}
      <section id="themes" className="op-sec--banded">
        <div className="op-wrap">
          <div data-reveal className="op-sec-head">
            <div className="op-chapter-kicker">
              <span className="op-chapter-num">{ui.chapters.themes.num}</span>
              <span className="op-chapter-rule" aria-hidden="true" />
              <span>{ui.chapters.themes.label}</span>
            </div>
            <h2 className="op-h2">
              {locale === 'zh' && featuresTitle.includes('，')
                ? featuresTitle.split('，').map((part, idx, arr) => (
                    <span key={idx} className="inline-block">
                      {part}
                      {idx < arr.length - 1 ? '，' : ''}
                    </span>
                  ))
                : featuresTitle}
            </h2>
            <p className="op-lede">{featuresSubtitle}</p>
            <div className="op-spec-tags">
              {ui.themeTags.map((tag) => (
                <span key={tag} className="op-spec-tag">
                  {tag}
                </span>
              ))}
            </div>
          </div>

          <div data-reveal data-reveal-delay="1">
            <ThemeShowcase locale={locale} />
          </div>

          {/* 3-column quiet detail cards (crisp cards on warm band) */}
          <div className="mt-6 grid grid-cols-1 gap-3 md:grid-cols-3">
            {ui.detailCards.map((card) => (
              <div key={card.title} className="op-card p-5">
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
    </div>
  );
}
