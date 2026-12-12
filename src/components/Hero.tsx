import React, { useEffect, useRef, useState } from 'react';
import { Check, ChevronRight, Copy, Download, Play, Star } from 'lucide-react';
import { CHROME_STORE_URL, EDGE_STORE_URL, FIREFOX_STORE_URL } from '../i18n';
import { openPromoFilm } from '../lib/media';
import { getAllSupportedSites } from '../lib/supported-platforms';
import {
  createRadialStageTransition,
  type RadialStageTransitionController,
} from '../lib/radial-stage-transition';
import type { SiteTheme } from '../lib/theme';
import { WorkspaceWindow } from './WorkspaceWindow';

interface BrowserCta {
  label: string;
  href: string;
  external?: boolean;
}

interface HeroProps {
  titleLine1: string;
  titleLine2: string;
  description: string;
  primaryCta: string;
  primaryLink: string;
  alternateInstallLabel: string;
  alternateInstallLink: string;
  browserCtas?: Record<string, BrowserCta>;
  version?: string;
  initialStarCount?: string;
  locale?: 'en' | 'zh';
}

type BrowserKey = 'chrome' | 'edge' | 'firefox' | 'safari';

function detectBrowser(): BrowserKey | 'default' {
  const ua = navigator.userAgent;
  if (ua.includes('Firefox/')) return 'firefox';
  if (ua.includes('Edg/')) return 'edge';
  if (
    ua.includes('Safari/') &&
    !ua.includes('Chrome/') &&
    !ua.includes('Chromium/') &&
    !ua.includes('Edg/')
  ) {
    return 'safari';
  }
  if (ua.includes('Chrome/')) return 'chrome';
  return 'default';
}

function isMobileDevice(): boolean {
  return /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
}

const BROWSER_ICONS: Record<string, string> = {
  chrome: '/icons/chrome.svg',
  edge: '/icons/edge.svg',
  firefox: '/icons/firefox.svg',
  safari: '/icons/safari.svg',
};

interface InstallChannel {
  id: BrowserKey | 'userscript';
  label: string;
  href: string;
  external: boolean;
}

function getInstallChannels(locale: 'en' | 'zh'): InstallChannel[] {
  const downloadBase = locale === 'zh' ? '/zh/download/' : '/download/';
  return [
    { id: 'chrome', label: 'Chrome', href: CHROME_STORE_URL, external: true },
    { id: 'edge', label: 'Edge', href: EDGE_STORE_URL, external: true },
    { id: 'firefox', label: 'Firefox', href: FIREFOX_STORE_URL, external: true },
    { id: 'safari', label: 'Safari', href: `${downloadBase}#safari`, external: false },
    {
      id: 'userscript',
      label: locale === 'zh' ? '油猴脚本' : 'Userscript',
      href: `${downloadBase}#userscript`,
      external: false,
    },
  ];
}

const COPY = {
  en: {
    whatsNew: 'See what’s new',
    starBtn: 'Star on GitHub',
    starAria: (count: string | null) =>
      count ? `Star Ophel on GitHub, currently ${count} stars` : 'Star Ophel on GitHub',
    copyDesktopLink: 'Copy link for desktop',
    copiedLink: 'Link copied',
    openSource: 'GPLv3 open source · 100% local',
    watchFilm: 'Watch 80s film',
    listSep: ', ',
    listLastSep: ' & ',
    stripLabel: 'Works across 30+ AI platforms you already use',
    changelogHref: '/changelog/',
  },
  zh: {
    whatsNew: '看看更新了什么',
    starBtn: '为我 Star',
    starAria: (count: string | null) =>
      count ? `为 Ophel 点 Star，当前 ${count} 个 GitHub Star` : '在 GitHub 为 Ophel 点 Star',
    copyDesktopLink: '复制链接到电脑安装',
    copiedLink: '已复制安装链接',
    openSource: 'GPLv3 开源免费 · 数据只存本地',
    watchFilm: '80 秒宣传片',
    listSep: '、',
    listLastSep: ' 与 ',
    stripLabel: '支持 30+ 你已经在用的 AI 平台',
    changelogHref: '/zh/changelog/',
  },
} as const;

function getDocumentSiteTheme(): SiteTheme {
  if (typeof document === 'undefined') return 'light';
  return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
}

