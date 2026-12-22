import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Anchor,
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
import { getRealDemoMedia } from '../lib/media';
import { getShortcuts, useIsMac } from '../lib/platform';

type Locale = 'en' | 'zh';

interface FeaturesProps {
  featuresTitle: string;
  featuresSubtitle: string;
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
        detailCards: [
          {
            title: '按站点独立记忆',
            desc: 'ChatGPT、Claude、DeepSeek 等平台可分别指定偏好的配色方案，打开即自动恢复。',
          },
          {
            title: '原站深浅一键同步',
            desc: `按 ${themeKey} 或跟随系统切换深浅色，AI 原生页面与侧栏同步变色，夜间阅读不刺眼。`,
          },
          {
            title: '自定义 CSS 细节精调',
            desc: '内置样式编辑器可随时微调字体、行距与局部外观，保存即刻在当前站点生效。',
          },
        ],
        outlineTitle: '百屏长对话，实时大纲一键定位',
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
        searchTitle: `按下 ${searchKey}，跨平台全局秒搜 AI 对话`,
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
      }
    : {
        chapters: {
          outline: { num: '01', label: 'Live Outline' },
          search: { num: '02', label: 'Global Search' },
          themes: { num: '03', label: 'Appearance' },
        },
        detailCards: [
          {
            title: 'Per-site theme memory',
            desc: 'Assign different presets to ChatGPT, Claude, or DeepSeek — each platform restores its own look.',
          },
          {
            title: 'Instant light & dark sync',
            desc: `Press ${themeKey} or follow system mode — the host AI page and Ophel panel switch together.`,
          },
          {
            title: 'Live Custom CSS tuning',
            desc: 'Fine-tune typography, spacing, and subtle UI details with Custom CSS that applies immediately.',
          },
        ],
        outlineTitle: 'Live chat outline for long AI conversations.',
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
        searchTitle: `Press ${searchKey} for cross-platform AI chat search.`,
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
  const bufferingTimerRef = useRef<number | null>(null);
  const [hasLoadedVideo, setHasLoadedVideo] = useState(false);
  const [isVideoInView, setIsVideoInView] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [isBuffering, setIsBuffering] = useState(false);
  const [videoTime, setVideoTime] = useState(0);
  const [activeChapter, setActiveChapter] = useState(0);

  const clearBuffering = useCallback(() => {
    if (bufferingTimerRef.current !== null) {
      window.clearTimeout(bufferingTimerRef.current);
      bufferingTimerRef.current = null;
    }
    setIsBuffering(false);
  }, []);

  const scheduleBuffering = useCallback(() => {
    if (bufferingTimerRef.current !== null) return;
    bufferingTimerRef.current = window.setTimeout(() => {
      bufferingTimerRef.current = null;
      const v = videoRef.current;
      // Only surface the indicator if the video is actively trying to play and lacks future frames.
      if (v && !v.paused && v.readyState < 3) {
        setIsBuffering(true);
      }
    }, 320);
  }, []);

  useEffect(() => {
    return () => {
      if (bufferingTimerRef.current !== null) {
        window.clearTimeout(bufferingTimerRef.current);
        bufferingTimerRef.current = null;
      }
    };
  }, []);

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
      { rootMargin: '500px 0px' },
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
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (isVideoInView && !prefersReduced && !userPausedRef.current) {
      v.play().catch(() => clearBuffering());
    } else if (!isVideoInView && !v.paused) {
      v.pause();
    }
  }, [hasLoadedVideo, isVideoInView, clearBuffering]);

  const togglePlay = () => {
    if (!hasLoadedVideo) {
      userPausedRef.current = false;
      setHasLoadedVideo(true);
      scheduleBuffering();
      return;
    }
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      userPausedRef.current = false;
      v.play().catch(() => clearBuffering());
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
        v.play().catch(() => clearBuffering());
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
      scheduleBuffering();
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
    v.play().catch(() => clearBuffering());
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
          <div data-reveal suppressHydrationWarning className="op-sec-head">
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
            <p className={locale === 'en' ? 'op-lede op-lede--split' : 'op-lede'}>
              {locale === 'en' && ui.outlineSub.includes(', ') ? (
                <>
                  {ui.outlineSub.slice(0, ui.outlineSub.indexOf(', ') + 1)}{' '}
                  <br className="hidden sm:inline" />
                  {ui.outlineSub.slice(ui.outlineSub.indexOf(', ') + 2)}
                </>
              ) : (
                ui.outlineSub
              )}
            </p>
          </div>

          <div
            data-reveal
            data-reveal-delay="1"
            suppressHydrationWarning
            className="op-panel-card grid grid-cols-1 lg:grid-cols-[minmax(0,1.28fr)_minmax(0,0.72fr)]"
          >
            {/* Left: Clean DeepSeek real screen recording */}
            <div className="flex flex-col justify-between border-b border-[color:var(--line)] lg:border-r lg:border-b-0">
              <div className="flex items-center justify-between gap-2 border-b border-[color:var(--line)] px-4 py-2.5">
                <span className="inline-flex min-w-0 items-center gap-2 text-[12.5px] font-medium text-[color:var(--muted)]">
                  <span
                    className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                      isPlaying ? 'bg-[color:var(--ok)]' : 'bg-[color:var(--faint)]'
                    }`}
                    aria-hidden="true"
                  />
                  <span className="truncate">{ui.videoBadge}</span>
                  {isBuffering && (
                    <span
                      role="status"
                      aria-live="polite"
                      className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[color:var(--bg-soft)] px-2 py-0.5 text-[11.5px] font-medium text-[color:var(--muted)] [box-shadow:inset_0_0_0_0.5px_var(--line)]"
                    >
                      <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
                      <span>{ui.videoLoading}</span>
                    </span>
                  )}
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={togglePlay}
                    aria-label={isPlaying ? ui.videoPause : ui.videoPlay}
                    title={isPlaying ? ui.videoPause : ui.videoPlay}
                    className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-[8px] bg-[color:var(--bg-soft)] text-[color:var(--title)] [box-shadow:inset_0_0_0_0.5px_var(--line)] hover:bg-[color:var(--wash)] sm:h-8 sm:w-8 sm:rounded-[7px]"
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
                    title={isMuted ? ui.videoUnmute : ui.videoMute}
                    className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-[8px] bg-[color:var(--bg-soft)] text-[color:var(--muted)] [box-shadow:inset_0_0_0_0.5px_var(--line)] hover:text-[color:var(--title)] sm:h-8 sm:w-8 sm:rounded-[7px]"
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
                    title={ui.videoRestart}
                    className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-[8px] bg-[color:var(--bg-soft)] text-[color:var(--muted)] [box-shadow:inset_0_0_0_0.5px_var(--line)] hover:text-[color:var(--title)] sm:h-8 sm:w-8 sm:rounded-[7px]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={openFullscreen}
                    aria-label={ui.videoFullscreen}
                    title={ui.videoFullscreen}
                    className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-[8px] bg-[color:var(--bg-soft)] text-[color:var(--muted)] [box-shadow:inset_0_0_0_0.5px_var(--line)] hover:text-[color:var(--title)] sm:h-8 sm:w-8 sm:rounded-[7px]"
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
                    preload={hasLoadedVideo ? 'auto' : 'none'}
                    onLoadedMetadata={() => {
                      const v = videoRef.current;
                      if (v && pendingSeekRef.current !== null) {
                        v.currentTime = pendingSeekRef.current;
                        pendingSeekRef.current = null;
                      }
                    }}
                    onCanPlay={() => {
                      clearBuffering();
                      const v = videoRef.current;
                      if (v && pendingSeekRef.current !== null) {
                        v.currentTime = pendingSeekRef.current;
                        pendingSeekRef.current = null;
                      }
                    }}
                    onCanPlayThrough={() => clearBuffering()}
                    onWaiting={() => scheduleBuffering()}
                    onStalled={() => scheduleBuffering()}
                    onSeeked={() => {
                      const v = videoRef.current;
                      if (v && v.readyState >= 3) clearBuffering();
                    }}
                    onPlaying={() => {
                      clearBuffering();
                      setIsPlaying(true);
                    }}
                    onPlay={() => setIsPlaying(true)}
                    onPause={() => {
                      clearBuffering();
                      setIsPlaying(false);
                    }}
                    onError={() => {
                      clearBuffering();
                      setIsPlaying(false);
                    }}
                    onTimeUpdate={() => {
                      const v = videoRef.current;
                      if (!v) return;
                      if (v.readyState >= 3 && !v.paused) {
                        clearBuffering();
                      }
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
            <div data-reveal suppressHydrationWarning>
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
            <div data-reveal data-reveal-delay="1" suppressHydrationWarning className="min-w-0">
              <GlobalSearchDemo locale={locale} />
            </div>
          </div>
        </div>
      </section>

      {/* ─── Chapter 03: Live 24-Theme Studio on Warm Tonal Band (separated from Hero stage) ─── */}
      <section id="themes" className="op-sec--banded">
        <div className="op-wrap">
          <div data-reveal suppressHydrationWarning className="op-sec-head">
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
            <p className="op-lede op-lede--split">
              {locale === 'zh' && featuresSubtitle.includes('，') ? (
                <>
                  {featuresSubtitle.slice(0, featuresSubtitle.indexOf('，') + 1)}
                  <br className="hidden sm:inline" />
                  {featuresSubtitle.slice(featuresSubtitle.indexOf('，') + 1)}
                </>
              ) : locale === 'en' && featuresSubtitle.includes(', ') ? (
                <>
                  {featuresSubtitle.slice(0, featuresSubtitle.indexOf(', ') + 1)}{' '}
                  <br className="hidden sm:inline" />
                  {featuresSubtitle.slice(featuresSubtitle.indexOf(', ') + 2)}
                </>
              ) : (
                featuresSubtitle
              )}
            </p>
          </div>

          <div data-reveal data-reveal-delay="1" suppressHydrationWarning>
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
