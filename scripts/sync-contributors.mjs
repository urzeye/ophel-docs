#!/usr/bin/env node
/**
 * sync-contributors.mjs
 * Syncs .all-contributorsrc from the main ophel repo into src/data/contributors.json,
 * enriching each contributor with their verified first-contribution date (`since`).
 *
 * Usage:
 *   node scripts/sync-contributors.mjs              # fetch from GitHub
 *   node scripts/sync-contributors.mjs --local      # read from local ../ophel
 */

import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { fetchWithRetry } from "./lib/fetch-with-retry.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "..");
const OPHEL_LOCAL = resolve(__dirname, "../../ophel");
const OUT_PATH = resolve(ROOT, "src/data/contributors.json");
const RAW_RC_URL = "https://raw.githubusercontent.com/urzeye/ophel/main/.all-contributorsrc";

const isLocal = process.argv.includes("--local");

function loadExistingSinceMap() {
  const map = new Map();
  if (!existsSync(OUT_PATH)) return map;
  try {
    const existing = JSON.parse(readFileSync(OUT_PATH, "utf8"));
    for (const item of existing) {
      if (item?.login && item?.since) {
        map.set(item.login.toLowerCase(), item.since);
      }
    }
  } catch {
    // Ignore malformed cache
  }
  return map;
}

function loadChangelogMentionDates() {
  const map = new Map();
  const changelogPath = resolve(ROOT, "src/data/changelog-en.mdx");
  if (!existsSync(changelogPath)) return map;
  const raw = readFileSync(changelogPath, "utf8");
  const updates = [
    ...raw.matchAll(
      /<Update\s+label="v(\d+\.\d+\.\d+)"\s+description="(\d{4}-\d{2}-\d{2})">([\s\S]*?)<\/Update>/g,
    ),
  ].reverse();

  for (const match of updates) {
    const date = match[2];
    const body = match[3];
    for (const mention of body.matchAll(
      /(^|[^\w/.-])@([A-Za-z0-9](?:[A-Za-z0-9-]{0,37}[A-Za-z0-9])?)(?![\w./-])/g,
    )) {
      const login = mention[2].toLowerCase();
      if (!map.has(login)) map.set(login, date);
    }
  }
  return map;
}

function queryLocalGitFirstDate(login, name) {
  const candidates = [];

  const runGit = (args) => {
    try {
      const out = execFileSync("git", ["-C", OPHEL_LOCAL, ...args], {
        encoding: "utf8",
        stdio: ["ignore", "pipe", "ignore"],
      }).trim();
      if (!out) return null;
      const firstLine = out.split("\n")[0]?.trim();
      return /^\d{4}-\d{2}-\d{2}$/.test(firstLine) ? firstLine : null;
    } catch {
      return null;
    }
  };

  // Earliest commit authored by GitHub login or display name
  const byLogin = runGit(["log", "--all", "--format=%ad", "--date=short", `--author=${login}`, "--reverse"]);
  if (byLogin) candidates.push(byLogin);

  if (name && name.toLowerCase() !== login.toLowerCase()) {
    const byName = runGit(["log", "--all", "--format=%ad", "--date=short", `--author=${name}`, "--reverse"]);
    if (byName) candidates.push(byName);
  }

  // Earliest commit adding this login to .all-contributorsrc
  const byRc = runGit([
    "log",
    "--all",
    "-S",
    `"${login}"`,
    "--format=%ad",
    "--date=short",
    "--reverse",
    "--",
    ".all-contributorsrc",
  ]);
  if (byRc) candidates.push(byRc);

  candidates.sort();
  return candidates[0] ?? null;
}

function extractLastPageUrl(linkHeader) {
  if (!linkHeader) return null;
  const match = linkHeader.match(/<([^>]+)>;\s*rel="last"/);
  return match?.[1] ?? null;
}

async function queryRemoteGitHubFirstDate(login) {
  try {
    const headers = {
      Accept: "application/vnd.github+json",
      "User-Agent": "ophel-docs-sync",
    };
    if (process.env.GITHUB_TOKEN) {
      headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
    }
    const firstUrl = `https://api.github.com/repos/urzeye/ophel/commits?author=${encodeURIComponent(login)}&per_page=100`;
    const res = await fetchWithRetry(firstUrl, { headers }, { allowGitHubRawFallback: false });
    if (!res.ok) return null;

    // GitHub returns newest commits first; jump straight to rel="last" when >100 commits exist
    const lastPageUrl = extractLastPageUrl(res.headers.get("link"));
    let commits;
    if (lastPageUrl) {
      const lastRes = await fetchWithRetry(
        lastPageUrl,
        { headers },
        { allowGitHubRawFallback: false },
      );
      if (!lastRes.ok) return null;
      commits = await lastRes.json();
    } else {
      commits = await res.json();
    }

    if (!Array.isArray(commits) || commits.length === 0) return null;
    const oldest = commits[commits.length - 1];
    const iso = oldest?.commit?.author?.date ?? oldest?.commit?.committer?.date;
    return typeof iso === "string" && /^\d{4}-\d{2}-\d{2}/.test(iso) ? iso.slice(0, 10) : null;
  } catch {
    return null;
  }
}

async function loadAllContributorsRc() {
  if (isLocal) {
    const localPath = resolve(OPHEL_LOCAL, ".all-contributorsrc");
    console.log(`[local] Reading ${localPath}`);
    return JSON.parse(readFileSync(localPath, "utf8"));
  }
  console.log(`Fetching ${RAW_RC_URL} …`);
  const res = await fetchWithRetry(RAW_RC_URL);
  if (!res.ok) throw new Error(`HTTP ${res.status}: ${res.statusText} (${RAW_RC_URL})`);
  return res.json();
}

async function main() {
  const rc = await loadAllContributorsRc();
  const list = Array.isArray(rc?.contributors) ? rc.contributors : [];
  const existingSince = loadExistingSinceMap();
  const changelogSince = loadChangelogMentionDates();
  const today = new Date().toISOString().slice(0, 10);

  const normalized = [];
  for (const item of list) {
    const login = String(item.login ?? "").trim();
    if (!login) continue;
    const key = login.toLowerCase();
    const name = String(item.name ?? login).trim() || login;
    const avatar = String(item.avatar_url ?? "").trim();
    const url = String(item.profile ?? `https://github.com/${login}`).trim();
    const contributions = Array.isArray(item.contributions)
      ? item.contributions.map((c) => String(c).trim()).filter(Boolean)
      : [];

    const dateCandidates = [];
    if (existingSince.has(key)) dateCandidates.push(existingSince.get(key));
    if (changelogSince.has(key)) dateCandidates.push(changelogSince.get(key));

    if (isLocal) {
      const localDate = queryLocalGitFirstDate(login, name);
      if (localDate) dateCandidates.push(localDate);
    } else if (dateCandidates.length === 0) {
      const remoteDate = await queryRemoteGitHubFirstDate(login);
      if (remoteDate) dateCandidates.push(remoteDate);
    }

    dateCandidates.sort();
    const since = dateCandidates[0] ?? today;

    normalized.push({
      login,
      name,
      avatar,
      url,
      contributions,
      since,
    });
  }

  mkdirSync(dirname(OUT_PATH), { recursive: true });
  writeFileSync(OUT_PATH, `${JSON.stringify(normalized, null, 2)}\n`, "utf8");
  console.log(`Synced ${normalized.length} contributors -> src/data/contributors.json`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
