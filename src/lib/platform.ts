import { useEffect, useState } from 'react';

/**
 * Detect whether the visitor is on macOS / iOS so shortcuts render natively
 * (⌘K / ⌥D on Apple platforms, Ctrl+K / Alt+D on Windows / Linux).
 * Defaults to false during SSR and updates cleanly post-mount without hydration mismatch.
 */
export function useIsMac(): boolean {
  const [isMac, setIsMac] = useState(false);

  useEffect(() => {
    if (typeof navigator === 'undefined') return;
    const nav = navigator as Navigator & { userAgentData?: { platform?: string } };
    const platform = nav.userAgentData?.platform || navigator.platform || navigator.userAgent || '';
    setIsMac(/mac|iphone|ipad|ipod/i.test(platform));
  }, []);

  return isMac;
}

export function getShortcuts(isMac: boolean) {
  return {
    search: isMac ? '⌘K' : 'Ctrl+K',
    theme: isMac ? '⌥D' : 'Alt+D',
  };
}
