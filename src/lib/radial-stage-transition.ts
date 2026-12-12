import { flushSync } from 'react-dom';
import type { SiteTheme } from './theme';

export interface RadialStageTransitionOptions {
  baseEl: HTMLElement;
  snapshotEl: HTMLElement;
  direction: 'expand' | 'shrink';
  x: number;
  y: number;
  maxRadius: number;
  durationMs: number;
  oldTheme?: SiteTheme;
  commitNextTheme: () => void;
}

export interface RadialStageTransitionController {
  run: (options: RadialStageTransitionOptions) => void;
  commitInstant: (baseEl: HTMLElement | null, commitNextTheme: () => void) => void;
  cancel: () => void;
}

const EXPAND_EASING = 'cubic-bezier(0.4, 0, 0.2, 1)';
const SHRINK_EASING = 'cubic-bezier(0.22, 1, 0.36, 1)';
const FOCUSABLE_SELECTOR =
  'a[href], area[href], button, input, select, textarea, iframe, summary, [tabindex], [contenteditable]';
const URL_REF_ATTRS = [
  'style',
  'fill',
  'stroke',
  'clip-path',
  'mask',
  'filter',
  'href',
  'xlink:href',
] as const;

type ScrollRecord = [index: number, scrollTop: number, scrollLeft: number];
type FormRecord = [index: number, value: string, checked: boolean];

/**
 * Clones the live workbench DOM into a frozen, non-interactive snapshot while
 * preserving scroll offsets, form inputs, theme attributes, and deduplicated SVG IDs.
 */
function mountFrozenSnapshot(
  baseEl: HTMLElement,
  snapshotEl: HTMLElement,
  seq: number,
  oldTheme?: SiteTheme,
): void {
  const source = (baseEl.firstElementChild as HTMLElement | null) ?? baseEl;
  const srcRootScrollTop = source.scrollTop;
  const srcRootScrollLeft = source.scrollLeft;

  const srcAll = source.querySelectorAll('*');
  const scrollRecords: ScrollRecord[] = [];
  const formRecords: FormRecord[] = [];

  for (let i = 0; i < srcAll.length; i += 1) {
    const el = srcAll[i];
    if (el.scrollTop !== 0 || el.scrollLeft !== 0) {
      scrollRecords.push([i, el.scrollTop, el.scrollLeft]);
    }
    if (el instanceof HTMLInputElement) {
      formRecords.push([i, el.value, el.checked]);
    } else if (el instanceof HTMLTextAreaElement) {
      formRecords.push([i, el.value, false]);
    } else if (el instanceof HTMLSelectElement) {
      formRecords.push([i, String(el.selectedIndex), false]);
    }
  }

  const clone = source.cloneNode(true) as HTMLElement;

  // Lock the cloned panel surface to the previous theme when the live workbench was in "auto" mode.
  if (oldTheme) {
    const surface = clone.classList.contains('ophel-panel-surface')
      ? clone
      : clone.querySelector<HTMLElement>('.ophel-panel-surface');
    if (surface && !surface.hasAttribute('data-forced-theme')) {
      surface.setAttribute('data-forced-theme', oldTheme);
    }
  }

  // Deduplicate IDs (e.g. SparkleIcon <linearGradient id="...">) so live & snapshot SVGs never collide.
  const idMap = new Map<string, string>();
  if (clone.id) {
    const nextId = `${clone.id}__snap_${seq}`;
    idMap.set(clone.id, nextId);
    clone.id = nextId;
  }
  const idEls = clone.querySelectorAll<Element>('[id]');
  for (let i = 0; i < idEls.length; i += 1) {
    const el = idEls[i];
    const oldId = el.getAttribute('id');
    if (!oldId) continue;
    const nextId = `${oldId}__snap_${seq}`;
    idMap.set(oldId, nextId);
    el.setAttribute('id', nextId);
  }

  if (idMap.size > 0) {
    const rewriteRefs = (el: Element) => {
      for (const attr of URL_REF_ATTRS) {
        const val = el.getAttribute(attr);
        if (!val || !val.includes('#')) continue;
        const updated = val.replace(/#([^\s)"']+)/g, (match, refId: string) => {
          const mapped = idMap.get(refId);
          return mapped ? `#${mapped}` : match;
        });
        if (updated !== val) {
          el.setAttribute(attr, updated);
        }
      }
    };
    rewriteRefs(clone);
    const cloneAllForRefs = clone.querySelectorAll('*');
    for (let i = 0; i < cloneAllForRefs.length; i += 1) {
      rewriteRefs(cloneAllForRefs[i]);
    }
  }

  // Strip test IDs from snapshot so queries always target the live workbench.
  clone.removeAttribute('data-testid');
  const testIdEls = clone.querySelectorAll('[data-testid]');
  for (let i = 0; i < testIdEls.length; i += 1) {
    testIdEls[i].removeAttribute('data-testid');
  }

  // Remove cloned controls from the keyboard tab order without setting `disabled`
  // (which would alter button opacity), and mark the snapshot container `inert`.
  if (clone.matches(FOCUSABLE_SELECTOR)) {
    clone.setAttribute('tabindex', '-1');
  }
  const focusableEls = clone.querySelectorAll(FOCUSABLE_SELECTOR);
  for (let i = 0; i < focusableEls.length; i += 1) {
    focusableEls[i].setAttribute('tabindex', '-1');
  }

  snapshotEl.setAttribute('aria-hidden', 'true');
  snapshotEl.setAttribute('inert', '');
  snapshotEl.setAttribute('data-theme-snapshot', 'true');
  snapshotEl.replaceChildren(clone);
  snapshotEl.style.display = 'block';

  // Restore scroll positions & form values only after clone is attached and laid out.
  const dstAll = clone.querySelectorAll('*');
  for (const [idx, val, checked] of formRecords) {
    const dst = dstAll[idx];
    if (!dst) continue;
    if (dst instanceof HTMLInputElement) {
      dst.value = val;
      dst.checked = checked;
    } else if (dst instanceof HTMLTextAreaElement) {
      dst.value = val;
    } else if (dst instanceof HTMLSelectElement) {
      dst.selectedIndex = Number(val);
    }
  }

  if (srcRootScrollTop !== 0 || srcRootScrollLeft !== 0) {
    clone.scrollTop = srcRootScrollTop;
    clone.scrollLeft = srcRootScrollLeft;
  }
  for (const [idx, scrollTop, scrollLeft] of scrollRecords) {
    const dst = dstAll[idx];
    if (!dst) continue;
    dst.scrollTop = scrollTop;
    dst.scrollLeft = scrollLeft;
  }
}

