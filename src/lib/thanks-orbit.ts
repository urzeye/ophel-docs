import contributorsRaw from '../data/contributors.json';
import { getChangelogReleases } from './changelog';
import { getSupportersData, type SupporterSource } from './supporters';

interface RawContributor {
  login: string;
  name: string;
  avatar?: string;
  url?: string;
  contributions?: string[];
  since?: string;
}

export type OrbitPartnerKind = 'maintainer' | 'both' | 'contributor' | 'sponsor';
export type OrbitGroup = 'core' | 'code' | 'community' | 'sponsor';

export interface OrbitPartner {
  id: string;
  displayName: string;
  isAnonymous: boolean;
  login?: string;
  url?: string;
  avatar?: string;
  monogram: string;
  toneIndex: number;
  kind: OrbitPartnerKind;
  group: OrbitGroup;
  roles: string[];
  isFeaturedSponsor: boolean;
  sponsorSource?: SupporterSource;
  joinedDate: string;
  joinedVersion: string;
  joinedT: number;
  weight: number;
  changelogMentions: number;
}

export interface OrbitReleaseItem {
  version: string;
  tag: string;
  date: string;
  total: number;
  t: number;
  isMajor: boolean;
}

export interface OrbitSlot {
  index: number;
  t: number;
  kind: 'predecessor' | 'bridge' | 'release';
  releases: OrbitReleaseItem[];
  weight: number;
  barHeightPct: number;
  latestTag: string;
  latestDate: string;
  isMajor: boolean;
}

export interface OrbitEpoch {
  key: 'predecessor' | 'rebuilt' | 'growth' | 'advance' | 'extend' | 'refine' | 'latest';
  tag: string;
  t: number;
  slotIndex: number;
}

export interface OrbitEvent {
  t: number;
  partnerIdx: number;
  weight: number;
  isJoin: boolean;
}

export interface ThanksOrbitData {
  partners: OrbitPartner[];
  releases: OrbitReleaseItem[];
  slots: OrbitSlot[];
  epochs: OrbitEpoch[];
  events: OrbitEvent[];
  meta: {
    totalPartners: number;
    contributorCount: number;
    sponsorCount: number;
    totalChanges: number;
    totalReleases: number;
    predecessorTag: string;
    predecessorDate: string;
    firstVersion: string;
    latestVersion: string;
    startDate: string;
    endDate: string;
  };
}

const SLOT_COUNT = 72;
const PREDECESSOR_TAG = 'gemini-helper';
const PREDECESSOR_DATE = '2025-12-08';
const V1_START_SLOT = 2;
const V1_START_T = V1_START_SLOT / (SLOT_COUNT - 1);

function hashTone(seed: string): number {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return hash % 5;
}

function computeMonogram(name: string, isAnonymous: boolean): string {
  if (isAnonymous) return '';
  const stripped = name.replace(/[\s*·._-]+/g, '').trim();
  if (!stripped) return '';
  if (/^[A-Za-z0-9\s._-]+$/.test(name.trim())) {
    const words = name
      .trim()
      .split(/[\s._-]+/)
      .filter(Boolean);
    if (words.length >= 2) {
      return `${words[0][0]}${words[1][0]}`.toUpperCase();
    }
    return stripped.slice(0, 2).toUpperCase();
  }
  return Array.from(stripped)[0] ?? '';
}

function normalizeAvatarUrl(raw?: string): string | undefined {
  const trimmed = raw?.trim();
  if (!trimmed) return undefined;
  if (trimmed.includes('avatars.githubusercontent.com') && !/[?&]s=\d+/.test(trimmed)) {
    return `${trimmed}${trimmed.includes('?') ? '&' : '?'}s=128`;
  }
  return trimmed;
}

function toSlug(raw: string, fallbackIdx: number): string {
  const ascii = raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return ascii || `partner-${fallbackIdx + 1}`;
}

