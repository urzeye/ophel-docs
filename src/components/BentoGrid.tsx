import React from 'react';
import {
  BellRing,
  CheckCircle2,
  Clock,
  FileImage,
  FolderKanban,
  Lock,
  RefreshCw,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';

interface BentoGridProps {
  locale?: 'en' | 'zh';
}

const COPY = {
  zh: {
    heading: '就在对话旁边',
    sub: '长图导出、文件夹隔离、变量提示词、完成提醒与云端热修，用时一点即开。',
    cards: {
      export: {
        title: '分享长图与多格式导出',
        desc: '一键生成自动配色的 PNG/JPG 分享长图，或导出纯净 Markdown 与带图 ZIP。',
        previewTitle: '多租户隔离架构决策摘要',
        previewLine1: '核心租户支持独立集群，常规租户通过 RLS 行级策略隔离。',
        previewLine2: '切换窗口零停机，审计日志全链路透传 trace_id。',
        watermark: 'Exported via Ophel',
      },
      folders: {
        title: '项目文件夹与多工作区隔离',
        desc: '按项目归档对话与彩色标签，自动隔离个人和团队多账号记录。',
        wsPersonal: '个人工作区',
        wsTeam: '团队研发',
        storageBadge: '隔离存储',
        rows: [
          {
            title: '全球多活容灾演练清单',
            folder: '架构',
            tag: 'P0',
            color: 'var(--accent-vivid)',
            time: '刚刚',
          },
          {
            title: 'Q4 性能压测与慢查询复盘',
            folder: '数据库',
            tag: '复盘',
            color: 'var(--tag-blue)',
            time: '今天',
          },
          {
            title: '产品发布说明中英文润色',
            folder: '文档',
            tag: '待审',
            color: 'var(--tag-violet)',
            time: '昨天',
          },
        ],
      },
      prompts: {
        title: '变量 Prompt 词库与队列',
        desc: '预设 {{变量}} 填空模板，支持划词一键引用与多步顺序自动发送。',
        templateName: '代码评审与重构',
        varsBadge: '2 个变量',
        stepDone: '步骤 1 已发送',
        stepNext: '步骤 2 排队中',
      },
      focus: {
        title: '滚动锁定与完成提醒',
        desc: '流式输出时不强行拉回底部，后台生成完毕后用标签状态与桌面通知叫你。',
        lockLabel: '滚动锁定',
        lockOn: '已开启',
        tabRunning: '生成中 · DeepSeek',
        tabDone: 'DeepSeek · 回复已完成',
      },
      hotfix: {
        title: '云端签名规则热修',
        desc: 'AI 官网改版时通过只读签名索引快速热更新适配规则，无需苦等商店审核。',
        headerLabel: '只读签名索引',
        sigBadge: 'ed25519 · 已校验',
        rows: [
          { name: 'ChatGPT', status: '签名已验证' },
          { name: 'DeepSeek', status: '规则已同步' },
          { name: 'Open WebUI', status: '自定义域名' },
        ],
      },
    },
  },
  en: {
    heading: 'Right beside every conversation',
    sub: 'Long-image exports, isolated folders, variable prompt queues, done alerts, and fast rule hotfixes.',
    cards: {
      export: {
        title: 'Shareable long images & exports',
        desc: 'Save clean PNG/JPG share cards with auto-matched themes, or Markdown and ZIP bundles.',
        previewTitle: 'Multi-Tenant Architecture Summary',
        previewLine1: 'Enterprise tenants graduate to dedicated shards; standard traffic uses RLS.',
        previewLine2: 'Zero-downtime promotion with full trace_id audit propagation.',
        watermark: 'Exported via Ophel',
      },
      folders: {
        title: 'Folders & multi-workspace isolation',
        desc: 'Group threads with project folders and colored tags while keeping personal and team accounts separate.',
        wsPersonal: 'Personal',
        wsTeam: 'Team Eng',
        storageBadge: 'Isolated storage',
        rows: [
          {
            title: 'Multi-region failover game-day list',
            folder: 'Infra',
            tag: 'P0',
            color: 'var(--accent-vivid)',
            time: 'Now',
          },
          {
            title: 'Q4 query latency & index review',
            folder: 'Database',
            tag: 'Perf',
            color: 'var(--tag-blue)',
            time: 'Today',
          },
          {
            title: 'Bilingual release notes polish',
            folder: 'Docs',
            tag: 'Review',
            color: 'var(--tag-violet)',
            time: 'Yesterday',
          },
        ],
      },
      prompts: {
        title: 'Variable prompts & queues',
        desc: 'Fill {{variables}} cleanly, quote selections, and run multi-step prompt chains automatically.',
        templateName: 'Code Review Pass',
        varsBadge: '2 vars',
        stepDone: 'Step 1 sent',
        stepNext: 'Step 2 queued',
      },
      focus: {
        title: 'Scroll lock & done alerts',
        desc: 'Keep reading while answers stream; desktop alerts and tab markers tell you when a reply finishes.',
        lockLabel: 'Scroll lock',
        lockOn: 'Active',
        tabRunning: 'Streaming · DeepSeek',
        tabDone: 'DeepSeek · Reply finished',
      },
      hotfix: {
        title: 'Signed rule hot-updates',
        desc: 'When AI sites change markup, read-only signed Site Pack updates restore support without store delays.',
        headerLabel: 'Signed registry',
        sigBadge: 'ed25519 · valid',
        rows: [
          { name: 'ChatGPT', status: 'Signature valid' },
          { name: 'DeepSeek', status: 'Rules synced' },
          { name: 'Open WebUI', status: 'Custom URL' },
        ],
      },
    },
  },
} as const;

export function BentoGrid({ locale = 'en' }: BentoGridProps) {
  const ui = COPY[locale];
  const c = ui.cards;

  return (
    <section className="k-sec">
      <div className="k-wrap">
        <div className="k-sec-head">
          <h2 className="k-h2">{ui.heading}</h2>
          <p className="k-lede">{ui.sub}</p>
        </div>

        {/* Asymmetric 2+3 Bento grid — featured dark-canvas focal anchor + calibrated supporting tiles */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-6">
          {/* Card 1 (top-left, 2 cols): Shareable long image export */}
          <article className="k-panel-card flex flex-col justify-between lg:col-span-2">
            <div className="k-panel-visual flex flex-1 flex-col justify-between p-4 sm:p-5">
              <div className="k-panel-specimen">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex min-w-0 items-center gap-1.5 text-[12.5px] font-medium text-[color:var(--title)]">
                    <FileImage
                      className="h-3.5 w-3.5 shrink-0 text-[color:var(--muted)]"
                      aria-hidden="true"
                    />
                    <span className="truncate">{c.export.previewTitle}</span>
                  </span>
                  <span className="flex shrink-0 items-center gap-1" aria-hidden="true">
                    <span className="h-2 w-2 rounded-full bg-[#ffffff] ring-1 ring-black/15" />
                    <span className="h-2 w-2 rounded-full bg-[#f5efe6] ring-1 ring-black/15" />
                    <span className="h-2 w-2 rounded-full bg-[#18181b] ring-1 ring-white/20" />
                  </span>
                </div>
                <div className="mt-2.5 space-y-1.5 text-[12.5px] leading-relaxed text-[color:var(--muted)]">
                  <p className="m-0">{c.export.previewLine1}</p>
                  <p className="m-0">{c.export.previewLine2}</p>
                </div>
                <div className="mt-3.5 flex items-center justify-between border-t border-[color:var(--line)] pt-2.5 font-mono text-[12px] text-[color:var(--faint)]">
                  <span>{c.export.watermark}</span>
                  <span className="text-[color:var(--muted)]">PNG · MD · ZIP</span>
                </div>
              </div>
            </div>

            <div className="p-5">
              <h3 className="text-[15px] font-semibold text-[color:var(--title)]">
                {c.export.title}
              </h3>
              <p className="mt-1.5 text-[13.5px] leading-relaxed text-[color:var(--muted)]">
                {c.export.desc}
              </p>
            </div>
          </article>

          {/* Card 2 (top-right, 4 cols — Featured Focal Anchor): Folders & multi-workspace isolation */}
          <article className="k-panel-card--featured flex flex-col justify-between lg:col-span-4">
            <div className="k-panel-featured-stage flex-1">
              <div
                className="flex items-center justify-between px-5 py-3.5 sm:px-6"
                style={{ borderBottom: '0.5px solid var(--feat-line)' }}
              >
                <div className="flex items-center gap-2">
                  <span
                    className="inline-flex items-center gap-1.5 rounded-[7px] px-2.5 py-1 text-[12px] font-medium"
                    style={{ backgroundColor: 'var(--feat-pill)', color: 'var(--feat-title)' }}
                  >
                    <FolderKanban
                      className="h-3.5 w-3.5"
                      style={{ color: 'var(--feat-muted)' }}
                      aria-hidden="true"
                    />
                    <span>{c.folders.wsTeam}</span>
                    <span className="font-mono text-[12px]" style={{ color: 'var(--feat-faint)' }}>
                      3
                    </span>
                  </span>
                  <span className="px-2 py-1 text-[12px]" style={{ color: 'var(--feat-faint)' }}>
                    {c.folders.wsPersonal}
                  </span>
                </div>
                <span className="font-mono text-[12px]" style={{ color: 'var(--feat-faint)' }}>
                  {c.folders.storageBadge}
                </span>
              </div>

              <div>
                {c.folders.rows.map((row, idx) => (
                  <div
                    key={row.title}
                    className="flex items-center justify-between gap-3 px-5 py-3.5 text-[13.5px] sm:px-6"
                    style={idx > 0 ? { borderTop: '0.5px solid var(--feat-line)' } : undefined}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        className="h-2 w-2 shrink-0 rounded-full"
                        style={{
                          backgroundColor:
                            idx === 0 ? '#ff6728' : idx === 1 ? '#60a5fa' : '#a78bfa',
                        }}
                        aria-hidden="true"
                      />
                      <span className="truncate font-medium" style={{ color: 'var(--feat-title)' }}>
                        {row.title}
                      </span>
                    </div>
                    <div
                      className="flex shrink-0 items-center gap-3 text-[12px] tabular-nums"
                      style={{ color: 'var(--feat-faint)' }}
                    >
                      <span
                        className="hidden rounded-[5px] px-2 py-0.5 text-[12px] sm:inline"
                        style={{
                          backgroundColor: 'var(--feat-pill)',
                          color: 'var(--feat-muted)',
                        }}
                      >
                        {row.folder} · {row.tag}
                      </span>
                      <span>{row.time}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-5 sm:p-6">
              <h3
                className="font-display text-[16.5px] font-semibold tracking-[-0.015em]"
                style={{ color: 'var(--feat-title)' }}
              >
                {c.folders.title}
              </h3>
              <p
                className="mt-1.5 max-w-[54ch] text-[14px] leading-relaxed"
                style={{ color: 'var(--feat-muted)' }}
              >
                {c.folders.desc}
              </p>
            </div>
          </article>

          {/* Card 3 (bottom-left, 2 cols): Variable Prompts & Queue */}
          <article className="k-panel-card flex flex-col justify-between lg:col-span-2">
            <div className="k-panel-visual flex-1 p-5">
              <div className="flex items-center justify-between text-[13px] font-medium text-[color:var(--title)]">
                <span className="inline-flex items-center gap-1.5">
                  <Sparkles className="h-3.5 w-3.5 text-[color:var(--muted)]" aria-hidden="true" />
                  <span>{c.prompts.templateName}</span>
                </span>
                <span className="font-mono text-[12px] text-[color:var(--faint)]">
                  {c.prompts.varsBadge}
                </span>
              </div>

              <div className="mt-3 flex flex-wrap gap-1.5">
                <span className="rounded-[5px] bg-[color:var(--accent-tint)] px-2 py-0.5 font-mono text-[12px] text-[color:var(--accent)]">
                  {'{{project}}'}
                </span>
                <span className="rounded-[5px] bg-[color:var(--accent-tint)] px-2 py-0.5 font-mono text-[12px] text-[color:var(--accent)]">
                  {'{{tone}}'}
                </span>
              </div>

              <div className="relative mt-4 space-y-2.5 border-t border-[color:var(--line)] pt-3.5 text-[12.5px]">
                <span
                  aria-hidden="true"
                  className="absolute top-[28px] bottom-[14px] left-[6.5px] w-px bg-[color:var(--line-strong)]"
                />
                <div className="relative flex items-center gap-2.5 text-[color:var(--title)]">
                  <CheckCircle2
                    className="h-3.5 w-3.5 shrink-0 bg-[color:var(--bg-soft)] text-[color:var(--ok)]"
                    aria-hidden="true"
                  />
                  <span>{c.prompts.stepDone}</span>
                </div>
                <div className="relative flex items-center gap-2.5 text-[color:var(--faint)]">
                  <Clock
                    className="h-3.5 w-3.5 shrink-0 bg-[color:var(--bg-soft)]"
                    aria-hidden="true"
                  />
                  <span>{c.prompts.stepNext}</span>
                </div>
              </div>
            </div>

            <div className="p-5">
              <h3 className="text-[15px] font-semibold text-[color:var(--title)]">
                {c.prompts.title}
              </h3>
              <p className="mt-1.5 text-[13.5px] leading-relaxed text-[color:var(--muted)]">
                {c.prompts.desc}
              </p>
            </div>
          </article>

          {/* Card 4 (bottom-center, 2 cols): Scroll Lock & Completion Alerts */}
          <article className="k-panel-card flex flex-col justify-between lg:col-span-2">
            <div className="k-panel-visual flex-1 space-y-2.5 p-5">
              <div className="flex items-center justify-between rounded-[8px] bg-[color:var(--card)] px-3 py-2 text-[12.5px] [box-shadow:inset_0_0_0_0.5px_var(--line)]">
                <span className="inline-flex items-center gap-1.5 font-medium text-[color:var(--title)]">
                  <Lock className="h-3.5 w-3.5 text-[color:var(--muted)]" aria-hidden="true" />
                  <span>{c.focus.lockLabel}</span>
                </span>
                <span className="inline-flex items-center gap-1.5 font-mono text-[12px] text-[color:var(--muted)]">
                  <span
                    className="h-1.5 w-1.5 rounded-full bg-[color:var(--ok)]"
                    aria-hidden="true"
                  />
                  <span>{c.focus.lockOn}</span>
                </span>
              </div>

              <div className="flex items-center gap-2 px-3 py-1 text-[12.5px] text-[color:var(--faint)]">
                <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">{c.focus.tabRunning}</span>
              </div>

              <div className="flex items-center gap-2 rounded-[8px] bg-[color:var(--card)] px-3 py-2 text-[12.5px] font-medium text-[color:var(--title)] [box-shadow:inset_0_0_0_0.5px_var(--line-strong)]">
                <BellRing
                  className="h-3.5 w-3.5 shrink-0 text-[color:var(--accent-vivid)]"
                  aria-hidden="true"
                />
                <span className="truncate">{c.focus.tabDone}</span>
              </div>
            </div>

            <div className="p-5">
              <h3 className="text-[15px] font-semibold text-[color:var(--title)]">
                {c.focus.title}
              </h3>
              <p className="mt-1.5 text-[13.5px] leading-relaxed text-[color:var(--muted)]">
                {c.focus.desc}
              </p>
            </div>
          </article>

          {/* Card 5 (bottom-right, 2 cols): Signed Rule Hotfixes */}
          <article className="k-panel-card flex flex-col justify-between lg:col-span-2">
            <div className="k-panel-visual flex-1">
              <div className="flex items-center justify-between border-b border-[color:var(--line)] px-5 py-2.5 font-mono text-[12px] text-[color:var(--faint)]">
                <span>{c.hotfix.headerLabel}</span>
                <span className="text-[color:var(--ok)]">{c.hotfix.sigBadge}</span>
              </div>
              <div className="divide-y divide-[color:var(--line)]">
                {c.hotfix.rows.map((row) => (
                  <div
                    key={row.name}
                    className="flex items-center justify-between gap-2 px-5 py-3 text-[12.5px]"
                  >
                    <span className="inline-flex items-center gap-2 font-medium text-[color:var(--title)]">
                      <ShieldCheck
                        className="h-3.5 w-3.5 shrink-0 text-[color:var(--ok)]"
                        aria-hidden="true"
                      />
                      <span>{row.name}</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-[12px] text-[color:var(--faint)]">
                      <RefreshCw className="h-3 w-3 opacity-60" aria-hidden="true" />
                      <span>{row.status}</span>
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-5">
              <h3 className="text-[15px] font-semibold text-[color:var(--title)]">
                {c.hotfix.title}
              </h3>
              <p className="mt-1.5 text-[13.5px] leading-relaxed text-[color:var(--muted)]">
                {c.hotfix.desc}
              </p>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
