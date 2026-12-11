import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Film, Play, RotateCw, Volume2, X } from 'lucide-react';
import { getPromoFilmMedia, PROMO_FILM_OPEN_EVENT, type MediaLocale } from '../lib/media';

interface PromoFilmShowcaseProps {
  locale?: MediaLocale;
}

const COPY = {
  zh: {
    kicker: '80 秒产品宣传片',
    spec: '1080p · 60fps · 中文配音',
    title: '80 秒，看懂 Ophel 如何接管长对话',
    desc: '从第 12 轮的公式定位，到跨站全局搜索、长图导出与 24 套主题——点下方任意章节，直接从对应片段起播。',
    watchBtn: '播放完整宣传片',
    chaptersHint: '章节直达',
    modalTitle: 'Ophel Atlas · 80 秒产品宣传片',
    closeLabel: '关闭宣传片播放器',
    playAria: '播放 Ophel 80 秒产品宣传片',
    errorTitle: '视频暂未加载成功',
    errorHint: '请确认网络连通或稍后重试。',
    retryBtn: '重新加载',
  },
  en: {
    kicker: '80-Second Product Film',
    spec: '1080p · 60fps · Narrated',
    title: 'See the full workflow in 80 seconds.',
    desc: 'From locating turn 12’s formula to cross-site search, clean exports, and 24 themes — jump straight to any chapter below.',
    watchBtn: 'Watch full film',
    chaptersHint: 'Jump to chapter',
    modalTitle: 'Ophel Atlas · 80-Second Film',
    closeLabel: 'Close film player',
    playAria: 'Play 80-second Ophel product film',
    errorTitle: 'Unable to load video stream',
    errorHint: 'Please check your connection and try again.',
    retryBtn: 'Retry',
  },
} as const;

