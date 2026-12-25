/**
 * Shared fetch wrapper with exponential backoff, jitter, per-attempt timeout,
 * and automatic GitHub Contents API fallback when raw.githubusercontent.com
 * suffers transient 5xx / Fastly CDN pool exhaustion (e.g. HTTP 503 Backend.max_conn reached).
 */

const RETRYABLE_STATUSES = new Set([408, 425, 429, 500, 502, 503, 504]);
const RAW_GITHUB_RE = /^https:\/\/raw\.githubusercontent\.com\/([^/]+)\/([^/]+)\/([^/]+)\/(.+)$/;
const DEFAULT_USER_AGENT = "ophel-docs-sync";

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function parseRetryAfterMs(headerValue, maxRetryAfterMs) {
  if (!headerValue) return null;
  const trimmed = headerValue.trim();
  if (/^\d+$/.test(trimmed)) {
    return Math.min(Number(trimmed) * 1000, maxRetryAfterMs);
  }
  const targetTime = Date.parse(trimmed);
  if (!Number.isNaN(targetTime)) {
    const delta = targetTime - Date.now();
    return delta > 0 ? Math.min(delta, maxRetryAfterMs) : 0;
  }
  return null;
}

function computeDelayMs(attempt, baseDelayMs, maxDelayMs, retryAfterHeader) {
  const retryAfterMs = parseRetryAfterMs(retryAfterHeader, maxDelayMs * 3);
  if (retryAfterMs !== null) {
    return retryAfterMs;
  }
  const exp = Math.min(baseDelayMs * 2 ** attempt, maxDelayMs);
  const jitter = Math.floor(Math.random() * Math.min(400, Math.max(100, exp * 0.25)));
  return exp + jitter;
}

function toGitHubContentsApiUrl(rawUrl) {
  const match = String(rawUrl).match(RAW_GITHUB_RE);
  if (!match) return null;
  const [, owner, repo, ref, filePath] = match;
  const encodedPath = filePath
    .split("/")
    .map((segment) => encodeURIComponent(segment))
    .join("/");
  return `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/contents/${encodedPath}?ref=${encodeURIComponent(ref)}`;
}

async function cancelBodySafely(res) {
  try {
    await res?.body?.cancel();
  } catch {
    // Ignore stream cancellation errors on discarded retry responses
  }
}

async function attemptFetchLoop(url, init, options) {
  const { retries, baseDelayMs, maxDelayMs, timeoutMs, label } = options;
  const headers = new Headers(init.headers);
  if (!headers.has("User-Agent")) {
    headers.set("User-Agent", DEFAULT_USER_AGENT);
  }

  let lastError = null;

  for (let attempt = 0; attempt <= retries; attempt++) {
    const timeoutSignal = AbortSignal.timeout(timeoutMs);
    const signal = init.signal ? AbortSignal.any([init.signal, timeoutSignal]) : timeoutSignal;

    try {
      const res = await fetch(url, { ...init, headers, signal });
      if (!RETRYABLE_STATUSES.has(res.status) || attempt === retries) {
        return res;
      }

      const retryAfter = res.headers.get("retry-after");
      const delayMs = computeDelayMs(attempt, baseDelayMs, maxDelayMs, retryAfter);
      const statusDetail = res.statusText ? ` (${res.statusText})` : "";
      console.warn(
        `[${label} retry ${attempt + 1}/${retries}] HTTP ${res.status}${statusDetail} for ${url} — waiting ${delayMs}ms …`,
      );
      await cancelBodySafely(res);
      await sleep(delayMs);
    } catch (err) {
      // Do not retry if caller explicitly aborted their own signal
      if (init.signal?.aborted) {
        throw err;
      }
      lastError = err;
      if (attempt === retries) {
        break;
      }
      const delayMs = computeDelayMs(attempt, baseDelayMs, maxDelayMs, null);
      const message = err instanceof Error ? err.message : String(err);
      console.warn(
        `[${label} retry ${attempt + 1}/${retries}] Network error (${message}) for ${url} — waiting ${delayMs}ms …`,
      );
      await sleep(delayMs);
    }
  }

  throw lastError ?? new Error(`Failed to fetch ${url} after ${retries + 1} attempts`);
}

/**
 * Fetches a URL with automatic exponential-backoff retries on transient HTTP statuses
 * (408, 425, 429, 500, 502, 503, 504) and network timeouts.
 *
 * For `raw.githubusercontent.com` URLs, automatically falls back to the GitHub Contents
 * REST API (`Accept: application/vnd.github.raw+json`) if Raw CDN continues failing.
 *
 * @param {string | URL} url
 * @param {RequestInit} [init]
 * @param {{
 *   retries?: number;
 *   baseDelayMs?: number;
 *   maxDelayMs?: number;
 *   timeoutMs?: number;
 *   allowGitHubRawFallback?: boolean;
 * }} [options]
 * @returns {Promise<Response>}
 */
export async function fetchWithRetry(url, init = {}, options = {}) {
  const {
    retries = 4,
    baseDelayMs = 1000,
    maxDelayMs = 10000,
    timeoutMs = 15000,
    allowGitHubRawFallback = true,
  } = options;

  const targetUrl = String(url);
  let primaryRes = null;
  let primaryErr = null;

  try {
    primaryRes = await attemptFetchLoop(targetUrl, init, {
      retries,
      baseDelayMs,
      maxDelayMs,
      timeoutMs,
      label: "fetch",
    });
    if (primaryRes.ok || !RETRYABLE_STATUSES.has(primaryRes.status)) {
      return primaryRes;
    }
  } catch (err) {
    primaryErr = err;
  }

  const fallbackApiUrl = allowGitHubRawFallback ? toGitHubContentsApiUrl(targetUrl) : null;
  if (!fallbackApiUrl) {
    if (primaryRes) return primaryRes;
    throw primaryErr;
  }

  console.warn(
    `[fetch fallback] raw.githubusercontent.com unavailable after ${retries + 1} attempts; falling back to GitHub Contents API (${fallbackApiUrl}) …`,
  );

  const fallbackHeaders = new Headers(init.headers);
  fallbackHeaders.set("Accept", "application/vnd.github.raw+json");
  fallbackHeaders.set("User-Agent", DEFAULT_USER_AGENT);
  fallbackHeaders.set("X-GitHub-Api-Version", "2022-11-28");
  if (process.env.GITHUB_TOKEN && !fallbackHeaders.has("Authorization")) {
    fallbackHeaders.set("Authorization", `Bearer ${process.env.GITHUB_TOKEN}`);
  }

  try {
    const fallbackRes = await attemptFetchLoop(
      fallbackApiUrl,
      { ...init, headers: fallbackHeaders },
      {
        retries: 2,
        baseDelayMs,
        maxDelayMs,
        timeoutMs,
        label: "fallback",
      },
    );
    if (fallbackRes.ok) {
      await cancelBodySafely(primaryRes);
      return fallbackRes;
    }
    console.warn(
      `[fetch fallback] GitHub Contents API responded with HTTP ${fallbackRes.status} (${fallbackRes.statusText})`,
    );
    if (primaryRes) {
      await cancelBodySafely(fallbackRes);
      return primaryRes;
    }
    return fallbackRes;
  } catch (fallbackErr) {
    const message = fallbackErr instanceof Error ? fallbackErr.message : String(fallbackErr);
    console.warn(`[fetch fallback] GitHub Contents API request failed: ${message}`);
    if (primaryRes) return primaryRes;
    throw primaryErr ?? fallbackErr;
  }
}
