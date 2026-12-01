// @ts-check
import { normalizeDocsHref } from './docs-href.mjs';

/**
 * Remark plugin that rewrites Mintlify root-relative internal doc links
 * (e.g. `/features/outline`, `/zh/panel-overview#...`, `/index#supported-platforms`)
 * to Astro `/docs/...` URLs during Markdown/MDX compilation.
 */

/** @param {any} node */
function visit(node) {
  if (!node || typeof node !== 'object') return;
  if ((node.type === 'link' || node.type === 'definition') && typeof node.url === 'string') {
    node.url = normalizeDocsHref(node.url);
  }
  if (Array.isArray(node.children)) {
    for (const child of node.children) {
      visit(child);
    }
  }
}

export function remarkDocsLinks() {
  return (/** @type {any} */ tree) => {
    visit(tree);
  };
}
