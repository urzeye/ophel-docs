import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, ChevronDown, ChevronUp } from 'lucide-react';
import {
  DARK_INVERT_SITE_PACKS,
  type SitePackItem,
  type SupportedPlatform,
} from '../lib/supported-platforms';

interface PlatformsShowcaseProps {
  title: string;
  desc: string;
  builtIn: SupportedPlatform[];
  sitePacks: SitePackItem[];
  locale?: 'en' | 'zh';
}

interface OrbitItem {
  id: string;
  name: string;
  zhName?: string;
  icon: string;
  angleDeg: number;
  radius: number;
  size: number;
  iconSize: number;
  invertOnDark?: boolean;
}

// Inner orbit: 5 flagship platforms rotating clockwise
const INNER_ORBIT: OrbitItem[] = [
  {
    id: 'chatgpt',
    name: 'ChatGPT',
    icon: '/icons/chatgpt.png',
    angleDeg: -78,
    radius: 82,
    size: 50,
    iconSize: 22,
    invertOnDark: true,
  },
  {
    id: 'claude',
    name: 'Claude',
    icon: '/icons/claude.svg',
    angleDeg: -6,
    radius: 84,
    size: 46,
    iconSize: 21,
  },
  {
    id: 'gemini',
    name: 'Gemini',
    icon: '/icons/gemini.png',
    angleDeg: 66,
    radius: 82,
    size: 48,
    iconSize: 22,
  },
  {
    id: 'deepseek',
    name: 'DeepSeek',
    icon: '/icons/deepseek.svg',
    angleDeg: 138,
    radius: 84,
    size: 50,
    iconSize: 23,
  },
  {
    id: 'aistudio',
    name: 'AI Studio',
    icon: '/icons/aistudio.png',
    angleDeg: 210,
    radius: 82,
    size: 46,
    iconSize: 21,
  },
];

// Outer orbit: 11 popular built-in & Site Pack platforms rotating counter-clockwise
// Ordered around the ring (~32.7° apart) so black and blue icons never sit adjacent
const OUTER_ORBIT: OrbitItem[] = [
  {
    id: 'doubao',
    name: 'Doubao / Dola',
    zhName: '豆包 / Dola',
    icon: '/icons/doubao.png',
    angleDeg: -115,
    radius: 142,
    size: 40,
    iconSize: 20,
  },
  {
    id: 'grok',
    name: 'Grok',
    icon: '/icons/grok.png',
    angleDeg: -82,
    radius: 140,
    size: 38,
    iconSize: 18,
  },
  {
    id: 'workbuddy',
    name: 'WorkBuddy',
    icon: '/icons/site-packs/workbuddy.png',
    angleDeg: -50,
    radius: 144,
    size: 38,
    iconSize: 19,
  },
  {
    id: 'qianwen',
    name: 'Qianwen',
    zhName: '通义千问',
    icon: '/icons/qianwen.png',
    angleDeg: -17,
    radius: 141,
    size: 38,
    iconSize: 18,
  },
  {
    id: 'perplexity',
    name: 'Perplexity',
    icon: '/icons/site-packs/perplexity.svg',
    angleDeg: 16,
    radius: 144,
    size: 42,
    iconSize: 19,
  },
  {
    id: 'duck-ai',
    name: 'Duck.ai',
    icon: '/icons/site-packs/duck-ai.png',
    angleDeg: 49,
    radius: 140,
    size: 38,
    iconSize: 19,
  },
  {
    id: 'notebook',
    name: 'Gemini Notebook',
    icon: '/icons/notebook.png',
    angleDeg: 81,
    radius: 143,
    size: 38,
    iconSize: 18,
  },
  {
    id: 'kimi',
    name: 'Kimi',
    icon: '/icons/kimi.png',
    angleDeg: 114,
    radius: 141,
    size: 38,
    iconSize: 18,
  },
  {
    id: 'librechat',
    name: 'LibreChat',
    icon: '/icons/site-packs/librechat.png',
    angleDeg: 147,
    radius: 144,
    size: 40,
    iconSize: 20,
  },
  {
    id: 'muse',
    name: 'Muse',
    icon: '/icons/site-packs/muse.png',
    angleDeg: 179,
    radius: 140,
    size: 37,
    iconSize: 18,
  },
  {
    id: 'zai',
    name: 'Z.ai',
    icon: '/icons/zai.png',
    angleDeg: 212,
    radius: 143,
    size: 37,
    iconSize: 17,
  },
];

