import React, { useEffect, useId, useRef, useState } from 'react';
import { Check, Copy, Maximize2, Minimize2 } from 'lucide-react';
import { WorkspaceCodeBlock } from './WorkspaceCodeBlock';

interface WorkspaceLaunchRetroViewProps {
  locale: 'en' | 'zh';
  interactive: boolean;
  onToast: (msg: string) => void;
}

const ZOOM_STEPS = [85, 100, 115] as const;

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
  const arrowMarkerId = `ophel-mermaid-arrow-${rawUid}`;

  const [zoomIdx, setZoomIdx] = useState<number>(1);
  const [expanded, setExpanded] = useState<boolean>(false);
  const [copiedTable, setCopiedTable] = useState<boolean>(false);
  const [copiedCode, setCopiedCode] = useState<boolean>(false);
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
        <h4 className="m-0 text-[14px] font-semibold tracking-[-0.01em] [color:var(--gh-text)]">
          {c.section1Title}
        </h4>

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
            className={`flex items-center justify-center overflow-hidden px-3 transition-[padding] duration-200 ${
              expanded ? 'py-4' : 'pt-0.5 pb-2'
            }`}
          >
            <svg
              viewBox="0 0 640 138"
              role="img"
              aria-label={c.section1Title}
              className="block h-auto w-full max-w-[560px] transition-transform duration-200"
              style={{
                transform: `scale(${zoomPct / 100})`,
                transformOrigin: 'center center',
              }}
            >
              <defs>
                <marker
                  id={arrowMarkerId}
                  viewBox="0 0 10 10"
                  refX="8.5"
                  refY="5"
                  markerWidth="6.5"
                  markerHeight="6.5"
                  orient="auto"
                >
                  <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="var(--gh-mermaid-edge)" />
                </marker>
              </defs>

              {/* Smooth Edges: Left -> Center -> Split Top/Bottom */}
              <path
                d="M 154 69 L 194 69"
                fill="none"
                stroke="var(--gh-mermaid-edge)"
                strokeWidth="1.5"
                markerEnd={`url(#${arrowMarkerId})`}
              />
              <path
                d="M 352 69 C 378 69, 376 32, 404 32"
                fill="none"
                stroke="var(--gh-mermaid-edge)"
                strokeWidth="1.5"
                markerEnd={`url(#${arrowMarkerId})`}
              />
              <path
                d="M 352 69 C 378 69, 376 106, 404 106"
                fill="none"
                stroke="var(--gh-mermaid-edge)"
                strokeWidth="1.5"
                markerEnd={`url(#${arrowMarkerId})`}
              />

              {/* Node 1 (Left — Crisp Blue) */}
              <g>
                <rect
                  x="18"
                  y="38"
                  width="136"
                  height="62"
                  rx="12"
                  fill="var(--gh-mermaid-blue-bg)"
                  stroke="var(--gh-mermaid-blue-border)"
                  strokeWidth="1.5"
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
              <g>
                <rect
                  x="198"
                  y="38"
                  width="154"
                  height="62"
                  rx="12"
                  fill="var(--gh-mermaid-green-bg)"
                  stroke="var(--gh-mermaid-green-border)"
                  strokeWidth="1.5"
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
              <g>
                <rect
                  x="408"
                  y="4"
                  width="214"
                  height="56"
                  rx="12"
                  fill="var(--gh-mermaid-slate-bg)"
                  stroke="var(--gh-mermaid-slate-border)"
                  strokeWidth="1.5"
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
              <g>
                <rect
                  x="408"
                  y="78"
                  width="214"
                  height="56"
                  rx="12"
                  fill="var(--gh-mermaid-purple-bg)"
                  stroke="var(--gh-mermaid-purple-border)"
                  strokeWidth="1.5"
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
            </svg>
          </div>
        </div>
      </section>

      {/* Section 1.1: Rollout Scorecard Table + Inline One-Click Copy Markdown Button */}
      <section className="space-y-1.5">
        <h5 className="m-0 text-[13px] font-semibold [color:var(--gh-text)]">{c.tableTitle}</h5>

        <div className="overflow-hidden rounded-[10px] border [border-color:var(--gh-border)] [background:var(--gh-bg)]">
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
        <h5 className="m-0 text-[13.5px] font-semibold [color:var(--gh-text)]">
          {c.section2Title}
        </h5>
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
