import React, { useEffect, useRef, useState } from 'react';
import { Check, ChevronRight, Copy, Download } from 'lucide-react';
import { CHROME_STORE_URL, EDGE_STORE_URL, FIREFOX_STORE_URL } from '../i18n';
import { getAllSupportedSites } from '../lib/supported-platforms';
import type { SiteTheme } from '../lib/theme';
import { WorkspaceWindow, type WorkspaceTab } from './WorkspaceWindow';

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
    newBadge: 'New',
    whatsNew: "See what's new",
    githubBtn: 'View on GitHub',
    copyDesktopLink: 'Copy link for desktop',
    copiedLink: 'Link copied',
    openSource: 'Free & open source',
    listSep: ', ',
    listLastSep: ' & ',
    stripLabel: 'Supports the AI platforms you already use',
    changelogHref: '/changelog/',
  },
  zh: {
    newBadge: '新',
    whatsNew: '看看有什么新变化',
    githubBtn: '在 GitHub 上查看',
    copyDesktopLink: '复制链接到电脑安装',
    copiedLink: '已复制安装链接',
    openSource: '开源免费',
    listSep: '、',
    listLastSep: ' 与 ',
    stripLabel: '支持你已经在用的 AI 平台',
    changelogHref: '/zh/changelog/',
  },
} as const;

