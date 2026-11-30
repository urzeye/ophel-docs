import supportersRaw from '../data/supporters.json';

export type SupporterSource = 'wechat' | 'alipay' | 'afdian' | 'ko-fi';

interface RawSupporter {
  name: string;
  url?: string;
  avatar?: string;
  source: string;
  date: string;
  featured?: boolean;
  remark?: string;
}

export interface SupporterRecord {
  id: string;
  rawName: string;
  isAnonymous: boolean;
  url?: string;
  githubLogin?: string;
  avatar?: string;
  source: SupporterSource;
  date: string;
  featured: boolean;
  remark: string;
  monogram: string;
  toneIndex: number;
}

const VALID_SOURCES = new Set<SupporterSource>(['wechat', 'alipay', 'afdian', 'ko-fi']);

function normalizeSource(source: string): SupporterSource {
  const lower = source.trim().toLowerCase() as SupporterSource;
  return VALID_SOURCES.has(lower) ? lower : 'wechat';
}

function normalizeRemark(remark?: string): string {
  const trimmed = (remark ?? '').trim();
  if (!trimmed) return '';
  // Normalize full-width yen symbol to crisp half-width ¥ for mono tabular alignment
  return trimmed.replace(/^￥/, '¥');
}

function extractGitHubLogin(url?: string): string | undefined {
  if (!url) return undefined;
  const match = url.trim().match(/^https?:\/\/github\.com\/([A-Za-z0-9-]+)\/?$/i);
  return match?.[1];
}

function computeMonogram(name: string, isAnonymous: boolean): string {
  if (isAnonymous) return '';
  // Strip masking asterisks and whitespace so names like "**南" show "南"
  const stripped = name.replace(/[\s*·._-]+/g, '').trim();
  if (!stripped) return '';

  // Latin / underscore / hyphenated identifiers: up to 2 initials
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

  // CJK / mixed names: first visible grapheme
  return Array.from(stripped)[0] ?? '';
}

function hashTone(seed: string): number {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return hash % 5;
}

export function getSupportersData(): {
  featured: SupporterRecord[];
  regular: SupporterRecord[];
  total: number;
} {
  const records: Array<SupporterRecord & { _order: number }> = (
    supportersRaw as RawSupporter[]
  ).map((item, idx) => {
    const rawName = (item.name ?? '').trim();
    const isAnonymous = !rawName || rawName.toLowerCase() === 'anonymous';
    const source = normalizeSource(item.source ?? '');
    const date = (item.date ?? '').trim();
    const remark = normalizeRemark(item.remark);
    const url = item.url?.trim() || undefined;
    const avatar = item.avatar?.trim() || undefined;

    return {
      id: `${idx}-${rawName || 'anon'}-${date}-${source}`,
      rawName,
      isAnonymous,
      url,
      githubLogin: extractGitHubLogin(url),
      avatar,
      source,
      date,
      featured: Boolean(item.featured),
      remark,
      monogram: computeMonogram(rawName, isAnonymous),
      toneIndex: hashTone(`${rawName}|${date}|${source}|${idx}`),
      _order: idx,
    };
  });

  const featured = records.filter((r) => r.featured).map(({ _order: _, ...rest }) => rest);
  const regular = records
    .filter((r) => !r.featured)
    .sort((a, b) => {
      if (a.date !== b.date) return b.date.localeCompare(a.date);
      return b._order - a._order;
    })
    .map(({ _order: _, ...rest }) => rest);

  return {
    featured,
    regular,
    total: records.length,
  };
}
