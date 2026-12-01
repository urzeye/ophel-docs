// @ts-check
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { LANDING_ROOT } from './git-lastmod.mjs';

const PUBLIC_DIR = resolve(LANDING_ROOT, 'public');

/** @type {Map<string, { width: number; height: number } | null>} */
const dimCache = new Map();

/**
 * Reads intrinsic pixel dimensions from PNG, WebP, or JPEG buffers synchronously.
 * @param {Buffer} buf
 * @returns {{ width: number; height: number } | null}
 */
function parseImageDimensions(buf) {
  if (buf.length < 24) return null;

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) {
    return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
  }

  // WebP: RIFF....WEBP
  if (buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP') {
    const chunk = buf.toString('ascii', 12, 16);
    if (chunk === 'VP8X' && buf.length >= 30) {
      const width = 1 + buf.readUIntLE(24, 3);
      const height = 1 + buf.readUIntLE(27, 3);
      return { width, height };
    }
    if (chunk === 'VP8 ' && buf.length >= 30) {
      const width = buf.readUInt16LE(26) & 0x3fff;
      const height = buf.readUInt16LE(28) & 0x3fff;
      return { width, height };
    }
    if (chunk === 'VP8L' && buf.length >= 25) {
      const bits = buf.readUInt32LE(21);
      const width = (bits & 0x3fff) + 1;
      const height = ((bits >> 14) & 0x3fff) + 1;
      return { width, height };
    }
  }

  // JPEG: FF D8 ... SOFn
  if (buf[0] === 0xff && buf[1] === 0xd8) {
    let offset = 2;
    while (offset + 9 < buf.length) {
      if (buf[offset] !== 0xff) {
        offset += 1;
        continue;
      }
      const marker = buf[offset + 1];
      if (marker === 0xd9 || marker === 0xda) break;
      if (marker === 0x01 || (marker >= 0xd0 && marker <= 0xd8)) {
        offset += 2;
        continue;
      }
      const len = buf.readUInt16BE(offset + 2);
      if (
        (marker >= 0xc0 && marker <= 0xc3) ||
        (marker >= 0xc5 && marker <= 0xc7) ||
        (marker >= 0xc9 && marker <= 0xcb) ||
        (marker >= 0xcd && marker <= 0xcf)
      ) {
        return {
          height: buf.readUInt16BE(offset + 5),
          width: buf.readUInt16BE(offset + 7),
        };
      }
      if (len < 2) break;
      offset += 2 + len;
    }
  }

  return null;
}

/**
 * @param {string} src
 * @returns {{ width: number; height: number } | null}
 */
function getPublicImageDimensions(src) {
  if (!src.startsWith('/')) return null;
  const cleanSrc = src.split(/[?#]/)[0];
  if (dimCache.has(cleanSrc)) return dimCache.get(cleanSrc) ?? null;

  const abs = resolve(PUBLIC_DIR, `.${cleanSrc}`);
  if (!abs.startsWith(PUBLIC_DIR) || !existsSync(abs)) {
    dimCache.set(cleanSrc, null);
    return null;
  }

  try {
    const dims = parseImageDimensions(readFileSync(abs));
    dimCache.set(cleanSrc, dims);
    return dims;
  } catch {
    dimCache.set(cleanSrc, null);
    return null;
  }
}

/**
 * Rehype plugin that attaches intrinsic `width`, `height`, `loading="lazy"`,
 * and `decoding="async"` to Markdown images served from `landing/public/`,
 * eliminating Cumulative Layout Shift (CLS) on screenshot-heavy docs pages.
 */
export function rehypeDocsImages() {
  /** @param {any} node */
  function visit(node) {
    if (!node || typeof node !== 'object') return;
    if (node.type === 'element' && node.tagName === 'img' && node.properties) {
      const src = node.properties.src;
      if (typeof src === 'string' && src.startsWith('/')) {
        if (node.properties.loading === undefined) {
          node.properties.loading = 'lazy';
        }
        if (node.properties.decoding === undefined) {
          node.properties.decoding = 'async';
        }
        if (node.properties.width === undefined && node.properties.height === undefined) {
          const dims = getPublicImageDimensions(src);
          if (dims) {
            node.properties.width = dims.width;
            node.properties.height = dims.height;
          }
        }
      }
    }
    if (Array.isArray(node.children)) {
      for (const child of node.children) {
        visit(child);
      }
    }
  }

  return (/** @type {any} */ tree) => {
    visit(tree);
  };
}
