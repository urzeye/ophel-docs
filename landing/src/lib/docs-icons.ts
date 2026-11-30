const COLOR_SVG_ICONS = new Set([
  'chrome.svg',
  'edge.svg',
  'firefox.svg',
  'safari.svg',
  'claude.svg',
  'deepseek.svg',
]);

const INVERT_ICONS = new Set([
  'chatgpt.png',
  'grok.png',
  'tampermonkey.svg',
  'paint-bucket.svg',
  'greasy-fork.svg',
]);

/**
 * Returns the dark-mode adaptation CSS class for an icon image src.
 */
export function getDocIconDarkClass(src: string): string {
  const filename = src.split('/').pop()?.toLowerCase() ?? '';
  if (!filename) return '';
  if (filename === 'site-packs.svg') return 'docs-icon-site-packs';
  if (INVERT_ICONS.has(filename)) return 'docs-icon-invert';
  if (COLOR_SVG_ICONS.has(filename)) return '';
  if (filename.endsWith('.svg')) return 'docs-icon-mono';
  return '';
}
