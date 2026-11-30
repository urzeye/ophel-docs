import React, { useState } from 'react';
import { ArrowUpRight, ChevronDown, ChevronUp } from 'lucide-react';
import type { SitePackItem, SupportedPlatform } from '../lib/supported-platforms';

interface PlatformsShowcaseProps {
  title: string;
  desc: string;
  builtIn: SupportedPlatform[];
  sitePacks: SitePackItem[];
  locale?: 'en' | 'zh';
}

const ORBIT_ICONS = [
  { name: 'ChatGPT', icon: '/icons/chatgpt.png', invertOnDark: true },
  { name: 'Gemini', icon: '/icons/gemini.png' },
  { name: 'Claude', icon: '/icons/claude.svg' },
  { name: 'DeepSeek', icon: '/icons/deepseek.svg' },
  { name: 'Kimi', icon: '/icons/kimi.png' },
  { name: 'Perplexity', icon: '/icons/site-packs/perplexity.svg' },
];

const COPY = {
  zh: {
    statSuffix: '个 AI 平台开箱与一键适配',
    statSub: '含 16 个内置主流平台、18 个社区站点适配包，以及自定义自部署域名。',
    expandAll: (n: number) => `展开全部 ${n} 个平台`,
    collapse: '收起部分平台',
    docsText: '查看适配中心与自定义域名说明',
    docsHref: 'https://ophel.app/docs/zh/enhancements/site-extensions',
    contributeText: '在 GitHub 提交新站点适配包',
    contributeHref: 'https://github.com/urzeye/ophel/tree/main/registry/sites',
    sitePackTag: '适配包',
  },
  en: {
    statSuffix: 'AI platforms ready to use',
    statSub:
      '16 built-in platforms, 18 one-click community Site Packs, plus custom self-hosted URLs.',
    expandAll: (n: number) => `Show all ${n} platforms`,
    collapse: 'Show fewer platforms',
    docsText: 'Site Packs & custom domain guide',
    docsHref: 'https://ophel.app/docs/enhancements/site-extensions',
    contributeText: 'Contribute a Site Pack on GitHub',
    contributeHref: 'https://github.com/urzeye/ophel/tree/main/registry/sites',
    sitePackTag: 'Pack',
  },
} as const;

