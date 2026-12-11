import React, { useEffect, useId, useRef, useState } from 'react';
import { Check, Copy, Maximize2, Minimize2 } from 'lucide-react';
import { WorkspaceCodeBlock } from './WorkspaceCodeBlock';

interface WorkspaceLaunchRetroViewProps {
  locale: 'en' | 'zh';
  interactive: boolean;
  onToast: (msg: string) => void;
}

const ZOOM_STEPS = [85, 100, 115] as const;

type DiagramNodeId = 'entry' | 'gate' | 'promote' | 'rollback';

const MERMAID_EDGE_PATHS = {
  entryToGate: 'M 154 69 L 193.5 69',
  gateToPromote: 'M 352 69 C 378 69, 376 32, 403.5 32',
  gateToRollback: 'M 352 69 C 378 69, 376 106, 403.5 106',
} as const;

const MERMAID_ARROW_PATHS = {
  gate: 'M 189.5 65.6 L 196.5 69 L 189.5 72.4 L 191.3 69 Z',
  promote: 'M 399.5 28.6 L 406.5 32 L 399.5 35.4 L 401.3 32 Z',
  rollback: 'M 399.5 102.6 L 406.5 106 L 399.5 109.4 L 401.3 106 Z',
} as const;

const ENTRY_FLOW_LAYER_VARS = {
  ribbon: { '--flow-start': '48', '--flow-end': '-104' } as React.CSSProperties,
  beam: { '--flow-start': '38', '--flow-end': '-114' } as React.CSSProperties,
  tip: { '--flow-start': '11', '--flow-end': '-141' } as React.CSSProperties,
};

const BRANCH_FLOW_LAYER_VARS = {
  ribbon: { '--flow-start': '40', '--flow-end': '-104' } as React.CSSProperties,
  beam: { '--flow-start': '30', '--flow-end': '-114' } as React.CSSProperties,
  tip: { '--flow-start': '9.5', '--flow-end': '-134.5' } as React.CSSProperties,
};

async function copyTextToClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall through to legacy execCommand copy
    }
  }
  if (typeof document === 'undefined') return false;
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    textarea.style.pointerEvents = 'none';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

const CONTENT = {
  zh: {
    prompt: '复盘 v2.4 全量上线：梳理灰度放量链路，并按阶段对比核心指标与后续改进项。',
    section1Title: '1. 灰度放量与自动熔断链路',
    mermaidBadge: '交互视图',
    fullscreenLabel: '全屏',
    exitFullscreenLabel: '还原',
    exportPngLabel: '导出 PNG',
    exportPngToast: '已导出 2× 高清 PNG（Mermaid 流程图）',
    zoomResetTitle: '重置为 100%',
    nodes: {
      entryTitle: '灰度流量入口',
      entrySub: '5% → 25% → 100%',
      gateTitle: '实时指标校验',
      gateSub: '崩溃率 · P99 · 转化',
      promoteTitle: '平滑放量 · 自动推进',
      promoteSub: '达标后 30 分钟扩量至全量',
      rollbackTitle: '异常熔断 · 秒级回滚',
      rollbackSub: '告警触达值班群并保留现场',
    },
    tableTitle: '1.1 三阶段核心指标复盘',
    copyMarkdownLabel: '复制 Markdown',
    copiedLabel: '已复制',
    copyTableToast: '已复制 Markdown 表格到剪贴板',
    headers: ['发布阶段', '覆盖范围', '关键表现', '复盘结论'] as const,
    rows: [
      ['内测灰度', '5% 种子用户', '首屏加载 -18%，零崩溃', '验证主链路，暴露 1 处弱网重试抖动'],
      ['扩大放量', '25% 活跃用户', '次日留存 +4.2%，P99 142ms', '转化显著提升，补充客户端缓存预热'],
      ['全量上线', '100% 正式流量', '工单率下降 31%，零回滚', '整体达标，固化为标准发布检查清单'],
    ],
    section2Title: '1.2 自动化发布门禁配置',
    section2IntroPre: '已将本次阈值沉淀到发布流水线，通过 ',
    section2IntroCode: 'rollout.guardrail = strict',
    section2IntroPost: ' 在扩量前自动校验关键 SLI：',
    copyCodeLabel: '复制',
    copiedCodeLabel: '已复制',
    copyCodeToast: '已复制 YAML 代码块',
    copyFailedToast: '复制失败，请检查浏览器剪贴板权限',
    code: `rollout_gate:
  stages: [5%, 25%, 100%]
  hold_minutes: 30
  guardrails:
    crash_free_min: 99.95%
    p99_latency_max_ms: 180
  on_breach: auto_rollback_and_notify`,
  },
  en: {
    prompt:
      'Run a v2.4 launch retro: map the staged rollout flow, compare phase metrics, and list follow-ups.',
    section1Title: '1. Staged Rollout & Auto-Rollback Flow',
    mermaidBadge: 'Interactive',
    fullscreenLabel: 'Expand',
    exitFullscreenLabel: 'Compact',
    exportPngLabel: 'Export PNG',
    exportPngToast: 'Exported 2× PNG diagram (Mermaid)',
    zoomResetTitle: 'Reset zoom to 100%',
    nodes: {
      entryTitle: 'Canary Gateway',
      entrySub: '5% → 25% → 100%',
      gateTitle: 'Live Guardrails',
      gateSub: 'Crash · P99 · Funnel',
      promoteTitle: 'Auto Promote · Expand',
      promoteSub: 'Advance to 100% after 30m green',
      rollbackTitle: 'Circuit Break · Rollback',
      rollbackSub: 'Instant revert + alert on-call',
    },
    tableTitle: '1.1 Rollout Phase Scorecard',
    copyMarkdownLabel: 'Copy Markdown',
    copiedLabel: 'Copied',
    copyTableToast: 'Copied Markdown table to clipboard',
    headers: ['Phase', 'Coverage', 'Key Metrics', 'Takeaway'] as const,
    rows: [
      [
        'Canary',
        '5% early cohort',
        'First paint -18%, 0 crashes',
        'Caught 1 flaky retry on slow networks',
      ],
      [
        'Ramp-up',
        '25% active users',
        'D1 retention +4.2%, P99 142ms',
        'Strong lift; added client cache warmup',
      ],
      [
        'GA Launch',
        '100% production',
        'Support tickets -31%, 0 rollbacks',
        'Shipped clean; codified release gate',
      ],
    ],
    section2Title: '1.2 Automated Release Gate Config',
    section2IntroPre: 'Codified these launch thresholds in CI with ',
    section2IntroCode: 'rollout.guardrail = strict',
    section2IntroPost: ' so every ramp checks core SLIs automatically:',
    copyCodeLabel: 'Copy',
    copiedCodeLabel: 'Copied',
    copyCodeToast: 'Copied YAML snippet',
    copyFailedToast: 'Copy failed — check clipboard permissions',
    code: `rollout_gate:
  stages: [5%, 25%, 100%]
  hold_minutes: 30
  guardrails:
    crash_free_min: 99.95%
    p99_latency_max_ms: 180
  on_breach: auto_rollback_and_notify`,
  },
} as const;