function safeFlushSync(fn: () => void): void {
  try {
    flushSync(fn);
  } catch {
    fn();
  }
}

/**
 * Coordinates a flicker-free sandboxed radial clip-path theme switch for a live
 * WorkspaceWindow stage:
 *
 * 1. Captures a frozen DOM snapshot of the live workbench in its OLD theme.
 * 2. Suppresses CSS transitions (`data-theme-switching="true"`) on the live base
 *    BEFORE synchronously committing the NEW theme, so zero elements start a
 *    post-switch color transition.
 * 3. Runs the radial clip-path sweep:
 *    - `expand` (light -> dark / preset switch): frozen OLD snapshot sits behind
 *      while the live NEW workbench expands smoothly on top.
 *    - `shrink` (dark -> light): frozen OLD snapshot shrinks on top to reveal
 *      the already-updated live NEW workbench underneath.
 * 4. On completion, simply removes the snapshot and unclips the live workbench —
 *    nothing on the live workbench changes at animation end, eliminating flicker.
 */
export function createRadialStageTransition(): RadialStageTransitionController {
  let seq = 0;
  let activeAnim: Animation | null = null;
  let activeBaseEl: HTMLElement | null = null;
  let activeSnapshotEl: HTMLElement | null = null;
  let cleanupRaf1: number | null = null;
  let cleanupRaf2: number | null = null;

  const clearPendingRafs = () => {
    if (cleanupRaf1 !== null) {
      window.cancelAnimationFrame(cleanupRaf1);
      cleanupRaf1 = null;
    }
    if (cleanupRaf2 !== null) {
      window.cancelAnimationFrame(cleanupRaf2);
      cleanupRaf2 = null;
    }
  };

  const resetDom = (keepTransitionSuppress: boolean) => {
    clearPendingRafs();

    // Hide & empty snapshot and reset clipPath BEFORE cancelling WAAPI so fill:'forwards'
    // never briefly exposes a stale inline clip-path.
    if (activeSnapshotEl) {
      activeSnapshotEl.style.display = 'none';
      activeSnapshotEl.style.zIndex = '';
      activeSnapshotEl.style.clipPath = '';
      activeSnapshotEl.removeAttribute('data-theme-snapshot');
      activeSnapshotEl.replaceChildren();
    }
    if (activeBaseEl) {
      activeBaseEl.style.zIndex = '';
      activeBaseEl.style.clipPath = '';
    }
    if (activeAnim) {
      try {
        activeAnim.cancel();
      } catch {
        // Ignore already-cancelled animations
      }
      activeAnim = null;
    }
    if (activeBaseEl && !keepTransitionSuppress) {
      activeBaseEl.removeAttribute('data-theme-switching');
    }
  };

  const cancel = () => {
    seq += 1;
    resetDom(false);
    activeBaseEl = null;
    activeSnapshotEl = null;
  };

  const commitInstant = (baseEl: HTMLElement | null, commitNextTheme: () => void) => {
    cancel();
    if (!baseEl || typeof window === 'undefined') {
      commitNextTheme();
      return;
    }

    const currentSeq = ++seq;
    activeBaseEl = baseEl;
    baseEl.setAttribute('data-theme-switching', 'true');
    safeFlushSync(commitNextTheme);
    void baseEl.offsetWidth;

    cleanupRaf1 = window.requestAnimationFrame(() => {
      cleanupRaf1 = null;
      cleanupRaf2 = window.requestAnimationFrame(() => {
        cleanupRaf2 = null;
        if (seq === currentSeq && activeBaseEl === baseEl) {
          baseEl.removeAttribute('data-theme-switching');
          activeBaseEl = null;
        }
      });
    });
  };

  const run = ({
    baseEl,
    snapshotEl,
    direction,
    x,
    y,
    maxRadius,
    durationMs,
    oldTheme,
    commitNextTheme,
  }: RadialStageTransitionOptions) => {
    const sameBase = activeBaseEl === baseEl;
    resetDom(sameBase);

    const currentSeq = ++seq;
    activeBaseEl = baseEl;
    activeSnapshotEl = snapshotEl;

    // 1. Snapshot the unclipped live workbench in its OLD theme.
    mountFrozenSnapshot(baseEl, snapshotEl, currentSeq, oldTheme);

    // 2. Suppress CSS transitions on the live workbench BEFORE switching its theme.
    baseEl.setAttribute('data-theme-switching', 'true');
    safeFlushSync(commitNextTheme);
    void baseEl.offsetWidth;

    // 3. Configure layer order and run the radial clip-path animation.
    // Start `expand` at 1px (centered under the clicked control) so Chromium preserves
    // :hover hit-testing on the toggle button throughout the sweep; collapse `shrink` to 0px.
    const expandStart = `circle(1px at ${x}px ${y}px)`;
    const collapsed = `circle(0px at ${x}px ${y}px)`;
    const expanded = `circle(${maxRadius}px at ${x}px ${y}px)`;

    let animatedTarget: HTMLElement;
    let keyframes: string[];

    if (direction === 'expand') {
      snapshotEl.style.zIndex = '0';
      snapshotEl.style.clipPath = '';
      baseEl.style.zIndex = '10';
      baseEl.style.clipPath = expandStart;
      animatedTarget = baseEl;
      keyframes = [expandStart, expanded];
    } else {
      baseEl.style.zIndex = '0';
      baseEl.style.clipPath = '';
      snapshotEl.style.zIndex = '10';
      snapshotEl.style.clipPath = expanded;
      animatedTarget = snapshotEl;
      keyframes = [expanded, collapsed];
    }

    const scheduleSuppressRelease = () => {
      cleanupRaf1 = window.requestAnimationFrame(() => {
        cleanupRaf1 = null;
        cleanupRaf2 = window.requestAnimationFrame(() => {
          cleanupRaf2 = null;
          if (seq === currentSeq && activeBaseEl === baseEl) {
            baseEl.removeAttribute('data-theme-switching');
            activeBaseEl = null;
            activeSnapshotEl = null;
          }
        });
      });
    };

    if (typeof animatedTarget.animate !== 'function') {
      resetDom(true);
      scheduleSuppressRelease();
      return;
    }

    const anim = animatedTarget.animate(
      { clipPath: keyframes },
      {
        duration: durationMs,
        easing: direction === 'shrink' ? SHRINK_EASING : EXPAND_EASING,
        fill: 'forwards',
      },
    );
    activeAnim = anim;

    anim.finished
      .catch(() => {})
      .finally(() => {
        if (seq !== currentSeq) return;
        // Keep transition suppression across the frame where clip-path is cleared
        // so hover/hit-test re-evaluation never triggers a trailing color transition.
        resetDom(true);
        scheduleSuppressRelease();
      });
  };

  return { run, commitInstant, cancel };
}