export function Hero({
  titleLine1,
  titleLine2,
  description,
  primaryCta,
  primaryLink,
  alternateInstallLink,
  browserCtas,
  version,
  initialStarCount,
  locale = 'en',
}: HeroProps) {
  const [ctaLabel, setCtaLabel] = useState(primaryCta);
  const [ctaHref, setCtaHref] = useState(primaryLink);
  const [ctaExternal, setCtaExternal] = useState(true);
  const [activeBrowser, setActiveBrowser] = useState<BrowserKey>('chrome');
  const [browserIcon, setBrowserIcon] = useState<string | null>('/icons/chrome.svg');
  const [isMobile, setIsMobile] = useState(false);
  const [copied, setCopied] = useState(false);
  const [starCount, setStarCount] = useState<string | null>(initialStarCount ?? null);

  // Sandboxed Hero workbench theme: follows global site theme by default (forcedTheme="auto"),
  // while clicking the panel moon icon toggles ONLY this demo window via a local radial sweep.
  const [heroThemeOverride, setHeroThemeOverride] = useState<SiteTheme | null>(null);
  const heroStageRef = useRef<HTMLDivElement | null>(null);
  const heroBaseRef = useRef<HTMLDivElement | null>(null);
  const heroSnapshotRef = useRef<HTMLDivElement | null>(null);
  const heroTransitionCtrlRef = useRef<RadialStageTransitionController | null>(null);

  if (!heroTransitionCtrlRef.current) {
    heroTransitionCtrlRef.current = createRadialStageTransition();
  }

  useEffect(() => {
    setIsMobile(isMobileDevice());
    const browser = detectBrowser();
    const resolved: BrowserKey = browser === 'default' ? 'chrome' : browser;
    setActiveBrowser(resolved);
    setBrowserIcon(BROWSER_ICONS[resolved] ?? '/icons/chrome.svg');
    const cta = browserCtas?.[browser] ?? browserCtas?.default;
    if (cta) {
      setCtaLabel(cta.label);
      setCtaHref(cta.href);
      setCtaExternal(cta.external !== false);
    }
  }, [browserCtas]);

  useEffect(() => {
    return () => {
      heroTransitionCtrlRef.current?.cancel();
    };
  }, []);

  // Keep exact GitHub Star count synced with Navbar's single ungh.cc fetch/cache.
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem('ophel-gh-stars-v2');
      if (raw) {
        const parsed = JSON.parse(raw) as { exact?: unknown };
        if (typeof parsed.exact === 'string' && /^[\d,]+(?:\.\d+)?[kKmM]?$/.test(parsed.exact)) {
          setStarCount(parsed.exact);
        }
      }
    } catch {
      // Ignore storage access errors
    }

    const onStarsUpdate = (ev: Event) => {
      const exact = (ev as CustomEvent<{ exact?: unknown }>).detail?.exact;
      if (typeof exact === 'string' && /^[\d,]+(?:\.\d+)?[kKmM]?$/.test(exact)) {
        setStarCount(exact);
      }
    };
    window.addEventListener('ophel-stars-update', onStarsUpdate);
    return () => window.removeEventListener('ophel-stars-update', onStarsUpdate);
  }, []);

  // When the global Navbar toggle changes ophel.app's theme, clear any local Hero override so Hero stays in sync.
  useEffect(() => {
    const onGlobalThemeChange = () => {
      heroTransitionCtrlRef.current?.commitInstant(heroBaseRef.current, () => {
        setHeroThemeOverride(null);
      });
    };
    window.addEventListener('ophel-theme-change', onGlobalThemeChange);
    return () => window.removeEventListener('ophel-theme-change', onGlobalThemeChange);
  }, []);

  const handleHeroPanelThemeToggle = (originEl: HTMLButtonElement) => {
    const current: SiteTheme = heroThemeOverride ?? getDocumentSiteTheme();
    const next: SiteTheme = current === 'dark' ? 'light' : 'dark';
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const stage = heroStageRef.current;
    const baseEl = heroBaseRef.current;
    const snapshotEl = heroSnapshotRef.current;
    if (!stage || !baseEl || !snapshotEl || prefersReduced) {
      heroTransitionCtrlRef.current?.commitInstant(baseEl, () => {
        setHeroThemeOverride(next);
      });
      return;
    }

    const rect = stage.getBoundingClientRect();
    const oRect = originEl.getBoundingClientRect();
    const cx = Math.max(16, Math.min(rect.width - 16, oRect.left + oRect.width / 2 - rect.left));
    const cy = Math.max(0, Math.min(rect.height, oRect.top + oRect.height / 2 - rect.top));
    const maxRadius = Math.hypot(Math.max(cx, rect.width - cx), Math.max(cy, rect.height - cy));
    const isShrinking = current === 'dark' && next === 'light';

    heroTransitionCtrlRef.current?.run({
      baseEl,
      snapshotEl,
      direction: isShrinking ? 'shrink' : 'expand',
      x: cx,
      y: cy,
      maxRadius,
      durationMs: isShrinking ? 440 : 500,
      oldTheme: current,
      commitNextTheme: () => setHeroThemeOverride(next),
    });
  };

  const ui = COPY[locale];
  const allSites = getAllSupportedSites(locale);
  const marqueeDurationSec = Math.max(48, allSites.length * 3);
  const allChannels = getInstallChannels(locale);
  const primaryChannel = isMobile
    ? null
    : (allChannels.find((ch) => ch.id === activeBrowser) ?? allChannels[0]);
  const alternateChannels = primaryChannel
    ? allChannels.filter((ch) => ch.id !== primaryChannel.id)
    : allChannels;

  const handleCopyDesktopLink = async () => {
    const url = locale === 'zh' ? 'https://ophel.app/zh/download/' : 'https://ophel.app/download/';
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      window.location.href = alternateInstallLink;
    }
  };

  return (
    <section className="relative overflow-x-clip pt-8 sm:pt-12">
      <div className="op-hero-glow" aria-hidden="true" />
      <div className="op-wrap relative z-10">
        {/* Centered editorial opening: crisp version pill, serif display title, focused CTA pair */}
        <div className="mx-auto flex max-w-[920px] flex-col items-center text-center">
          {version && (
            <a
              href={ui.changelogHref}
              className="group mb-5 inline-flex items-center gap-2 rounded-full bg-[color:var(--card)]/85 py-1.5 pr-3.5 pl-3 text-[12.5px] font-[450] text-[color:var(--muted)] [box-shadow:var(--shadow)] backdrop-blur-sm transition-colors hover:bg-[color:var(--card)] hover:text-[color:var(--title)] sm:mb-6 sm:text-[13px]"
            >
              <span
                className="h-1.5 w-1.5 shrink-0 rounded-full bg-[color:var(--accent-vivid)]"
                aria-hidden="true"
              />
              <span className="inline-flex items-center gap-1.5 tabular-nums">
                <span className="font-mono font-medium text-[color:var(--title)]">v{version}</span>
                <span aria-hidden="true" className="opacity-45">
                  ·
                </span>
                <span>{ui.whatsNew}</span>
              </span>
              <ChevronRight
                className="h-3.5 w-3.5 opacity-55 transition-transform group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </a>
          )}

          <h1 className="op-h1">
            <span className={locale === 'zh' ? 'inline-block' : undefined}>{titleLine1}</span>
            {locale === 'en' ? ' ' : ''}
            <span className={locale === 'zh' ? 'inline-block' : undefined}>{titleLine2}</span>
          </h1>

          <p className="op-lede mt-4 sm:mt-5">
            {locale === 'zh' && description.includes('，')
              ? description.split('，').map((part, idx, arr) => (
                  <span key={idx} className="inline-block">
                    {part}
                    {idx < arr.length - 1 ? '，' : ''}
                  </span>
                ))
              : description}
          </p>

          {/* Clean 2-button CTA pair: Browser-matched Install + Exact-count Star on GitHub */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5 sm:mt-7 sm:gap-3">
            {isMobile ? (
              <button
                type="button"
                id="hero-primary-cta"
                onClick={handleCopyDesktopLink}
                className="op-btn-primary op-btn-pill"
              >
                {copied ? (
                  <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                ) : (
                  <Copy className="h-4 w-4 shrink-0" aria-hidden="true" />
                )}
                <span>{copied ? ui.copiedLink : ui.copyDesktopLink}</span>
              </button>
            ) : (
              <a
                id="hero-primary-cta"
                href={ctaHref}
                {...(ctaExternal ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                className="op-btn-primary op-btn-pill group"
              >
                {browserIcon ? (
                  <img
                    src={browserIcon}
                    alt=""
                    width="17"
                    height="17"
                    className="h-[17px] w-[17px] shrink-0"
                  />
                ) : (
                  <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
                )}
                <span>{ctaLabel}</span>
              </a>
            )}

            <a
              href="https://github.com/urzeye/ophel"
              target="_blank"
              rel="noopener noreferrer"
              aria-label={ui.starAria(starCount)}
              className="op-btn-secondary op-btn-pill group"
            >
              <Star
                className="h-[15px] w-[15px] shrink-0 text-[color:var(--amber)] transition-transform duration-200 group-hover:scale-110 group-hover:fill-[color:var(--amber)]"
                aria-hidden="true"
              />
              <span>{ui.starBtn}</span>
              <span
                data-ophel-stars-exact
                hidden={!starCount}
                className="inline-flex items-center rounded-full bg-[color:var(--bg-soft)] px-2 py-0.5 font-mono text-[12px] font-medium text-[color:var(--muted)] tabular-nums transition-colors group-hover:text-[color:var(--title)]"
              >
                {starCount ?? ''}
              </span>
            </a>
          </div>

          {/* Single quiet channel line: active browser muted, alternatives underlined */}
          <p className="mt-3.5 flex flex-wrap items-center justify-center gap-x-2 gap-y-1.5 text-[13px] font-[450] text-[color:var(--faint)] sm:mt-4">
            <span className="inline-flex flex-wrap items-center justify-center gap-x-2 gap-y-1">
              {primaryChannel && (
                <>
                  <span>{primaryChannel.label}</span>
                  <span aria-hidden="true">·</span>
                </>
              )}
              <span>
                {alternateChannels.map((ch, idx) => (
                  <React.Fragment key={ch.id}>
                    {idx > 0 && (
                      <span>
                        {idx === alternateChannels.length - 1 ? ui.listLastSep : ui.listSep}
                      </span>
                    )}
                    <a
                      href={ch.href}
                      {...(ch.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                      className="underline decoration-[color:var(--faint)]/50 underline-offset-[3px] transition-colors hover:text-[color:var(--title)] hover:decoration-current"
                    >
                      {ch.label}
                    </a>
                  </React.Fragment>
                ))}
              </span>
            </span>
            <span aria-hidden="true" className="hidden sm:inline">
              ·
            </span>
            <span className="inline-flex flex-wrap items-center justify-center gap-x-2 gap-y-1">
              <span>{ui.openSource}</span>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={() => openPromoFilm(0)}
                className="inline-flex cursor-pointer items-center gap-1 font-medium text-[color:var(--title)] underline decoration-[color:var(--line-strong)] underline-offset-[3px] transition-colors hover:decoration-current"
              >
                <Play className="h-3 w-3 fill-current opacity-80" aria-hidden="true" />
                <span>{ui.watchFilm}</span>
              </button>
            </span>
          </p>
        </div>

        {/* Full-width 1200px interactive live workspace stage (sandboxed local radial theme switch) */}
        <div
          ref={heroStageRef}
          data-testid="hero-workspace-stage"
          className="op-stage-frame relative mt-8 sm:mt-10"
        >
          <div ref={heroBaseRef} className="relative z-0 isolate">
            <WorkspaceWindow
              locale={locale}
              forcedTheme={heroThemeOverride ?? 'auto'}
              interactive={true}
              autoDemoSequence={['q1', 'isolation', 'failover', 'metrics']}
              onHeaderThemeToggle={handleHeroPanelThemeToggle}
            />
          </div>

          <div
            ref={heroSnapshotRef}
            aria-hidden="true"
            inert
            className="pointer-events-none absolute inset-0 isolate"
            style={{ display: 'none' }}
          />
        </div>

        {/* Quiet slow scrolling platform marquee across all supported sites */}
        <div className="mt-12 sm:mt-14" aria-label={ui.stripLabel}>
          <p className="mb-4 text-center text-[13.5px] font-[450] text-[color:var(--faint)]">
            {ui.stripLabel}
          </p>
          <div className="op-platform-marquee">
            <div
              className="op-platform-marquee-track"
              style={{ animationDuration: `${marqueeDurationSec}s` }}
            >
              {[0, 1].map((copyIdx) => (
                <div
                  key={copyIdx}
                  className="op-platform-marquee-group"
                  aria-hidden={copyIdx === 1 || undefined}
                >
                  {allSites.map((platform) => (
                    <a
                      key={`${copyIdx}-${platform.id}`}
                      href="#platforms"
                      tabIndex={copyIdx === 1 ? -1 : undefined}
                      className="inline-flex shrink-0 items-center gap-2 text-[14px] font-[450] text-[color:var(--muted)] transition-colors hover:text-[color:var(--title)]"
                    >
                      <img
                        src={platform.iconSrc}
                        alt=""
                        width="18"
                        height="18"
                        loading="lazy"
                        decoding="async"
                        className={`h-[18px] w-[18px] shrink-0 rounded-[4px] object-contain ${
                          platform.invertOnDark ? 'icon-invert-on-dark' : ''
                        }`}
                      />
                      <span className="whitespace-nowrap">{platform.label}</span>
                    </a>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
