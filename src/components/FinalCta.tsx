import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  BellRing,
  Check,
  Copy,
  Download,
  HardDrive,
  KeyRound,
  Unlock,
} from 'lucide-react';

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
  locale?: 'en' | 'zh';
}

const BROWSER_ICONS: Record<string, string> = {
  chrome: '/icons/chrome.svg',
  edge: '/icons/edge.svg',
  firefox: '/icons/firefox.svg',
  safari: '/icons/safari.svg',
};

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

const PILLAR_ICONS = [HardDrive, KeyRound, Unlock];

export function FinalCta({ t, primaryLink, browserCtas, locale = 'en' }: FinalCtaProps) {
  const [ctaLabel, setCtaLabel] = useState<string>(t.primaryFallback);
  const [ctaHref, setCtaHref] = useState<string>(primaryLink);
  const [ctaExternal, setCtaExternal] = useState(true);
  const [browserIcon, setBrowserIcon] = useState<string | null>('/icons/chrome.svg');
  const [isMobile, setIsMobile] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setIsMobile(isMobileDevice());
    const browser = detectBrowser();
    setBrowserIcon(BROWSER_ICONS[browser] ?? '/icons/chrome.svg');
    const matched = browserCtas[browser] ?? browserCtas.default;
    if (matched) {
      setCtaLabel(matched.label);
      setCtaHref(matched.href);
      setCtaExternal(matched.external !== false);
    }
  }, [browserCtas]);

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

  const notif =
    locale === 'zh'
      ? {
          status: '刚刚',
          title: 'DeepSeek 回复已完成',
          body: '已实时解析 14 个章节标题，并保留当前阅读位置。',
          meta: '桌面通知 · 提示音 · 标签页状态同步',
          footnote: 'Chrome · Edge · Firefox · Safari · 油猴脚本',
        }
      : {
          status: 'Just now',
          title: 'DeepSeek reply finished',
          body: '14 outline headings indexed live while your scroll stayed locked.',
          meta: 'Desktop alert · Sound · Tab status badge',
          footnote: 'Chrome · Edge · Firefox · Safari · Userscript',
        };

  return (
    <section id="install" className="op-sec">
      <div className="op-wrap space-y-6">
        {/* 3 quiet local-first / permission / open-source commitment cards */}
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          {t.pillars.map((pillar, idx) => {
            const Icon = PILLAR_ICONS[idx % PILLAR_ICONS.length] ?? HardDrive;
            return (
              <div key={pillar.title} className="op-surface p-5 sm:p-6">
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

        {/* Clean closing CTA split panel (zero nested card) */}
        <div className="op-panel-card grid grid-cols-1 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)]">
          <div className="p-7 sm:p-11">
            <h2 className="op-h2--cta">
              {locale === 'zh' && t.title.includes('，')
                ? t.title.split('，').map((part, idx, arr) => (
                    <span key={idx} className="inline-block">
                      {part}
                      {idx < arr.length - 1 ? '，' : ''}
                    </span>
                  ))
                : t.title}
            </h2>
            <p className="mt-3.5 max-w-[52ch] text-[15.5px] leading-relaxed text-[color:var(--muted)]">
              {t.desc}
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-2.5">
              {isMobile ? (
                <button type="button" onClick={handleCopyLink} className="op-btn-primary">
                  {copied ? (
                    <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                  ) : (
                    <Copy className="h-4 w-4 shrink-0" aria-hidden="true" />
                  )}
                  <span>
                    {copied
                      ? locale === 'zh'
                        ? '已复制安装链接'
                        : 'Link copied'
                      : locale === 'zh'
                        ? '复制链接到电脑安装'
                        : 'Copy link for desktop'}
                  </span>
                </button>
              ) : (
                <a
                  href={ctaHref}
                  {...(ctaExternal ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                  className="op-btn-primary"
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

              <a href={t.secondaryHref} className="op-btn-secondary">
                <span>{t.secondaryCta}</span>
              </a>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13.5px] text-[color:var(--faint)]">
              <span>{notif.footnote}</span>
              <span aria-hidden="true">·</span>
              <a
                href={t.privacyHref}
                className="inline-flex items-center gap-1 transition-colors hover:text-[color:var(--title)]"
              >
                <span>{t.privacyCta}</span>
                <ArrowRight className="h-3 w-3" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Right subtle notification preview pane */}
          <div className="flex items-center border-t border-[color:var(--line)] bg-[color:var(--bg-soft)] p-7 sm:p-10 lg:border-l lg:border-t-0">
            <div className="w-full">
              <div className="flex items-center justify-between gap-2 text-[12px] text-[color:var(--faint)]">
                <span className="inline-flex items-center gap-2 font-medium text-[color:var(--title)]">
                  <img
                    src="/logo.png"
                    alt=""
                    width="18"
                    height="18"
                    className="h-[18px] w-[18px] rounded-[4px]"
                  />
                  <span>Ophel</span>
                </span>
                <span className="inline-flex items-center gap-1.5 font-mono text-[12px]">
                  <BellRing
                    className="h-3.5 w-3.5 text-[color:var(--accent-vivid)]"
                    aria-hidden="true"
                  />
                  <span>{notif.status}</span>
                </span>
              </div>

              <div className="mt-4 text-[15px] font-semibold text-[color:var(--title)]">
                {notif.title}
              </div>
              <p className="mt-1.5 text-[13.5px] leading-relaxed text-[color:var(--muted)]">
                {notif.body}
              </p>

              <div className="mt-4 inline-flex items-center gap-1.5 rounded-[7px] bg-[color:var(--card)] px-2.5 py-1 text-[12px] text-[color:var(--muted)] [box-shadow:inset_0_0_0_0.5px_var(--line)]">
                <Check className="h-3.5 w-3.5 shrink-0 text-[color:var(--ok)]" aria-hidden="true" />
                <span>{notif.meta}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
