import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ExternalLink, Pause, Play } from 'lucide-react';
import { CHROME_STORE_URL } from '../i18n';
import { buildMarqueeRows, type Review } from '../lib/reviews';

const FIREFOX_REVIEWS_URL = {
  en: 'https://addons.mozilla.org/en-US/firefox/addon/ophel-ai-chat-enhancer/reviews/',
  zh: 'https://addons.mozilla.org/zh-CN/firefox/addon/ophel-ai-chat-enhancer/reviews/',
} as const;

const AVATAR_COLORS = [
  '#0d7a75',
  '#2563eb',
  '#b45309',
  '#047857',
  '#4f46e5',
  '#be123c',
  '#0284c7',
  '#6d28d9',
];

function avatarColor(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

function ReviewCard({
  review,
  starLabel,
  isClone = false,
}: {
  review: Review;
  starLabel: string;
  isClone?: boolean;
}) {
  const [avatarError, setAvatarError] = useState(false);
  const showFallback = !review.avatar || avatarError;

  return (
    <figure className="reviews-card" aria-hidden={isClone || undefined}>
      <figcaption className="reviews-card-header">
        {showFallback ? (
          <div
            className="reviews-avatar reviews-avatar-fallback"
            style={{ backgroundColor: avatarColor(review.name) }}
            aria-hidden="true"
          >
            {review.name.charAt(0).toUpperCase()}
          </div>
        ) : (
          <img
            src={review.avatar}
            alt=""
            width={34}
            height={34}
            className="reviews-avatar"
            onError={() => setAvatarError(true)}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
          />
        )}
        <div className="reviews-meta">
          <span className="reviews-name">{review.name}</span>
          <span className="reviews-stars" aria-label={starLabel}>
            <svg className="h-3 w-[68px] shrink-0" viewBox="0 0 68 12" aria-hidden="true">
              <use href="#ophel-review-5stars" />
            </svg>
          </span>
        </div>
      </figcaption>

      <blockquote className="reviews-text" title={review.text}>
        <p>{review.text}</p>
      </blockquote>
    </figure>
  );
}

interface MarqueeRowProps {
  items: Review[];
  direction: 'left' | 'right';
  duration: number;
  paused: boolean;
  hydrated: boolean;
  locale: 'en' | 'zh';
  starLabel: string;
}

const SSR_PREVIEW_COUNT = 6;
const CJK_RE = /[\u3400-\u9fff]/;

function MarqueeRow({
  items,
  direction,
  duration,
  paused,
  hydrated,
  locale,
  starLabel,
}: MarqueeRowProps) {
  // SSR renders only 6 top-weighted locale-matched reviews per row (filling desktop viewport without CLS)
  // to keep static HTML lean and language-pure; all 85 real CWS reviews mount after hydration.
  const visibleItems = hydrated
    ? items
    : (() => {
        const matched = items.filter((r) =>
          locale === 'zh' ? CJK_RE.test(r.text) : !CJK_RE.test(r.text),
        );
        return (matched.length >= SSR_PREVIEW_COUNT ? matched : items).slice(0, SSR_PREVIEW_COUNT);
      })();

  return (
    <div className="reviews-row-outer">
      <div
        className={`reviews-track${hydrated ? ` reviews-track-${direction}` : ''}`}
        style={
          hydrated
            ? {
                animationDuration: `${duration}s`,
                animationPlayState: paused ? 'paused' : 'running',
              }
            : undefined
        }
      >
        {visibleItems.map((review) => (
          <ReviewCard key={review.id} review={review} starLabel={starLabel} />
        ))}
        {hydrated &&
          items.map((review) => (
            <ReviewCard
              key={`${review.id}-clone`}
              review={review}
              starLabel={starLabel}
              isClone={true}
            />
          ))}
      </div>
    </div>
  );
}

interface ReviewsMarqueeProps {
  title: string;
  subtitle: string;
  locale?: 'en' | 'zh';
}

const TRUST_COPY = {
  en: {
    chapterNum: '06',
    chapterLabel: 'User Reviews',
    sectionLabel: 'User reviews',
    starLabel: '5 out of 5 stars',
    cwsLink: 'Chrome Web Store reviews',
    firefoxLink: 'Firefox Add-ons reviews',
    pause: 'Pause',
    resume: 'Resume',
  },
  zh: {
    chapterNum: '06',
    chapterLabel: '真实口碑',
    sectionLabel: '用户真实评价',
    starLabel: '五星好评（5/5）',
    cwsLink: 'Chrome 应用店评价',
    firefoxLink: 'Firefox 附加组件评价',
    pause: '暂停滚动',
    resume: '继续滚动',
  },
} as const;

export function ReviewsMarquee({ title, subtitle, locale = 'en' }: ReviewsMarqueeProps) {
  const [row1, row2] = useMemo(() => buildMarqueeRows(locale), [locale]);
  const copy = TRUST_COPY[locale];

  const sectionRef = useRef<HTMLElement | null>(null);
  const [isHydrated, setIsHydrated] = useState(false);
  const [isOffscreen, setIsOffscreen] = useState(false);
  const [userPaused, setUserPaused] = useState(false);

  useEffect(() => {
    setIsHydrated(true);
  }, []);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mq.matches) {
      setUserPaused(true);
    }
    const handler = (e: MediaQueryListEvent) => {
      if (e.matches) setUserPaused(true);
    };
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  useEffect(() => {
    const node = sectionRef.current;
    if (!node) return;
    const io = new IntersectionObserver(
      (entries) => {
        setIsOffscreen(!entries[0]?.isIntersecting);
      },
      { threshold: 0.05 },
    );
    io.observe(node);
    return () => io.disconnect();
  }, []);

  const isPaused = isOffscreen || userPaused;

  return (
    <section
      ref={sectionRef}
      className="reviews-section"
      id="reviews"
      aria-label={copy.sectionLabel}
    >
      <div className="op-wrap">
        <div data-reveal suppressHydrationWarning className="op-sec-head">
          <div className="op-chapter-kicker">
            <span className="op-chapter-num">{copy.chapterNum}</span>
            <span className="op-chapter-rule" aria-hidden="true" />
            <span>{copy.chapterLabel}</span>
          </div>
          <h2 className="op-h2">{title}</h2>
          <p className="op-lede">
            {locale === 'zh' && subtitle.includes('，')
              ? subtitle.split('，').map((part, idx, arr) => (
                  <span key={idx} className="inline-block">
                    {part}
                    {idx < arr.length - 1 ? '，' : ''}
                  </span>
                ))
              : subtitle}
          </p>

          <div className="mt-2 flex flex-wrap items-center justify-center gap-2">
            <a
              href={`${CHROME_STORE_URL}/reviews`}
              target="_blank"
              rel="noopener noreferrer"
              className="op-btn-secondary op-btn-sm"
            >
              <img
                src="/icons/chrome.svg"
                alt=""
                width="15"
                height="15"
                className="h-[15px] w-[15px] shrink-0"
              />
              <span>{copy.cwsLink}</span>
              <ExternalLink className="h-3.5 w-3.5 opacity-60" aria-hidden="true" />
            </a>

            <a
              href={FIREFOX_REVIEWS_URL[locale]}
              target="_blank"
              rel="noopener noreferrer"
              className="op-btn-secondary op-btn-sm"
            >
              <img
                src="/icons/firefox.svg"
                alt=""
                width="15"
                height="15"
                className="h-[15px] w-[15px] shrink-0"
              />
              <span>{copy.firefoxLink}</span>
              <ExternalLink className="h-3.5 w-3.5 opacity-60" aria-hidden="true" />
            </a>

            <button
              type="button"
              onClick={() => setUserPaused((p) => !p)}
              aria-pressed={userPaused}
              className="op-btn-secondary op-btn-sm"
            >
              {userPaused ? (
                <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
              ) : (
                <Pause className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>{userPaused ? copy.resume : copy.pause}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Shared 5-star SVG symbol defined once instead of repeating 850+ inline Star paths */}
      <svg
        aria-hidden="true"
        focusable="false"
        style={{
          position: 'absolute',
          width: 0,
          height: 0,
          overflow: 'hidden',
          pointerEvents: 'none',
        }}
      >
        <defs>
          <symbol id="ophel-review-5stars" viewBox="0 0 68 12">
            {[0, 14, 28, 42, 56].map((x) => (
              <g key={x} transform={`translate(${x} 0) scale(0.5)`}>
                <path
                  fill="currentColor"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z"
                />
              </g>
            ))}
          </symbol>
        </defs>
      </svg>

      {/* Preserves full dual-row marquee and all Chrome Web Store review entries */}
      <div className="reviews-marquee-wrapper">
        <MarqueeRow
          items={row1}
          direction="left"
          duration={210}
          paused={isPaused}
          hydrated={isHydrated}
          locale={locale}
          starLabel={copy.starLabel}
        />
        <MarqueeRow
          items={row2}
          direction="right"
          duration={240}
          paused={isPaused}
          hydrated={isHydrated}
          locale={locale}
          starLabel={copy.starLabel}
        />
      </div>
    </section>
  );
}
