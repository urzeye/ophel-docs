import React, { useEffect, useRef, useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import {
  createRadialStageTransition,
  type RadialStageTransitionController,
} from '../lib/radial-stage-transition';
import type { SiteTheme } from '../lib/theme';
import { WorkspaceWindow } from './WorkspaceWindow';

export interface OphelThemeShowcasePreset {
  id: string;
  mode: 'light' | 'dark';
  nameZh: string;
  nameEn: string;
  swatchBg: string;
  swatchAccent: string;
  vars: Record<string, string>;
}

/**
 * Curated 8 iconic presets (4 light + 4 dark) from Ophel's 24 built-in themes,
 * ported verbatim from ophel/src/utils/themes/{light,dark}/index.ts:
 * Light: Google Gradient, Sakura, Monochrome Pro, Blue Porcelain
 * Dark:  Classic Dark, Cyberpunk, Midnight Blue, Dracula
 */
const SHOWCASE_PRESETS: OphelThemeShowcasePreset[] = [
  {
    id: 'google-gradient',
    mode: 'light',
    nameZh: 'Google 渐变',
    nameEn: 'Google Gradient',
    swatchBg: '#ffffff',
    swatchAccent: '#4285f4',
    vars: {
      '--gh-bg': '#ffffff',
      '--gh-bg-secondary': '#f9fafb',
      '--gh-bg-tertiary': '#f3f4f6',
      '--gh-tray-bg': '#f4f5f7',
      '--gh-text': '#1f2937',
      '--gh-text-secondary': '#6b7280',
      '--gh-text-tertiary': '#8d94a1',
      '--gh-text-on-primary': '#ffffff',
      '--gh-border': '#e5e7eb',
      '--gh-hover': '#f3f4f6',
      '--gh-primary': '#4285f4',
      '--gh-primary-text': '#1a73e8',
      '--gh-secondary': '#34a853',
      '--gh-sparkle-start': '#4285f4',
      '--gh-sparkle-end': '#34a853',
      '--gh-header-bg': 'linear-gradient(135deg, #f0f5ff 0%, #eefaf3 100%)',
      '--gh-tab-rail-bg': 'rgba(249, 250, 251, 0.92)',
      '--gh-primary-soft': 'rgba(66, 133, 244, 0.11)',
      '--gh-primary-border': 'rgba(66, 133, 244, 0.22)',
      '--gh-folder-default': '#e0f2fe',
      '--gh-folder-1': '#fdf2f8',
      '--gh-folder-2': '#eff6ff',
      '--gh-folder-3': '#ecfdf5',
      '--gh-outline-sync-bg': 'rgba(52, 211, 153, 0.12)',
      '--gh-outline-sync-border': '#10b981',
      '--gh-code-bg': '#fafbfc',
      '--gh-code-header': '#f4f5f7',
      '--gh-chat-bubble-bg': '#f2f4f7',
    },
  },
  {
    id: 'sakura',
    mode: 'light',
    nameZh: '樱花物语',
    nameEn: 'Sakura',
    swatchBg: '#fff5f7',
    swatchAccent: '#fb7185',
    vars: {
      '--gh-bg': '#fff9fa',
      '--gh-bg-secondary': '#fff0f3',
      '--gh-bg-tertiary': '#ffe4e9',
      '--gh-tray-bg': '#ffeff2',
      '--gh-text': '#4a0418',
      '--gh-text-secondary': '#9d4f64',
      '--gh-text-tertiary': '#be7187',
      '--gh-text-on-primary': '#ffffff',
      '--gh-border': '#fecdd3',
      '--gh-hover': '#ffe4e9',
      '--gh-primary': '#f43f5e',
      '--gh-primary-text': '#be123c',
      '--gh-secondary': '#fb7185',
      '--gh-sparkle-start': '#fb7185',
      '--gh-sparkle-end': '#f43f5e',
      '--gh-header-bg': 'linear-gradient(135deg, #ffe9ee 0%, #fff1f2 100%)',
      '--gh-tab-rail-bg': '#fff0f3',
      '--gh-primary-soft': 'rgba(244, 63, 94, 0.12)',
      '--gh-primary-border': 'rgba(244, 63, 94, 0.26)',
      '--gh-folder-default': '#ffe4e9',
      '--gh-folder-1': '#fdf2f8',
      '--gh-folder-2': '#fff1f2',
      '--gh-folder-3': '#ecfdf5',
      '--gh-outline-sync-bg': 'rgba(16, 185, 129, 0.12)',
      '--gh-outline-sync-border': '#34d399',
      '--gh-code-bg': '#fff5f7',
      '--gh-code-header': '#ffe9ee',
      '--gh-chat-bubble-bg': '#ffe4e9',
    },
  },
  {
    id: 'mono-pro',
    mode: 'light',
    nameZh: '极致黑白',
    nameEn: 'Monochrome',
    swatchBg: '#ffffff',
    swatchAccent: '#18181b',
    vars: {
      '--gh-bg': '#ffffff',
      '--gh-bg-secondary': '#f4f4f5',
      '--gh-bg-tertiary': '#e4e4e7',
      '--gh-tray-bg': '#f1f1f3',
      '--gh-text': '#09090b',
      '--gh-text-secondary': '#52525b',
      '--gh-text-tertiary': '#71717a',
      '--gh-text-on-primary': '#ffffff',
      '--gh-border': '#e4e4e7',
      '--gh-hover': '#f4f4f5',
      '--gh-primary': '#18181b',
      '--gh-primary-text': '#18181b',
      '--gh-secondary': '#3f3f46',
      '--gh-sparkle-start': '#18181b',
      '--gh-sparkle-end': '#52525b',
      '--gh-header-bg': 'linear-gradient(135deg, #f4f4f5 0%, #fafafa 100%)',
      '--gh-tab-rail-bg': '#f4f4f5',
      '--gh-primary-soft': 'rgba(24, 24, 27, 0.08)',
      '--gh-primary-border': 'rgba(24, 24, 27, 0.18)',
      '--gh-folder-default': '#f4f4f5',
      '--gh-folder-1': '#f4f4f5',
      '--gh-folder-2': '#f4f4f5',
      '--gh-folder-3': '#f4f4f5',
      '--gh-outline-sync-bg': 'rgba(220, 38, 38, 0.09)',
      '--gh-outline-sync-border': '#ef4444',
      '--gh-code-bg': '#fafafa',
      '--gh-code-header': '#f4f4f5',
      '--gh-chat-bubble-bg': '#f4f4f5',
    },
  },
  {
    id: 'porcelain',
    mode: 'light',
    nameZh: '青花瓷',
    nameEn: 'Porcelain',
    swatchBg: '#f9fbff',
    swatchAccent: '#1e4e79',
    vars: {
      '--gh-bg': '#f9fbff',
      '--gh-bg-secondary': '#eff6ff',
      '--gh-bg-tertiary': '#e0e7ff',
      '--gh-tray-bg': '#edf3fc',
      '--gh-text': '#1e4e79',
      '--gh-text-secondary': '#4e7ca1',
      '--gh-text-tertiary': '#64748b',
      '--gh-text-on-primary': '#ffffff',
      '--gh-border': 'rgba(78, 124, 161, 0.22)',
      '--gh-hover': '#eff6ff',
      '--gh-primary': '#1e4e79',
      '--gh-primary-text': '#1e4e79',
      '--gh-secondary': '#4e7ca1',
      '--gh-sparkle-start': '#1e4e79',
      '--gh-sparkle-end': '#4e7ca1',
      '--gh-header-bg': 'linear-gradient(135deg, #eaf2fc 0%, #f2f7ff 100%)',
      '--gh-tab-rail-bg': '#eff6ff',
      '--gh-primary-soft': 'rgba(30, 78, 121, 0.1)',
      '--gh-primary-border': 'rgba(30, 78, 121, 0.24)',
      '--gh-folder-default': '#eff6ff',
      '--gh-folder-1': '#fdf2f8',
      '--gh-folder-2': '#eff6ff',
      '--gh-folder-3': '#ecfdf5',
      '--gh-outline-sync-bg': 'rgba(185, 28, 28, 0.1)',
      '--gh-outline-sync-border': '#dc2626',
      '--gh-code-bg': '#f4f8ff',
      '--gh-code-header': '#eaf2fc',
      '--gh-chat-bubble-bg': '#eaf2fc',
    },
  },
  {
    id: 'classic-dark',
    mode: 'dark',
    nameZh: '经典深黑',
    nameEn: 'Classic Dark',
    swatchBg: '#1e1e1e',
    swatchAccent: '#818cf8',
    vars: {
      '--gh-bg': '#1e1e1e',
      '--gh-bg-secondary': '#141414',
      '--gh-bg-tertiary': '#262626',
      '--gh-tray-bg': '#121316',
      '--gh-text': '#e3e3e3',
      '--gh-text-secondary': '#a0a0a0',
      '--gh-text-tertiary': '#757c87',
      '--gh-text-on-primary': '#ffffff',
      '--gh-border': '#333333',
      '--gh-hover': '#262626',
      '--gh-primary': '#818cf8',
      '--gh-primary-text': '#a5b4fc',
      '--gh-secondary': '#6366f1',
      '--gh-sparkle-start': '#8ab4f8',
      '--gh-sparkle-end': '#81c995',
      '--gh-header-bg': 'linear-gradient(135deg, #232429 0%, #1e1e1e 100%)',
      '--gh-tab-rail-bg': '#18181b',
      '--gh-primary-soft': 'rgba(129, 140, 248, 0.18)',
      '--gh-primary-border': 'rgba(129, 140, 248, 0.3)',
      '--gh-folder-default': 'rgba(66, 133, 244, 0.16)',
      '--gh-folder-1': 'rgba(244, 114, 182, 0.16)',
      '--gh-folder-2': 'rgba(96, 165, 250, 0.16)',
      '--gh-folder-3': 'rgba(52, 211, 153, 0.16)',
      '--gh-outline-sync-bg': 'rgba(251, 191, 36, 0.15)',
      '--gh-outline-sync-border': '#f59e0b',
      '--gh-code-bg': '#16181d',
      '--gh-code-header': '#1c1f26',
      '--gh-chat-bubble-bg': '#26282e',
    },
  },
  {
    id: 'cyberpunk',
    mode: 'dark',
    nameZh: '赛博霓虹',
    nameEn: 'Cyberpunk',
    swatchBg: '#09090d',
    swatchAccent: '#f472b6',
    vars: {
      '--gh-bg': '#0a0a0e',
      '--gh-bg-secondary': '#121218',
      '--gh-bg-tertiary': '#1b1b24',
      '--gh-tray-bg': '#050508',
      '--gh-text': '#ececf1',
      '--gh-text-secondary': '#a3a3b5',
      '--gh-text-tertiary': '#737388',
      '--gh-text-on-primary': '#050505',
      '--gh-border': '#2e2e3d',
      '--gh-hover': '#1b1b24',
      '--gh-primary': '#f472b6',
      '--gh-primary-text': '#f472b6',
      '--gh-secondary': '#22d3ee',
      '--gh-sparkle-start': '#f472b6',
      '--gh-sparkle-end': '#22d3ee',
      '--gh-header-bg': 'linear-gradient(135deg, #1a0f1f 0%, #0d1720 100%)',
      '--gh-tab-rail-bg': '#0e0e14',
      '--gh-primary-soft': 'rgba(244, 114, 182, 0.18)',
      '--gh-primary-border': 'rgba(244, 114, 182, 0.34)',
      '--gh-folder-default': 'rgba(244, 114, 182, 0.16)',
      '--gh-folder-1': 'rgba(34, 211, 238, 0.16)',
      '--gh-folder-2': 'rgba(167, 139, 250, 0.16)',
      '--gh-folder-3': 'rgba(52, 211, 153, 0.16)',
      '--gh-outline-sync-bg': 'rgba(250, 204, 21, 0.15)',
      '--gh-outline-sync-border': '#eab308',
      '--gh-code-bg': '#0e0e14',
      '--gh-code-header': '#171720',
      '--gh-chat-bubble-bg': '#1b1b24',
    },
  },
  {
    id: 'midnight-blue',
    mode: 'dark',
    nameZh: '午夜蓝',
    nameEn: 'Midnight Blue',
    swatchBg: '#0f172a',
    swatchAccent: '#60a5fa',
    vars: {
      '--gh-bg': '#0f172a',
      '--gh-bg-secondary': '#0b1222',
      '--gh-bg-tertiary': '#1e293b',
      '--gh-tray-bg': '#080e1c',
      '--gh-text': '#e2e8f0',
      '--gh-text-secondary': '#94a3b8',
      '--gh-text-tertiary': '#64748b',
      '--gh-text-on-primary': '#0f172a',
      '--gh-border': '#334155',
      '--gh-hover': '#1e293b',
      '--gh-primary': '#60a5fa',
      '--gh-primary-text': '#93c5fd',
      '--gh-secondary': '#3b82f6',
      '--gh-sparkle-start': '#60a5fa',
      '--gh-sparkle-end': '#38bdf8',
      '--gh-header-bg': 'linear-gradient(135deg, #16233d 0%, #111c33 100%)',
      '--gh-tab-rail-bg': '#0d1527',
      '--gh-primary-soft': 'rgba(96, 165, 250, 0.18)',
      '--gh-primary-border': 'rgba(96, 165, 250, 0.32)',
      '--gh-folder-default': 'rgba(96, 165, 250, 0.16)',
      '--gh-folder-1': 'rgba(244, 114, 182, 0.16)',
      '--gh-folder-2': 'rgba(56, 189, 248, 0.16)',
      '--gh-folder-3': 'rgba(52, 211, 153, 0.16)',
      '--gh-outline-sync-bg': 'rgba(251, 191, 36, 0.15)',
      '--gh-outline-sync-border': '#f59e0b',
      '--gh-code-bg': '#0b1222',
      '--gh-code-header': '#141f36',
      '--gh-chat-bubble-bg': '#1e293b',
    },
  },
  {
    id: 'dracula',
    mode: 'dark',
    nameZh: '德古拉',
    nameEn: 'Dracula',
    swatchBg: '#282a36',
    swatchAccent: '#ff79c6',
    vars: {
      '--gh-bg': '#282a36',
      '--gh-bg-secondary': '#21222c',
      '--gh-bg-tertiary': '#44475a',
      '--gh-tray-bg': '#1d1e27',
      '--gh-text': '#f8f8f2',
      '--gh-text-secondary': '#bd93f9',
      '--gh-text-tertiary': '#8c99c8',
      '--gh-text-on-primary': '#282a36',
      '--gh-border': '#44475a',
      '--gh-hover': '#3a3d4f',
      '--gh-primary': '#ff79c6',
      '--gh-primary-text': '#ff79c6',
      '--gh-secondary': '#bd93f9',
      '--gh-sparkle-start': '#bd93f9',
      '--gh-sparkle-end': '#ff79c6',
      '--gh-header-bg': 'linear-gradient(135deg, #262836 0%, #21222c 100%)',
      '--gh-tab-rail-bg': '#21222c',
      '--gh-primary-soft': 'rgba(255, 121, 198, 0.18)',
      '--gh-primary-border': 'rgba(255, 121, 198, 0.34)',
      '--gh-folder-default': 'rgba(189, 147, 249, 0.16)',
      '--gh-folder-1': 'rgba(255, 121, 198, 0.16)',
      '--gh-folder-2': 'rgba(139, 233, 253, 0.16)',
      '--gh-folder-3': 'rgba(80, 250, 123, 0.16)',
      '--gh-outline-sync-bg': 'rgba(74, 222, 128, 0.15)',
      '--gh-outline-sync-border': '#22c55e',
      '--gh-code-bg': '#21222c',
      '--gh-code-header': '#2c2e3d',
      '--gh-chat-bubble-bg': '#343746',
    },
  },
];

const AUTO_TOUR_ORDER = [
  'google-gradient',
  'sakura',
  'classic-dark',
  'porcelain',
  'cyberpunk',
  'mono-pro',
  'midnight-blue',
  'dracula',
] as const;

export function ThemeShowcase({ locale = 'en' }: { locale?: 'en' | 'zh' }) {
  const isZh = locale === 'zh';
  const stageRef = useRef<HTMLDivElement | null>(null);
  const baseRef = useRef<HTMLDivElement | null>(null);
  const snapshotRef = useRef<HTMLDivElement | null>(null);
  const transitionCtrlRef = useRef<RadialStageTransitionController | null>(null);
  const lastLightIdRef = useRef<string>('google-gradient');
  const lastDarkIdRef = useRef<string>('classic-dark');
  const swatchRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const userInteractedRef = useRef(false);
  const isHoveredRef = useRef(false);
  const isInViewRef = useRef(false);
  const autoDemoTimerRef = useRef<number | null>(null);

  if (!transitionCtrlRef.current) {
    transitionCtrlRef.current = createRadialStageTransition();
  }

  const [activeId, setActiveId] = useState<string>('google-gradient');
  const [isAutoTouring, setIsAutoTouring] = useState(false);
  const activeIdRef = useRef<string>(activeId);
  activeIdRef.current = activeId;

  const activePreset = SHOWCASE_PRESETS.find((p) => p.id === activeId) ?? SHOWCASE_PRESETS[0];
  const lightGroup = SHOWCASE_PRESETS.filter((p) => p.mode === 'light');
  const darkGroup = SHOWCASE_PRESETS.filter((p) => p.mode === 'dark');

  const clearAutoTimer = () => {
    if (autoDemoTimerRef.current !== null) {
      window.clearTimeout(autoDemoTimerRef.current);
      autoDemoTimerRef.current = null;
    }
  };

  const stopAutoTour = () => {
    userInteractedRef.current = true;
    clearAutoTimer();
    setIsAutoTouring(false);
  };

  useEffect(() => {
    return () => {
      clearAutoTimer();
      transitionCtrlRef.current?.cancel();
    };
  }, []);

  // Sync with the global Navbar theme on initial mount and whenever ophel.app toggles light/dark,
  // while clicks inside this showcase remain strictly sandboxed to this demo window.
  useEffect(() => {
    const updatePresetForSiteTheme = (siteTheme: SiteTheme) => {
      setActiveId((prev) => {
        const curr = SHOWCASE_PRESETS.find((p) => p.id === prev);
        if (curr && curr.mode === siteTheme) return prev;
        return siteTheme === 'dark' ? lastDarkIdRef.current : lastLightIdRef.current;
      });
    };

    const initialSiteTheme: SiteTheme =
      document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
    updatePresetForSiteTheme(initialSiteTheme);

    const handleGlobalThemeChange = (e: Event) => {
      const detail = (e as CustomEvent<{ theme?: SiteTheme }>).detail;
      const nextTheme: SiteTheme =
        detail?.theme === 'dark' ||
        (!detail?.theme && document.documentElement.getAttribute('data-theme') === 'dark')
          ? 'dark'
          : 'light';
      transitionCtrlRef.current?.commitInstant(baseRef.current, () => {
        updatePresetForSiteTheme(nextTheme);
      });
    };

    window.addEventListener('ophel-theme-change', handleGlobalThemeChange);
    return () => window.removeEventListener('ophel-theme-change', handleGlobalThemeChange);
  }, []);

  const triggerPresetChange = (
    targetId: string,
    originEl?: HTMLElement | null,
    explicitPoint?: { clientX: number; clientY: number },
    fromAutoDemo = false,
  ) => {
    if (!fromAutoDemo) {
      stopAutoTour();
    }
    const currentId = activeIdRef.current;
    if (targetId === currentId) return;
    const currentPreset = SHOWCASE_PRESETS.find((p) => p.id === currentId) ?? SHOWCASE_PRESETS[0];
    const nextPreset = SHOWCASE_PRESETS.find((p) => p.id === targetId);
    if (!nextPreset) return;

    if (nextPreset.mode === 'light') {
      lastLightIdRef.current = nextPreset.id;
    } else {
      lastDarkIdRef.current = nextPreset.id;
    }

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const stage = stageRef.current;
    const baseEl = baseRef.current;
    const snapshotEl = snapshotRef.current;
    if (!stage || !baseEl || !snapshotEl || prefersReduced) {
      transitionCtrlRef.current?.commitInstant(baseEl, () => {
        setActiveId(targetId);
      });
      return;
    }

    const rect = stage.getBoundingClientRect();
    let cx = rect.width * 0.5;
    let cy = 0;

    if (originEl) {
      const oRect = originEl.getBoundingClientRect();
      cx = oRect.left + oRect.width / 2 - rect.left;
      cy = oRect.top + oRect.height / 2 - rect.top;
    } else if (explicitPoint) {
      cx = explicitPoint.clientX - rect.left;
      cy = explicitPoint.clientY - rect.top;
    }

    const clampedX = Math.max(16, Math.min(rect.width - 16, cx));
    const clampedY = Math.max(0, Math.min(rect.height, cy));
    const maxRadius = Math.hypot(
      Math.max(clampedX, rect.width - clampedX),
      Math.max(clampedY, rect.height - clampedY),
    );

    const isShrinking = currentPreset.mode === 'dark' && nextPreset.mode === 'light';

    transitionCtrlRef.current?.run({
      baseEl,
      snapshotEl,
      direction: isShrinking ? 'shrink' : 'expand',
      x: clampedX,
      y: clampedY,
      maxRadius,
      durationMs: isShrinking ? 460 : 520,
      oldTheme: currentPreset.mode,
      commitNextTheme: () => setActiveId(targetId),
    });
  };

  const triggerPresetChangeRef = useRef(triggerPresetChange);
  triggerPresetChangeRef.current = triggerPresetChange;

  // Continuous gentle Light <-> Dark theme tour while visible; pauses on hover/offscreen, yields permanently on user click.
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || typeof IntersectionObserver === 'undefined') return;
    const prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const scheduleNext = (delayMs: number) => {
      clearAutoTimer();
      if (userInteractedRef.current || !isInViewRef.current) return;
      setIsAutoTouring(true);
      autoDemoTimerRef.current = window.setTimeout(() => {
        autoDemoTimerRef.current = null;
        if (userInteractedRef.current || !isInViewRef.current) return;
        if (isHoveredRef.current || document.visibilityState !== 'visible') {
          scheduleNext(1400);
          return;
        }
        const currIdx = AUTO_TOUR_ORDER.indexOf(
          activeIdRef.current as (typeof AUTO_TOUR_ORDER)[number],
        );
        const nextId = AUTO_TOUR_ORDER[(currIdx + 1) % AUTO_TOUR_ORDER.length];
        triggerPresetChangeRef.current(nextId, swatchRefs.current[nextId], undefined, true);
        scheduleNext(3400);
      }, delayMs);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = Boolean(entries[0]?.isIntersecting);
        isInViewRef.current = visible;
        if (visible && !userInteractedRef.current) {
          scheduleNext(1100);
        } else {
          clearAutoTimer();
          setIsAutoTouring(false);
        }
      },
      { threshold: 0.35 },
    );

    observer.observe(stage);
    return () => {
      observer.disconnect();
      clearAutoTimer();
    };
  }, []);

  const handleModeToggle = (el: HTMLElement | null) => {
    const nextId = activePreset.mode === 'dark' ? lastLightIdRef.current : lastDarkIdRef.current;
    triggerPresetChange(nextId, el);
  };

  const renderSwatchButton = (preset: OphelThemeShowcasePreset) => {
    const selected = preset.id === activeId;
    const label = isZh ? preset.nameZh : preset.nameEn;
    return (
      <button
        key={preset.id}
        ref={(el) => {
          swatchRefs.current[preset.id] = el;
        }}
        type="button"
        aria-pressed={selected}
        onClick={(e) => triggerPresetChange(preset.id, e.currentTarget)}
        className={`inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-2.5 text-[12px] font-medium whitespace-nowrap transition-all ${
          selected
            ? 'bg-[color:var(--bg-soft)] text-[color:var(--title)] [box-shadow:inset_0_0_0_1px_var(--line-strong)]'
            : 'text-[color:var(--muted)] hover:bg-[color:var(--wash)] hover:text-[color:var(--title)]'
        }`}
      >
        <span
          aria-hidden="true"
          className="relative h-3.5 w-3.5 shrink-0 overflow-hidden rounded-full ring-1 ring-black/15 dark:ring-white/20"
          style={{
            background: `linear-gradient(135deg, ${preset.swatchBg} 50%, ${preset.swatchAccent} 50%)`,
          }}
        />
        <span>{label}</span>
      </button>
    );
  };

  return (
    <div
      onPointerEnter={() => {
        isHoveredRef.current = true;
      }}
      onPointerLeave={() => {
        isHoveredRef.current = false;
      }}
    >
      {/* Curated Ophel 24-preset interactive swatch bar (4 light + 4 dark + 16 more = 24) */}
      <div
        data-testid="theme-swatch-bar"
        className="mb-4 flex items-center justify-between gap-2 rounded-[14px] bg-[color:var(--card)] px-2.5 py-2 [box-shadow:var(--shadow)]"
      >
        <div className="flex min-w-0 flex-1 flex-nowrap items-center gap-0.5 overflow-x-auto pr-3 no-scrollbar [mask-image:linear-gradient(to_right,black_0%,black_88%,transparent_100%)] sm:gap-1 lg:pr-0 lg:[mask-image:none]">
          <span className="shrink-0 px-1 text-[12px] font-medium text-[color:var(--faint)]">
            {isZh ? '浅色' : 'Light'}
          </span>
          {lightGroup.map(renderSwatchButton)}
          <span
            aria-hidden="true"
            className="mx-1 inline-block h-4 w-px shrink-0 bg-[color:var(--line-strong)]"
          />
          <span className="shrink-0 px-1 text-[12px] font-medium text-[color:var(--faint)]">
            {isZh ? '深色' : 'Dark'}
          </span>
          {darkGroup.map(renderSwatchButton)}
          <span className="ml-0.5 hidden shrink-0 rounded-full bg-[color:var(--chip)] px-2 py-0.5 text-[12px] font-medium whitespace-nowrap text-[color:var(--faint)] xl:inline-flex">
            {isZh ? '+16 套预置' : '+16'}
          </span>
        </div>

        <button
          type="button"
          onClick={(e) => handleModeToggle(e.currentTarget)}
          className="group inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-[color:var(--card)] px-2.5 text-[12px] font-medium whitespace-nowrap text-[color:var(--title)] [box-shadow:var(--shadow)] transition-colors hover:bg-[color:var(--wash)]"
        >
          {activePreset.mode === 'dark' ? (
            <Sun
              className="h-3.5 w-3.5 text-[color:var(--accent)] transition-transform duration-200 group-hover:rotate-12"
              aria-hidden="true"
            />
          ) : (
            <Moon
              className="h-3.5 w-3.5 text-[color:var(--accent)] transition-transform duration-200 group-hover:-rotate-12"
              aria-hidden="true"
            />
          )}
          <span>
            {activePreset.mode === 'dark'
              ? isZh
                ? '切到浅色'
                : 'Light mode'
              : isZh
                ? '切到深色'
                : 'Dark mode'}
          </span>
        </button>
      </div>

      {/* Live interactive workbench with smooth circular clip-path theme transition */}
      <div
        ref={stageRef}
        data-testid="theme-showcase-stage"
        data-active-preset={activePreset.id}
        onPointerDown={stopAutoTour}
        className="op-stage-frame relative"
      >
        <div ref={baseRef} className="relative z-0 isolate">
          <WorkspaceWindow
            locale={locale}
            forcedTheme={activePreset.mode}
            themeOverrides={activePreset.vars as React.CSSProperties}
            defaultTab="chats"
            defaultChatId="c-launch"
            interactive={true}
            compact
            onHeaderThemeToggle={(originEl) => handleModeToggle(originEl)}
          />
        </div>

        <div
          ref={snapshotRef}
          aria-hidden="true"
          inert
          className="pointer-events-none absolute inset-0 isolate"
          style={{ display: 'none' }}
        />
      </div>

      <div className="mt-3 flex items-center justify-between px-1 text-[13px] text-[color:var(--faint)]">
        <span>
          {isZh ? '当前预置：' : 'Active preset: '}
          <strong className="font-medium text-[color:var(--title)]">
            {isZh ? activePreset.nameZh : activePreset.nameEn}
          </strong>
        </span>
        <span className="hidden items-center gap-2 sm:inline-flex">
          {isAutoTouring ? (
            <>
              <span
                className="op-bento-pulse h-1.5 w-1.5 rounded-full bg-[color:var(--accent-vivid)]"
                aria-hidden="true"
              />
              <span>
                {isZh
                  ? '自动轮播演示换肤 · 点击任意配色或面板即刻接管'
                  : 'Auto-previewing themes · Click any swatch or panel to take over'}
              </span>
            </>
          ) : (
            <span>
              {isZh
                ? '点击上方配色或面板日夜图标，预览面板与 AI 页面同步换肤'
                : 'Click any swatch or the panel theme icon to preview live panel & page sync'}
            </span>
          )}
        </span>
      </div>
    </div>
  );
}
