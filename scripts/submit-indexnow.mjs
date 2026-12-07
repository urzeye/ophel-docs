#!/usr/bin/env node
/**
 * Submit canonical URLs to IndexNow (Bing, Yandex, DuckDuckGo, Seznam, Naver).
 *
 * Usage:
 *   node scripts/submit-indexnow.mjs                      # Submit all URLs from live sitemap-0.xml
 *   node scripts/submit-indexnow.mjs --from-dist          # Read URLs from local dist/sitemap-0.xml
 *   node scripts/submit-indexnow.mjs --dry-run            # Print payload without posting
 *   node scripts/submit-indexnow.mjs https://ophel.app/   # Submit specific URL(s)
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');

const SITE_HOST = 'ophel.app';
const SITE_ORIGIN = `https://${SITE_HOST}`;
const INDEXNOW_ENDPOINT = 'https://api.indexnow.org/indexnow';
const INDEXNOW_KEY = '78e93204c9f8b27abe2bf7f95fa0f9e5';
const KEY_FILE_PATH = path.join(REPO_ROOT, 'public', `${INDEXNOW_KEY}.txt`);
const KEY_LOCATION = `${SITE_ORIGIN}/${INDEXNOW_KEY}.txt`;
const LIVE_SITEMAP_URL = `${SITE_ORIGIN}/sitemap-0.xml`;
const DIST_SITEMAP_PATH = path.join(REPO_ROOT, 'dist', 'sitemap-0.xml');

function verifyLocalKeyFile() {
  if (!fs.existsSync(KEY_FILE_PATH)) {
    throw new Error(`Missing IndexNow key file: ${KEY_FILE_PATH}`);
  }
  const content = fs.readFileSync(KEY_FILE_PATH, 'utf8').trim();
  if (content !== INDEXNOW_KEY) {
    throw new Error(`IndexNow key file content mismatch in ${KEY_FILE_PATH}`);
  }
}

function extractSitemapUrls(xml) {
  const urls = [];
  for (const match of xml.matchAll(/<loc>([^<]+)<\/loc>/g)) {
    const url = match[1].trim();
    if (url.startsWith(`${SITE_ORIGIN}/`)) {
      urls.push(url);
    }
  }
  return [...new Set(urls)];
}

async function resolveUrls(args) {
  const explicitUrls = args.filter((arg) => !arg.startsWith('--'));
  if (explicitUrls.length > 0) {
    const valid = explicitUrls.filter((u) => u.startsWith(`${SITE_ORIGIN}/`));
    if (valid.length !== explicitUrls.length) {
      throw new Error(`All submitted URLs must start with ${SITE_ORIGIN}/`);
    }
    return [...new Set(valid)];
  }

  if (args.includes('--from-dist')) {
    if (!fs.existsSync(DIST_SITEMAP_PATH)) {
      throw new Error(`Local sitemap not found at ${DIST_SITEMAP_PATH}. Run "pnpm build" first.`);
    }
    return extractSitemapUrls(fs.readFileSync(DIST_SITEMAP_PATH, 'utf8'));
  }

  const res = await fetch(LIVE_SITEMAP_URL, {
    headers: { 'User-Agent': 'ophel-docs-indexnow/1.0' },
  });
  if (!res.ok) {
    throw new Error(`Failed to fetch ${LIVE_SITEMAP_URL}: HTTP ${res.status}`);
  }
  return extractSitemapUrls(await res.text());
}

async function main() {
  const args = process.argv.slice(2);
  const dryRun = args.includes('--dry-run');

  verifyLocalKeyFile();
  const urlList = await resolveUrls(args);

  if (urlList.length === 0) {
    throw new Error('No URLs found to submit to IndexNow.');
  }

  const payload = {
    host: SITE_HOST,
    key: INDEXNOW_KEY,
    keyLocation: KEY_LOCATION,
    urlList,
  };

  if (dryRun) {
    console.log(`[IndexNow dry-run] Endpoint: ${INDEXNOW_ENDPOINT}`);
    console.log(`[IndexNow dry-run] Key location: ${KEY_LOCATION}`);
    console.log(`[IndexNow dry-run] URL count: ${urlList.length}`);
    console.log(JSON.stringify(payload, null, 2).slice(0, 1200));
    return;
  }

  // Verify the live key file is reachable before notifying IndexNow
  const keyCheck = await fetch(KEY_LOCATION, {
    headers: { 'User-Agent': 'ophel-docs-indexnow/1.0' },
  });
  const liveKey = keyCheck.ok ? (await keyCheck.text()).trim() : '';
  if (liveKey !== INDEXNOW_KEY) {
    throw new Error(
      `Live key verification failed at ${KEY_LOCATION} (HTTP ${keyCheck.status}). Ensure Cloudflare Pages has deployed first.`,
    );
  }

  const res = await fetch(INDEXNOW_ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'User-Agent': 'ophel-docs-indexnow/1.0',
    },
    body: JSON.stringify(payload),
  });

  const body = await res.text();
  if (res.status === 200 || res.status === 202) {
    console.log(`IndexNow accepted ${urlList.length} URLs (HTTP ${res.status}).`);
    return;
  }

  throw new Error(`IndexNow submission failed (HTTP ${res.status}): ${body || res.statusText}`);
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
