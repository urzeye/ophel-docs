#!/usr/bin/env node
/**
 * sync-supporters.mjs
 * Syncs supporters.json and sponsor QR assets from the main ophel repo into src/data/ and public/.
 *
 * Usage:
 *   node scripts/sync-supporters.mjs              # fetch from GitHub
 *   node scripts/sync-supporters.mjs --local      # read from local ../ophel
 */

import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "fs";
import { dirname, resolve } from "path";
import { fileURLToPath } from "url";
import { fetchWithRetry } from "./lib/fetch-with-retry.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "..");
const OPHEL_LOCAL = resolve(__dirname, "../../ophel");
const RAW_BASE = "https://raw.githubusercontent.com/urzeye/ophel/main";

const isLocal = process.argv.includes("--local");

const FILES = [
  {
    srcRel: "docs/data/supporters.json",
    outRel: "src/data/supporters.json",
    binary: false,
  },
  {
    srcRel: "assets/support/wechat-pay.jpg",
    outRel: "public/media/sponsor/wechat-pay.jpg",
    binary: true,
  },
  {
    srcRel: "assets/support/alipay.png",
    outRel: "public/media/sponsor/alipay.png",
    binary: true,
  },
];

async function syncFile(entry) {
  const outPath = resolve(ROOT, entry.outRel);
  mkdirSync(dirname(outPath), { recursive: true });

  if (isLocal) {
    const srcPath = resolve(OPHEL_LOCAL, entry.srcRel);
    copyFileSync(srcPath, outPath);
    console.log(`[local] Copied ${entry.srcRel} -> ${entry.outRel}`);
    return;
  }

  const url = `${RAW_BASE}/${entry.srcRel}`;
  console.log(`Fetching ${url} …`);
  const res = await fetchWithRetry(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}: ${res.statusText} (${url})`);

  if (entry.binary) {
    const buf = Buffer.from(await res.arrayBuffer());
    writeFileSync(outPath, buf);
  } else {
    const text = await res.text();
    // Validate JSON before overwriting
    JSON.parse(text);
    writeFileSync(outPath, text, "utf8");
  }
  console.log(`[remote] Written ${entry.outRel}`);
}

async function main() {
  for (const entry of FILES) {
    await syncFile(entry);
  }
  const supporters = JSON.parse(
    readFileSync(resolve(ROOT, "src/data/supporters.json"), "utf8"),
  );
  console.log(`Synced ${supporters.length} supporters and sponsor assets.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