export function getThanksOrbitData(locale: 'en' | 'zh'): ThanksOrbitData {
  // 1. Chronological published releases (oldest -> newest)
  const rawReleases = getChangelogReleases(locale).reverse();

  // Interpolate dates internally for legacy changelog items lacking a header date
  const parseTs = (d?: string) => (d ? Date.parse(`${d}T00:00:00Z`) : NaN);
  const sortDates: string[] = rawReleases.map((r) => r.date ?? '');
  for (let i = 0; i < rawReleases.length; i += 1) {
    if (sortDates[i]) continue;
    let prevIdx = i - 1;
    while (prevIdx >= 0 && !rawReleases[prevIdx].date) prevIdx -= 1;
    let nextIdx = i + 1;
    while (nextIdx < rawReleases.length && !rawReleases[nextIdx].date) nextIdx += 1;

    const prevTs = prevIdx >= 0 ? parseTs(rawReleases[prevIdx].date) : NaN;
    const nextTs = nextIdx < rawReleases.length ? parseTs(rawReleases[nextIdx].date) : NaN;
    if (Number.isFinite(prevTs) && Number.isFinite(nextTs) && nextIdx > prevIdx) {
      const ratio = (i - prevIdx) / (nextIdx - prevIdx);
      sortDates[i] = new Date(prevTs + (nextTs - prevTs) * ratio).toISOString().slice(0, 10);
    } else if (Number.isFinite(prevTs)) {
      sortDates[i] = rawReleases[prevIdx].date!;
    } else if (Number.isFinite(nextTs)) {
      sortDates[i] = rawReleases[nextIdx].date!;
    }
  }

  const mentionCounts = new Map<string, number>();
  const mentionReleaseTs = new Map<string, number[]>();

  const maxRelIdx = Math.max(1, rawReleases.length - 1);
  const releases: OrbitReleaseItem[] = rawReleases.map((rel, idx) => {
    const t = V1_START_T + (idx / maxRelIdx) * (1 - V1_START_T);
    for (const login of rel.contributors) {
      const key = login.toLowerCase();
      mentionCounts.set(key, (mentionCounts.get(key) ?? 0) + 1);
      const arr = mentionReleaseTs.get(key) ?? [];
      arr.push(t);
      mentionReleaseTs.set(key, arr);
    }
    return {
      version: rel.version,
      tag: `v${rel.version}`,
      date: rel.date ?? '',
      total: Math.max(1, rel.counts.total),
      t,
      isMajor: idx === 0 || idx === rawReleases.length - 1 || rel.isMinor || rel.isInitial,
    };
  });

  const firstReleaseDate = sortDates[0] || '2026-01-18';
  const latestReleaseDate = sortDates[sortDates.length - 1] || '2026-11-28';

  const mapDateToRelease = (dateStr: string): { t: number; tag: string } => {
    if (releases.length === 0) return { t: V1_START_T, tag: 'v1.0.0' };
    if (!dateStr || dateStr <= firstReleaseDate) {
      return { t: releases[0].t, tag: releases[0].tag };
    }
    for (let i = 0; i < releases.length; i += 1) {
      if (sortDates[i] >= dateStr) {
        return { t: releases[i].t, tag: releases[i].tag };
      }
    }
    const last = releases[releases.length - 1];
    return { t: 1, tag: last.tag };
  };

  // 2. Bucket predecessor (slot 0), rebuild bridge (slot 1), and all releases (slots 2..71)
  const slotBuckets: OrbitReleaseItem[][] = Array.from({ length: SLOT_COUNT }, () => []);
  for (const rel of releases) {
    const slotIdx = Math.min(
      SLOT_COUNT - 1,
      Math.max(V1_START_SLOT, Math.round(rel.t * (SLOT_COUNT - 1))),
    );
    slotBuckets[slotIdx].push(rel);
  }

  const rawWeights = slotBuckets.map((list) => list.reduce((sum, r) => sum + r.total, 0));
  const maxSlotWeight = Math.max(1, ...rawWeights);

  let carryTag = PREDECESSOR_TAG;

  const slots: OrbitSlot[] = slotBuckets.map((list, idx) => {
    if (idx === 0) {
      return {
        index: 0,
        t: 0,
        kind: 'predecessor',
        releases: [],
        weight: 0,
        barHeightPct: 42,
        latestTag: PREDECESSOR_TAG,
        latestDate: PREDECESSOR_DATE,
        isMajor: true,
      };
    }
    if (idx < V1_START_SLOT) {
      return {
        index: idx,
        t: idx / (SLOT_COUNT - 1),
        kind: 'bridge',
        releases: [],
        weight: 0,
        barHeightPct: 100,
        latestTag: PREDECESSOR_TAG,
        latestDate: PREDECESSOR_DATE,
        isMajor: false,
      };
    }

    const weight = rawWeights[idx];
    let slotDate = '';
    if (list.length > 0) {
      const last = list[list.length - 1];
      carryTag = last.tag;
      // Only record a real release date present in this slot — never carry over a stale
      // earlier date or fabricate an interpolated date for legacy undated releases
      for (let i = list.length - 1; i >= 0; i -= 1) {
        if (list[i].date) {
          slotDate = list[i].date;
          break;
        }
      }
    }
    const barHeightPct =
      weight > 0 ? Math.round((16 + Math.pow(weight / maxSlotWeight, 0.72) * 84) * 10) / 10 : 12;
    return {
      index: idx,
      t: idx / (SLOT_COUNT - 1),
      kind: 'release',
      releases: list,
      weight,
      barHeightPct,
      latestTag: carryTag,
      latestDate: slotDate,
      isMajor: list.some((r) => r.isMajor),
    };
  });

  // 3. Curate chronological milestones starting from the gemini-helper predecessor
  const findReleaseT = (prefix: string) => {
    const hit = releases.find((r) => r.tag === prefix);
    return hit ? { tag: hit.tag, t: hit.t } : null;
  };
  const epochDefs: Array<{ key: OrbitEpoch['key']; preferTag: string; fallbackT: number }> = [
    { key: 'predecessor', preferTag: PREDECESSOR_TAG, fallbackT: 0 },
    { key: 'rebuilt', preferTag: releases[0]?.tag ?? 'v1.0.0', fallbackT: V1_START_T },
    { key: 'growth', preferTag: 'v1.0.35', fallbackT: 0.4 },
    { key: 'advance', preferTag: 'v1.1.0', fallbackT: 0.67 },
    { key: 'extend', preferTag: 'v1.2.0', fallbackT: 0.77 },
    { key: 'refine', preferTag: 'v1.3.0', fallbackT: 0.92 },
    { key: 'latest', preferTag: releases[releases.length - 1]?.tag ?? 'v1.3.7', fallbackT: 1 },
  ];

  const epochs: OrbitEpoch[] = [];
  for (const def of epochDefs) {
    if (def.key === 'predecessor') {
      epochs.push({ key: 'predecessor', tag: PREDECESSOR_TAG, t: 0, slotIndex: 0 });
      continue;
    }
    const found = findReleaseT(def.preferTag);
    const t = found ? found.t : def.fallbackT;
    const tag = found ? found.tag : def.preferTag;
    const slotIndex = Math.min(SLOT_COUNT - 1, Math.max(0, Math.round(t * (SLOT_COUNT - 1))));
    epochs.push({ key: def.key, tag, t, slotIndex });
  }

  // 4. Merge 18 core contributors + 15 sponsors into 30 deduped high-signal partners
  const contributors = contributorsRaw as RawContributor[];
  const supportersData = getSupportersData();
  const allSupporters = [...supportersData.featured, ...supportersData.regular];

  const byLogin = new Map<string, OrbitPartner>();
  const partners: OrbitPartner[] = [];
  const usedIds = new Set<string>();

  const claimId = (preferred: string, idx: number): string => {
    const base = toSlug(preferred, idx);
    let candidate = base;
    let suffix = 2;
    while (usedIds.has(candidate)) {
      candidate = `${base}-${suffix}`;
      suffix += 1;
    }
    usedIds.add(candidate);
    return candidate;
  };

  contributors.forEach((c, idx) => {
    const login = (c.login ?? '').trim();
    if (!login) return;
    const key = login.toLowerCase();
    const isMaintainer = key === 'urzeye';
    const rawSince = (c.since ?? firstReleaseDate).trim();
    const joinedDate = isMaintainer
      ? PREDECESSOR_DATE
      : rawSince < firstReleaseDate
        ? firstReleaseDate
        : rawSince;
    const mapped = isMaintainer ? { t: 0, tag: PREDECESSOR_TAG } : mapDateToRelease(joinedDate);
    const displayName = (c.name ?? login).trim() || login;
    const id = claimId(login, idx);
    const roles = Array.isArray(c.contributions) ? c.contributions.filter(Boolean) : [];
    const mentions = mentionCounts.get(key) ?? 0;

    const group: OrbitGroup = isMaintainer ? 'core' : roles.includes('code') ? 'code' : 'community';

    const record: OrbitPartner = {
      id,
      displayName,
      isAnonymous: false,
      login,
      url: c.url?.trim() || `https://github.com/${login}`,
      avatar: normalizeAvatarUrl(c.avatar),
      monogram: computeMonogram(displayName, false),
      toneIndex: hashTone(login),
      kind: isMaintainer ? 'maintainer' : 'contributor',
      group,
      roles,
      isFeaturedSponsor: false,
      joinedDate,
      joinedVersion: mapped.tag,
      joinedT: mapped.t,
      weight: isMaintainer ? 14 : Math.max(2, roles.length * 2 + mentions * 2),
      changelogMentions: mentions,
    };

    byLogin.set(key, record);
    partners.push(record);
  });

  allSupporters.forEach((sup, idx) => {
    const loginKey = sup.githubLogin?.toLowerCase();
    if (loginKey && byLogin.has(loginKey)) {
      const existing = byLogin.get(loginKey)!;
      if (existing.kind !== 'maintainer') {
        existing.kind = 'both';
        existing.group = 'core';
      }
      existing.isFeaturedSponsor = existing.isFeaturedSponsor || sup.featured;
      existing.sponsorSource = sup.source;
      existing.weight += sup.featured ? 8 : 4;
      if (sup.date && sup.date < existing.joinedDate) {
        existing.joinedDate = sup.date;
        const mapped = mapDateToRelease(sup.date);
        existing.joinedT = mapped.t;
        existing.joinedVersion = mapped.tag;
      }
      if (!existing.avatar && sup.avatar) {
        existing.avatar = normalizeAvatarUrl(sup.avatar);
      }
      return;
    }

    const joinedDate = sup.date || latestReleaseDate;
    const mapped = mapDateToRelease(joinedDate);
    const displayName = sup.isAnonymous
      ? locale === 'zh'
        ? '匿名支持者'
        : 'Anonymous'
      : sup.rawName;
    const id = claimId(
      sup.githubLogin ?? (sup.isAnonymous ? `anonymous-${idx + 1}` : sup.rawName),
      idx,
    );

    partners.push({
      id,
      displayName,
      isAnonymous: sup.isAnonymous,
      login: sup.githubLogin,
      url: sup.url,
      avatar: normalizeAvatarUrl(sup.avatar),
      monogram: sup.monogram,
      toneIndex: sup.toneIndex,
      kind: 'sponsor',
      group: 'sponsor',
      roles: ['financial'],
      isFeaturedSponsor: sup.featured,
      sponsorSource: sup.source,
      joinedDate,
      joinedVersion: mapped.tag,
      joinedT: mapped.t,
      weight: sup.featured ? 10 : 3,
      changelogMentions: loginKey ? (mentionCounts.get(loginKey) ?? 0) : 0,
    });
  });

  // Sort high-signal partners first so the first 12 sit on the primary equatorial belt
  partners.sort((a, b) => {
    const rank = (p: OrbitPartner) =>
      (p.kind === 'maintainer' ? 1000 : 0) +
      (p.isFeaturedSponsor ? 500 : 0) +
      (p.kind === 'both' ? 200 : 0) +
      p.weight * 10 +
      (p.avatar ? 15 : 0);
    const diff = rank(b) - rank(a);
    if (diff !== 0) return diff;
    return a.joinedDate.localeCompare(b.joinedDate);
  });

  // 5. Build chronological orbital ignition + arc-pulse event stream
  const events: OrbitEvent[] = [];
  partners.forEach((p, idx) => {
    events.push({
      t: p.joinedT,
      partnerIdx: idx,
      weight: p.weight,
      isJoin: true,
    });
    // Add real changelog mention pulses for multi-release contributors
    const loginKey = p.login?.toLowerCase();
    const extraTs = loginKey ? (mentionReleaseTs.get(loginKey) ?? []) : [];
    for (const mt of extraTs) {
      if (mt > p.joinedT + 0.01) {
        events.push({
          t: mt,
          partnerIdx: idx,
          weight: 2,
          isJoin: false,
        });
      }
    }
  });
  events.sort((a, b) => a.t - b.t);

  const totalChanges = releases.reduce((sum, r) => sum + r.total, 0);
  const contributorCount = partners.filter(
    (p) => p.kind === 'maintainer' || p.kind === 'contributor' || p.kind === 'both',
  ).length;
  const sponsorCount = partners.filter((p) => p.kind === 'sponsor' || p.kind === 'both').length;

  return {
    partners,
    releases,
    slots,
    epochs,
    events,
    meta: {
      totalPartners: partners.length,
      contributorCount,
      sponsorCount,
      totalChanges,
      totalReleases: releases.length,
      predecessorTag: PREDECESSOR_TAG,
      predecessorDate: PREDECESSOR_DATE,
      firstVersion: releases[0]?.tag ?? 'v1.0.0',
      latestVersion: releases[releases.length - 1]?.tag ?? 'v1.3.7',
      startDate: PREDECESSOR_DATE,
      endDate: latestReleaseDate,
    },
  };
}
