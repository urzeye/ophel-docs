import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Play, RotateCw, X } from 'lucide-react';
import { getPromoFilmMedia, PROMO_FILM_OPEN_EVENT, type MediaLocale } from '../lib/media';

interface PromoFilmShowcaseProps {
  locale?: MediaLocale;
}

const COPY = {
  zh: {
    title: '80 秒，看懂 Ophel 如何接管长对话',
    desc: '从第 12 轮的公式定位，到跨站秒搜、长图导出与 24 套主题——点左侧从头看，或点任意章节直达。',
    watchInline: '从头播放（含中文配音）',
    modalTitle: 'Ophel Atlas · 80 秒产品宣传片',
    closeLabel: '关闭宣传片播放器',
    playAria: '播放 Ophel 80 秒产品宣传片',
    errorTitle: '视频暂未加载成功',
    errorHint: '请确认网络连通或稍后重试。',
    retryBtn: '重新加载',
  },
  en: {
    title: 'See the full workflow in 80 seconds.',
    desc: 'From locating turn 12’s formula to cross-site search, clean exports, and 24 themes — watch from the start or jump to any chapter.',
    watchInline: 'Play from start with narration',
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
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const triggerElRef = useRef<HTMLElement | null>(null);

  const openModalAt = useCallback(
    (targetSec = 0) => {
      if (typeof document !== 'undefined' && document.activeElement instanceof HTMLElement) {
        triggerElRef.current = document.activeElement;
      }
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
    const prevEl = triggerElRef.current;
    triggerElRef.current = null;
    if (prevEl && prevEl.isConnected) {
      window.requestAnimationFrame(() => prevEl.focus());
    }
  }, []);

  // Listen to global open triggers (e.g., Hero inline film link)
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

  // Body scroll lock, background inertness, focus trap + Escape/Space controls when Lightbox is open
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    // Make all background siblings inert & aria-hidden so keyboard/AT focus cannot escape the dialog
    const portalRoot = overlayRef.current;
    const savedSiblings: Array<{
      el: HTMLElement;
      inert: boolean;
      ariaHidden: string | null;
    }> = [];
    for (const child of Array.from(document.body.children)) {
      if (
        child === portalRoot ||
        !(child instanceof HTMLElement) ||
        child.tagName === 'SCRIPT' ||
        child.tagName === 'STYLE' ||
        child.tagName === 'TEMPLATE'
      ) {
        continue;
      }
      savedSiblings.push({
        el: child,
        inert: child.inert,
        ariaHidden: child.getAttribute('aria-hidden'),
      });
      child.inert = true;
      child.setAttribute('aria-hidden', 'true');
    }

    closeBtnRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeModal();
        return;
      }

      if (e.key === 'Tab') {
        const dialog = dialogRef.current;
        if (!dialog) return;
        const focusables = Array.from(
          dialog.querySelectorAll<HTMLElement>(
            'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), video[controls], [tabindex]:not([tabindex="-1"])',
          ),
        ).filter((el) => el.offsetParent !== null);

        if (focusables.length === 0) {
          e.preventDefault();
          return;
        }

        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const active = document.activeElement;

        if (e.shiftKey) {
          if (active === first || !dialog.contains(active)) {
            e.preventDefault();
            last.focus();
          }
        } else if (active === last || !dialog.contains(active)) {
          e.preventDefault();
          first.focus();
        }
        return;
      }

      if (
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
      for (const { el, inert, ariaHidden } of savedSiblings) {
        el.inert = inert;
        if (ariaHidden === null) el.removeAttribute('aria-hidden');
        else el.setAttribute('aria-hidden', ariaHidden);
      }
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
            suppressHydrationWarning
            className="op-panel-card grid grid-cols-1 items-center overflow-hidden lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.88fr)]"
          >
            {/* Left: Exact 16:9 uncropped custom poster with a single quiet play trigger */}
            <button
              type="button"
              onClick={() => openModalAt(0)}
              aria-label={ui.playAria}
              className="group relative block aspect-video w-full cursor-pointer overflow-hidden bg-[color:var(--bg-soft)] text-left focus-visible:outline-none"
            >
              <img
                src={media.poster}
                alt={ui.title}
                width="1920"
                height="1080"
                loading="lazy"
                decoding="async"
                className="op-film-poster block h-full w-full object-cover transition-[transform,filter] duration-500 ease-out group-hover:scale-[1.018]"
              />

              {/* Centered play emblem — sole heavy focal trigger inside this card */}
              <span
                aria-hidden="true"
                className="absolute top-1/2 left-1/2 inline-flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-[#141311]/84 text-[#faf9f5] shadow-[0_14px_34px_-8px_rgba(0,0,0,0.42)] ring-1 ring-white/25 backdrop-blur-md transition-transform duration-300 group-hover:scale-108 group-hover:bg-[#141311] sm:h-16 sm:w-16"
              >
                <Play className="ml-0.5 h-5 w-5 fill-current sm:h-6 sm:w-6" />
              </span>

              {/* Single concise monochrome duration + framerate badge (never duplicated on the right) */}
              <span className="pointer-events-none absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-full bg-[#141311]/78 px-2.5 py-1 font-mono text-[12px] font-medium text-[#faf9f5] tabular-nums ring-1 ring-white/15 backdrop-blur-md">
                <span>{media.durationLabel}</span>
                <span aria-hidden="true" className="opacity-45">
                  ·
                </span>
                <span>60fps</span>
              </span>
            </button>

            {/* Right: Quiet editorial heading + calm 2-column chapter index (zero pill or orange clutter) */}
            <div className="flex h-full flex-col justify-center border-t border-[color:var(--line)] bg-[color:var(--card)] p-6 sm:p-8 lg:border-t-0 lg:border-l">
              <h2 className="op-film-title">{ui.title}</h2>
              <p className="mt-2.5 text-[14px] leading-[1.68] text-[color:var(--muted)]">
                {ui.desc}
              </p>

              <div className="mt-5 grid grid-cols-2 gap-x-3 gap-y-0.5 border-t border-[color:var(--line)] pt-3.5">
                {media.chapters.map((ch) => (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => openModalAt(ch.startSec)}
                    className="group flex cursor-pointer items-center gap-2 rounded-[8px] px-2 py-1.5 text-left transition-colors hover:bg-[color:var(--bg-soft)]"
                  >
                    <span className="font-mono text-[12px] text-[color:var(--faint)] tabular-nums transition-colors group-hover:text-[color:var(--accent)]">
                      {ch.timeLabel}
                    </span>
                    <span className="truncate text-[13px] font-medium text-[color:var(--ink)] transition-colors group-hover:text-[color:var(--title)]">
                      {ch.label}
                    </span>
                  </button>
                ))}
              </div>

              <div className="mt-4 pt-1">
                <button
                  type="button"
                  onClick={() => openModalAt(0)}
                  className="inline-flex cursor-pointer items-center gap-1.5 text-[13.5px] font-medium text-[color:var(--title)] underline decoration-[color:var(--line-strong)] underline-offset-[4px] transition-colors hover:decoration-current"
                >
                  <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                  <span>{ui.watchInline}</span>
                </button>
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
            ref={overlayRef}
            role="dialog"
            aria-modal="true"
            aria-label={ui.modalTitle}
            className="fixed inset-0 z-[120] flex items-start justify-center overflow-y-auto bg-[#0c0b0a]/88 p-3 backdrop-blur-md sm:p-6"
            onClick={(e) => {
              if (e.target === e.currentTarget) closeModal();
            }}
          >
            <div
              ref={dialogRef}
              className="my-auto flex max-h-[calc(100dvh-1.5rem)] w-full max-w-[1060px] flex-col overflow-y-auto rounded-[20px] bg-[#141311] text-[#f5f3ee] shadow-[0_32px_90px_-18px_rgba(0,0,0,0.85)] ring-1 ring-white/12 sm:max-h-[calc(100dvh-3rem)]"
            >
              {/* Modal header bar */}
              <div className="sticky top-0 z-10 flex shrink-0 items-center justify-between gap-3 border-b border-white/10 bg-[#141311] px-4 py-3 sm:px-5">
                <div className="flex min-w-0 items-center gap-2.5">
                  <img
                    src="/logo.png"
                    alt=""
                    width="22"
                    height="22"
                    className="h-[22px] w-[22px] shrink-0 rounded-full"
                  />
                  <span className="truncate text-[14px] font-medium text-[#f5f3ee]">
                    {ui.modalTitle}
                  </span>
                  <span className="hidden font-mono text-[12px] text-white/50 tabular-nums sm:inline">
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

              {/* 16:9 Video Stage constrained to available viewport height */}
              <div className="relative aspect-video max-h-[calc(100dvh-9.5rem)] w-full shrink-0 bg-black">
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
              <div className="flex shrink-0 items-center gap-1.5 overflow-x-auto border-t border-white/10 px-4 py-3 sm:flex-wrap sm:justify-center sm:px-5">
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
                          : 'bg-white/6 text-white/72 hover:bg-white/14 hover:text-white'
                      }`}
                    >
                      <span
                        className={`font-mono text-[12px] tabular-nums ${
                          active ? 'text-[#c2410c]' : 'text-white/48'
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