interface HeroRadialTransition {
  id: number;
  baseTheme: SiteTheme;
  overlayTheme: SiteTheme;
  direction: 'expand' | 'shrink';
  x: number;
  y: number;
  maxRadius: number;
}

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
  locale = 'en',
}: HeroProps) {
  const [ctaLabel, setCtaLabel] = useState(primaryCta);
  const [ctaHref, setCtaHref] = useState(primaryLink);
  const [ctaExternal, setCtaExternal] = useState(true);
  const [activeBrowser, setActiveBrowser] = useState<BrowserKey>('chrome');
  const [browserIcon, setBrowserIcon] = useState<string | null>('/icons/chrome.svg');
  const [isMobile, setIsMobile] = useState(false);
  const [copied, setCopied] = useState(false);

  // Sandboxed Hero workbench theme: follows global site theme by default (forcedTheme="auto"),
  // while clicking the panel moon icon toggles ONLY this demo window via a local radial sweep.
  const [heroThemeOverride, setHeroThemeOverride] = useState<SiteTheme | null>(null);
  const [heroTab, setHeroTab] = useState<WorkspaceTab>('outline');
  const [heroTransition, setHeroTransition] = useState<HeroRadialTransition | null>(null);
  const heroStageRef = useRef<HTMLDivElement | null>(null);
  const heroBaseRef = useRef<HTMLDivElement | null>(null);
  const heroOverlayRef = useRef<HTMLDivElement | null>(null);
  const heroAnimRef = useRef<Animation | null>(null);
  const heroSeqRef = useRef(0);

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

  // When the global Navbar toggle changes ophel.app's theme, clear any local Hero override so Hero stays in sync.
  useEffect(() => {
    const onGlobalThemeChange = () => {
      if (heroAnimRef.current) {
        try {
          heroAnimRef.current.cancel();
        } catch {
          // Ignore
        }
        heroAnimRef.current = null;
      }
      setHeroTransition(null);
      setHeroThemeOverride(null);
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
    if (!stage || prefersReduced) {
      setHeroTransition(null);
      setHeroThemeOverride(next);
      return;
    }

    const rect = stage.getBoundingClientRect();
    const oRect = originEl.getBoundingClientRect();
    const cx = Math.max(16, Math.min(rect.width - 16, oRect.left + oRect.width / 2 - rect.left));
    const cy = Math.max(0, Math.min(rect.height, oRect.top + oRect.height / 2 - rect.top));
    const maxRadius = Math.hypot(Math.max(cx, rect.width - cx), Math.max(cy, rect.height - cy));
    const isShrinking = current === 'dark' && next === 'light';
    const seq = ++heroSeqRef.current;

    if (heroAnimRef.current) {
      try {
        heroAnimRef.current.cancel();
      } catch {
        // Ignore
      }
      heroAnimRef.current = null;
    }

    setHeroTransition({
      id: seq,
      baseTheme: isShrinking ? next : current,
      overlayTheme: isShrinking ? current : next,
      direction: isShrinking ? 'shrink' : 'expand',
      x: cx,
      y: cy,
      maxRadius,
    });
    setHeroThemeOverride(next);
  };

  useEffect(() => {
    if (!heroTransition) return;
    const el = heroOverlayRef.current;
    if (!el) return;

    // Mirror scroll positions from live workbench so circular sweep matches user's exact view
    const baseEl = heroBaseRef.current;
    if (baseEl) {
      for (const testId of ['chat-scroll-pane', 'outline-scroll-pane']) {
        const src = baseEl.querySelector(`[data-testid="${testId}"]`);
        const dst = el.querySelector(`[data-testid="${testId}"]`);
        if (src && dst) dst.scrollTop = src.scrollTop;
      }
    }

    const collapsed = `circle(0px at ${heroTransition.x}px ${heroTransition.y}px)`;
    const expanded = `circle(${heroTransition.maxRadius}px at ${heroTransition.x}px ${heroTransition.y}px)`;
    const keyframes =
      heroTransition.direction === 'shrink' ? [expanded, collapsed] : [collapsed, expanded];

    const anim = el.animate(
      { clipPath: keyframes },
      {
        duration: 420,
        easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
        fill: 'forwards',
      },
    );
    heroAnimRef.current = anim;

    const currentId = heroTransition.id;
    anim.finished
      .catch(() => {})
      .finally(() => {
        if (heroSeqRef.current === currentId) {
          setHeroTransition(null);
          heroAnimRef.current = null;
        }
      });

    return () => {
      try {
        anim.cancel();
      } catch {
        // Ignore
      }
    };
  }, [heroTransition]);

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
    <section className="pt-7 sm:pt-12">
      <div className="k-wrap">
        {/* Centered opening: crisp release pill, refined display title, focused CTA pair */}
        <div className="mx-auto flex max-w-[920px] flex-col items-center text-center">
          {version && (
            <a
              href={ui.changelogHref}
              className="group mb-5 inline-flex items-center gap-2 rounded-full bg-[color:var(--bg-soft)] py-1 pr-3 pl-1.5 text-[13px] font-[450] text-[color:var(--muted)] [box-shadow:inset_0_0_0_0.5px_var(--line)] transition-colors hover:bg-[color:var(--rim)] hover:text-[color:var(--title)] sm:mb-6 sm:text-[13.5px]"
            >
              <span className="inline-flex items-center rounded-full bg-[color:var(--accent-tint)] px-2 py-0.5 text-[12px] font-semibold text-[color:var(--accent)]">
                {ui.newBadge}
              </span>
              <span className="inline-flex items-center gap-1.5 tabular-nums">
                <span className="font-medium text-[color:var(--title)]">v{version}</span>
                <span aria-hidden="true">·</span>
                <span>{ui.whatsNew}</span>
              </span>
              <ChevronRight
                className="h-3.5 w-3.5 opacity-60 transition-transform group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </a>
          )}

          <h1 className="k-h1">
            <span>{titleLine1}</span>
            {locale === 'en' ? ' ' : ''}
            <span>{titleLine2}</span>
          </h1>

          <p className="k-lede mt-4 sm:mt-5">
            {locale === 'zh' && description.includes('，')
              ? description.split('，').map((part, idx, arr) => (
                  <span key={idx} className="inline-block">
                    {part}
                    {idx < arr.length - 1 ? '，' : ''}
                  </span>
                ))
              : description}
          </p>

          {/* Clean 2-button CTA pair */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5 sm:mt-7 sm:gap-3">
            {isMobile ? (
              <button
                type="button"
                id="hero-primary-cta"
                onClick={handleCopyDesktopLink}
                className="k-btn-primary"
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
                className="k-btn-primary group"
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
              className="k-btn-secondary"
            >
              <svg
                className="h-4 w-4 shrink-0"
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden="true"
              >
                <path
                  fillRule="evenodd"
                  clipRule="evenodd"
                  d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z"
                />
              </svg>
              <span>{ui.githubBtn}</span>
            </a>
          </div>

          {/* Single quiet channel line: active browser muted, alternatives underlined */}
          <p className="mt-3.5 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-[13.5px] font-[450] text-[color:var(--faint)] sm:mt-4">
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
            <span aria-hidden="true">·</span>
            <span>{ui.openSource}</span>
          </p>
        </div>

        {/* Full-width 1200px interactive live workspace stage (sandboxed local radial theme switch) */}
        <div
          ref={heroStageRef}
          data-testid="hero-workspace-stage"
          className="k-stage-frame relative mt-9 sm:mt-12"
        >
          <div ref={heroBaseRef} className="relative z-0 isolate">
            <WorkspaceWindow
              locale={locale}
              forcedTheme={
                heroTransition ? heroTransition.baseTheme : (heroThemeOverride ?? 'auto')
              }
              interactive={true}
              onActiveTabChange={setHeroTab}
              onHeaderThemeToggle={handleHeroPanelThemeToggle}
            />
          </div>

          {heroTransition && (
            <div
              ref={heroOverlayRef}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-10 isolate"
              style={{
                clipPath:
                  heroTransition.direction === 'shrink'
                    ? `circle(${heroTransition.maxRadius}px at ${heroTransition.x}px ${heroTransition.y}px)`
                    : `circle(0px at ${heroTransition.x}px ${heroTransition.y}px)`,
              }}
            >
              <WorkspaceWindow
                locale={locale}
                forcedTheme={heroTransition.overlayTheme}
                defaultTab={heroTab}
                interactive={false}
              />
            </div>
          )}
        </div>

        {/* Quiet slow scrolling platform marquee across all supported sites */}
        <div className="mt-12 sm:mt-14" aria-label={ui.stripLabel}>
          <p className="mb-4 text-center text-[13.5px] font-[450] text-[color:var(--faint)]">
            {ui.stripLabel}
          </p>
          <div className="k-platform-marquee">
            <div
              className="k-platform-marquee-track"
              style={{ animationDuration: `${marqueeDurationSec}s` }}
            >
              {[0, 1].map((copyIdx) => (
                <div
                  key={copyIdx}
                  className="k-platform-marquee-group"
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