export function PlatformsShowcase({
  title,
  desc,
  builtIn,
  sitePacks,
  locale = 'en',
}: PlatformsShowcaseProps) {
  const [expanded, setExpanded] = useState(false);
  const ui = COPY[locale];

  const DARK_INVERT_PACKS = new Set([
    'deepseek-harness',
    'opencode-share',
    'longcat',
    'open-webui',
    'manus',
  ]);

  const allItems = [
    ...builtIn.map((p) => ({
      id: p.id,
      label: p.label,
      iconSrc: p.iconSrc,
      invertOnDark: p.iconVariant === 'inverted' || p.id === 'grok' || p.id === 'zai',
      isPack: false,
    })),
    ...sitePacks.map((s) => ({
      id: s.id,
      label: s.label,
      iconSrc: s.iconSrc,
      invertOnDark: DARK_INVERT_PACKS.has(s.id),
      isPack: true,
    })),
  ];

  const totalCount = allItems.length;
  const visibleItems = expanded ? allItems : allItems.slice(0, 18);

  return (
    <section className="k-sec" id="platforms">
      <div className="k-wrap">
        {/* Top split: Orbital icon constellation (left) + crisp headline & stat (right) */}
        <div className="mx-auto grid max-w-[920px] grid-cols-1 items-center gap-10 md:grid-cols-[260px_minmax(0,1fr)] md:gap-14">
          {/* Orbital ring */}
          <div
            className="k-orbit-wrap relative mx-auto flex h-[220px] w-[220px] items-center justify-center"
            aria-hidden="true"
          >
            {/* Outer & inner subtle hairlines */}
            <div className="absolute inset-3 rounded-full border border-[color:var(--line-strong)] opacity-60" />
            <div className="absolute inset-[52px] rounded-full border border-dashed border-[color:var(--line-strong)] opacity-50" />

            {/* Rotating orbit nodes */}
            <div className="k-orbit-ring absolute inset-0">
              {ORBIT_ICONS.map((item, idx) => {
                const angleDeg = (idx * 360) / ORBIT_ICONS.length - 90;
                const rad = (angleDeg * Math.PI) / 180;
                const r = 92;
                const x = 110 + r * Math.cos(rad);
                const y = 110 + r * Math.sin(rad);
                return (
                  <div
                    key={item.name}
                    className="k-orbit-node absolute flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-[color:var(--card)] [box-shadow:var(--shadow)]"
                    style={{ left: `${x}px`, top: `${y}px` }}
                  >
                    <img
                      src={item.icon}
                      alt=""
                      width="18"
                      height="18"
                      loading="lazy"
                      className={`h-[18px] w-[18px] rounded-[4px] object-contain ${
                        item.invertOnDark ? 'icon-invert-on-dark' : ''
                      }`}
                    />
                  </div>
                );
              })}
            </div>

            {/* Center Ophel badge */}
            <div className="relative z-10 flex h-14 w-14 items-center justify-center rounded-2xl bg-[color:var(--card)] [box-shadow:var(--shadow-md)]">
              <img
                src="/logo.png"
                alt=""
                width="32"
                height="32"
                className="h-8 w-8 rounded-[8px]"
              />
            </div>
          </div>

          {/* Right copy + clean figure */}
          <div className="text-center md:text-left">
            <h2 className="k-h2">{title}</h2>
            <p className="k-lede mt-3.5">{desc}</p>

            <div className="mt-6 flex flex-wrap items-baseline justify-center gap-2.5 md:justify-start">
              <span className="font-display text-[44px] font-semibold leading-none tracking-[-0.04em] text-[color:var(--title)] tabular-nums">
                {totalCount}
              </span>
              <span className="text-[14.5px] text-[color:var(--muted)]">{ui.statSuffix}</span>
            </div>
            <p className="mt-2 text-[13px] text-[color:var(--faint)]">{ui.statSub}</p>
          </div>
        </div>

        {/* Bottom borderless compact 6-column directory */}
        <div className="mt-12 border-t border-[color:var(--line)] pt-2">
          <ul className="grid grid-cols-2 divide-y divide-[color:var(--line)] sm:grid-cols-3 lg:grid-cols-6">
            {visibleItems.map((item) => (
              <li
                key={item.id}
                className="flex min-h-[48px] items-center justify-between gap-2 px-3 py-2.5 transition-colors hover:bg-[color:var(--wash)]"
              >
                <span className="flex min-w-0 items-center gap-2.5">
                  <img
                    src={item.iconSrc}
                    alt=""
                    width="18"
                    height="18"
                    loading="lazy"
                    className={`h-[18px] w-[18px] shrink-0 rounded-[4px] object-contain ${
                      item.invertOnDark ? 'icon-invert-on-dark' : ''
                    }`}
                  />
                  <span className="truncate text-[13px] font-medium text-[color:var(--ink)]">
                    {item.label}
                  </span>
                </span>
                {item.isPack && (
                  <span className="shrink-0 font-mono text-[12px] text-[color:var(--faint)]">
                    {ui.sitePackTag}
                  </span>
                )}
              </li>
            ))}
          </ul>
        </div>

        {/* Expand toggle + quiet docs/contribute links */}
        <div className="mt-6 flex flex-col items-center gap-3 text-center">
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            aria-expanded={expanded}
            className="k-btn-secondary k-btn-sm"
          >
            <span>{expanded ? ui.collapse : ui.expandAll(totalCount)}</span>
            {expanded ? (
              <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </button>

          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-[12.5px] text-[color:var(--faint)]">
            <a
              href={ui.docsHref}
              className="inline-flex items-center gap-1 transition-colors hover:text-[color:var(--title)]"
            >
              <span>{ui.docsText}</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
            <span aria-hidden="true">·</span>
            <a
              href={ui.contributeHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 transition-colors hover:text-[color:var(--title)]"
            >
              <span>{ui.contributeText}</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