const COPY = {
  zh: {
    statSuffix: '个 AI 平台开箱与一键适配',
    statSub: '涵盖内置原生适配、持续扩充的社区站点适配包，以及 Open WebUI 等自部署站点。',
    expandAll: '展开更多代表平台',
    collapse: '收起平台列表',
    docsText: '查看适配中心与自定义域名说明',
    docsHref: '/docs/zh/enhancements/site-extensions/',
    requestPrefix: '没有你在用的 AI 平台？',
    requestText: '到 GitHub 上告诉我们',
    requestHref: 'https://github.com/urzeye/ophel/issues/new?template=feature_request_zh.yml',
    sitePackTag: '适配包',
    orbitAria: 'Ophel 标志周围环绕着 16 个主流 AI 平台图标',
  },
  en: {
    statSuffix: 'AI platforms ready to use',
    statSub:
      'Built-in native adapters, growing community Site Packs, plus self-hosted Open WebUI & LibreChat.',
    expandAll: 'Show more supported platforms',
    collapse: 'Show fewer platforms',
    docsText: 'Site Packs & custom domain guide',
    docsHref: '/docs/enhancements/site-extensions/',
    requestPrefix: "Don't see your AI platform?",
    requestText: 'Request it on GitHub',
    requestHref: 'https://github.com/urzeye/ophel/issues/new?template=feature_request_en.yml',
    sitePackTag: 'Pack',
    orbitAria: 'Ophel logo surrounded by 16 orbiting AI platform icons',
  },
} as const;

type MotionPhase = 'ready' | 'armed' | 'active';

function OdometerNumber({
  value,
  suffix = '',
  motion,
}: {
  value: number;
  suffix?: string;
  motion: MotionPhase;
}) {
  const tens = Math.floor(value / 10);
  const ones = value % 10;

  // Tens column rolls 0 -> tens; ones column spins one full revolution + target digit
  const tensDigits = Array.from({ length: tens + 1 }, (_, i) => i);
  const onesDigits = [
    ...Array.from({ length: 10 }, (_, i) => i),
    ...Array.from({ length: ones + 1 }, (_, i) => i),
  ];

  return (
    <span className="inline-flex items-baseline font-display text-[48px] font-semibold leading-none tracking-[-0.04em] text-[color:var(--title)]">
      <span className="sr-only">
        {value}
        {suffix}
      </span>
      <span className="k-ticker" data-motion={motion} aria-hidden="true">
        <span className="k-ticker-col">
          <span
            className="k-ticker-stack"
            style={
              {
                '--t-steps': tensDigits.length - 1,
                '--t-dur': '1150ms',
                '--t-delay': '120ms',
              } as React.CSSProperties
            }
          >
            {tensDigits.map((d, idx) => (
              <span key={`t-${idx}`} className="k-ticker-cell">
                {d}
              </span>
            ))}
          </span>
        </span>
        <span className="k-ticker-col">
          <span
            className="k-ticker-stack"
            style={
              {
                '--t-steps': onesDigits.length - 1,
                '--t-dur': '1550ms',
                '--t-delay': '60ms',
              } as React.CSSProperties
            }
          >
            {onesDigits.map((d, idx) => (
              <span key={`o-${idx}`} className="k-ticker-cell">
                {d}
              </span>
            ))}
          </span>
        </span>
      </span>
      {suffix && (
        <span
          aria-hidden="true"
          className="ml-[2px] -translate-y-[8px] font-display text-[32px] font-semibold leading-none text-[color:var(--title)]"
        >
          {suffix}
        </span>
      )}
    </span>
  );
}

