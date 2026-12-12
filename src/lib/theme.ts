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
  activeAnimations: Set<Animation>;
}

declare global {
  interface Window {
    __ophelThemeTransitionState?: ThemeTransitionState;
    __ophelThemeNavCleanupBound?: boolean;
  }
}

// Calibrated asymmetric radial timing & easing:
// - expand (light -> dark) eases in-out so the circular wave clearly emerges from the toggle
//   before sweeping across the viewport instead of flashing past half-screen in the first 50ms.
// - shrink (dark -> light) uses exponential ease-out to settle crisply back into the toggle.
const THEME_EXPAND_DURATION_MS = 540;
const THEME_SHRINK_DURATION_MS = 460;
const THEME_EXPAND_EASING = 'cubic-bezier(0.4, 0, 0.2, 1)';
const THEME_SHRINK_EASING = 'cubic-bezier(0.22, 1, 0.36, 1)';

function getTransitionState(): ThemeTransitionState {
  if (!window.__ophelThemeTransitionState) {
    window.__ophelThemeTransitionState = {
      seq: 0,
      activeTransition: null,
      activeAnimations: new Set(),
    };
  } else if (!window.__ophelThemeTransitionState.activeAnimations) {
    window.__ophelThemeTransitionState.activeAnimations = new Set();
  }
  return window.__ophelThemeTransitionState;
}

/**
 * Cancels all View Transition Web Animations created by Ophel so `fill: 'forwards'`
 * never lingers on `::view-transition-{old,new}(root)` into the next theme toggle
 * (which would otherwise override CSS initial `clip-path` and flash the full new theme
 * before the second radial animation starts).
 */
function cancelTransitionAnimations(state?: ThemeTransitionState) {
  const animations = state?.activeAnimations;
  if (!animations || animations.size === 0) return;
  for (const anim of animations) {
    try {
      anim.cancel();
    } catch {
      // Ignore already-cancelled animations
    }
  }
  animations.clear();
}

/**
 * Cancels any in-flight circular theme View Transition cleanly so it never collides
 * with Astro ClientRouter navigation View Transitions.
 */
export function cancelActiveThemeTransition() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  const state = window.__ophelThemeTransitionState;
  const root = document.documentElement;
  cancelTransitionAnimations(state);
  if (state?.activeTransition) {
    state.seq += 1;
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
    cancelTransitionAnimations(state);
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

  // Ensure no prior filled pseudo-element animations remain attached before starting a new transition.
  cancelTransitionAnimations(state);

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
      cancelTransitionAnimations(state);
      const animation = root.animate(
        {
          clipPath: isShrinking ? [expanded, collapsed] : [collapsed, expanded],
        },
        {
          duration: isShrinking ? THEME_SHRINK_DURATION_MS : THEME_EXPAND_DURATION_MS,
          easing: isShrinking ? THEME_SHRINK_EASING : THEME_EXPAND_EASING,
          fill: 'forwards',
          pseudoElement: isShrinking
            ? '::view-transition-old(root)'
            : '::view-transition-new(root)',
        },
      );
      state.activeAnimations.add(animation);
    })
    .catch(() => {});

  transition.finished
    .catch(() => {})
    .finally(() => {
      if (seq === state.seq) {
        cancelTransitionAnimations(state);
        root.removeAttribute('data-theme-transition');
        root.style.removeProperty('--theme-x');
        root.style.removeProperty('--theme-y');
        if (state.activeTransition === transition) {
          state.activeTransition = null;
        }
      }
    });

  return next;
}
