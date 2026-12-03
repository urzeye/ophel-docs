import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Pause,
  Play,
  RotateCcw,
  X,
} from 'lucide-react';
import type { SupporterSource } from '../lib/supporters';
import type { OrbitEpoch, OrbitPartner, ThanksOrbitData } from '../lib/thanks-orbit';

interface ThanksOrbitViewProps {
  locale: 'en' | 'zh';
  data: ThanksOrbitData;
}

interface OrbitNodeState {
  idx: number;
  partner: OrbitPartner;
  bx: number;
  by: number;
  bz: number;
  sx: number;
  sy: number;
  sr: number;
  sz: number;
  depth: number;
  visible: boolean;
}

interface ArcFlash {
  a: number;
  b: number;
  at: number;
}

interface HudState {
  partners: number;
  changes: number;
  releases: number;
  tag: string;
  date: string;
  epochIdx: number;
  slot: number;
  progress: number;
  replaying: boolean;
}

const GITHUB_URL = 'https://github.com/urzeye/ophel';
const GEMINI_HELPER_URL =
  'https://github.com/urzeye/tampermonkey-scripts/blob/main/gemini-helper/README.md';
const REPLAY_DURATION_MS = 10800;

const EPOCH_LABELS: Record<'en' | 'zh', Record<OrbitEpoch['key'], string>> = {
  zh: {
    predecessor: '前身',
    rebuilt: '重构',
    growth: '成长',
    advance: '进阶',
    extend: '扩展',
    refine: '打磨',
    latest: '此刻',
  },
  en: {
    predecessor: 'Origin',
    rebuilt: 'Rebuilt',
    growth: 'Growth',
    advance: 'Advance',
    extend: 'Extend',
    refine: 'Refine',
    latest: 'Latest',
  },
};

const ROLE_LABELS: Record<'en' | 'zh', Record<string, string>> = {
  zh: {
    maintainer: '项目维护者',
    code: '代码',
    bug: '问题反馈',
    doc: '文档',
    design: '设计',
    ideas: '构想建议',
    infra: '基础设施',
    promotion: '社区传播',
    financial: '赞助支持',
    angel: '天使支持',
  },
  en: {
    maintainer: 'Maintainer',
    code: 'Code',
    bug: 'Bug Reports',
    doc: 'Docs',
    design: 'Design',
    ideas: 'Ideas',
    infra: 'Infra',
    promotion: 'Community',
    financial: 'Sponsor',
    angel: 'Angel Support',
  },
};

const SOURCE_LABELS: Record<'en' | 'zh', Record<SupporterSource, string>> = {
  zh: { wechat: '微信赞赏', alipay: '支付宝', afdian: '爱发电', 'ko-fi': 'Ko-fi' },
  en: { wechat: 'WeChat Pay', alipay: 'Alipay', afdian: 'Afdian', 'ko-fi': 'Ko-fi' },
};

interface RingPalette {
  bg: string;
  rings: [string, string, string];
  core: string;
}

const RING_PALETTES_LIGHT: RingPalette[] = [
  { bg: '#fff4ee', rings: ['#fdba74', '#fb923c', '#f2581b'], core: '#fb923c' },
  { bg: '#f4f0ff', rings: ['#c4b5fd', '#a78bfa', '#7c3aed'], core: '#a78bfa' },
  { bg: '#eef5ff', rings: ['#93c5fd', '#60a5fa', '#3b82f6'], core: '#60a5fa' },
  { bg: '#ecfdf5', rings: ['#6ee7b7', '#34d399', '#10b981'], core: '#34d399' },
  { bg: '#fef7ec', rings: ['#fcd34d', '#fbbf24', '#f59e0b'], core: '#fbbf24' },
  { bg: '#fff1f2', rings: ['#fda4af', '#fb7185', '#f43f5e'], core: '#fb7185' },
];

const RING_PALETTES_DARK: RingPalette[] = [
  { bg: '#261812', rings: ['#9a3412', '#ea580c', '#ff7a45'], core: '#fb923c' },
  { bg: '#1e1830', rings: ['#5b21b6', '#7c3aed', '#a78bfa'], core: '#c4b5fd' },
  { bg: '#142033', rings: ['#1d4ed8', '#3b82f6', '#60a5fa'], core: '#93c5fd' },
  { bg: '#122620', rings: ['#047857', '#10b981', '#34d399'], core: '#6ee7b7' },
  { bg: '#292012', rings: ['#b45309', '#d97706', '#fbbf24'], core: '#fcd34d' },
  { bg: '#2a151b', rings: ['#be123c', '#e11d48', '#fb7185'], core: '#fda4af' },
];

interface RingArcSpec {
  r: number;
  width: number;
  start: number;
  end: number;
  colorIdx: 0 | 1 | 2;
}

interface RingAvatarSpec {
  paletteIdx: number;
  arcs: RingArcSpec[];
}

function hashSeed(seed: string): number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i += 1) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function createRingSpec(seed: string): RingAvatarSpec {
  let state = hashSeed(seed) || 1;
  const next = () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
  const paletteIdx = Math.floor(next() * RING_PALETTES_LIGHT.length);
  const layers: Array<{ r: number; width: number; colorIdx: 0 | 1 | 2 }> = [
    { r: 46, width: 11.5, colorIdx: 0 },
    { r: 33.5, width: 11, colorIdx: 1 },
    { r: 21.5, width: 10, colorIdx: 2 },
  ];
  const arcs: RingArcSpec[] = [];
  for (const layer of layers) {
    const baseAngle = next() * Math.PI * 2;
    const splitTwo = next() > 0.42;
    if (splitTwo) {
      const spanA = Math.PI * (0.48 + next() * 0.42);
      const gapA = Math.PI * (0.22 + next() * 0.16);
      const spanB = Math.PI * (0.38 + next() * 0.36);
      arcs.push({
        r: layer.r,
        width: layer.width,
        start: baseAngle,
        end: baseAngle + spanA,
        colorIdx: layer.colorIdx,
      });
      arcs.push({
        r: layer.r,
        width: layer.width,
        start: baseAngle + spanA + gapA,
        end: baseAngle + spanA + gapA + spanB,
        colorIdx: layer.colorIdx,
      });
    } else {
      const span = Math.PI * (1.28 + next() * 0.46);
      arcs.push({
        r: layer.r,
        width: layer.width,
        start: baseAngle,
        end: baseAngle + span,
        colorIdx: layer.colorIdx,
      });
    }
  }
  return { paletteIdx, arcs };
}

function buildRingCanvas(spec: RingAvatarSpec, dark: boolean): HTMLCanvasElement {
  const off = document.createElement('canvas');
  off.width = 128;
  off.height = 128;
  const octx = off.getContext('2d');
  if (!octx) return off;

  const pal = (dark ? RING_PALETTES_DARK : RING_PALETTES_LIGHT)[spec.paletteIdx];
  octx.beginPath();
  octx.arc(64, 64, 64, 0, Math.PI * 2);
  octx.clip();

  octx.fillStyle = pal.bg;
  octx.fillRect(0, 0, 128, 128);

  octx.lineCap = 'butt';
  for (const arc of spec.arcs) {
    octx.beginPath();
    octx.arc(64, 64, arc.r, arc.start, arc.end);
    octx.strokeStyle = pal.rings[arc.colorIdx];
    octx.lineWidth = arc.width;
    octx.stroke();
  }

  octx.beginPath();
  octx.arc(64, 64, 10.5, 0, Math.PI * 2);
  octx.fillStyle = pal.core;
  octx.fill();

  return off;
}

function describeSvgArc(cx: number, cy: number, r: number, start: number, end: number): string {
  const sx = cx + r * Math.cos(start);
  const sy = cy + r * Math.sin(start);
  const ex = cx + r * Math.cos(end);
  const ey = cy + r * Math.sin(end);
  const large = end - start > Math.PI ? 1 : 0;
  return `M ${sx.toFixed(2)} ${sy.toFixed(2)} A ${r} ${r} 0 ${large} 1 ${ex.toFixed(2)} ${ey.toFixed(2)}`;
}

function RingAvatarSvg({ seed, size }: { seed: string; size: number }) {
  const spec = useMemo(() => createRingSpec(seed), [seed]);
  const pal = RING_PALETTES_LIGHT[spec.paletteIdx];
  return (
    <svg viewBox="0 0 128 128" width={size} height={size} className="th-av-ring" aria-hidden="true">
      <rect width="128" height="128" fill={pal.bg} className={`th-ring-bg-${spec.paletteIdx}`} />
      {spec.arcs.map((arc, i) => (
        <path
          key={i}
          d={describeSvgArc(64, 64, arc.r, arc.start, arc.end)}
          fill="none"
          stroke={pal.rings[arc.colorIdx]}
          strokeWidth={arc.width}
          strokeLinecap="butt"
        />
      ))}
      <circle cx="64" cy="64" r="10.5" fill={pal.core} />
    </svg>
  );
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function easeOutCubic(t: number): number {
  const c = clamp(t, 0, 1);
  return 1 - Math.pow(1 - c, 3);
}

function easeOutBack(t: number): number {
  const c = clamp(t, 0, 1);
  const c1 = 1.28;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(c - 1, 3) + c1 * Math.pow(c - 1, 2);
}

function getPartnerBadges(
  partner: OrbitPartner,
  locale: 'en' | 'zh',
): Array<{ label: string; isFlame: boolean }> {
  const dict = ROLE_LABELS[locale];
  const out: Array<{ label: string; isFlame: boolean }> = [];
  const add = (label: string, isFlame: boolean) => {
    if (label && !out.some((x) => x.label === label)) out.push({ label, isFlame });
  };
  if (partner.kind === 'maintainer') add(dict.maintainer, true);
  for (const role of partner.roles) {
    if (role === 'financial') continue;
    const label = dict[role];
    if (label) add(label, false);
  }
  if (partner.isFeaturedSponsor) {
    add(dict.angel, true);
  } else if (partner.kind === 'sponsor' || partner.kind === 'both') {
    add(dict.financial, true);
  }
  return out;
}

function ProfileAvatar({ partner, size = 46 }: { partner: OrbitPartner; size?: number }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    setFailed(false);
  }, [partner.id, partner.avatar]);
  const showImg = Boolean(partner.avatar) && !failed;
  return (
    <span className="th-av" style={{ width: size, height: size }} aria-hidden="true">
      <RingAvatarSvg seed={partner.id} size={size} />
      {showImg ? (
        <img
          key={partner.avatar}
          src={partner.avatar}
          alt=""
          width={size}
          height={size}
          decoding="async"
          referrerPolicy="no-referrer"
          className="th-av-img"
          onError={() => setFailed(true)}
        />
      ) : null}
    </span>
  );
}

