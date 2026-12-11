import React, { useEffect, useState } from 'react';
import { ArrowRight, Check, Code2, Copy, HardDrive, KeyRound, Unlock } from 'lucide-react';
import { CHROME_STORE_URL, EDGE_STORE_URL, FIREFOX_STORE_URL } from '../i18n';

interface BrowserCta {
  label: string;
  href: string;
  external?: boolean;
}

interface FinalCtaPillar {
  readonly title: string;
  readonly detail: string;
}

interface FinalCtaCopy {
  readonly title: string;
  readonly desc: string;
  readonly pillars: readonly FinalCtaPillar[];
  readonly primaryFallback: string;
  readonly secondaryCta: string;
  readonly secondaryHref: string;
  readonly privacyCta: string;
  readonly privacyHref: string;
}

interface FinalCtaProps {
  t: FinalCtaCopy;
  primaryLink: string;
  browserCtas: Record<string, BrowserCta>;
  version?: string;
  locale?: 'en' | 'zh';
}

type BrowserKey = 'chrome' | 'edge' | 'firefox' | 'safari';

function detectBrowser(): BrowserKey {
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
  return 'chrome';
}

function isMobileDevice(): boolean {
  return /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
}

const PILLAR_ICONS = [HardDrive, KeyRound, Unlock];

interface BrowserCardItem {
  id: BrowserKey;
  title: string;
  meta: string;
  icon: string;
  href: string;
  external: boolean;
}

function getBrowserCards(locale: 'en' | 'zh'): BrowserCardItem[] {
  const downloadBase = locale === 'zh' ? '/zh/download/' : '/download/';
  if (locale === 'zh') {
    return [
      {
        id: 'chrome',
        title: '安装 Chrome 扩展',
        meta: 'Chrome Web Store',
        icon: '/icons/chrome.svg',
        href: CHROME_STORE_URL,
        external: true,
      },
      {
        id: 'edge',
        title: '安装 Edge 扩展',
        meta: 'Microsoft Edge Add-ons',
        icon: '/icons/edge.svg',
        href: EDGE_STORE_URL,
        external: true,
      },
      {
        id: 'firefox',
        title: '安装 Firefox 附加组件',
        meta: 'Mozilla Add-ons',
        icon: '/icons/firefox.svg',
        href: FIREFOX_STORE_URL,
        external: true,
      },
      {
        id: 'safari',
        title: 'Safari 扩展',
        meta: 'macOS 实验版',
        icon: '/icons/safari.svg',
        href: `${downloadBase}#safari`,
        external: false,
      },
    ];
  }
  return [
    {
      id: 'chrome',
      title: 'Install on Chrome',
      meta: 'Chrome Web Store',
      icon: '/icons/chrome.svg',
      href: CHROME_STORE_URL,
      external: true,
    },
    {
      id: 'edge',
      title: 'Install on Edge',
      meta: 'Microsoft Edge Add-ons',
      icon: '/icons/edge.svg',
      href: EDGE_STORE_URL,
      external: true,
    },
    {
      id: 'firefox',
      title: 'Install on Firefox',
      meta: 'Mozilla Add-ons',
      icon: '/icons/firefox.svg',
      href: FIREFOX_STORE_URL,
      external: true,
    },
    {
      id: 'safari',
      title: 'Safari Extension',
      meta: 'macOS Beta',
      icon: '/icons/safari.svg',
      href: `${downloadBase}#safari`,
      external: false,
    },
  ];
}

