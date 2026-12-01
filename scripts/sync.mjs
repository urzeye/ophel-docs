#!/usr/bin/env node
/**
 * sync.mjs
 * Runs all ophel -> ophel-docs data sync scripts in order:
 *   1. sync-changelog.mjs    (src/data/changelog-en.mdx & src/data/changelog-zh.mdx)
 *   2. sync-supporters.mjs   (src/data/supporters.json & sponsor QR images)
 *   3. sync-contributors.mjs (src/data/contributors.json, reading updated src/data/changelog-en.mdx)
 *
 * Usage:
 *   pnpm sync                # fetch all from GitHub
 *   pnpm sync:local          # read all from local ../ophel
 *   pnpm sync -- --local     # forward flags to every sync script
 */

import { execFileSync } from "node:child_process";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);

const SCRIPTS = [
  "sync-changelog.mjs",
  "sync-supporters.mjs",
  "sync-contributors.mjs",
];

for (const name of SCRIPTS) {
  const scriptPath = resolve(__dirname, name);
  console.log(`\n==> ${name}${args.length ? ` ${args.join(" ")}` : ""}`);
  execFileSync(process.execPath, [scriptPath, ...args], { stdio: "inherit" });
}

console.log("\nAll ophel-docs data synced.");
