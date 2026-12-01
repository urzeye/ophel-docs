export type SiteTheme = 'light' | 'dark';

type TransitionPoint = { x: number; y: number };

interface ViewTransitionLike {
  readonly ready: Promise<void>;
  readonly finished: Promise<void>;
  skipTransition?: () => void;
}

interface ThemeTransitionState {
  seq: number;
  activeTransition: ViewTransitionLike | null;
  activeAnimation: Animation | null;
}

declare global {
  interface Window {
    __ophelThemeTransitionState?: ThemeTransitionState;
    __ophelThemeNavCleanupBound?: boolean;
  }
}

// Mirrors Ophel ThemeManager radial expand/shrink timing & easing
const THEME_TRANSITION_DURATION_MS = 380;
const THEME_TRANSITION_EASING = 'cubic-bezier(0.22, 1, 0.36, 1)';

function getTransitionState(): ThemeTransitionState {
  if (!window.__ophelThemeTransitionState) {
    window.__ophelThemeTransitionState = { seq: 0, activeTransition: null, activeAnimation: null };
  }
  return window.__ophelThemeTransitionState;
}

/**
 * Cancels any in-flight circular theme View Transition cleanly so it never collides
 * with Astro ClientRouter navigation View Transitions.
 */
export function cancelActiveThemeTransition() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  const state = window.__ophelThemeTransitionState;
  const root = document.documentElement;
  if (state?.activeTransition) {
    state.seq += 1;
    if (state.activeAnimation) {
      try {
        state.activeAnimation.cancel();
      } catch {
        // Ignore already-cancelled animations
      }
      state.activeAnimation = null;
    }
    try {
      state.activeTransition.skipTransition?.();
    } catch {
      // Ignore already-finished transitions
    }
    state.activeTransition = null;
  }
  if (root.hasAttribute('data-theme-transition')) {
    root.removeAttribute('data-theme-transition');
    root.style.removeProperty('--theme-x');
    root.style.removeProperty('--theme-y');
  }
}

if (typeof window !== 'undefined' && typeof document !== 'undefined') {
  if (!window.__ophelThemeNavCleanupBound) {
    window.__ophelThemeNavCleanupBound = true;
    document.addEventListener('astro:before-preparation', cancelActiveThemeTransition);
  }
}

function getCurrentTheme(): SiteTheme {
  return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
}

function applyTheme(next: SiteTheme) {
  document.documentElement.setAttribute('data-theme', next);
  document.documentElement.style.colorScheme = next;
  try {
    localStorage.setItem('ophel-theme', next);
  } catch {
    // Ignore storage access errors in restricted environments
  }
  window.dispatchEvent(new CustomEvent('ophel-theme-change', { detail: { theme: next } }));
}

function resolveOrigin(origin?: Element | TransitionPoint | null): TransitionPoint {
  if (origin && typeof Element !== 'undefined' && origin instanceof Element) {
    const rect = origin.getBoundingClientRect();
    return {
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
    };
  }
  if (origin && 'x' in origin && 'y' in origin) {
    return origin;
  }
  return {
    x: window.innerWidth / 2,
    y: window.innerHeight / 2,
  };
}

/**
 * Toggle global site theme with Ophel's signature circular View Transition:
 * - light -> dark: dark view expands outward from the clicked control
 * - dark -> light: dark view shrinks back into the clicked control
 */
export function toggleSiteTheme(origin?: Element | TransitionPoint | null): SiteTheme {
  const current = getCurrentTheme();
  const next: SiteTheme = current === 'dark' ? 'light' : 'dark';
  const isShrinking = current === 'dark' && next === 'light';
  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const doc = document as Document & {
    startViewTransition?: (cb: () => void) => ViewTransitionLike;
  };

  if (!doc.startViewTransition || prefersReduced) {
    applyTheme(next);
    return next;
  }

  const state = getTransitionState();
  const root = document.documentElement;

  // If a previous View Transition is still mid-flight (e.g. rapid double-click),
  // cancel it cleanly and apply the theme directly so Chromium's compositor never overlaps snapshots.
  if (state.activeTransition) {
    state.seq += 1;
    if (state.activeAnimation) {
      try {
        state.activeAnimation.cancel();
      } catch {
        // Ignore already-cancelled animations
      }
      state.activeAnimation = null;
    }
    try {
      state.activeTransition.skipTransition?.();
    } catch {
      // Ignore already-finished transitions
    }
    state.activeTransition = null;
    root.removeAttribute('data-theme-transition');
    root.style.removeProperty('--theme-x');
    root.style.removeProperty('--theme-y');
    applyTheme(next);
    return next;
  }

  const { x, y } = resolveOrigin(origin);
  const maxRadius = Math.hypot(
    Math.max(x, window.innerWidth - x),
    Math.max(y, window.innerHeight - y),
  );

  const seq = ++state.seq;
  root.style.setProperty('--theme-x', `${x}px`);
  root.style.setProperty('--theme-y', `${y}px`);
  root.setAttribute('data-theme-transition', isShrinking ? 'shrink' : 'expand');

  let transition: ViewTransitionLike | null = null;
  try {
    transition = doc.startViewTransition(() => {
      applyTheme(next);
    });
  } catch {
    root.removeAttribute('data-theme-transition');
    root.style.removeProperty('--theme-x');
    root.style.removeProperty('--theme-y');
    applyTheme(next);
    return next;
  }

  state.activeTransition = transition;

  transition.ready
    .then(() => {
      if (seq !== state.seq) return;
      const collapsed = `circle(0px at ${x}px ${y}px)`;
      const expanded = `circle(${maxRadius}px at ${x}px ${y}px)`;
      state.activeAnimation = root.animate(
        {
          clipPath: isShrinking ? [expanded, collapsed] : [collapsed, expanded],
        },
        {
          duration: THEME_TRANSITION_DURATION_MS,
          easing: THEME_TRANSITION_EASING,
          fill: 'both',
          pseudoElement: isShrinking
            ? '::view-transition-old(root)'
            : '::view-transition-new(root)',
        },
      );
    })
    .catch(() => {});

  transition.finished
    .catch(() => {})
    .finally(() => {
      if (seq === state.seq) {
        root.removeAttribute('data-theme-transition');
        root.style.removeProperty('--theme-x');
        root.style.removeProperty('--theme-y');
        if (state.activeTransition === transition) {
          state.activeTransition = null;
        }
        state.activeAnimation = null;
      }
    });

  return next;
}