export function FinalCta({ t, version, locale = 'en' }: FinalCtaProps) {
  const [activeBrowser, setActiveBrowser] = useState<BrowserKey>('chrome');
  const [isMobile, setIsMobile] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setIsMobile(isMobileDevice());
    setActiveBrowser(detectBrowser());
  }, []);

  const handleCopyLink = async () => {
    const url = locale === 'zh' ? 'https://ophel.app/zh/download/' : 'https://ophel.app/download/';
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      window.location.href = t.secondaryHref;
    }
  };

  const isZh = locale === 'zh';
  const cards = getBrowserCards(locale);
  const downloadBase = isZh ? '/zh/download/' : '/download/';
  const ui = isZh
    ? {
        metaLine: `${version ? `v${version} · ` : ''}GPLv3 开源免费 · 100% 本地浏览器存储 · 支持 30+ AI 平台`,
        matchedBadge: '已为你匹配当前浏览器',
        userscriptLabel: '油猴脚本（Greasy Fork / ScriptCat）',
        copyDesktop: '复制链接到电脑安装',
        copiedDesktop: '已复制安装链接',
      }
    : {
        metaLine: `${version ? `v${version} · ` : ''}Free & open source (GPLv3) · 100% local · 30+ AI platforms`,
        matchedBadge: 'Matched for your browser',
        userscriptLabel: 'Userscript (Greasy Fork / ScriptCat)',
        copyDesktop: 'Copy link for desktop',
        copiedDesktop: 'Link copied',
      };

  return (
    <section id="install" className="op-sec">
      <div className="op-wrap">
        {/* 3 quiet local-first / permission / open-source commitment cards */}
        <div className="grid grid-cols-1 gap-3.5 md:grid-cols-3">
          {t.pillars.map((pillar, idx) => {
            const Icon = PILLAR_ICONS[idx % PILLAR_ICONS.length] ?? HardDrive;
            return (
              <div key={pillar.title} className="op-card p-5 sm:p-6">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-[9px] bg-[color:var(--bg-soft)] text-[color:var(--title)] [box-shadow:inset_0_0_0_0.5px_var(--line)]">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <h3 className="mt-3.5 text-[15px] font-semibold text-[color:var(--title)]">
                  {pillar.title}
                </h3>
                <p className="mt-1.5 text-[14px] leading-relaxed text-[color:var(--muted)]">
                  {pillar.detail}
                </p>
              </div>
            );
          })}
        </div>

        {/* Centered Editorial Closing CTA + 4-Browser Auto-Matched Card Matrix */}
        <div className="mx-auto mt-16 max-w-[980px] border-t border-[color:var(--line)] pt-16 text-center sm:mt-20 sm:pt-20">
          <img
            src="/logo.png"
            alt="Ophel"
            width="52"
            height="52"
            className="mx-auto h-[52px] w-[52px] rounded-[14px] shadow-[0_12px_28px_-8px_rgba(20,19,17,0.18)]"
          />

          <h2 className="op-h2--cta mt-6">{t.title}</h2>
          <p className="op-lede mx-auto mt-3">{t.desc}</p>
          <p className="mt-2 font-mono text-[12.5px] text-[color:var(--faint)] tabular-nums">
            {ui.metaLine}
          </p>

          {isMobile && (
            <div className="mt-6 flex justify-center">
              <button type="button" onClick={handleCopyLink} className="op-btn-primary op-btn-pill">
                {copied ? (
                  <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                ) : (
                  <Copy className="h-4 w-4 shrink-0" aria-hidden="true" />
                )}
                <span>{copied ? ui.copiedDesktop : ui.copyDesktop}</span>
              </button>
            </div>
          )}

          {/* 4-column browser matrix with current desktop browser auto-highlighted */}
          <div className="mt-9 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {cards.map((card) => {
              const isMatched = !isMobile && card.id === activeBrowser;
              return (
                <a
                  key={card.id}
                  href={card.href}
                  {...(card.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                  className={`op-browser-card${isMatched ? ' op-browser-card--active' : ''}`}
                >
                  <div className="flex items-center gap-2.5">
                    <img
                      src={card.icon}
                      alt=""
                      width="20"
                      height="20"
                      className="h-5 w-5 shrink-0"
                    />
                    <span className="text-[14.5px] font-semibold">{card.title}</span>
                  </div>
                  <span
                    className={`mt-1.5 font-mono text-[12px] ${
                      isMatched ? 'opacity-75' : 'text-[color:var(--faint)]'
                    }`}
                  >
                    {card.meta}
                  </span>
                  {isMatched && <span className="op-browser-card-badge">{ui.matchedBadge}</span>}
                </a>
              );
            })}
          </div>

          {/* Quiet utility strip: Userscript pill + All channels + Privacy */}
          <div className="mt-7 flex flex-wrap items-center justify-center gap-x-4 gap-y-2.5 text-[13.5px] text-[color:var(--muted)]">
            <a
              href={`${downloadBase}#userscript`}
              className="inline-flex items-center gap-2 rounded-full bg-[color:var(--card)] px-3.5 py-1.5 text-[13px] font-medium text-[color:var(--title)] [box-shadow:var(--shadow)] transition-colors hover:bg-[color:var(--bg-soft)]"
            >
              <Code2 className="h-3.5 w-3.5 text-[color:var(--accent)]" aria-hidden="true" />
              <span>{ui.userscriptLabel}</span>
            </a>

            <a
              href={t.secondaryHref}
              className="inline-flex items-center gap-1 transition-colors hover:text-[color:var(--title)]"
            >
              <span>{t.secondaryCta}</span>
            </a>

            <span aria-hidden="true" className="text-[color:var(--line-strong)]">
              ·
            </span>

            <a
              href={t.privacyHref}
              className="inline-flex items-center gap-1 transition-colors hover:text-[color:var(--title)]"
            >
              <span>{t.privacyCta}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