export function WorkspaceLaunchRetroView({
  locale,
  interactive,
  onToast,
}: WorkspaceLaunchRetroViewProps) {
  const c = CONTENT[locale];
  const rawUid = useId().replace(/:/g, '');
  const entryFlowGradId = `ophel-mermaid-flow-entry-${rawUid}`;
  const promoteFlowGradId = `ophel-mermaid-flow-promote-${rawUid}`;
  const rollbackFlowGradId = `ophel-mermaid-flow-rollback-${rawUid}`;

  const [zoomIdx, setZoomIdx] = useState<number>(1);
  const [expanded, setExpanded] = useState<boolean>(false);
  const [copiedTable, setCopiedTable] = useState<boolean>(false);
  const [copiedCode, setCopiedCode] = useState<boolean>(false);
  const [hoveredNode, setHoveredNode] = useState<DiagramNodeId | null>(null);
  const [isFlowVisible, setIsFlowVisible] = useState<boolean>(true);
  const [isTabVisible, setIsTabVisible] = useState<boolean>(true);
  const diagramCanvasRef = useRef<HTMLDivElement | null>(null);
  const mountedRef = useRef<boolean>(true);
  const tableTimerRef = useRef<number | null>(null);
  const codeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (tableTimerRef.current !== null) window.clearTimeout(tableTimerRef.current);
      if (codeTimerRef.current !== null) window.clearTimeout(codeTimerRef.current);
    };
  }, []);

  // Pause non-essential ambient flow animation whenever the diagram is offscreen or tab is hidden.
  useEffect(() => {
    const el = diagramCanvasRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setIsFlowVisible(entry.isIntersecting);
        }
      },
      { threshold: 0.05 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const syncVisibility = () => setIsTabVisible(!document.hidden);
    syncVisibility();
    document.addEventListener('visibilitychange', syncVisibility);
    return () => document.removeEventListener('visibilitychange', syncVisibility);
  }, []);

  const flowPaused = !isFlowVisible || !isTabVisible;
  const activeHover = interactive ? hoveredNode : null;

  const isPromoteDimmed = activeHover === 'rollback';
  const isRollbackDimmed = activeHover === 'promote';
  const isBranchDimmed = activeHover === 'entry';
  const promoteBranchClass =
    isPromoteDimmed || isBranchDimmed ? 'ophel-mermaid-dimmed' : 'ophel-mermaid-branch';
  const rollbackBranchClass =
    isRollbackDimmed || isBranchDimmed ? 'ophel-mermaid-dimmed' : 'ophel-mermaid-branch';
  const promoteEdgeFocused = activeHover === 'promote' || activeHover === 'gate';
  const rollbackEdgeFocused = activeHover === 'rollback' || activeHover === 'gate';
  const entryEdgeFocused = activeHover !== null;

  const zoomPct = ZOOM_STEPS[zoomIdx];

  const handleCopyMarkdownTable = async () => {
    if (!interactive) return;
    const headerLine = `| ${c.headers.join(' | ')} |`;
    const sepLine = `| ${c.headers.map(() => '---').join(' | ')} |`;
    const bodyLines = c.rows.map((row) => `| ${row.join(' | ')} |`);
    const markdown = [headerLine, sepLine, ...bodyLines].join('\n');
    const copied = await copyTextToClipboard(markdown);
    if (!mountedRef.current) return;
    if (!copied) {
      onToast(c.copyFailedToast);
      return;
    }
    setCopiedTable(true);
    onToast(c.copyTableToast);
    if (tableTimerRef.current !== null) window.clearTimeout(tableTimerRef.current);
    tableTimerRef.current = window.setTimeout(() => {
      setCopiedTable(false);
      tableTimerRef.current = null;
    }, 1800);
  };

  const handleCopyCode = async () => {
    if (!interactive) return;
    const copied = await copyTextToClipboard(c.code);
    if (!mountedRef.current) return;
    if (!copied) {
      onToast(c.copyFailedToast);
      return;
    }
    setCopiedCode(true);
    onToast(c.copyCodeToast);
    if (codeTimerRef.current !== null) window.clearTimeout(codeTimerRef.current);
    codeTimerRef.current = window.setTimeout(() => {
      setCopiedCode(false);
      codeTimerRef.current = null;
    }, 1800);
  };

  return (
    <div data-testid="launch-retro-chat-view" className="-mt-1.5 space-y-2.5 pb-10">
      {/* Compact single-line user query bubble */}
      <div className="flex justify-end">
        <div className="max-w-[88%] rounded-2xl px-3.5 py-1.5 text-[12.5px] leading-snug [background:var(--gh-chat-bubble-bg)] [color:var(--gh-text)]">
          {c.prompt}
        </div>
      </div>

      {/* Section 1: Mermaid Interactive Flow Card (faithful blue / green / slate / purple palette) */}
      <section className="space-y-1.5">
        <div className="m-0 text-[14px] font-semibold tracking-[-0.01em] [color:var(--gh-text)]">
          {c.section1Title}
        </div>

        <div
          className="overflow-hidden rounded-[12px] border [border-color:var(--gh-border)] [background:var(--gh-bg)]"
          style={{
            backgroundImage: 'radial-gradient(var(--gh-mermaid-dot) 1px, transparent 1px)',
            backgroundSize: '14px 14px',
          }}
        >
          {/* Mermaid Card Toolbar */}
          <div className="flex items-center justify-between gap-2 px-3 py-1.5">
            <div className="flex items-center gap-2">
              <span className="text-[12px] font-semibold [color:var(--gh-text)]">Mermaid</span>
              <span className="rounded-full px-2 py-[2px] text-[10.5px] font-medium [background:var(--gh-primary-soft)] [color:var(--gh-primary-text)]">
                {c.mermaidBadge}
              </span>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                tabIndex={interactive ? 0 : -1}
                disabled={zoomIdx === 0}
                onClick={() => interactive && setZoomIdx((i) => Math.max(0, i - 1))}
                aria-label="Zoom out"
                className={`inline-flex h-[24px] w-[24px] items-center justify-center rounded-[6px] border text-[12px] leading-none transition-colors [border-color:var(--gh-border)] [background:var(--gh-bg)] [color:var(--gh-text-secondary)] hover:[background:var(--gh-hover)] hover:[color:var(--gh-text)] disabled:opacity-40 ${
                  interactive ? 'cursor-pointer' : 'pointer-events-none'
                }`}
              >
                −
              </button>
              <button
                type="button"
                tabIndex={interactive ? 0 : -1}
                title={c.zoomResetTitle}
                onClick={() => interactive && setZoomIdx(1)}
                className={`inline-flex h-[24px] min-w-[44px] items-center justify-center rounded-[6px] border px-1.5 font-mono text-[11px] tabular-nums transition-colors [border-color:var(--gh-border)] [background:var(--gh-bg)] [color:var(--gh-text)] hover:[background:var(--gh-hover)] ${
                  interactive ? 'cursor-pointer' : 'pointer-events-none'
                }`}
              >
                {zoomPct}%
              </button>
              <button
                type="button"
                tabIndex={interactive ? 0 : -1}
                disabled={zoomIdx === ZOOM_STEPS.length - 1}
                onClick={() =>
                  interactive && setZoomIdx((i) => Math.min(ZOOM_STEPS.length - 1, i + 1))
                }
                aria-label="Zoom in"
                className={`inline-flex h-[24px] w-[24px] items-center justify-center rounded-[6px] border text-[12px] leading-none transition-colors [border-color:var(--gh-border)] [background:var(--gh-bg)] [color:var(--gh-text-secondary)] hover:[background:var(--gh-hover)] hover:[color:var(--gh-text)] disabled:opacity-40 ${
                  interactive ? 'cursor-pointer' : 'pointer-events-none'
                }`}
              >
                +
              </button>
              <button
                type="button"
                tabIndex={interactive ? 0 : -1}
                onClick={() => interactive && setExpanded((v) => !v)}
                className={`inline-flex h-[24px] items-center gap-1 rounded-[6px] border px-2 text-[11px] font-medium transition-colors [border-color:var(--gh-border)] [background:var(--gh-bg)] [color:var(--gh-text-secondary)] hover:[background:var(--gh-hover)] hover:[color:var(--gh-text)] ${
                  interactive ? 'cursor-pointer' : 'pointer-events-none'
                }`}
              >
                {expanded ? (
                  <Minimize2 className="h-3 w-3" aria-hidden="true" />
                ) : (
                  <Maximize2 className="h-3 w-3" aria-hidden="true" />
                )}
                <span>{expanded ? c.exitFullscreenLabel : c.fullscreenLabel}</span>
              </button>
              <button
                type="button"
                tabIndex={interactive ? 0 : -1}
                onClick={() => interactive && onToast(c.exportPngToast)}
                className={`inline-flex h-[24px] items-center rounded-[6px] border px-2 text-[11px] font-medium transition-colors [border-color:var(--gh-primary-border)] [background:var(--gh-primary-soft)] [color:var(--gh-primary-text)] hover:brightness-95 ${
                  interactive ? 'cursor-pointer' : 'pointer-events-none'
                }`}
              >
                {c.exportPngLabel}
              </button>
            </div>
          </div>

          {/* Mermaid SVG Diagram Canvas */}
          <div
            ref={diagramCanvasRef}
            data-testid="launch-retro-mermaid-canvas"
            className={`overflow-x-auto px-3 transition-[padding] duration-200 ${
              expanded ? 'py-4' : 'pt-0.5 pb-2'
            }`}
          >
            <svg
              viewBox="0 0 640 138"
              role="img"
              aria-label={c.section1Title}
              data-testid="launch-retro-mermaid-svg"
              data-flow-paused={flowPaused ? 'true' : undefined}
              onPointerLeave={() => interactive && setHoveredNode(null)}
              className="ophel-mermaid-svg mx-auto block h-auto transition-[width,max-width] duration-200"
              style={{
                width: `${zoomPct}%`,
                maxWidth: `${Math.round(((expanded ? 620 : 560) * zoomPct) / 100)}px`,
              }}
            >
              <defs>
                {/* userSpaceOnUse gradients avoid zero-height bounding box collapse on horizontal edges */}
                <linearGradient
                  id={entryFlowGradId}
                  gradientUnits="userSpaceOnUse"
                  x1="154"
                  y1="69"
                  x2="195"
                  y2="69"
                >
                  <stop offset="0%" stopColor="var(--gh-mermaid-flow-blue)" />
                  <stop offset="100%" stopColor="var(--gh-mermaid-flow-green)" />
                </linearGradient>
                <linearGradient
                  id={promoteFlowGradId}
                  gradientUnits="userSpaceOnUse"
                  x1="352"
                  y1="69"
                  x2="405"
                  y2="32"
                >
                  <stop offset="0%" stopColor="var(--gh-mermaid-flow-green)" />
                  <stop offset="100%" stopColor="var(--gh-mermaid-flow-promote)" />
                </linearGradient>
                <linearGradient
                  id={rollbackFlowGradId}
                  gradientUnits="userSpaceOnUse"
                  x1="352"
                  y1="69"
                  x2="405"
                  y2="106"
                >
                  <stop offset="0%" stopColor="var(--gh-mermaid-flow-green)" />
                  <stop offset="100%" stopColor="var(--gh-mermaid-flow-purple)" />
                </linearGradient>
              </defs>

              {/* Edge 1: Entry -> Live Guardrails */}
              <g className="ophel-mermaid-branch">
                <path
                  d={MERMAID_EDGE_PATHS.entryToGate}
                  fill="none"
                  stroke="var(--gh-mermaid-edge)"
                  strokeOpacity="0.58"
                  strokeWidth="1.5"
                />
                <path
                  d={MERMAID_EDGE_PATHS.entryToGate}
                  fill="none"
                  stroke={`url(#${entryFlowGradId})`}
                  strokeWidth="1.7"
                  className={`ophel-mermaid-edge-tint ${entryEdgeFocused ? 'is-focused' : ''}`}
                />
                <path
                  d={MERMAID_EDGE_PATHS.entryToGate}
                  pathLength={100}
                  fill="none"
                  stroke={`url(#${entryFlowGradId})`}
                  strokeWidth="5.6"
                  strokeLinecap="round"
                  strokeDasharray="44 160"
                  style={ENTRY_FLOW_LAYER_VARS.ribbon}
                  className="ophel-mermaid-flow ophel-mermaid-flow-in ophel-mermaid-flow-ribbon"
                />
                <path
                  d={MERMAID_EDGE_PATHS.entryToGate}
                  pathLength={100}
                  fill="none"
                  stroke={`url(#${entryFlowGradId})`}
                  strokeWidth="2.6"
                  strokeLinecap="round"
                  strokeDasharray="34 160"
                  style={ENTRY_FLOW_LAYER_VARS.beam}
                  className="ophel-mermaid-flow ophel-mermaid-flow-in ophel-mermaid-flow-beam"
                />
                <path
                  d={MERMAID_EDGE_PATHS.entryToGate}
                  pathLength={100}
                  fill="none"
                  stroke="var(--gh-mermaid-flow-tip)"
                  strokeWidth="1.35"
                  strokeLinecap="round"
                  strokeDasharray="7 160"
                  style={ENTRY_FLOW_LAYER_VARS.tip}
                  className="ophel-mermaid-flow ophel-mermaid-flow-in ophel-mermaid-flow-tip"
                />
                <path
                  d={MERMAID_ARROW_PATHS.gate}
                  fill={
                    entryEdgeFocused ? 'var(--gh-mermaid-flow-green)' : 'var(--gh-mermaid-edge)'
                  }
                  fillOpacity={entryEdgeFocused ? 0.92 : 0.72}
                  className="ophel-mermaid-arrow-base"
                />
                <path
                  d={MERMAID_ARROW_PATHS.gate}
                  fill="var(--gh-mermaid-flow-green)"
                  className="ophel-mermaid-arrow-pulse ophel-mermaid-arrow-gate"
                />
              </g>

              {/* Edge 2: Live Guardrails -> Auto Promote */}
              <g className={promoteBranchClass}>
                <path
                  d={MERMAID_EDGE_PATHS.gateToPromote}
                  fill="none"
                  stroke="var(--gh-mermaid-edge)"
                  strokeOpacity="0.58"
                  strokeWidth="1.5"
                />
                <path
                  d={MERMAID_EDGE_PATHS.gateToPromote}
                  fill="none"
                  stroke={`url(#${promoteFlowGradId})`}
                  strokeWidth="1.7"
                  className={`ophel-mermaid-edge-tint ${promoteEdgeFocused ? 'is-focused' : ''}`}
                />
                <path
                  d={MERMAID_EDGE_PATHS.gateToPromote}
                  pathLength={100}
                  fill="none"
                  stroke={`url(#${promoteFlowGradId})`}
                  strokeWidth="5.6"
                  strokeLinecap="round"
                  strokeDasharray="36 160"
                  style={BRANCH_FLOW_LAYER_VARS.ribbon}
                  className="ophel-mermaid-flow ophel-mermaid-flow-promote ophel-mermaid-flow-ribbon"
                />
                <path
                  d={MERMAID_EDGE_PATHS.gateToPromote}
                  pathLength={100}
                  fill="none"
                  stroke={`url(#${promoteFlowGradId})`}
                  strokeWidth="2.6"
                  strokeLinecap="round"
                  strokeDasharray="26 160"
                  style={BRANCH_FLOW_LAYER_VARS.beam}
                  className="ophel-mermaid-flow ophel-mermaid-flow-promote ophel-mermaid-flow-beam"
                />
                <path
                  d={MERMAID_EDGE_PATHS.gateToPromote}
                  pathLength={100}
                  fill="none"
                  stroke="var(--gh-mermaid-flow-tip)"
                  strokeWidth="1.35"
                  strokeLinecap="round"
                  strokeDasharray="5.5 160"
                  style={BRANCH_FLOW_LAYER_VARS.tip}
                  className="ophel-mermaid-flow ophel-mermaid-flow-promote ophel-mermaid-flow-tip"
                />
                <path
                  d={MERMAID_ARROW_PATHS.promote}
                  fill={
                    promoteEdgeFocused ? 'var(--gh-mermaid-flow-promote)' : 'var(--gh-mermaid-edge)'
                  }
                  fillOpacity={promoteEdgeFocused ? 0.92 : 0.72}
                  className="ophel-mermaid-arrow-base"
                />
                <path
                  d={MERMAID_ARROW_PATHS.promote}
                  fill="var(--gh-mermaid-flow-promote)"
                  className="ophel-mermaid-arrow-pulse ophel-mermaid-arrow-promote"
                />
              </g>

              {/* Edge 3: Live Guardrails -> Circuit Break */}
              <g className={rollbackBranchClass}>
                <path
                  d={MERMAID_EDGE_PATHS.gateToRollback}
                  fill="none"
                  stroke="var(--gh-mermaid-edge)"
                  strokeOpacity="0.58"
                  strokeWidth="1.5"
                />
                <path
                  d={MERMAID_EDGE_PATHS.gateToRollback}
                  fill="none"
                  stroke={`url(#${rollbackFlowGradId})`}
                  strokeWidth="1.7"
                  className={`ophel-mermaid-edge-tint ${rollbackEdgeFocused ? 'is-focused' : ''}`}
                />
                <path
                  d={MERMAID_EDGE_PATHS.gateToRollback}
                  pathLength={100}
                  fill="none"
                  stroke={`url(#${rollbackFlowGradId})`}
                  strokeWidth="5.6"
                  strokeLinecap="round"
                  strokeDasharray="36 160"
                  style={BRANCH_FLOW_LAYER_VARS.ribbon}
                  className="ophel-mermaid-flow ophel-mermaid-flow-rollback ophel-mermaid-flow-ribbon"
                />
                <path
                  d={MERMAID_EDGE_PATHS.gateToRollback}
                  pathLength={100}
                  fill="none"
                  stroke={`url(#${rollbackFlowGradId})`}
                  strokeWidth="2.6"
                  strokeLinecap="round"
                  strokeDasharray="26 160"
                  style={BRANCH_FLOW_LAYER_VARS.beam}
                  className="ophel-mermaid-flow ophel-mermaid-flow-rollback ophel-mermaid-flow-beam"
                />
                <path
                  d={MERMAID_EDGE_PATHS.gateToRollback}
                  pathLength={100}
                  fill="none"
                  stroke="var(--gh-mermaid-flow-tip)"
                  strokeWidth="1.35"
                  strokeLinecap="round"
                  strokeDasharray="5.5 160"
                  style={BRANCH_FLOW_LAYER_VARS.tip}
                  className="ophel-mermaid-flow ophel-mermaid-flow-rollback ophel-mermaid-flow-tip"
                />
                <path
                  d={MERMAID_ARROW_PATHS.rollback}
                  fill={
                    rollbackEdgeFocused ? 'var(--gh-mermaid-flow-purple)' : 'var(--gh-mermaid-edge)'
                  }
                  fillOpacity={rollbackEdgeFocused ? 0.92 : 0.72}
                  className="ophel-mermaid-arrow-base"
                />
                <path
                  d={MERMAID_ARROW_PATHS.rollback}
                  fill="var(--gh-mermaid-flow-purple)"
                  className="ophel-mermaid-arrow-pulse ophel-mermaid-arrow-rollback"
                />
              </g>

              {/* Node 1 (Left — Crisp Blue) */}
              <g
                className={`ophel-mermaid-node ${interactive ? 'cursor-pointer' : ''}`}
                onPointerEnter={() => interactive && setHoveredNode('entry')}
              >
                <rect
                  x="18"
                  y="38"
                  width="136"
                  height="62"
                  rx="12"
                  fill="var(--gh-mermaid-blue-bg)"
                  stroke={
                    activeHover === 'entry'
                      ? 'var(--gh-mermaid-flow-blue)'
                      : 'var(--gh-mermaid-blue-border)'
                  }
                  strokeWidth={activeHover === 'entry' ? '2.1' : '1.5'}
                  className="ophel-mermaid-node-card"
                />
                <rect
                  x="18"
                  y="38"
                  width="136"
                  height="62"
                  rx="12"
                  fill="var(--gh-mermaid-flow-blue)"
                  stroke="var(--gh-mermaid-flow-blue)"
                  strokeWidth="2.1"
                  pointerEvents="none"
                  className="ophel-mermaid-node-pulse ophel-mermaid-node-pulse-entry"
                />
                <text
                  x="86"
                  y="64"
                  textAnchor="middle"
                  fill="var(--gh-mermaid-blue-title)"
                  fontSize="12.5"
                  fontWeight="600"
                >
                  {c.nodes.entryTitle}
                </text>
                <text
                  x="86"
                  y="83"
                  textAnchor="middle"
                  fill="var(--gh-mermaid-blue-sub)"
                  fontSize="10.5"
                  fontFamily="var(--font-mono)"
                >
                  {c.nodes.entrySub}
                </text>
              </g>

              {/* Node 2 (Center — Mint Emerald) */}
              <g
                className={`ophel-mermaid-node ${interactive ? 'cursor-pointer' : ''}`}
                onPointerEnter={() => interactive && setHoveredNode('gate')}
              >
                <rect
                  x="198"
                  y="38"
                  width="154"
                  height="62"
                  rx="12"
                  fill="var(--gh-mermaid-green-bg)"
                  stroke={
                    activeHover === 'gate'
                      ? 'var(--gh-mermaid-flow-green)'
                      : 'var(--gh-mermaid-green-border)'
                  }
                  strokeWidth={activeHover === 'gate' ? '2.1' : '1.5'}
                  className="ophel-mermaid-node-card"
                />
                <rect
                  x="198"
                  y="38"
                  width="154"
                  height="62"
                  rx="12"
                  fill="var(--gh-mermaid-flow-green)"
                  stroke="var(--gh-mermaid-flow-green)"
                  strokeWidth="2.1"
                  pointerEvents="none"
                  className="ophel-mermaid-node-pulse ophel-mermaid-node-pulse-gate"
                />
                <text
                  x="275"
                  y="64"
                  textAnchor="middle"
                  fill="var(--gh-mermaid-green-title)"
                  fontSize="12.5"
                  fontWeight="600"
                >
                  {c.nodes.gateTitle}
                </text>
                <text
                  x="275"
                  y="83"
                  textAnchor="middle"
                  fill="var(--gh-mermaid-green-sub)"
                  fontSize="10.5"
                >
                  {c.nodes.gateSub}
                </text>
              </g>

              {/* Node 3 (Top-Right — Cool Slate) */}
              <g
                className={`ophel-mermaid-node ${promoteBranchClass} ${
                  interactive ? 'cursor-pointer' : ''
                }`}
                onPointerEnter={() => interactive && setHoveredNode('promote')}
              >
                <rect
                  x="408"
                  y="4"
                  width="214"
                  height="56"
                  rx="12"
                  fill="var(--gh-mermaid-slate-bg)"
                  stroke={
                    activeHover === 'promote'
                      ? 'var(--gh-mermaid-flow-promote)'
                      : 'var(--gh-mermaid-slate-border)'
                  }
                  strokeWidth={activeHover === 'promote' ? '2.1' : '1.5'}
                  className="ophel-mermaid-node-card"
                />
                <rect
                  x="408"
                  y="4"
                  width="214"
                  height="56"
                  rx="12"
                  fill="var(--gh-mermaid-flow-promote)"
                  stroke="var(--gh-mermaid-flow-promote)"
                  strokeWidth="2.1"
                  pointerEvents="none"
                  className="ophel-mermaid-node-pulse ophel-mermaid-node-pulse-promote"
                />
                <text
                  x="515"
                  y="27"
                  textAnchor="middle"
                  fill="var(--gh-mermaid-slate-title)"
                  fontSize="12.5"
                  fontWeight="600"
                >
                  {c.nodes.promoteTitle}
                </text>
                <text
                  x="515"
                  y="45"
                  textAnchor="middle"
                  fill="var(--gh-mermaid-slate-sub)"
                  fontSize="10.5"
                >
                  {c.nodes.promoteSub}
                </text>
              </g>

              {/* Node 4 (Bottom-Right — Soft Lavender Purple) */}
              <g
                className={`ophel-mermaid-node ${rollbackBranchClass} ${
                  interactive ? 'cursor-pointer' : ''
                }`}
                onPointerEnter={() => interactive && setHoveredNode('rollback')}
              >
                <rect
                  x="408"
                  y="78"
                  width="214"
                  height="56"
                  rx="12"
                  fill="var(--gh-mermaid-purple-bg)"
                  stroke={
                    activeHover === 'rollback'
                      ? 'var(--gh-mermaid-flow-purple)'
                      : 'var(--gh-mermaid-purple-border)'
                  }
                  strokeWidth={activeHover === 'rollback' ? '2.1' : '1.5'}
                  className="ophel-mermaid-node-card"
                />
                <rect
                  x="408"
                  y="78"
                  width="214"
                  height="56"
                  rx="12"
                  fill="var(--gh-mermaid-flow-purple)"
                  stroke="var(--gh-mermaid-flow-purple)"
                  strokeWidth="2.1"
                  pointerEvents="none"
                  className="ophel-mermaid-node-pulse ophel-mermaid-node-pulse-rollback"
                />
                <text
                  x="515"
                  y="101"
                  textAnchor="middle"
                  fill="var(--gh-mermaid-purple-title)"
                  fontSize="12.5"
                  fontWeight="600"
                >
                  {c.nodes.rollbackTitle}
                </text>
                <text
                  x="515"
                  y="119"
                  textAnchor="middle"
                  fill="var(--gh-mermaid-purple-sub)"
                  fontSize="10.5"
                >
                  {c.nodes.rollbackSub}
                </text>
              </g>

              {/* Precision Output Ports (sit cleanly over node right edges) */}
              <g pointerEvents="none">
                <circle
                  cx="154"
                  cy="69"
                  r="2.8"
                  fill="var(--gh-bg)"
                  stroke="var(--gh-mermaid-blue-border)"
                  strokeWidth="1.4"
                />
                <circle
                  cx="154"
                  cy="69"
                  r="2.4"
                  fill="var(--gh-mermaid-flow-blue)"
                  className="ophel-mermaid-port-pulse ophel-mermaid-port-entry"
                />
                <circle
                  cx="352"
                  cy="69"
                  r="2.8"
                  fill="var(--gh-bg)"
                  stroke="var(--gh-mermaid-green-border)"
                  strokeWidth="1.4"
                />
                <circle
                  cx="352"
                  cy="69"
                  r="2.4"
                  fill="var(--gh-mermaid-flow-green)"
                  className="ophel-mermaid-port-pulse ophel-mermaid-port-gate"
                />
              </g>
            </svg>
          </div>
        </div>
      </section>

      {/* Section 1.1: Rollout Scorecard Table + Inline One-Click Copy Markdown Button */}
      <section className="space-y-1.5">
        <div className="m-0 text-[13px] font-semibold [color:var(--gh-text)]">{c.tableTitle}</div>

        <div className="overflow-x-auto rounded-[10px] border [border-color:var(--gh-border)] [background:var(--gh-bg)]">
          <table className="w-full border-collapse text-left text-[12px]">
            <thead>
              <tr className="border-b [border-color:var(--gh-border)] [background:var(--gh-bg-secondary)]">
                <th className="px-3 py-1.5 font-semibold whitespace-nowrap [color:var(--gh-text)]">
                  {c.headers[0]}
                </th>
                <th className="px-3 py-1.5 font-semibold whitespace-nowrap [color:var(--gh-text)]">
                  {c.headers[1]}
                </th>
                <th className="px-3 py-1.5 font-semibold whitespace-nowrap [color:var(--gh-text)]">
                  {c.headers[2]}
                </th>
                <th className="px-3 py-1 font-semibold [color:var(--gh-text)]">
                  <div className="flex items-center justify-between gap-2">
                    <span className="whitespace-nowrap">{c.headers[3]}</span>
                    <button
                      type="button"
                      tabIndex={interactive ? 0 : -1}
                      onClick={handleCopyMarkdownTable}
                      className={`inline-flex shrink-0 items-center gap-1 rounded-[6px] border px-2 py-[2.5px] text-[11px] font-medium whitespace-nowrap transition-colors [border-color:var(--gh-border)] [background:var(--gh-bg)] [color:var(--gh-text-secondary)] hover:[background:var(--gh-hover)] hover:[color:var(--gh-text)] ${
                        interactive ? 'cursor-pointer' : 'pointer-events-none'
                      }`}
                    >
                      {copiedTable ? (
                        <Check
                          className="h-3 w-3 shrink-0 [color:var(--gh-outline-sync-border)]"
                          aria-hidden="true"
                        />
                      ) : (
                        <Copy className="h-3 w-3 shrink-0" aria-hidden="true" />
                      )}
                      <span>{copiedTable ? c.copiedLabel : c.copyMarkdownLabel}</span>
                    </button>
                  </div>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y [divide-color:var(--gh-border)]">
              {c.rows.map((row) => (
                <tr key={row[0]}>
                  <td className="px-3 py-1.5 font-medium whitespace-nowrap [color:var(--gh-text)]">
                    {row[0]}
                  </td>
                  <td className="px-3 py-1.5 whitespace-nowrap [color:var(--gh-text-secondary)]">
                    {row[1]}
                  </td>
                  <td className="px-3 py-1.5 whitespace-nowrap tabular-nums [color:var(--gh-text-secondary)]">
                    {row[2]}
                  </td>
                  <td className="px-3 py-1.5 [color:var(--gh-text-secondary)]">{row[3]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Section 1.2 (below the fold on compact scroll): Release Gate Snippet */}
      <section className="space-y-2 pt-1">
        <div className="m-0 text-[13.5px] font-semibold [color:var(--gh-text)]">
          {c.section2Title}
        </div>
        <p className="m-0 text-[12.5px] leading-relaxed [color:var(--gh-text-secondary)]">
          {c.section2IntroPre}
          <code className="rounded-[4px] px-1.5 py-[1px] font-mono text-[11.5px] [background:var(--gh-bg-tertiary)] [color:var(--gh-text)]">
            {c.section2IntroCode}
          </code>
          {c.section2IntroPost}
        </p>
        <WorkspaceCodeBlock
          code={c.code}
          lang="yaml"
          copied={copiedCode}
          interactive={interactive}
          copyLabel={c.copyCodeLabel}
          copiedLabel={c.copiedCodeLabel}
          onCopy={handleCopyCode}
        />
      </section>
    </div>
  );
}
