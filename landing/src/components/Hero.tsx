import React, { useEffect, useState } from 'react';
import { ArrowRight, Check, Copy, Download } from 'lucide-react';
import { TOTAL_SUPPORTED_SITES } from '../lib/supported-platforms';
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
  locale?: 'en' | 'zh';
}

function detectBrowser(): string {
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

const STRIP_PLATFORMS: Array<{
  name: string;
  zhName?: string;
  icon: string;
  invertOnDark?: boolean;
}> = [
  { name: 'ChatGPT', icon: '/icons/chatgpt.png', invertOnDark: true },
  { name: 'Gemini', icon: '/icons/gemini.png' },
  { name: 'Claude', icon: '/icons/claude.svg' },
  { name: 'AI Studio', icon: '/icons/aistudio.png' },
  { name: 'Grok', icon: '/icons/grok.png' },
  { name: 'DeepSeek', icon: '/icons/deepseek.svg' },
  { name: 'Kimi', icon: '/icons/kimi.png' },
  { name: 'Doubao / Dola', zhName: '豆包 / Dola', icon: '/icons/doubao.png' },
  { name: 'Perplexity', icon: '/icons/site-packs/perplexity.svg' },
];

const COPY = {
  en: {
    githubBtn: 'View on GitHub',
    copyDesktopLink: 'Copy link for desktop',
    copiedLink: 'Link copied',
    channelsMeta: 'Chrome · Edge · Firefox · Safari · Userscript',
    openSource: 'GPLv3 · Local-first · Zero account',
    stripLabel: (total: number) => `Works across ${total}+ AI platforms & Site Packs`,
    moreSites: (rest: number) => `+${rest} more`,
    changelogHref: '/changelog/',
  },
  zh: {
    githubBtn: '在 GitHub 上查看',
    copyDesktopLink: '复制链接到电脑安装',
    copiedLink: '已复制安装链接',
    channelsMeta: 'Chrome · Edge · Firefox · Safari · 油猴脚本',
    openSource: 'GPLv3 开源 · 本地存储 · 零账号',
    stripLabel: (total: number) => `已支持 ${total}+ AI 平台与社区适配包`,
    moreSites: (rest: number) => `+${rest} 更多`,
    changelogHref: '/zh/changelog/',
  },
} as const;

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
  const [browserIcon, setBrowserIcon] = useState<string | null>('/icons/chrome.svg');
  const [isMobile, setIsMobile] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setIsMobile(isMobileDevice());
    const browser = detectBrowser();
    setBrowserIcon(BROWSER_ICONS[browser] ?? '/icons/chrome.svg');
    const cta = browserCtas?.[browser] ?? browserCtas?.default;
    if (cta) {
      setCtaLabel(cta.label);
      setCtaHref(cta.href);
      setCtaExternal(cta.external !== false);
    }
  }, [browserCtas]);

  const ui = COPY[locale];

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
    <section className="pt-2.5 sm:pt-12">
      <div className="k-wrap">
        {/* Centered Kettu-grade opening: zero eyebrow kicker, tight crisp hierarchy */}
        <div className="mx-auto flex max-w-[920px] flex-col items-center text-center">
          <h1 className="k-h1">
            <span>{titleLine1}</span>
            {locale === 'en' ? ' ' : ''}
            <span>{titleLine2}</span>
          </h1>

          <p className="k-lede mt-2 sm:mt-3.5">{description}</p>

          {/* Clean 2-button CTA pair */}
          <div className="mt-3.5 flex flex-wrap items-center justify-center gap-2.5 sm:mt-5">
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

          {/* Single quiet metadata line — zero capsule sea */}
          <p className="mt-2.5 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-[12.5px] text-[color:var(--faint)] sm:mt-3.5">
            {version && (
              <>
                <a
                  href={ui.changelogHref}
                  className="font-mono transition-colors hover:text-[color:var(--title)]"
                >
                  v{version}
                </a>
                <span aria-hidden="true">·</span>
              </>
            )}
            <a
              href={alternateInstallLink}
              className="inline-flex items-center gap-1 transition-colors hover:text-[color:var(--title)]"
            >
              <span>{ui.channelsMeta}</span>
              <ArrowRight className="h-3 w-3" aria-hidden="true" />
            </a>
            <span className="hidden sm:inline" aria-hidden="true">
              ·
            </span>
            <span className="hidden sm:inline">{ui.openSource}</span>
          </p>
        </div>

        {/* Full-width 1200px interactive live workspace stage */}
        <div className="k-stage-frame mt-4 sm:mt-9">
          <WorkspaceWindow locale={locale} forcedTheme="auto" interactive={true} />
        </div>

        {/* Quiet static borderless horizontal platform strip with +N more anchor */}
        <div className="mt-10 sm:mt-12" aria-label={ui.stripLabel(TOTAL_SUPPORTED_SITES)}>
          <p className="mb-4 text-center text-[12.5px] text-[color:var(--faint)]">
            {ui.stripLabel(TOTAL_SUPPORTED_SITES)}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-3 sm:gap-x-6 lg:gap-x-7">
            {STRIP_PLATFORMS.map((platform) => (
              <span
                key={platform.name}
                className="inline-flex shrink-0 items-center gap-2 text-[13.5px] font-medium text-[color:var(--muted)]"
              >
                <img
                  src={platform.icon}
                  alt=""
                  width="18"
                  height="18"
                  className={`h-[18px] w-[18px] rounded-[4px] object-contain ${
                    platform.invertOnDark ? 'icon-invert-on-dark' : ''
                  }`}
                />
                <span>{locale === 'zh' ? (platform.zhName ?? platform.name) : platform.name}</span>
              </span>
            ))}
            <a
              href="#platforms"
              className="inline-flex shrink-0 items-center gap-1 rounded-[7px] bg-[color:var(--accent-tint)] px-2.5 py-1 text-[13px] font-medium text-[color:var(--accent)] transition-opacity hover:opacity-85"
            >
              <span>{ui.moreSites(TOTAL_SUPPORTED_SITES - STRIP_PLATFORMS.length)}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