export function PromoFilmShowcase({ locale = 'en' }: PromoFilmShowcaseProps) {
  const media = getPromoFilmMedia(locale);
  const ui = COPY[locale];

  const [isOpen, setIsOpen] = useState(false);
  const [startSec, setStartSec] = useState(0);
  const [activeChapterId, setActiveChapterId] = useState<string>(media.chapters[0]?.id ?? '');
  const [videoError, setVideoError] = useState(false);
  const [reloadNonce, setReloadNonce] = useState(0);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const pendingSeekRef = useRef<number | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  const openModalAt = useCallback(
    (targetSec = 0) => {
      setVideoError(false);
      setStartSec(targetSec);
      pendingSeekRef.current = targetSec > 0 ? targetSec : null;
      const matched =
        [...media.chapters].reverse().find((ch) => targetSec >= ch.startSec) ?? media.chapters[0];
      if (matched) setActiveChapterId(matched.id);
      setIsOpen(true);
    },
    [media.chapters],
  );

  const closeModal = useCallback(() => {
    const v = videoRef.current;
    if (v && !v.paused) v.pause();
    setIsOpen(false);
  }, []);

  // Listen to global open triggers (e.g., Hero inline link & Features 01 header shortcut)
  useEffect(() => {
    const handler = (ev: Event) => {
      const detail = (ev as CustomEvent<{ startSec?: number }>).detail;
      const sec =
        typeof detail?.startSec === 'number' && detail.startSec >= 0 ? detail.startSec : 0;
      openModalAt(sec);
    };
    window.addEventListener(PROMO_FILM_OPEN_EVENT, handler);
    return () => window.removeEventListener(PROMO_FILM_OPEN_EVENT, handler);
  }, [openModalAt]);

  // Body scroll lock + Escape / Space keyboard controls when cinema Lightbox is open
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeBtnRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeModal();
      } else if (
        e.key === ' ' &&
        e.target instanceof HTMLElement &&
        e.target.tagName !== 'BUTTON' &&
        e.target.tagName !== 'VIDEO'
      ) {
        e.preventDefault();
        const v = videoRef.current;
        if (v) {
          if (v.paused) v.play().catch(() => {});
          else v.pause();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, closeModal]);

  const seekInModal = (sec: number, chapterId: string) => {
    setActiveChapterId(chapterId);
    setVideoError(false);
    const v = videoRef.current;
    if (!v) {
      pendingSeekRef.current = sec;
      return;
    }
    if (v.readyState >= 1) {
      v.currentTime = sec;
      pendingSeekRef.current = null;
    } else {
      pendingSeekRef.current = sec;
    }
    v.play().catch(() => {});
  };

  const handleRetry = () => {
    setVideoError(false);
    pendingSeekRef.current = startSec > 0 ? startSec : null;
    setReloadNonce((n) => n + 1);
  };

  return (
    <>
      <section id="promo-film" className="op-sec--banded op-sec--banded-compact">
        <div className="op-wrap">
          <div
            data-reveal
            className="op-panel-card grid grid-cols-1 items-stretch overflow-hidden lg:grid-cols-[minmax(0,1.22fr)_minmax(0,0.92fr)]"
          >
            {/* Left: Crisp 16:9 custom artwork poster with cinema play overlay */}
            <button
              type="button"
              onClick={() => openModalAt(0)}
              aria-label={ui.playAria}
              className="group relative block w-full cursor-pointer overflow-hidden bg-[color:var(--bg-soft)] text-left focus-visible:outline-none"
            >
              <img
                src={media.poster}
                alt={ui.title}
                width="1920"
                height="1080"
                loading="lazy"
                decoding="async"
                className="block aspect-video h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.02]"
              />

              {/* Subtle bottom vignette so duration & play affordance read crisply on light artwork */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/30 via-black/5 to-transparent transition-opacity duration-300 group-hover:from-black/38"
              />

              {/* Centered glass-ink play emblem */}
              <span
                aria-hidden="true"
                className="absolute top-1/2 left-1/2 inline-flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-[#141311]/86 text-[#faf9f5] shadow-[0_18px_40px_-8px_rgba(0,0,0,0.45)] ring-1 ring-white/25 backdrop-blur-md transition-transform duration-300 group-hover:scale-110 group-hover:bg-[#141311] sm:h-[68px] sm:w-[68px]"
              >
                <Play className="ml-0.5 h-6 w-6 fill-current" />
              </span>

              {/* Bottom-right duration & fidelity pill */}
              <span className="pointer-events-none absolute right-3.5 bottom-3.5 inline-flex items-center gap-1.5 rounded-full bg-[#141311]/82 px-3 py-1 font-mono text-[11.5px] font-medium text-[#faf9f5] tabular-nums ring-1 ring-white/15 backdrop-blur-md">
                <Volume2 className="h-3 w-3 text-[#ff8c5a]" aria-hidden="true" />
                <span>{media.durationLabel}</span>
                <span aria-hidden="true" className="opacity-45">
                  ·
                </span>
                <span>1080p 60fps</span>
              </span>
            </button>

            {/* Right: Editorial pitch + clickable 6-chapter quick-jump chips */}
            <div className="flex flex-col justify-between gap-6 border-t border-[color:var(--line)] bg-[color:var(--card)] p-6 sm:p-8 lg:border-t-0 lg:border-l">
              <div>
                <div className="inline-flex items-center gap-2 font-mono text-[11.5px] font-medium text-[color:var(--accent)]">
                  <Film className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{ui.kicker}</span>
                  <span aria-hidden="true" className="text-[color:var(--line-strong)]">
                    ·
                  </span>
                  <span className="text-[color:var(--faint)]">{ui.spec}</span>
                </div>

                <h2 className="op-film-title mt-3">{ui.title}</h2>
                <p className="mt-3 text-[14.5px] leading-[1.68] text-[color:var(--muted)]">
                  {ui.desc}
                </p>

                <div className="mt-5">
                  <div className="mb-2 font-mono text-[11px] font-medium tracking-[0.04em] text-[color:var(--faint)] uppercase">
                    {ui.chaptersHint}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {media.chapters.map((ch) => (
                      <button
                        key={ch.id}
                        type="button"
                        onClick={() => openModalAt(ch.startSec)}
                        className="group inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[color:var(--bg-soft)] px-2.5 py-1 text-[12px] text-[color:var(--muted)] [box-shadow:inset_0_0_0_0.5px_var(--line)] transition-colors hover:bg-[color:var(--solid)] hover:text-[color:var(--on-solid)]"
                      >
                        <span className="font-mono text-[11px] text-[color:var(--accent)] tabular-nums group-hover:text-[color:var(--on-solid)] group-hover:opacity-80">
                          {ch.timeLabel}
                        </span>
                        <span className="font-medium">{ch.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => openModalAt(0)}
                  className="op-btn-primary op-btn-pill"
                >
                  <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                  <span>{ui.watchBtn}</span>
                </button>
                <span className="font-mono text-[12px] text-[color:var(--faint)] tabular-nums">
                  {media.durationLabel}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Cinema Lightbox Modal (portal to body; video mounts only when open = zero idle bandwidth) */}
      {isOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={ui.modalTitle}
            className="fixed inset-0 z-[120] flex items-center justify-center bg-[#0c0b0a]/88 p-3 backdrop-blur-md sm:p-6"
            onClick={(e) => {
              if (e.target === e.currentTarget) closeModal();
            }}
          >
            <div className="flex w-full max-w-[1060px] flex-col overflow-hidden rounded-[20px] bg-[#141311] text-[#f5f3ee] shadow-[0_32px_90px_-18px_rgba(0,0,0,0.85)] ring-1 ring-white/12">
              {/* Modal header bar */}
              <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-3 sm:px-5">
                <div className="flex min-w-0 items-center gap-2.5">
                  <img
                    src="/logo.png"
                    alt=""
                    width="22"
                    height="22"
                    className="h-[22px] w-[22px] shrink-0 rounded-[6px]"
                  />
                  <span className="truncate text-[14px] font-medium text-[#f5f3ee]">
                    {ui.modalTitle}
                  </span>
                  <span className="hidden rounded-full bg-white/8 px-2 py-0.5 font-mono text-[11px] text-white/65 tabular-nums sm:inline-flex">
                    1080p · 60fps
                  </span>
                </div>
                <button
                  ref={closeBtnRef}
                  type="button"
                  onClick={closeModal}
                  aria-label={ui.closeLabel}
                  className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full bg-white/8 text-white/80 transition-colors hover:bg-white/16 hover:text-white"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              {/* 16:9 Video Stage */}
              <div className="relative aspect-video w-full bg-black">
                {videoError ? (
                  <div className="flex h-full w-full flex-col items-center justify-center gap-3 p-6 text-center">
                    <p className="text-[15px] font-medium text-[#f5f3ee]">{ui.errorTitle}</p>
                    <p className="max-w-[38ch] text-[13px] text-white/60">{ui.errorHint}</p>
                    <button
                      type="button"
                      onClick={handleRetry}
                      className="mt-1 inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#f5f3ee] px-4 py-2 text-[13px] font-semibold text-[#141311] transition-opacity hover:opacity-90"
                    >
                      <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{ui.retryBtn}</span>
                    </button>
                  </div>
                ) : (
                  <video
                    key={`${locale}-${reloadNonce}`}
                    ref={videoRef}
                    src={media.mp4}
                    poster={media.poster}
                    controls
                    autoPlay
                    playsInline
                    preload="auto"
                    className="block h-full w-full object-contain"
                    onLoadedMetadata={() => {
                      const v = videoRef.current;
                      if (v && pendingSeekRef.current !== null) {
                        v.currentTime = pendingSeekRef.current;
                        pendingSeekRef.current = null;
                      }
                    }}
                    onCanPlay={() => {
                      const v = videoRef.current;
                      if (v && pendingSeekRef.current !== null) {
                        v.currentTime = pendingSeekRef.current;
                        pendingSeekRef.current = null;
                      }
                    }}
                    onTimeUpdate={() => {
                      const v = videoRef.current;
                      if (!v) return;
                      const t = v.currentTime;
                      const matched =
                        [...media.chapters].reverse().find((ch) => t >= ch.startSec) ??
                        media.chapters[0];
                      if (matched && matched.id !== activeChapterId) {
                        setActiveChapterId(matched.id);
                      }
                    }}
                    onError={() => setVideoError(true)}
                  />
                )}
              </div>

              {/* Bottom chapter jump pills */}
              <div className="flex items-center gap-1.5 overflow-x-auto border-t border-white/10 px-4 py-3 sm:flex-wrap sm:justify-center sm:px-5">
                {media.chapters.map((ch) => {
                  const active = ch.id === activeChapterId;
                  return (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => seekInModal(ch.startSec, ch.id)}
                      className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 text-[12px] transition-colors ${
                        active
                          ? 'bg-[#f5f3ee] font-semibold text-[#141311]'
                          : 'bg-white/8 text-white/75 hover:bg-white/15 hover:text-white'
                      }`}
                    >
                      <span
                        className={`font-mono text-[11px] tabular-nums ${
                          active ? 'text-[#c2410c]' : 'text-[#ff8c5a]'
                        }`}
                      >
                        {ch.timeLabel}
                      </span>
                      <span>{ch.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
