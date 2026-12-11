/**
 * Centralized R2 media URL configuration for homepage promo films and live recordings.
 *
 * Large 1080p@60fps MP4 streams are hosted on Cloudflare R2 (`https://media.ophel.app`)
 * to stay well below Cloudflare Pages' 25 MiB per-file limit while leveraging global CDN
 * range caching. Lightweight WebP posters live in `public/media/` for zero-extra-TLS
 * instant first paint.
 */
export const MEDIA_BASE_URL = (
  (import.meta.env.PUBLIC_MEDIA_BASE_URL as string | undefined)?.trim() || 'https://media.ophel.app'
).replace(/\/+$/, '');

export const MEDIA_VERSION = 'v1';

export type MediaLocale = 'en' | 'zh';

export interface PromoChapter {
  readonly id: string;
  readonly timeLabel: string;
  readonly startSec: number;
  readonly label: string;
}

export interface PromoFilmAsset {
  readonly mp4: string;
  readonly poster: string;
  readonly durationSec: number;
  readonly durationLabel: string;
  readonly chapters: readonly PromoChapter[];
}

export interface RealDemoAsset {
  readonly mp4: string;
  readonly poster: string;
  readonly durationSec: number;
}

const PROMO_CHAPTERS: Record<MediaLocale, readonly PromoChapter[]> = {
  zh: [
    { id: 'outline', timeLabel: '00:02', startSec: 2.4, label: '实时目录' },
    { id: 'search', timeLabel: '00:28', startSec: 28.8, label: '全局秒搜' },
    { id: 'folders', timeLabel: '00:36', startSec: 36.0, label: '文件夹与标签' },
    { id: 'export', timeLabel: '00:43', startSec: 43.2, label: '导出长图 / MD' },
    { id: 'queue', timeLabel: '00:50', startSec: 50.4, label: '提示词队列' },
    { id: 'themes', timeLabel: '01:07', startSec: 67.2, label: '24 套主题' },
  ],
  en: [
    { id: 'outline', timeLabel: '00:02', startSec: 2.4, label: 'Live Outline' },
    { id: 'search', timeLabel: '00:28', startSec: 28.8, label: 'Global Search' },
    { id: 'folders', timeLabel: '00:36', startSec: 36.0, label: 'Folders & Tags' },
    { id: 'export', timeLabel: '00:43', startSec: 43.2, label: 'Clean Export' },
    { id: 'queue', timeLabel: '00:50', startSec: 50.4, label: 'Prompt Queue' },
    { id: 'themes', timeLabel: '01:07', startSec: 67.2, label: '24 Themes' },
  ],
};

export const PROMO_FILM_OPEN_EVENT = 'ophel:open-promo-film';

export function openPromoFilm(startSec = 0): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent(PROMO_FILM_OPEN_EVENT, { detail: { startSec } }));
}

export function getPromoFilmMedia(locale: MediaLocale): PromoFilmAsset {
  return {
    mp4: `${MEDIA_BASE_URL}/videos/${MEDIA_VERSION}/promo-${locale}.mp4`,
    poster: `/media/promo-${locale}-poster.webp`,
    durationSec: 81.6,
    durationLabel: '01:21',
    chapters: PROMO_CHAPTERS[locale],
  };
}

export function getRealDemoMedia(locale: MediaLocale): RealDemoAsset {
  return {
    mp4: `${MEDIA_BASE_URL}/videos/${MEDIA_VERSION}/real-demo-${locale}.mp4`,
    poster: `/media/real-demo-${locale}-poster.webp`,
    durationSec: 24.4,
  };
}