export function PlatformsShowcase({
  title,
  desc,
  builtIn,
  sitePacks,
  locale = 'en',
}: PlatformsShowcaseProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [motion, setMotion] = useState<MotionPhase>('ready');
  const [inView, setInView] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [highlightedId, setHighlightedId] = useState<string | null>(null);
  const highlightTimerRef = useRef<number | null>(null);

  const ui = COPY[locale];

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    if (
      typeof window === 'undefined' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      typeof IntersectionObserver === 'undefined'
    ) {
      setMotion('active');
      setInView(true);
      return;
    }

    setMotion('armed');

    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.92 && rect.bottom > 40) {
      setInView(true);
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setInView(true);
          io.disconnect();
        }
      },
      { threshold: 0.14 },
    );

    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (motion !== 'armed' || !inView) return;
    const el = sectionRef.current;
    if (!el) return;

    // Force style/layout commit on the armed frame so CSS always animates center -> orbit & 00+ -> 30+
    void el.getBoundingClientRect();

    let raf2 = 0;
    const raf1 = window.requestAnimationFrame(() => {
      raf2 = window.requestAnimationFrame(() => {
        setMotion('active');
      });
    });

    return () => {
      window.cancelAnimationFrame(raf1);
      if (raf2) window.cancelAnimationFrame(raf2);
    };
  }, [motion, inView]);

  useEffect(() => {
    return () => {
      if (highlightTimerRef.current) window.clearTimeout(highlightTimerRef.current);
    };
  }, []);

  const allItems = [
    ...builtIn.map((p) => ({
      id: p.id,
      label: p.label,
      href: p.href,
      iconSrc: p.iconSrc,
      invertOnDark: p.iconVariant === 'inverted',
      isPack: false,
    })),
    ...sitePacks.map((s) => ({
      id: s.id,
      label: s.label,
      href: s.href,
      iconSrc: s.iconSrc,
      invertOnDark: DARK_INVERT_SITE_PACKS.has(s.id),
      isPack: true,
    })),
  ];

  const milestoneCount = Math.floor(allItems.length / 10) * 10;
  const visibleItems = expanded ? allItems : allItems.slice(0, 18);

  const handleOrbitSelect = (id: string) => {
    const idx = allItems.findIndex((item) => item.id === id);
    if (idx >= 18) setExpanded(true);
    setHighlightedId(id);
    if (highlightTimerRef.current) window.clearTimeout(highlightTimerRef.current);
    highlightTimerRef.current = window.setTimeout(() => setHighlightedId(null), 2000);
  };

  const renderOrbitNode = (item: OrbitItem, idx: number, ring: 'cw' | 'ccw') => {
    const rad = (item.angleDeg * Math.PI) / 180;
    const x = Math.round(item.radius * Math.cos(rad) * 10) / 10;
    const y = Math.round(item.radius * Math.sin(rad) * 10) / 10;
    const displayName = locale === 'zh' ? (item.zhName ?? item.name) : item.name;
    const isActive = highlightedId === item.id;

    return (
      <div
        key={item.id}
        className="k-orbit-bubble"
        style={
          {
            '--bx': `${x}px`,
            '--by': `${y}px`,
            '--b-size': `${item.size}px`,
            '--b-delay': `${90 + idx * 40}ms`,
          } as React.CSSProperties
        }
      >
        <div
          className={
            ring === 'cw' ? 'k-orbit-counter-cw h-full w-full' : 'k-orbit-counter-ccw h-full w-full'
          }
        >
          <button
            type="button"
            data-active={isActive ? 'true' : 'false'}
            aria-label={displayName}
            title={displayName}
            onClick={() => handleOrbitSelect(item.id)}
            className="k-orbit-face"
          >
            <img
              src={item.icon}
              alt=""
              width={item.iconSize}
              height={item.iconSize}
              loading="lazy"
              style={{ width: `${item.iconSize}px`, height: `${item.iconSize}px` }}
              className={`rounded-[5px] object-contain ${
                item.invertOnDark ? 'icon-invert-on-dark' : ''
              }`}
            />
          </button>
        </div>
      </div>
    );
  };

  return (
    <section ref={sectionRef} className="k-sec overflow-x-clip" id="platforms">
      <div className="k-wrap">
        {/* Top split: Dual-orbit 16-platform constellation (left) + headline & odometer count (right) */}
        <div className="mx-auto grid max-w-[960px] grid-cols-1 items-center gap-10 md:grid-cols-[340px_minmax(0,1fr)] md:gap-14">
          {/* Dual-orbit constellation */}
          <div className="flex flex-col items-center">
            <div
              className="k-orbit-stage"
              data-motion={motion}
              role="region"
              aria-label={ui.orbitAria}
            >
              {/* Soft outer & inner hairline guide rings */}
              <div
                className="pointer-events-none absolute inset-[26px] rounded-full border border-[color:var(--line-strong)] opacity-45"
                aria-hidden="true"
              />
              <div
                className="pointer-events-none absolute inset-[84px] rounded-full border border-dashed border-[color:var(--line-strong)] opacity-55"
                aria-hidden="true"
              />

              {/* Outer ring: 11 platforms rotating counter-clockwise */}
              <div className="k-orbit-ring-ccw">
                {OUTER_ORBIT.map((item, idx) => renderOrbitNode(item, idx + 5, 'ccw'))}
              </div>

              {/* Inner ring: 5 flagship platforms rotating clockwise */}
              <div className="k-orbit-ring-cw">
                {INNER_ORBIT.map((item, idx) => renderOrbitNode(item, idx, 'cw'))}
              </div>

              {/* Center hub pulse + borderless enlarged Ophel emblem */}
              <div className="k-hub-glow" aria-hidden="true" />
              <img
                src="/logo.png"
                alt="Ophel"
                width="64"
                height="64"
                className="pointer-events-none relative z-10 h-16 w-16 rounded-full drop-shadow-[0_10px_22px_rgba(124,58,237,0.24)]"
              />
            </div>
          </div>

          {/* Right copy + mechanical odometer ticker */}
          <div className="text-center md:text-left">
            <h2 className="k-h2">{title}</h2>
            <p className="k-lede mt-3.5">{desc}</p>

            <div className="mt-6 flex flex-wrap items-baseline justify-center gap-3 md:justify-start">
              <OdometerNumber value={milestoneCount} suffix="+" motion={motion} />
              <span className="text-[15px] text-[color:var(--muted)]">{ui.statSuffix}</span>
            </div>
            <p className="mt-2.5 text-[13.5px] text-[color:var(--faint)]">{ui.statSub}</p>
          </div>
        </div>

        {/* Bottom elevated compact 6-column directory cards */}
        <ul className="mt-12 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
          {visibleItems.map((item) => (
            <li key={item.id}>
              <a
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                title={item.label}
                data-highlight={highlightedId === item.id ? 'true' : 'false'}
                className="k-agent-card select-none"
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
              </a>
            </li>
          ))}
        </ul>

        {/* Expand toggle + quiet docs/contribute links */}
        <div className="mt-7 flex flex-col items-center gap-3 text-center">
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            aria-expanded={expanded}
            className="k-btn-secondary k-btn-sm"
          >
            <span>{expanded ? ui.collapse : ui.expandAll}</span>
            {expanded ? (
              <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </button>

          <div className="flex flex-wrap items-center justify-center gap-x-3.5 gap-y-1.5 text-[13px] text-[color:var(--faint)]">
            <a
              href={ui.docsHref}
              className="inline-flex items-center gap-1 transition-colors hover:text-[color:var(--title)]"
            >
              <span>{ui.docsText}</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1.5">
              <span>{ui.requestPrefix}</span>
              <a
                href={ui.requestHref}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[color:var(--muted)] underline decoration-[color:var(--line-strong)] underline-offset-[4px] transition-colors hover:text-[color:var(--title)] hover:decoration-current"
              >
                {ui.requestText}
              </a>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