export function ThanksOrbitView({ locale, data }: ThanksOrbitViewProps) {
  const isZh = locale === 'zh';
  const { partners, releases, slots, epochs, events, meta } = data;
  const slotCount = slots.length;
  const maxSlot = Math.max(0, slotCount - 1);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const tipRef = useRef<HTMLDivElement | null>(null);
  const scrubberRef = useRef<HTMLDivElement | null>(null);
  const playheadRef = useRef<HTMLSpanElement | null>(null);
  const railFillRef = useRef<HTMLDivElement | null>(null);
  const scrubbingRef = useRef<boolean>(false);
  const copyTimerRef = useRef<number | null>(null);
  const headingId = useId();

  const [hud, setHud] = useState<HudState>(() => ({
    partners: meta.totalPartners,
    changes: meta.totalChanges,
    releases: meta.totalReleases,
    tag: meta.latestVersion,
    date: meta.endDate,
    epochIdx: Math.max(0, epochs.length - 1),
    slot: maxSlot,
    progress: 1,
    replaying: false,
  }));

  const [hoveredPartner, setHoveredPartner] = useState<OrbitPartner | null>(null);
  const [hoverSlotIdx, setHoverSlotIdx] = useState<number | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const selectedIdRef = useRef<string | null>(null);
  useEffect(() => {
    selectedIdRef.current = selectedId;
    apiRef.current?.redraw();
  }, [selectedId]);

  const apiRef = useRef<{
    scrubTo: (ratio: number) => void;
    tweenTo: (ratio: number) => void;
    togglePlay: () => void;
    replay: () => void;
    focusPartner: (id: string) => void;
    redraw: () => void;
  } | null>(null);

  // Keep all major milestone marks (v1.0.0, v1.0.35, v1.1.0, v1.2.0, v1.3.0, v1.3.7) visible
  const visibleEpochMarks = useMemo(
    () =>
      epochs.map((ep) => ({
        ...ep,
        leftPct: ((ep.slotIndex + 0.5) / slotCount) * 100,
      })),
    [epochs, slotCount],
  );

  // Slots that carry the gemini-helper origin or at least one Ophel release (for the rail dots)
  const releaseSlots = useMemo(
    () => slots.filter((s) => s.kind === 'predecessor' || s.releases.length > 0),
    [slots],
  );

  const selectedPartner = useMemo(
    () => (selectedId ? (partners.find((p) => p.id === selectedId) ?? null) : null),
    [partners, selectedId],
  );

  // Keyboard Escape closes floating profile card
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && selectedIdRef.current) {
        setSelectedId(null);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, []);

  // Deep link via URL hash (#partner-id)
  useEffect(() => {
    const raw = window.location.hash.replace(/^#/, '').trim();
    if (!raw) return;
    let decoded = raw;
    try {
      decoded = decodeURIComponent(raw);
    } catch {
      // keep raw
    }
    const found = partners.find(
      (p) =>
        p.id.toLowerCase() === decoded.toLowerCase() ||
        p.login?.toLowerCase() === decoded.toLowerCase(),
    );
    if (found) {
      setSelectedId(found.id);
      window.requestAnimationFrame(() => {
        apiRef.current?.focusPartner(found.id);
      });
    }
  }, [partners]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  // High-performance 60fps 2D-Canvas 3D Spherical Orbital Engine (zero React churn during drag/playback)
  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const count = partners.length;
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    let requestRedraw = () => {};

    // Load high-res Ophel central logo (180x180 transparent asset for crisp enlarged rendering)
    let logoImg: HTMLImageElement | null = null;
    {
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => {
        logoImg = img;
        requestRedraw();
      };
      img.src = '/apple-touch-icon.png';
    }

    // Pre-clip circular 128x128 offscreen avatar canvases for fast 60fps blitting,
    // plus zero-latency deterministic concentric ring avatars for partners without photos
    const avatarCache: Array<HTMLCanvasElement | null> = Array(count).fill(null);
    const ringSpecs = partners.map((p) => createRingSpec(p.id));
    const ringCacheLight: HTMLCanvasElement[] = ringSpecs.map((spec) =>
      buildRingCanvas(spec, false),
    );
    const ringCacheDark: HTMLCanvasElement[] = ringSpecs.map((spec) => buildRingCanvas(spec, true));
    partners.forEach((p, idx) => {
      if (!p.avatar) return;
      const img = new Image();
      img.referrerPolicy = 'no-referrer';
      img.decoding = 'async';
      img.onload = () => {
        const off = document.createElement('canvas');
        off.width = 128;
        off.height = 128;
        const octx = off.getContext('2d');
        if (!octx) return;
        octx.beginPath();
        octx.arc(64, 64, 64, 0, Math.PI * 2);
        octx.clip();
        const ratio = Math.max(128 / img.naturalWidth, 128 / img.naturalHeight);
        const w = img.naturalWidth * ratio;
        const h = img.naturalHeight * ratio;
        octx.drawImage(img, (128 - w) / 2, (128 - h) / 2, w, h);
        avatarCache[idx] = off;
        requestRedraw();
      };
      img.src = p.avatar;
    });

    // Unified 3D spherical layout: initialize all N partners on one Fibonacci unit sphere,
    // relax with deterministic Thomson electrostatic repulsion so no two nodes ever clump,
    // then assign core partners to spaced equatorial slots and interleave non-avatar ring
    // icons via 3D farthest-point sampling across both hemispheres.
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    const slotPts: Array<[number, number, number]> = Array.from({ length: count }, (_, i) => {
      if (count <= 1) return [1, 0, 0];
      const y = 1 - ((i + 0.5) / count) * 2;
      const r = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = i * goldenAngle;
      return [Math.cos(theta) * r, y, Math.sin(theta) * r];
    });

    if (count > 2) {
      const forces: Array<[number, number, number]> = Array.from({ length: count }, () => [
        0, 0, 0,
      ]);
      for (let step = 0; step < 45; step += 1) {
        const lr = 0.05 * (1 - step / 55);
        for (let i = 0; i < count; i += 1) {
          forces[i][0] = 0;
          forces[i][1] = 0;
          forces[i][2] = 0;
        }
        for (let i = 0; i < count; i += 1) {
          const [xi, yi, zi] = slotPts[i];
          for (let j = i + 1; j < count; j += 1) {
            const dx = xi - slotPts[j][0];
            const dy = yi - slotPts[j][1];
            const dz = zi - slotPts[j][2];
            const d2 = dx * dx + dy * dy + dz * dz + 1e-4;
            const inv = 1 / (d2 * Math.sqrt(d2));
            const fx = dx * inv;
            const fy = dy * inv;
            const fz = dz * inv;
            forces[i][0] += fx;
            forces[i][1] += fy;
            forces[i][2] += fz;
            forces[j][0] -= fx;
            forces[j][1] -= fy;
            forces[j][2] -= fz;
          }
        }
        for (let i = 0; i < count; i += 1) {
          const [x, y, z] = slotPts[i];
          const [fx, fy, fz] = forces[i];
          const dot = fx * x + fy * y + fz * z;
          const tx = fx - dot * x;
          const ty = fy - dot * y;
          const tz = fz - dot * z;
          const mag = Math.hypot(tx, ty, tz);
          if (mag > 1e-6) {
            const stepLen = Math.min(lr, lr * mag * 0.14);
            const nx = x + (tx / mag) * stepLen;
            const ny = y + (ty / mag) * stepLen;
            const nz = z + (tz / mag) * stepLen;
            const norm = Math.hypot(nx, ny, nz) || 1;
            slotPts[i][0] = nx / norm;
            slotPts[i][1] = ny / norm;
            slotPts[i][2] = nz / norm;
          }
        }
      }
    }

    const dist3 = (a: number, b: number) =>
      Math.hypot(
        slotPts[a][0] - slotPts[b][0],
        slotPts[a][1] - slotPts[b][1],
        slotPts[a][2] - slotPts[b][2],
      );

    // Partition partner indices into: core belt, non-avatar ring icons, and remaining avatars
    const maxCoreSlots = Math.min(8, Math.max(1, Math.floor(count * 0.32)));
    const corePartnerIdxs: number[] = [];
    const ringPartnerIdxs: number[] = [];
    const photoPartnerIdxs: number[] = [];
    partners.forEach((p, idx) => {
      const isCore =
        Boolean(p.avatar) &&
        corePartnerIdxs.length < maxCoreSlots &&
        (p.kind === 'maintainer' || p.isFeaturedSponsor || p.kind === 'both' || p.weight >= 8);
      if (isCore) corePartnerIdxs.push(idx);
      else if (!p.avatar) ringPartnerIdxs.push(idx);
      else photoPartnerIdxs.push(idx);
    });

    const available = new Set<number>(Array.from({ length: count }, (_, i) => i));
    const partnerSlot = new Int32Array(count).fill(-1);

    // 1. Place core partners on maximally separated low-latitude equatorial slots
    if (corePartnerIdxs.length > 0 && available.size > 0) {
      const lowLat = [...available]
        .filter((s) => Math.abs(slotPts[s][1]) <= 0.44)
        .sort((a, b) => Math.abs(slotPts[a][1]) - Math.abs(slotPts[b][1]));
      const chosenCore: number[] = [];
      for (let i = 0; i < corePartnerIdxs.length && available.size > 0; i += 1) {
        const pool = lowLat.filter((s) => available.has(s));
        const candidates = pool.length > 0 ? pool : [...available];
        const picked =
          chosenCore.length === 0
            ? candidates[0]
            : candidates.reduce((best, s) => {
                const dBest = Math.min(...chosenCore.map((c) => dist3(best, c)));
                const dCur = Math.min(...chosenCore.map((c) => dist3(s, c)));
                return dCur > dBest ? s : best;
              }, candidates[0]);
        chosenCore.push(picked);
        available.delete(picked);
        partnerSlot[corePartnerIdxs[i]] = picked;
      }
    }

    // 2. Spread non-avatar geometric-ring partners evenly across the full 3D sphere (both hemispheres)
    if (ringPartnerIdxs.length > 0 && available.size > 0) {
      const chosenRings: number[] = [];
      const remArr = [...available];
      const seed = remArr.reduce(
        (best, s) =>
          Math.abs(slotPts[s][1] - 0.35) < Math.abs(slotPts[best][1] - 0.35) ? s : best,
        remArr[0],
      );
      chosenRings.push(seed);
      available.delete(seed);
      partnerSlot[ringPartnerIdxs[0]] = seed;

      for (let i = 1; i < ringPartnerIdxs.length && available.size > 0; i += 1) {
        const candidates = [...available];
        const picked = candidates.reduce((best, s) => {
          const dBest = Math.min(...chosenRings.map((r) => dist3(best, r)));
          const dCur = Math.min(...chosenRings.map((r) => dist3(s, r)));
          return dCur > dBest ? s : best;
        }, candidates[0]);
        chosenRings.push(picked);
        available.delete(picked);
        partnerSlot[ringPartnerIdxs[i]] = picked;
      }
    }

    // 3. Assign remaining photo/GitHub avatars to remaining uniformly relaxed spherical slots
    const restSlots = [...available].sort(
      (a, b) => Math.abs(slotPts[a][1]) - Math.abs(slotPts[b][1]),
    );
    photoPartnerIdxs.forEach((pIdx, i) => {
      partnerSlot[pIdx] = restSlots[i] ?? 0;
    });

    const nodes: OrbitNodeState[] = partners.map((partner, idx) => {
      const slot = partnerSlot[idx] >= 0 ? partnerSlot[idx] : idx;
      const [ux, uy, uz] = slotPts[slot];
      // Subtle radial depth variation + slightly oblate vertical envelope so polar avatars never clip
      const depthLayer = 1 + ((slot % 3) - 1) * 0.035;
      const horizR = 1.05 * depthLayer;
      const vertR = 0.88 * depthLayer;
      return {
        idx,
        partner,
        bx: ux * horizR,
        by: uy * vertR,
        bz: uz * horizR,
        sx: 0,
        sy: 0,
        sr: 0,
        sz: 0,
        depth: 0,
        visible: false,
      };
    });

    // Playback & camera state (pure mutable locals inside rAF — zero React re-renders per frame)
    let progress = 1;
    let targetProgress = 1;
    let mode: 'idle' | 'play' | 'tween' = 'idle';
    let playDelayUntil = 0;
    let tweenStart = 0;
    let tweenFrom = 1;
    let tweenToVal = 1;

    // Choose an opening yaw angle with a clear center window around Ophel logo and clean 2D front spacing
    let pitch = 0.35;
    let yaw = -0.32;
    {
      const cosP = Math.cos(pitch);
      const sinP = Math.sin(pitch);
      let bestScore = -1;
      for (let cand = 0; cand < Math.PI * 2; cand += 0.06) {
        const cosY = Math.cos(cand);
        const sinY = Math.sin(cand);
        let minCoreDist = 99;
        const frontPts: Array<[number, number]> = [];
        for (let i = 0; i < count; i += 1) {
          const n = nodes[i];
          const x1 = n.bx * cosY - n.bz * sinY;
          const z1 = n.bx * sinY + n.bz * cosY;
          const y2 = n.by * cosP - z1 * sinP;
          const z2 = n.by * sinP + z1 * cosP;
          if (z2 > -0.05) {
            const dCore = Math.hypot(x1, y2);
            if (dCore < minCoreDist) minCoreDist = dCore;
            frontPts.push([x1, y2]);
          }
        }
        let minPairDist = 99;
        for (let i = 0; i < frontPts.length; i += 1) {
          for (let j = i + 1; j < frontPts.length; j += 1) {
            const dPair = Math.hypot(
              frontPts[i][0] - frontPts[j][0],
              frontPts[i][1] - frontPts[j][1],
            );
            if (dPair < minPairDist) minPairDist = dPair;
          }
        }
        const score = Math.min(minCoreDist, 0.56) * 1.4 + Math.min(minPairDist, 0.45);
        if (score > bestScore) {
          bestScore = score;
          yaw = cand;
        }
      }
    }
    let velYaw = reducedMotion ? 0 : 0.002;
    let velPitch = 0;
    let isDragging = false;
    let dragMoved = false;
    let lastPx = 0;
    let lastPy = 0;
    let hoveredIdx = -1;
    let coreHovered = false;
    let focusedIdx = -1;
    let focusClearTimer: number | null = null;
    let lastPulseAt = -1e9;
    let coreAngle = 0;
    let coreSpinStart = 0;
    let coreSpinDuration = 0;
    let coreSpinFrom = 0;
    let coreSpinTo = 0;
    let wasReplaying = false;
    let eventCursor = 0;

    const TWO_PI = Math.PI * 2;
    const triggerCoreSpin = (now: number, extraTurns = 1, duration = 1150) => {
      if (reducedMotion) return;
      const nextUpright = Math.ceil((coreAngle + 0.001) / TWO_PI) * TWO_PI;
      coreSpinFrom = coreAngle;
      coreSpinTo = nextUpright + Math.max(0, extraTurns - 1) * TWO_PI;
      if (extraTurns > 0 && coreSpinTo - coreAngle < Math.PI * 1.2) {
        coreSpinTo += TWO_PI;
      }
      coreSpinStart = now;
      coreSpinDuration = duration;
    };
    const appearAt = new Float64Array(count).fill(-1e9);
    const activeWeight = new Float32Array(count);
    const arcFlashes: ArcFlash[] = [];

    let width = stage.clientWidth || 1080;
    let height = stage.clientHeight || 560;
    let lastOrbitR = 235;
    let lastCoreHitR = 52;
    let dpr = Math.min(2, window.devicePixelRatio || 1);

    const resize = () => {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      width = stage.clientWidth || 1080;
      height = stage.clientHeight || 560;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      requestRedraw();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(stage);
    resize();

    let isDarkTheme = document.documentElement.getAttribute('data-theme') === 'dark';
    const themeObs = new MutationObserver(() => {
      isDarkTheme = document.documentElement.getAttribute('data-theme') === 'dark';
      requestRedraw();
    });
    themeObs.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });

    let lastHudSignature = '';
    const syncHud = (p: number) => {
      const clamped = clamp(p, 0, 1);
      const slot = clamp(Math.round(clamped * maxSlot), 0, maxSlot);

      let reachedReleases = 0;
      let reachedChanges = 0;
      for (let i = 0; i < releases.length; i += 1) {
        if (releases[i].t <= clamped + 0.0001) {
          reachedReleases = i + 1;
          reachedChanges += releases[i].total;
        }
      }

      let reachedPartners = 0;
      for (let i = 0; i < count; i += 1) {
        if (activeWeight[i] > 0) reachedPartners += 1;
      }

      let epochIdx = 0;
      for (let i = 0; i < epochs.length; i += 1) {
        if (clamped >= epochs[i].t - 0.008) epochIdx = i;
      }

      const rel = reachedReleases > 0 ? releases[reachedReleases - 1] : null;
      const tag = rel ? rel.tag : meta.predecessorTag;
      const date = rel ? rel.date : meta.predecessorDate;
      const replaying = mode === 'play';

      const sig = `${reachedPartners}:${reachedChanges}:${reachedReleases}:${epochIdx}:${slot}:${replaying}`;
      if (sig !== lastHudSignature) {
        lastHudSignature = sig;
        setHud({
          partners: reachedPartners,
          changes: reachedChanges,
          releases: reachedReleases,
          tag,
          date,
          epochIdx,
          slot,
          progress: clamped,
          replaying,
        });
      }
    };

    // Continuously move playhead & rail fill directly via DOM refs for silky 60fps scrub/replay
    const updatePlayheadDom = (p: number) => {
      const clamped = clamp(p, 0, 1);
      const pct = `${(((clamped * maxSlot + 0.5) / slotCount) * 100).toFixed(3)}%`;
      if (playheadRef.current) playheadRef.current.style.left = pct;
      if (railFillRef.current) railFillRef.current.style.width = pct;
    };

    const seekProgress = (p: number, immediate = true) => {
      eventCursor = 0;
      activeWeight.fill(0);
      if (immediate) {
        appearAt.fill(-1e9);
        arcFlashes.length = 0;
      }
      const now = performance.now();
      while (eventCursor < events.length && events[eventCursor].t <= p + 0.0001) {
        const ev = events[eventCursor++];
        if (activeWeight[ev.partnerIdx] === 0) {
          appearAt[ev.partnerIdx] = immediate ? now - 900 : now;
        }
        activeWeight[ev.partnerIdx] += ev.weight;
      }
      updatePlayheadDom(p);
      syncHud(p);
    };

    const startReplay = (initialHoldMs = 0) => {
      focusedIdx = -1;
      setSelectedId(null);
      if (reducedMotion) {
        progress = 1;
        mode = 'idle';
        playDelayUntil = 0;
        seekProgress(1, true);
        return;
      }
      const now = performance.now();
      progress = 0;
      targetProgress = 1;
      mode = 'play';
      playDelayUntil = initialHoldMs > 0 ? now + initialHoldMs : 0;
      eventCursor = 0;
      appearAt.fill(-1e9);
      activeWeight.fill(0);
      arcFlashes.length = 0;
      lastPulseAt = now;
      // Immediately reveal origin partner(s) at t=0 so frame 1 is never empty
      seekProgress(0, false);
    };

    apiRef.current = {
      scrubTo(ratio: number) {
        focusedIdx = -1;
        progress = clamp(ratio, 0, 1);
        mode = 'idle';
        playDelayUntil = 0;
        seekProgress(progress, true);
        requestRedraw();
      },
      tweenTo(ratio: number) {
        focusedIdx = -1;
        playDelayUntil = 0;
        const dest = clamp(ratio, 0, 1);
        if (reducedMotion) {
          progress = dest;
          mode = 'idle';
          seekProgress(dest, true);
          requestRedraw();
          return;
        }
        mode = 'tween';
        tweenStart = performance.now();
        tweenFrom = progress;
        tweenToVal = dest;
        lastPulseAt = tweenStart;
        syncHud(progress);
        requestRedraw();
      },
      togglePlay() {
        playDelayUntil = 0;
        if (mode === 'play') {
          mode = 'idle';
          syncHud(progress);
        } else if (progress >= 0.995 || reducedMotion) {
          startReplay(0);
        } else {
          focusedIdx = -1;
          targetProgress = 1;
          mode = 'play';
          lastPulseAt = performance.now();
          syncHud(progress);
        }
        requestRedraw();
      },
      replay() {
        startReplay(0);
        requestRedraw();
      },
      focusPartner(id: string) {
        const idx = partners.findIndex((p) => p.id === id);
        if (idx < 0) return;
        playDelayUntil = 0;
        if (activeWeight[idx] <= 0) {
          progress = 1;
          mode = 'idle';
          seekProgress(1, true);
        } else if (mode === 'play') {
          mode = 'idle';
          syncHud(progress);
        }
        focusedIdx = idx;
        lastPulseAt = performance.now();
        const node = nodes[idx];
        const rXz = Math.hypot(node.bx, node.bz);
        const baseYaw = Math.atan2(node.bx, node.bz);
        // Offset ~29° to the front-left so the focused partner stays clearly beside the
        // central Ophel logo (revealing the warm flame ray) and balances the right profile card
        yaw = baseYaw + (rXz < 0.78 ? 0.58 : 0.5);
        pitch = clamp(0.32 - node.by * 0.22, -0.45, 0.55);
        velYaw = 0;
        velPitch = 0;
        if (focusClearTimer) window.clearTimeout(focusClearTimer);
        focusClearTimer = window.setTimeout(() => {
          if (focusedIdx === idx && !selectedIdRef.current) {
            focusedIdx = -1;
            requestRedraw();
          }
        }, 4500);
        requestRedraw();
      },
      redraw() {
        requestRedraw();
      },
    };

    const project = (x: number, y: number, z: number, orbitR: number, fov: number) => {
      const cosY = Math.cos(yaw);
      const sinY = Math.sin(yaw);
      const cosP = Math.cos(pitch);
      const sinP = Math.sin(pitch);

      const x1 = x * cosY - z * sinY;
      const z1 = x * sinY + z * cosY;
      const y2 = y * cosP - z1 * sinP;
      const z2 = y * sinP + z1 * cosP;
      const scale = fov / (fov - z2 * orbitR);
      return {
        x: width * 0.5 + x1 * orbitR * scale,
        y: height * 0.49 + y2 * orbitR * scale,
        z: z2,
        scale,
      };
    };

    const drawRingHalf = (
      orbitR: number,
      fov: number,
      tiltZ: number,
      tiltX: number,
      alpha: number,
      color: string,
      dashed: boolean,
      backHalf: boolean,
    ) => {
      ctx.strokeStyle = color;
      ctx.globalAlpha = backHalf ? alpha * 0.48 : alpha;
      ctx.lineWidth = backHalf ? 0.75 : 1.05;
      if (dashed) ctx.setLineDash([2, 5]);
      let down = false;
      ctx.beginPath();
      for (let i = 0; i <= 108; i += 1) {
        const a = (i / 108) * Math.PI * 2;
        const cx0 = Math.cos(a);
        const cz0 = Math.sin(a);
        const cy1 = -cz0 * Math.sin(tiltX);
        const cz1 = cz0 * Math.cos(tiltX);
        const cx2 = cx0 * Math.cos(tiltZ) - cy1 * Math.sin(tiltZ);
        const cy2 = cx0 * Math.sin(tiltZ) + cy1 * Math.cos(tiltZ);
        const pt = project(cx2, cy2, cz1, orbitR, fov);
        const keep = backHalf ? pt.z < 0 : pt.z >= 0;
        if (keep) {
          if (down) ctx.lineTo(pt.x, pt.y);
          else {
            ctx.moveTo(pt.x, pt.y);
            down = true;
          }
        } else {
          down = false;
        }
      }
      ctx.stroke();
      if (dashed) ctx.setLineDash([]);
      ctx.globalAlpha = 1;
    };

    const drawAvatarNode = (
      node: OrbitNodeState,
      now: number,
      dark: boolean,
      flame: string,
      spotlightIdx: number,
    ) => {
      const isSpot = spotlightIdx === node.idx;
      const isDimmed = spotlightIdx >= 0 && !isSpot;
      const depthAlpha = lerp(0.3, 1, clamp(node.depth * 1.12, 0, 1));
      const finalAlpha = isDimmed ? depthAlpha * 0.24 : isSpot ? 1 : depthAlpha;

      ctx.save();
      ctx.globalAlpha = finalAlpha;

      // Transient expanding warm ignition halo when a partner first enters orbit during replay
      const appearAge = now - appearAt[node.idx];
      if (appearAge >= 0 && appearAge < 680 && !isDimmed) {
        const haloK = appearAge / 680;
        ctx.beginPath();
        ctx.arc(node.sx, node.sy, node.sr + 2 + haloK * 15, 0, Math.PI * 2);
        ctx.strokeStyle = flame;
        ctx.globalAlpha = finalAlpha * (1 - haloK) * 0.62;
        ctx.lineWidth = 1.35 * (1 - haloK * 0.5);
        ctx.stroke();
        ctx.globalAlpha = finalAlpha;
      }

      // Subtle warm flame ring for spotlighted or core high-weight front nodes
      if (isSpot || (node.partner.weight >= 8 && node.depth > 0.56 && !isDimmed)) {
        ctx.beginPath();
        ctx.arc(node.sx, node.sy, node.sr + (isSpot ? 5 : 3.2), 0, Math.PI * 2);
        ctx.strokeStyle = flame;
        ctx.lineWidth = isSpot ? 1.65 : 0.9;
        ctx.stroke();
      }

      // Lightweight zero-blur grounded drop disk for front-facing nodes (60fps-safe)
      if (node.sz > 0.15 && !isDimmed) {
        ctx.beginPath();
        ctx.arc(node.sx, node.sy + 3, node.sr + 0.5, 0, Math.PI * 2);
        ctx.fillStyle = dark ? 'rgba(0, 0, 0, 0.36)' : 'rgba(17, 17, 19, 0.08)';
        ctx.fill();
      }

      const cached =
        avatarCache[node.idx] ?? (dark ? ringCacheDark[node.idx] : ringCacheLight[node.idx]);
      ctx.drawImage(cached, node.sx - node.sr, node.sy - node.sr, node.sr * 2, node.sr * 2);

      // Crisp thin rim
      ctx.beginPath();
      ctx.arc(node.sx, node.sy, node.sr, 0, Math.PI * 2);
      ctx.strokeStyle = isSpot
        ? flame
        : dark
          ? 'rgba(255, 255, 255, 0.24)'
          : 'rgba(17, 17, 19, 0.14)';
      ctx.lineWidth = isSpot ? 1.2 : 0.85;
      ctx.stroke();

      // Show partner label directly underneath when spotlighted
      if (isSpot) {
        ctx.font = '560 12px "Inter Variable", Inter, -apple-system, "PingFang SC", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        ctx.lineJoin = 'round';
        ctx.lineWidth = 3.2;
        ctx.strokeStyle = dark ? 'rgba(14, 15, 17, 0.88)' : 'rgba(255, 255, 255, 0.92)';
        ctx.strokeText(node.partner.displayName, node.sx, node.sy + node.sr + 7);
        ctx.fillStyle = dark ? 'rgba(245, 245, 247, 0.96)' : 'rgba(20, 20, 23, 0.9)';
        ctx.fillText(node.partner.displayName, node.sx, node.sy + node.sr + 7);
      }

      ctx.restore();
    };

    const drawCore = (
      cx: number,
      cy: number,
      orbitR: number,
      now: number,
      dark: boolean,
      flame: string,
    ) => {
      const pulseElapsed = now - lastPulseAt;
      const pulseWave =
        pulseElapsed >= 0 && pulseElapsed < 900 ? Math.sin((pulseElapsed / 900) * Math.PI) : 0;

      // Subtle parallax shift on central logo reacting to 3D tilt
      const logoSize = Math.round(
        clamp(orbitR * 0.38, 66, 98) * (1 + pulseWave * 0.045 + (coreHovered ? 0.05 : 0)),
      );
      lastCoreHitR = logoSize * 0.56;

      // Expanding warm flame shockwave ring when a new partner enters or core is clicked
      if (pulseWave > 0.01) {
        ctx.beginPath();
        ctx.arc(cx, cy, logoSize * 0.56 + pulseWave * (orbitR * 0.22), 0, Math.PI * 2);
        ctx.strokeStyle = flame;
        ctx.globalAlpha = (1 - pulseElapsed / 900) * 0.44;
        ctx.lineWidth = 1.3;
        ctx.stroke();
        ctx.globalAlpha = 1;
      }

      // Warm luminous breathing aura behind Ophel logo (pure radial gradient, 60fps fast)
      const auraR = Math.max(orbitR * 0.59, logoSize * 1.45);
      const grad = ctx.createRadialGradient(cx, cy, logoSize * 0.24, cx, cy, auraR);
      if (dark) {
        grad.addColorStop(0, `rgba(255, 103, 40, ${0.24 + pulseWave * 0.12})`);
        grad.addColorStop(0.45, 'rgba(255, 103, 40, 0.06)');
        grad.addColorStop(1, 'rgba(14, 15, 17, 0)');
      } else {
        grad.addColorStop(0, `rgba(242, 88, 27, ${0.15 + pulseWave * 0.09})`);
        grad.addColorStop(0.5, 'rgba(242, 88, 27, 0.035)');
        grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      }
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, auraR, 0, Math.PI * 2);
      ctx.fill();

      const px = Math.sin(yaw) * 2.8;
      const py = -Math.sin(pitch) * 2.8;

      ctx.beginPath();
      ctx.arc(cx + px, cy + py, logoSize * 0.62, 0, Math.PI * 2);
      ctx.strokeStyle = dark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(17, 17, 19, 0.08)';
      ctx.lineWidth = 0.9;
      ctx.stroke();

      if (logoImg) {
        ctx.save();
        ctx.translate(cx + px, cy + py);
        ctx.beginPath();
        ctx.arc(0, 0, logoSize * 0.5, 0, Math.PI * 2);
        ctx.clip();
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        // Logo spiral arms trail clockwise outward, so counter-clockwise rotation follows the swirl
        if (coreAngle !== 0) ctx.rotate(-coreAngle);
        ctx.drawImage(logoImg, -logoSize * 0.5, -logoSize * 0.5, logoSize, logoSize);
        ctx.restore();
      }
    };

    const hitTest = (clientX: number, clientY: number): number => {
      const rect = canvas.getBoundingClientRect();
      const px = clientX - rect.left;
      const py = clientY - rect.top;
      let hit = -1;
      let bestZ = -99;
      for (let i = 0; i < count; i += 1) {
        const n = nodes[i];
        if (n.visible && Math.hypot(px - n.sx, py - n.sy) <= n.sr + 6 && n.sz > bestZ) {
          bestZ = n.sz;
          hit = i;
        }
      }
      coreHovered = hit < 0 && Math.hypot(px - width * 0.5, py - height * 0.49) <= lastCoreHitR;
      return hit;
    };

    const positionTooltip = (idx: number) => {
      const tip = tipRef.current;
      if (!tip) return;
      if (idx < 0 || isDragging) {
        tip.classList.remove('is-on');
        return;
      }
      const n = nodes[idx];
      const tx = clamp(n.sx - 105, 16, Math.max(16, width - 250));
      const ty = n.sy - n.sr - 62 < 12 ? n.sy + n.sr + 14 : n.sy - n.sr - 62;
      tip.style.transform = `translate3d(${Math.round(tx)}px, ${Math.round(ty)}px, 0)`;
      tip.classList.add('is-on');
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      // Keep canvas focus strictly for keyboard Tab navigation (avoid stray focus rings after mouse drag/click)
      if (e.pointerType === 'mouse') e.preventDefault();
      isDragging = true;
      dragMoved = false;
      lastPx = e.clientX;
      lastPy = e.clientY;
      stage.setPointerCapture?.(e.pointerId);
      stage.classList.add('is-grabbing');
      tipRef.current?.classList.remove('is-on');
    };

    const onPointerMove = (e: PointerEvent) => {
      if (isDragging) {
        const dx = e.clientX - lastPx;
        const dy = e.clientY - lastPy;
        if (Math.hypot(dx, dy) > 2) dragMoved = true;
        lastPx = e.clientX;
        lastPy = e.clientY;
        velYaw = dx * 0.0052;
        velPitch = dy * 0.0042;
        yaw += velYaw;
        pitch = clamp(pitch + velPitch, -0.82, 0.82);
        requestRedraw();
        return;
      }
      const hit = hitTest(e.clientX, e.clientY);
      if (hit !== hoveredIdx) {
        hoveredIdx = hit;
        setHoveredPartner(hit >= 0 ? nodes[hit].partner : null);
        requestRedraw();
      }
      stage.classList.toggle('is-pointer', hoveredIdx >= 0 || coreHovered);
      positionTooltip(hoveredIdx);
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!isDragging) return;
      // Run live hitTest on tap/click so touch devices (without hover pointermove) resolve hits reliably
      const clickedIdx = !dragMoved ? hitTest(e.clientX, e.clientY) : -1;
      const clickedPartner = clickedIdx >= 0 ? nodes[clickedIdx].partner : null;
      const clickedCore = !dragMoved && clickedIdx < 0 && coreHovered;
      isDragging = false;
      stage.releasePointerCapture?.(e.pointerId);
      stage.classList.remove('is-grabbing');
      if (document.activeElement === canvas) {
        canvas.blur();
      }

      if (clickedPartner) {
        // Selecting a partner during auto-replay yields control immediately so the user can inspect
        if (mode === 'play') {
          mode = 'idle';
          playDelayUntil = 0;
          syncHud(progress);
        }
        setSelectedId(clickedPartner.id);
        focusedIdx = clickedIdx;
        lastPulseAt = performance.now();
        // If the clicked avatar currently sits right over the central Ophel logo, gently
        // offset the view so both the spotlighted portrait and logo remain clearly visible
        const clickedNode = nodes[clickedIdx];
        const distFromCore = Math.hypot(
          clickedNode.sx - width * 0.5,
          clickedNode.sy - height * 0.49,
        );
        if (distFromCore < Math.max(lastOrbitR * 0.39, lastCoreHitR + 22)) {
          apiRef.current?.focusPartner(clickedPartner.id);
        } else {
          requestRedraw();
        }
      } else if (clickedCore) {
        // Easter egg: clicking Ophel center logo triggers pulse ripple, swirl turn & lively spin boost
        const now = performance.now();
        lastPulseAt = now;
        triggerCoreSpin(now, 1, 1150);
        velYaw = 0.012;
        pitch = 0.35;
        setSelectedId(null);
        focusedIdx = -1;
        requestRedraw();
      } else if (!dragMoved) {
        setSelectedId(null);
        focusedIdx = -1;
        requestRedraw();
      }
    };

    const onPointerLeave = () => {
      if (isDragging) return;
      hoveredIdx = -1;
      coreHovered = false;
      setHoveredPartner(null);
      stage.classList.remove('is-pointer');
      tipRef.current?.classList.remove('is-on');
      requestRedraw();
    };

    stage.classList.add('is-grab');
    stage.addEventListener('pointerdown', onPointerDown);
    stage.addEventListener('pointermove', onPointerMove);
    stage.addEventListener('pointerup', onPointerUp);
    stage.addEventListener('pointercancel', onPointerUp);
    stage.addEventListener('pointerleave', onPointerLeave);

    // Auto-replay evolution on normal page entry; jump directly to completed state for
    // #partner-id deep links or prefers-reduced-motion
    const rawHash = window.location.hash.replace(/^#/, '').trim();
    let decodedHash = rawHash;
    try {
      decodedHash = decodeURIComponent(rawHash);
    } catch {
      // keep raw
    }
    const hasPartnerDeepLink =
      Boolean(decodedHash) &&
      partners.some(
        (p) =>
          p.id.toLowerCase() === decodedHash.toLowerCase() ||
          p.login?.toLowerCase() === decodedHash.toLowerCase(),
      );

    if (!reducedMotion && !hasPartnerDeepLink) {
      startReplay(260);
    } else {
      seekProgress(progress, true);
    }

    let rafId = 0;
    let isInView = true;
    let prevNow = 0;

    const renderFrame = (now: number, continuous: boolean) => {
      if (!prevNow) prevNow = now;
      const dt = Math.min(50, Math.max(0, now - prevNow));
      prevNow = now;

      // Advance continuous timeline animation smoothly at 60fps
      if (mode === 'play') {
        if (now >= playDelayUntil) {
          const prevSlot = clamp(Math.round(progress * maxSlot), 0, maxSlot);
          progress = Math.min(targetProgress, progress + dt / REPLAY_DURATION_MS);
          updatePlayheadDom(progress);
          let dirty = clamp(Math.round(progress * maxSlot), 0, maxSlot) !== prevSlot;

          while (eventCursor < events.length && events[eventCursor].t <= progress + 0.0001) {
            const ev = events[eventCursor++];
            dirty = true;
            const wasHidden = activeWeight[ev.partnerIdx] === 0;
            activeWeight[ev.partnerIdx] += ev.weight;
            if (wasHidden) {
              appearAt[ev.partnerIdx] = now;
              lastPulseAt = now;
              // Radial ignition beam from center core to the newly arrived partner
              arcFlashes.push({ a: ev.partnerIdx, b: -1, at: now });
              // Curved warm arc linking to an already-active peer
              if (eventCursor > 1) {
                const prevEv = events[Math.max(0, eventCursor - 2)];
                if (prevEv && prevEv.partnerIdx !== ev.partnerIdx) {
                  arcFlashes.push({ a: ev.partnerIdx, b: prevEv.partnerIdx, at: now });
                }
              }
              while (arcFlashes.length > 26) arcFlashes.shift();
            } else {
              const neighbor = events[Math.max(0, eventCursor - 3)];
              if (neighbor && neighbor.partnerIdx !== ev.partnerIdx) {
                arcFlashes.push({ a: ev.partnerIdx, b: neighbor.partnerIdx, at: now });
                while (arcFlashes.length > 26) arcFlashes.shift();
              }
            }
          }
          if (progress >= targetProgress) {
            mode = 'idle';
            lastPulseAt = now;
            dirty = true;
          }
          if (dirty) syncHud(progress);
        }
      } else if (mode === 'tween') {
        const k = clamp((now - tweenStart) / 620, 0, 1);
        progress = lerp(tweenFrom, tweenToVal, easeOutCubic(k));
        if (k >= 1) mode = 'idle';
        seekProgress(progress, true);
      }

      // Central Ophel swirl logo: still at rest, gently rotates during replay & on click,
      // and always settles cleanly back upright (0 rad)
      if (!reducedMotion) {
        if (mode === 'play') {
          coreSpinDuration = 0;
          coreAngle += dt * 0.00093;
          wasReplaying = true;
        } else {
          if (wasReplaying) {
            wasReplaying = false;
            triggerCoreSpin(now, 0, 760);
          }
          if (coreSpinDuration > 0) {
            const k = clamp((now - coreSpinStart) / coreSpinDuration, 0, 1);
            coreAngle = lerp(coreSpinFrom, coreSpinTo, easeOutCubic(k));
            if (k >= 1) {
              coreAngle = 0;
              coreSpinDuration = 0;
            }
          }
        }
      }

      // Smooth inertial rotation
      if (!isDragging && !reducedMotion) {
        const targetSpeed =
          hoveredIdx >= 0 || focusedIdx >= 0 || selectedIdRef.current
            ? 0.00022
            : mode === 'play'
              ? 0.0042
              : 0.0017;
        velYaw = lerp(velYaw, targetSpeed, 0.045);
        velPitch = lerp(velPitch, 0, 0.08);
        yaw += (dt / 16.6) * velYaw;
        pitch = clamp(pitch + (dt / 16.6) * velPitch, -0.82, 0.82);
      }

      const dark = isDarkTheme;
      const flame = dark ? '#ff6728' : '#f2581b';
      const ringPrimary = dark ? 'rgba(255, 255, 255, 0.19)' : 'rgba(17, 17, 19, 0.15)';
      const ringSecondary = dark ? 'rgba(255, 255, 255, 0.11)' : 'rgba(17, 17, 19, 0.095)';

      // Galaxy subtly breathes from 0.82x -> 1.0x as evolution unfolds
      const orbitR =
        Math.min(width * 0.37, height * 0.425, 272) * lerp(0.82, 1, easeOutCubic(progress));
      lastOrbitR = orbitR;
      const sizeScale = clamp(orbitR / 215, 0.74, 1.05);
      const cx = width * 0.5;
      const cy = height * 0.49;
      const fov = 820;

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, width, height);

      const selectedIdx = selectedIdRef.current
        ? partners.findIndex((p) => p.id === selectedIdRef.current)
        : -1;
      const spotlightIdx =
        hoveredIdx >= 0 ? hoveredIdx : selectedIdx >= 0 ? selectedIdx : focusedIdx;

      const backNodes: OrbitNodeState[] = [];
      const frontNodes: OrbitNodeState[] = [];

      for (let i = 0; i < count; i += 1) {
        const n = nodes[i];
        const w = activeWeight[i];
        if (w <= 0) {
          n.visible = false;
          continue;
        }
        const pt = project(n.bx, n.by, n.bz, orbitR, fov);
        const appearAge = now - appearAt[i];
        const pop = appearAge >= 520 ? 1 : easeOutBack(appearAge / 520);
        const baseR = (10.5 + Math.min(9.5, Math.sqrt(w) * 2.15)) * sizeScale;
        n.sx = pt.x;
        n.sy = pt.y;
        n.sz = pt.z;
        n.depth = (pt.z + 1.15) / 2.3;
        n.sr = Math.max(3, baseR * pt.scale * pop);
        n.visible = true;
        if (pt.z < 0) backNodes.push(n);
        else frontNodes.push(n);
      }

      backNodes.sort((a, b) => a.sz - b.sz);
      frontNodes.sort((a, b) => a.sz - b.sz);

      // Keep hover tooltip smoothly locked onto moving hovered node
      if (hoveredIdx >= 0 && !isDragging) {
        positionTooltip(hoveredIdx);
      }

      // 1. Back orbital rings (3 intersecting 3D great circles)
      drawRingHalf(orbitR * 1.11, fov, 0.04, 0, 0.9, ringPrimary, false, true);
      drawRingHalf(orbitR * 0.99, fov, 0.56, 0.35, 0.68, ringSecondary, true, true);
      drawRingHalf(orbitR * 0.99, fov, -0.52, -0.31, 0.68, ringSecondary, true, true);

      // 2. Back hemisphere nodes
      for (let i = 0; i < backNodes.length; i += 1) {
        drawAvatarNode(backNodes[i], now, dark, flame, spotlightIdx);
      }

      // 3. Transient warm-flame ignition rays & curved quadratic Bezier arcs during evolution replay
      for (let i = arcFlashes.length - 1; i >= 0; i -= 1) {
        const fl = arcFlashes[i];
        const age = now - fl.at;
        const maxAge = fl.b < 0 ? 780 : 1400;
        if (age > maxAge) {
          arcFlashes.splice(i, 1);
          continue;
        }
        const a = nodes[fl.a];
        if (!a?.visible) continue;
        if (fl.b < 0) {
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo(a.sx, a.sy);
          ctx.strokeStyle = flame;
          ctx.globalAlpha = (1 - age / maxAge) * 0.42;
          ctx.lineWidth = 1.05;
          ctx.stroke();
          ctx.globalAlpha = 1;
        } else {
          const b = nodes[fl.b];
          if (b?.visible) {
            ctx.beginPath();
            ctx.moveTo(a.sx, a.sy);
            ctx.quadraticCurveTo(cx, cy, b.sx, b.sy);
            ctx.strokeStyle = flame;
            ctx.globalAlpha = (1 - age / maxAge) * 0.34;
            ctx.lineWidth = 0.95;
            ctx.stroke();
            ctx.globalAlpha = 1;
          }
        }
      }

      // 4. Spotlight connection web: center ray + up to 5 curved flame arcs to peers in same group
      if (spotlightIdx >= 0 && nodes[spotlightIdx]?.visible) {
        const spot = nodes[spotlightIdx];
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(spot.sx, spot.sy);
        ctx.strokeStyle = flame;
        ctx.globalAlpha = 0.58;
        ctx.lineWidth = 1.15;
        ctx.stroke();

        let linked = 0;
        for (let i = 0; i < count && linked < 5; i += 1) {
          const peer = nodes[i];
          if (peer.visible && peer.idx !== spot.idx && peer.partner.group === spot.partner.group) {
            linked += 1;
            ctx.beginPath();
            ctx.moveTo(spot.sx, spot.sy);
            ctx.quadraticCurveTo(cx, cy, peer.sx, peer.sy);
            ctx.strokeStyle = flame;
            ctx.globalAlpha = 0.34;
            ctx.lineWidth = 0.9;
            ctx.stroke();
          }
        }
        ctx.globalAlpha = 1;
      }

      // 5. Central glowing Ophel nebula core
      drawCore(cx, cy, orbitR, now, dark, flame);

      // 6. Front orbital rings
      drawRingHalf(orbitR * 1.11, fov, 0.04, 0, 0.95, ringPrimary, false, false);
      drawRingHalf(orbitR * 0.99, fov, 0.56, 0.35, 0.68, ringSecondary, true, false);
      drawRingHalf(orbitR * 0.99, fov, -0.52, -0.31, 0.68, ringSecondary, true, false);

      // 7. Live warm-flame comet streak gliding along the equatorial orbit (tapered tail + glowing head)
      if (!reducedMotion) {
        const headAngle = now * 0.0014;
        const cometPts: Array<{ x: number; y: number; z: number }> = [];
        for (let step = 0; step <= 24; step += 1) {
          const a = headAngle - step * 0.032;
          cometPts.push(project(Math.cos(a), 0, Math.sin(a), orbitR * 1.11, fov));
        }
        ctx.strokeStyle = flame;
        ctx.lineCap = 'round';
        // Faint rear tail
        ctx.beginPath();
        let pen = false;
        for (let s = 10; s < cometPts.length; s += 1) {
          const pt = cometPts[s];
          if (pt.z >= -0.15) {
            if (pen) ctx.lineTo(pt.x, pt.y);
            else {
              ctx.moveTo(pt.x, pt.y);
              pen = true;
            }
          } else {
            pen = false;
          }
        }
        ctx.globalAlpha = 0.34;
        ctx.lineWidth = 1.25;
        ctx.stroke();

        // Bright leading streak
        ctx.beginPath();
        pen = false;
        for (let s = 0; s <= 11; s += 1) {
          const pt = cometPts[s];
          if (pt.z >= -0.15) {
            if (pen) ctx.lineTo(pt.x, pt.y);
            else {
              ctx.moveTo(pt.x, pt.y);
              pen = true;
            }
          } else {
            pen = false;
          }
        }
        ctx.globalAlpha = 0.86;
        ctx.lineWidth = 1.85;
        ctx.stroke();

        // Glowing comet head dot
        const headPt = cometPts[0];
        if (headPt && headPt.z >= -0.15) {
          ctx.beginPath();
          ctx.arc(headPt.x, headPt.y, 2.3, 0, Math.PI * 2);
          ctx.fillStyle = flame;
          ctx.globalAlpha = 0.95;
          ctx.fill();
        }

        // Restrained slender warm-flame micro-comets gliding along the two tilted dashed rings
        const drawTiltedMicroComet = (
          radius: number,
          tiltZ: number,
          tiltX: number,
          speed: number,
          phase: number,
          steps: number,
          stepRad: number,
          tailAlpha: number,
          leadAlpha: number,
          headAlpha: number,
          tailWidth: number,
          leadWidth: number,
          headRadius: number,
        ) => {
          const dir = speed >= 0 ? 1 : -1;
          const angle0 = now * speed + phase;
          const cosTX = Math.cos(tiltX);
          const sinTX = Math.sin(tiltX);
          const cosTZ = Math.cos(tiltZ);
          const sinTZ = Math.sin(tiltZ);
          const pts: Array<{ x: number; y: number; z: number }> = [];
          for (let step = 0; step <= steps; step += 1) {
            const a = angle0 - dir * step * stepRad;
            const cx0 = Math.cos(a);
            const cz0 = Math.sin(a);
            const cy1 = -cz0 * sinTX;
            const cz1 = cz0 * cosTX;
            const cx2 = cx0 * cosTZ - cy1 * sinTZ;
            const cy2 = cx0 * sinTZ + cy1 * cosTZ;
            pts.push(project(cx2, cy2, cz1, radius, fov));
          }

          const split = Math.floor(steps * 0.45);
          ctx.strokeStyle = flame;
          ctx.lineCap = 'round';

          // Subtle trailing tail
          ctx.beginPath();
          let drawing = false;
          for (let s = split; s < pts.length; s += 1) {
            const pt = pts[s];
            if (pt.z >= -0.15) {
              if (drawing) ctx.lineTo(pt.x, pt.y);
              else {
                ctx.moveTo(pt.x, pt.y);
                drawing = true;
              }
            } else {
              drawing = false;
            }
          }
          ctx.globalAlpha = tailAlpha;
          ctx.lineWidth = tailWidth;
          ctx.stroke();

          // Slender leading glow
          ctx.beginPath();
          drawing = false;
          for (let s = 0; s <= split; s += 1) {
            const pt = pts[s];
            if (pt.z >= -0.15) {
              if (drawing) ctx.lineTo(pt.x, pt.y);
              else {
                ctx.moveTo(pt.x, pt.y);
                drawing = true;
              }
            } else {
              drawing = false;
            }
          }
          ctx.globalAlpha = leadAlpha;
          ctx.lineWidth = leadWidth;
          ctx.stroke();

          // Soft micro comet head
          const tip = pts[0];
          if (tip && tip.z >= -0.15) {
            ctx.beginPath();
            ctx.arc(tip.x, tip.y, headRadius, 0, Math.PI * 2);
            ctx.fillStyle = flame;
            ctx.globalAlpha = headAlpha;
            ctx.fill();
          }
        };

        drawTiltedMicroComet(
          orbitR * 0.99,
          0.56,
          0.35,
          0.00086,
          1.9,
          18,
          0.026,
          0.14,
          0.36,
          0.52,
          0.7,
          1.05,
          1.45,
        );
        drawTiltedMicroComet(
          orbitR * 0.99,
          -0.52,
          -0.31,
          -0.00068,
          4.3,
          16,
          0.025,
          0.12,
          0.32,
          0.46,
          0.65,
          1.0,
          1.35,
        );

        ctx.globalAlpha = 1;
      }

      // 8. Front hemisphere nodes
      for (let i = 0; i < frontNodes.length; i += 1) {
        drawAvatarNode(frontNodes[i], now, dark, flame, spotlightIdx);
      }

      ctx.restore();
      if (continuous && isInView && !document.hidden && !reducedMotion) {
        rafId = window.requestAnimationFrame(loop);
      } else {
        rafId = 0;
      }
    };

    const loop = (now: number) => renderFrame(now, true);

    const stopLoop = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const ensureLoop = () => {
      if (reducedMotion) {
        if (!rafId) {
          prevNow = 0;
          rafId = window.requestAnimationFrame((now) => renderFrame(now, false));
        }
        return;
      }
      if (isInView && !document.hidden && !rafId) {
        prevNow = 0;
        rafId = window.requestAnimationFrame(loop);
      }
    };

    requestRedraw = ensureLoop;

    const io =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              const visible = entries.some((entry) => entry.isIntersecting);
              if (visible === isInView) return;
              isInView = visible;
              if (visible) ensureLoop();
              else stopLoop();
            },
            { threshold: 0.01 },
          )
        : null;
    io?.observe(stage);

    const onVisibilityChange = () => {
      if (document.hidden) stopLoop();
      else ensureLoop();
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    ensureLoop();

    return () => {
      stopLoop();
      io?.disconnect();
      document.removeEventListener('visibilitychange', onVisibilityChange);
      if (focusClearTimer) window.clearTimeout(focusClearTimer);
      ro.disconnect();
      themeObs.disconnect();
      stage.removeEventListener('pointerdown', onPointerDown);
      stage.removeEventListener('pointermove', onPointerMove);
      stage.removeEventListener('pointerup', onPointerUp);
      stage.removeEventListener('pointercancel', onPointerUp);
      stage.removeEventListener('pointerleave', onPointerLeave);
    };
  }, [partners, releases, slots, epochs, events, meta, maxSlot]);

  // Scrubber pointer & keyboard controls
  const pointerToSlot = (clientX: number) => {
    const el = scrubberRef.current;
    if (!el) return { ratio: 1, idx: maxSlot };
    const rect = el.getBoundingClientRect();
    const ratio = clamp((clientX - rect.left) / Math.max(1, rect.width), 0, 1);
    return { ratio, idx: clamp(Math.round(ratio * maxSlot), 0, maxSlot) };
  };

  const handleScrubDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    scrubbingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    const { ratio, idx } = pointerToSlot(e.clientX);
    setHoverSlotIdx(idx);
    apiRef.current?.scrubTo(ratio);
  };

  const handleScrubMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const { ratio, idx } = pointerToSlot(e.clientX);
    setHoverSlotIdx(idx);
    if (scrubbingRef.current) {
      apiRef.current?.scrubTo(ratio);
    }
  };

  const handleScrubUp = () => {
    scrubbingRef.current = false;
  };

  const handleScrubLeave = () => {
    if (!scrubbingRef.current) setHoverSlotIdx(null);
  };

  const handleScrubKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const step = 1 / Math.max(1, maxSlot);
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      apiRef.current?.scrubTo(hud.progress - step);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      apiRef.current?.scrubTo(hud.progress + step);
    } else if (e.key === 'Home') {
      e.preventDefault();
      apiRef.current?.scrubTo(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      apiRef.current?.scrubTo(1);
    } else if (e.key === ' ') {
      e.preventDefault();
      apiRef.current?.togglePlay();
    }
  };

  const stepSelectedPartner = (delta: 1 | -1) => {
    const activeList = partners.filter((p) => p.joinedT <= hud.progress + 0.0001);
    if (activeList.length === 0) return;
    const cur = selectedId ? activeList.findIndex((p) => p.id === selectedId) : -1;
    const nextIdx =
      cur < 0
        ? delta > 0
          ? 0
          : activeList.length - 1
        : (cur + delta + activeList.length) % activeList.length;
    const next = activeList[nextIdx];
    setSelectedId(next.id);
    apiRef.current?.focusPartner(next.id);
  };

  const handleCopyPartnerLink = async (partner: OrbitPartner) => {
    try {
      const basePath = isZh ? '/zh/thanks/' : '/thanks/';
      const shareUrl = `${window.location.origin}${basePath}#${encodeURIComponent(partner.id)}`;
      await navigator.clipboard.writeText(shareUrl);
      setCopiedId(partner.id);
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Clipboard unavailable
    }
  };

  const activeSlot = slots[hud.slot] ?? slots[maxSlot];
  const hoveredSlot = hoverSlotIdx === null ? null : slots[hoverSlotIdx];
  const playheadPct = ((hud.progress * maxSlot + 0.5) / slotCount) * 100;

  const formatSlotReleases = (slot: typeof activeSlot) => {
    if (!slot || slot.releases.length === 0) return slot?.latestTag ?? meta.latestVersion;
    if (slot.releases.length === 1) return slot.releases[0].tag;
    return `${slot.releases[0].tag} – ${slot.releases[slot.releases.length - 1].tag}`;
  };

  const activeEpoch = epochs[hud.epochIdx];
  const replayLabel = hud.replaying
    ? isZh
      ? '暂停演进'
      : 'Pause'
    : hud.progress < 0.995
      ? isZh
        ? '继续演进'
        : 'Resume'
      : isZh
        ? `重演 ${meta.firstVersion} → ${meta.latestVersion}`
        : `Replay ${meta.firstVersion} → ${meta.latestVersion}`;

  const changelogHref = isZh ? '/zh/changelog/' : '/changelog/';
  const sponsorHref = isZh ? '/zh/sponsor/' : '/sponsor/';
  const activeIsV1 = activeSlot?.releases.some((r) => r.tag === meta.firstVersion) ?? false;

  return (
    <section className="th-band" aria-labelledby={headingId}>
      {/* Top Header Row: Left Title & Subtitle, Right Live Counters */}
      <div className="op-wrap th-top">
        <div>
          <h1 id={headingId} className="th-h1">
            {isZh ? '由社区共同塑造' : 'Shaped by our community'}
          </h1>
          <p className="th-sub">
            {isZh
              ? `从最初的 ${meta.predecessorTag} 油猴脚本到今天的 Ophel，每一位代码贡献者与赞助支持者共同造就了它。拖拽画布可 3D 旋转，点击任意头像查看信息。`
              : `From the original ${meta.predecessorTag} userscript to Ophel today, every contributor and sponsor has helped shape it. Drag to rotate in 3D, or click any portrait to view details.`}
          </p>
        </div>

        <div className="th-nums" aria-live="polite">
          <div className="th-num">
            <b className="tabular-nums">{hud.partners}</b>
            <span>{isZh ? '贡献与支持' : 'Credits'}</span>
          </div>
          <div className="th-num">
            <b className="tabular-nums">{hud.changes}</b>
            <span>{isZh ? '迭代记录' : 'Changes'}</span>
          </div>
          <div className="th-num">
            <b className="tabular-nums">{hud.releases}</b>
            <span>{isZh ? '正式版本' : 'Releases'}</span>
          </div>
        </div>
      </div>

      {/* Independent Full-Width 60fps 3D Orbital Canvas Stage + Responsive Profile Card Wrapper */}
      <div className="th-stage-wrap">
        <div className="th-stage" ref={stageRef}>
          <canvas
            ref={canvasRef}
            className="th-canvas"
            tabIndex={0}
            role="application"
            aria-label={
              isZh
                ? `交互式 3D 星环，展示 Ophel Atlas 从 ${meta.firstVersion} 到 ${meta.latestVersion} 的 ${meta.totalPartners} 位贡献者与支持者。按左右方向键可切换伙伴。`
                : `Interactive 3D orbit showing ${meta.totalPartners} Ophel Atlas contributors and sponsors from ${meta.firstVersion} to ${meta.latestVersion}. Use Left and Right arrow keys to browse partners.`
            }
            onKeyDown={(e) => {
              if (e.key === 'ArrowRight' || e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                stepSelectedPartner(1);
              } else if (e.key === 'ArrowLeft') {
                e.preventDefault();
                stepSelectedPartner(-1);
              } else if (e.key === 'Escape' && selectedId) {
                e.preventDefault();
                setSelectedId(null);
              }
            }}
          />

          {/* Zero-Reflow Hover Pill Tooltip (positioned via DOM ref inside rAF) */}
          <div className="th-tip" ref={tipRef} aria-hidden={!hoveredPartner}>
            {hoveredPartner ? (
              <>
                <ProfileAvatar key={hoveredPartner.id} partner={hoveredPartner} size={32} />
                <div className="th-tip-txt">
                  <span className="th-tip-name">
                    {hoveredPartner.login ? `@${hoveredPartner.login}` : hoveredPartner.displayName}
                  </span>
                  <span className="th-tip-meta">
                    {getPartnerBadges(hoveredPartner, locale)
                      .map((b) => b.label)
                      .slice(0, 2)
                      .join(' · ')}{' '}
                    · {hoveredPartner.joinedVersion}
                  </span>
                </div>
              </>
            ) : null}
          </div>
        </div>

        {/* Non-Modal Floating Partner Profile Card (flows below canvas on mobile without eclipsing orbit) */}
        {selectedPartner ? (
          <aside
            className="th-card"
            role="region"
            aria-label={
              isZh
                ? `${selectedPartner.displayName} 的鸣谢信息`
                : `${selectedPartner.displayName} credit details`
            }
          >
            <div className="th-card-head">
              <ProfileAvatar key={selectedPartner.id} partner={selectedPartner} size={44} />
              <div className="min-w-0 flex-1">
                <div className="th-card-name">{selectedPartner.displayName}</div>
                {selectedPartner.login &&
                selectedPartner.login.toLowerCase() !==
                  selectedPartner.displayName.toLowerCase() ? (
                  <div className="th-card-login">@{selectedPartner.login}</div>
                ) : selectedPartner.sponsorSource ? (
                  <div className="th-card-channel">
                    {SOURCE_LABELS[locale][selectedPartner.sponsorSource]}
                  </div>
                ) : null}
              </div>
              <div className="th-card-nav">
                <button
                  type="button"
                  className="th-card-icon-btn"
                  onClick={() => stepSelectedPartner(-1)}
                  aria-label={isZh ? '上一位' : 'Previous'}
                  title={isZh ? '上一位' : 'Previous'}
                >
                  <ChevronLeft size={15} strokeWidth={2} />
                </button>
                <button
                  type="button"
                  className="th-card-icon-btn"
                  onClick={() => stepSelectedPartner(1)}
                  aria-label={isZh ? '下一位' : 'Next'}
                  title={isZh ? '下一位' : 'Next'}
                >
                  <ChevronRight size={15} strokeWidth={2} />
                </button>
                <button
                  type="button"
                  className="th-card-icon-btn"
                  onClick={() => setSelectedId(null)}
                  aria-label={isZh ? '关闭卡片' : 'Close card'}
                >
                  <X size={15} strokeWidth={2} />
                </button>
              </div>
            </div>

            <div className="th-card-badges">
              {getPartnerBadges(selectedPartner, locale).map((badge) => (
                <span
                  key={badge.label}
                  className={`th-card-badge${badge.isFlame ? ' is-flame' : ''}`}
                >
                  {badge.label}
                </span>
              ))}
            </div>

            <div className="th-card-facts">
              <div className="th-card-fact">
                <span>{isZh ? '首次加入' : 'Joined'}</span>
                <button
                  type="button"
                  className="th-card-ver-btn"
                  onClick={() => apiRef.current?.tweenTo(selectedPartner.joinedT)}
                  title={isZh ? '跳转到该版本演进节点' : 'Jump timeline to this release'}
                >
                  {selectedPartner.joinedVersion}
                </button>
              </div>
              <div className="th-card-fact">
                <span>{isZh ? '日期' : 'Date'}</span>
                <span className="font-mono tabular-nums text-[color:var(--title)]">
                  {selectedPartner.joinedDate}
                </span>
              </div>
              {selectedPartner.changelogMentions > 0 ? (
                <div className="th-card-fact">
                  <span>{isZh ? '日志致谢' : 'Changelog'}</span>
                  <span className="font-mono tabular-nums text-[color:var(--title)]">
                    {isZh
                      ? `${selectedPartner.changelogMentions} 个版本`
                      : `${selectedPartner.changelogMentions} ${selectedPartner.changelogMentions === 1 ? 'release' : 'releases'}`}
                  </span>
                </div>
              ) : null}
            </div>

            <div className="th-card-actions">
              {selectedPartner.url ? (
                <a
                  href={selectedPartner.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="th-card-btn th-card-btn--primary"
                >
                  <span>GitHub</span>
                  <ArrowUpRight size={13.5} strokeWidth={2} />
                </a>
              ) : null}

              <button
                type="button"
                className="th-card-btn"
                onClick={() => handleCopyPartnerLink(selectedPartner)}
                title={
                  isZh
                    ? '复制指向这位伙伴档案卡的直达链接'
                    : "Copy a direct link to this partner's profile card"
                }
                aria-live="polite"
              >
                {copiedId === selectedPartner.id ? (
                  <>
                    <Check
                      size={13.5}
                      strokeWidth={2.2}
                      className="text-[color:var(--th-flame-text)]"
                    />
                    <span className="text-[color:var(--th-flame-text)]">
                      {isZh ? '已复制' : 'Copied'}
                    </span>
                  </>
                ) : (
                  <>
                    <Copy size={13.5} strokeWidth={1.9} />
                    <span>{isZh ? '复制链接' : 'Copy link'}</span>
                  </>
                )}
              </button>
            </div>
          </aside>
        ) : null}
      </div>

      {/* Bottom Evolution Chronology Bar (cleanly below canvas — zero backdrop-filter stall) */}
      <div className="th-bar">
        <div className="op-wrap th-bar-in">
          <div className="th-bar-meta">
            <div className="th-readout" aria-live="polite">
              <code>{hud.tag}</code>
              {hud.date ? <span className="th-readout-date">{hud.date}</span> : null}
              {activeEpoch ? <b>{EPOCH_LABELS[locale][activeEpoch.key]}</b> : null}
              {activeSlot?.kind === 'predecessor' ? (
                <a
                  href={GEMINI_HELPER_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="th-readout-pill th-readout-link is-release"
                >
                  <span>{isZh ? '油猴脚本 · GitHub' : 'Userscript · GitHub'}</span>
                  <ArrowUpRight size={12} strokeWidth={2} aria-hidden="true" />
                </a>
              ) : activeSlot?.kind === 'bridge' ? (
                <span className="th-readout-pill">
                  {isZh ? '重构为扩展 + 油猴双形态' : 'Rebuilding as extension + userscript'}
                </span>
              ) : activeSlot ? (
                <span
                  className={`th-readout-pill${activeSlot.releases.length > 0 ? ' is-release' : ''}`}
                >
                  {activeIsV1
                    ? isZh
                      ? '扩展 + 油猴双形态'
                      : 'Extension + Userscript'
                    : activeSlot.releases.length > 1
                      ? isZh
                        ? `${activeSlot.releases.length} 个版本`
                        : `${activeSlot.releases.length} releases`
                      : activeSlot.releases.length === 1
                        ? isZh
                          ? '正式发版'
                          : 'Release'
                        : isZh
                          ? '持续打磨'
                          : 'Activity'}
                  {activeSlot.weight > 0
                    ? isZh
                      ? ` · +${activeSlot.weight} 项`
                      : ` · +${activeSlot.weight}`
                    : ''}
                </span>
              ) : null}
            </div>

            <div className="th-bar-right">
              <div className="th-legend" aria-hidden="true">
                <span>
                  <i className="th-legend-bar is-reached" />
                  {isZh ? '已展示' : 'Shown'}
                </span>
                <span>
                  <i className="th-legend-bar is-unreached" />
                  {isZh ? '未展示' : 'Upcoming'}
                </span>
                <span>
                  <i className="th-legend-dot" />
                  {isZh ? '发版节点' : 'Release'}
                </span>
              </div>

              <div className="th-actions">
                <span className="th-drag-hint">
                  {isZh ? '拖拽星体旋转' : 'Drag orbit to rotate'}
                </span>
                <button
                  type="button"
                  id="th-replay-btn"
                  className={`th-ghost${hud.replaying ? ' is-on' : ''}`}
                  onClick={() => apiRef.current?.togglePlay()}
                >
                  {hud.replaying ? (
                    <Pause size={13.5} strokeWidth={2} aria-hidden="true" />
                  ) : hud.progress < 0.995 ? (
                    <Play size={13.5} strokeWidth={2} aria-hidden="true" />
                  ) : (
                    <RotateCcw size={13.5} strokeWidth={2} aria-hidden="true" />
                  )}
                  <span>{replayLabel}</span>
                </button>
              </div>
            </div>
          </div>

          <div className="th-scrub">
            {hoveredSlot ? (
              <div
                className="th-scrub-tip is-on"
                style={{ left: `${clamp(((hoveredSlot.index + 0.5) / slotCount) * 100, 10, 90)}%` }}
                aria-hidden="true"
              >
                {hoveredSlot.kind === 'predecessor' ? (
                  <>
                    <b>{meta.predecessorTag}</b>
                    <span>
                      {' · '}
                      {meta.predecessorDate}
                      {isZh ? ' · 前身油猴脚本' : ' · Original userscript'}
                    </span>
                  </>
                ) : hoveredSlot.kind === 'bridge' ? (
                  <>
                    <b>
                      {meta.predecessorTag} → {meta.firstVersion}
                    </b>
                    <span>{isZh ? ' · 重构孵化期' : ' · Rebuild phase'}</span>
                  </>
                ) : (
                  <>
                    <b>{formatSlotReleases(hoveredSlot)}</b>
                    <span>
                      {hoveredSlot.latestDate ? ` · ${hoveredSlot.latestDate}` : ''}
                      {hoveredSlot.releases.some((r) => r.tag === meta.firstVersion)
                        ? isZh
                          ? ' · 扩展 + 油猴双形态'
                          : ' · Extension + Userscript'
                        : hoveredSlot.weight > 0
                          ? isZh
                            ? ` · +${hoveredSlot.weight} 项`
                            : ` · +${hoveredSlot.weight}`
                          : ''}
                    </span>
                  </>
                )}
              </div>
            ) : null}

            <div
              ref={scrubberRef}
              className="th-histo"
              role="slider"
              tabIndex={0}
              aria-label={isZh ? '版本演进柱状进度条' : 'Release evolution timeline scrubber'}
              aria-valuemin={0}
              aria-valuemax={releases.length}
              aria-valuenow={hud.releases}
              aria-valuetext={hud.date ? `${hud.tag} ${hud.date}` : hud.tag}
              onPointerDown={handleScrubDown}
              onPointerMove={handleScrubMove}
              onPointerUp={handleScrubUp}
              onPointerCancel={handleScrubUp}
              onPointerLeave={handleScrubLeave}
              onKeyDown={handleScrubKeyDown}
            >
              <div className="th-histo-bars" aria-hidden="true">
                {slots.map((slot) => {
                  const isReached = slot.index <= hud.slot;
                  const isHead = slot.index === hud.slot;
                  const isHover = hoverSlotIdx === slot.index;
                  const isBridge = slot.kind === 'bridge';
                  return (
                    <span
                      key={slot.index}
                      className={`th-histo-bar${isBridge ? ' is-bridge' : ''}${isReached ? ' is-reached' : ''}${isHead ? ' is-head' : ''}${isHover ? ' is-hover' : ''}`}
                      style={{ height: `${slot.barHeightPct}%` }}
                    />
                  );
                })}
              </div>

              <span
                ref={playheadRef}
                className="th-playhead"
                style={{ left: `${playheadPct}%` }}
                aria-hidden="true"
              />
            </div>

            <div className="th-rail">
              <div className="th-rail-track" aria-hidden="true">
                <div
                  ref={railFillRef}
                  className="th-rail-fill"
                  style={{ width: `${playheadPct}%` }}
                />
              </div>

              {releaseSlots.map((slot) => {
                const leftPct = ((slot.index + 0.5) / slotCount) * 100;
                const isReached = slot.index <= hud.slot;
                const isCurrent = slot.index === hud.slot;
                return (
                  <button
                    key={slot.index}
                    type="button"
                    tabIndex={-1}
                    className={`th-rel-node${isReached ? ' is-reached' : ''}${slot.isMajor ? ' is-major' : ''}${isCurrent ? ' is-current' : ''}`}
                    style={{ left: `${leftPct}%` }}
                    aria-label={
                      slot.kind === 'predecessor'
                        ? `${meta.predecessorTag} (${meta.predecessorDate})`
                        : slot.latestDate
                          ? `${formatSlotReleases(slot)} (${slot.latestDate})`
                          : formatSlotReleases(slot)
                    }
                    onClick={() => apiRef.current?.tweenTo(slot.t)}
                  />
                );
              })}
            </div>

            <div className="th-ruler">
              {visibleEpochMarks.map((ep, idx) => {
                const isFirst = idx === 0;
                const isAfterOrigin = ep.key === 'rebuilt';
                const isMinorMark = ep.key === 'growth';
                const isLast = idx === visibleEpochMarks.length - 1;
                const isNearEnd = ep.key === 'refine';
                const isActive = hud.epochIdx === epochs.findIndex((x) => x.key === ep.key);
                return (
                  <button
                    key={ep.key}
                    type="button"
                    className={`th-mark${isFirst ? ' is-first' : ''}${isAfterOrigin ? ' is-after-origin' : ''}${isMinorMark ? ' is-minor' : ''}${isLast ? ' is-last' : ''}${isNearEnd ? ' is-near-end' : ''}${isActive ? ' is-active' : ''}`}
                    style={{
                      left: isAfterOrigin ? `max(${ep.leftPct}%, 52px)` : `${ep.leftPct}%`,
                    }}
                    title={
                      isFirst
                        ? `${meta.predecessorTag} (${meta.predecessorDate})`
                        : `${ep.tag} ${EPOCH_LABELS[locale][ep.key]}`
                    }
                    onClick={() => apiRef.current?.tweenTo(ep.t)}
                  >
                    {isFirst ? (
                      <code className="th-mark-origin">{EPOCH_LABELS[locale][ep.key]}</code>
                    ) : (
                      <>
                        <code>{ep.tag}</code>
                        {!isLast ? <span>{EPOCH_LABELS[locale][ep.key]}</span> : null}
                      </>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="th-bar-foot">
            <span className="th-foot-note">
              {isZh ? (
                <>
                  <span>始于 {meta.predecessorDate}</span>
                  <a
                    href={GEMINI_HELPER_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="th-foot-link th-foot-origin"
                  >
                    <code>{meta.predecessorTag}</code>
                    <ArrowUpRight size={12} strokeWidth={2} />
                  </a>
                  <span aria-hidden="true">·</span>
                  <span>
                    收录 {meta.contributorCount} 位核心贡献者与 {meta.sponsorCount} 位赞助伙伴
                  </span>
                </>
              ) : (
                <>
                  <span>Born from</span>
                  <a
                    href={GEMINI_HELPER_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="th-foot-link th-foot-origin"
                  >
                    <code>{meta.predecessorTag}</code>
                    <ArrowUpRight size={12} strokeWidth={2} />
                  </a>
                  <span>({meta.predecessorDate})</span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {meta.contributorCount} core contributors &amp; {meta.sponsorCount} sponsors
                  </span>
                </>
              )}
            </span>
            <div className="th-foot-links">
              <a href={changelogHref} className="th-foot-link">
                {isZh ? '查看更新日志' : 'Changelog'}
              </a>
              <span aria-hidden="true">·</span>
              <a href={sponsorHref} className="th-foot-link">
                {isZh ? '赞助支持' : 'Sponsor'}
              </a>
              <span aria-hidden="true">·</span>
              <a
                href={GITHUB_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="th-foot-link"
              >
                <span>{isZh ? '参与共建' : 'Contribute'}</span>
                <ArrowUpRight size={12.5} strokeWidth={2} />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
