import React from 'react';
import {
  BellRing,
  CheckCircle2,
  Clock,
  EyeClosed,
  FileImage,
  FolderOpen,
  Lock,
  MessageSquare,
  MoveHorizontal,
  Pin,
  Sparkles,
  WandSparkles,
} from 'lucide-react';

interface BentoGridProps {
  locale?: 'en' | 'zh';
}

const COPY = {
  zh: {
    chapterNum: '04',
    chapterLabel: '顺手工具',
    heading: '对话文件夹、提示词队列与多格式导出',
    sub: '分享长图、对话文件夹、变量提示词队列、完成提醒与禅模式，用时一点即开。',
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
        title: '对话文件夹与彩色标签',
        desc: '把零散的历史对话按文件夹归类，配合彩色多标签与置顶，随时一眼找回。',
        tabs: [
          { name: '系统架构', count: 3, active: true },
          { name: '研发排障', count: 2, active: false },
          { name: '收件箱', count: 5, active: false },
        ],
        pinnedBadge: '已置顶 1',
        rows: [
          {
            title: '全球多活容灾演练清单',
            pinned: true,
            tags: [
              { label: '架构', dot: '#ff6728' },
              { label: 'P0', dot: '#f59e0b' },
            ],
            time: '刚刚',
          },
          {
            title: 'Q4 性能压测与慢查询复盘',
            pinned: false,
            tags: [
              { label: '数据库', dot: '#60a5fa' },
              { label: '待复盘', dot: '#2dd4bf' },
            ],
            time: '今天',
          },
          {
            title: '产品发布说明中英文润色',
            pinned: false,
            tags: [
              { label: '文档', dot: '#a78bfa' },
              { label: '待审', dot: '#f472b6' },
            ],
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
      layout: {
        title: '禅模式、净化与宽屏布局',
        desc: '一键隐藏原站侧栏与底部推广提示，自由拉宽对话视野，长代码与宽表格不再折行。',
        zenLabel: '禅模式',
        zenHint: '隐藏侧栏',
        cleanLabel: '净化模式',
        cleanHint: '隐藏横幅与提示',
        widthLabel: '页面宽度',
        widthValue: '81%',
      },
    },
  },
  en: {
    chapterNum: '04',
    chapterLabel: 'Right at Hand',
    heading: 'Chat folders, prompt queues, and clean exports.',
    sub: 'Shareable long images, chat folders, variable prompt queues, done alerts, and Zen Mode — one click away.',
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
        title: 'Chat folders, tags & pins',
        desc: 'Group sprawling chat history into project folders with colored tags and pinned items you can spot at a glance.',
        tabs: [
          { name: 'Architecture', count: 3, active: true },
          { name: 'Debugging', count: 2, active: false },
          { name: 'Inbox', count: 5, active: false },
        ],
        pinnedBadge: '1 pinned',
        rows: [
          {
            title: 'Multi-region failover game-day list',
            pinned: true,
            tags: [
              { label: 'Infra', dot: '#ff6728' },
              { label: 'P0', dot: '#f59e0b' },
            ],
            time: 'Now',
          },
          {
            title: 'Q4 query latency & index review',
            pinned: false,
            tags: [
              { label: 'Database', dot: '#60a5fa' },
              { label: 'Perf', dot: '#2dd4bf' },
            ],
            time: 'Today',
          },
          {
            title: 'Bilingual release notes polish',
            pinned: false,
            tags: [
              { label: 'Docs', dot: '#a78bfa' },
              { label: 'Review', dot: '#f472b6' },
            ],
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
      layout: {
        title: 'Zen mode, clean view & wide layout',
        desc: 'Hide sidebars and promos in one click, and widen the chat column for wide code and tables.',
        zenLabel: 'Zen Mode',
        zenHint: 'Hide sidebar',
        cleanLabel: 'Clean Mode',
        cleanHint: 'Hide promos',
        widthLabel: 'Page Width',
        widthValue: '81%',
      },
    },
  },
} as const;

export function BentoGrid({ locale = 'en' }: BentoGridProps) {
  const ui = COPY[locale];
  const c = ui.cards;

  return (
    <section className="op-sec">
      <div className="op-wrap">
        <div data-reveal className="op-sec-head">
          <div className="op-chapter-kicker">
            <span className="op-chapter-num">{ui.chapterNum}</span>
            <span className="op-chapter-rule" aria-hidden="true" />
            <span>{ui.chapterLabel}</span>
          </div>
          <h2 className="op-h2">
            {locale === 'zh' && ui.heading.includes('，')
              ? ui.heading.split('，').map((part, idx, arr) => (
                  <span key={idx} className="inline-block">
                    {part}
                    {idx < arr.length - 1 ? '，' : ''}
                  </span>
                ))
              : ui.heading}
          </h2>
          <p className={locale === 'en' ? 'op-lede op-lede--split' : 'op-lede'}>
            {locale === 'zh' && ui.sub.includes('，') ? (
              ui.sub.split('，').map((part, idx, arr) => (
                <span key={idx} className="inline-block">
                  {part}
                  {idx < arr.length - 1 ? '，' : ''}
                </span>
              ))
            ) : locale === 'en' && ui.sub.includes('queues, ') ? (
              <>
                {ui.sub.slice(0, ui.sub.indexOf('queues, ') + 'queues,'.length)}{' '}
                <br className="hidden sm:inline" />
                {ui.sub.slice(ui.sub.indexOf('queues, ') + 'queues, '.length)}
              </>
            ) : (
              ui.sub
            )}
          </p>
        </div>

        {/* Asymmetric 2+3 Bento grid — featured dark-canvas focal anchor + calibrated supporting tiles */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-6">
          {/* Card 1 (top-left, 2 cols): Shareable long image export */}
          <article
            data-reveal
            className="op-panel-card flex flex-col justify-between lg:col-span-2"
          >
            <div className="op-panel-visual flex flex-1 flex-col justify-between p-4 sm:p-5">
              <div className="op-panel-specimen">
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

          {/* Card 2 (top-right, 4 cols — Featured Focal Anchor): Chat folders, tags & pins */}
          <article
            data-reveal
            data-reveal-delay="1"
            className="op-panel-card--featured flex flex-col justify-between lg:col-span-4"
          >
            <div className="op-panel-featured-stage flex-1">
              <div
                className="flex items-center justify-between gap-2 px-5 py-3.5 sm:px-6"
                style={{ borderBottom: '0.5px solid var(--feat-line)' }}
              >
                <div className="flex min-w-0 items-center gap-1.5">
                  {c.folders.tabs.map((tab, idx) =>
                    tab.active ? (
                      <span
                        key={tab.name}
                        className="inline-flex items-center gap-1.5 rounded-[7px] px-2.5 py-1 text-[12px] font-medium"
                        style={{ backgroundColor: 'var(--feat-pill)', color: 'var(--feat-title)' }}
                      >
                        <FolderOpen
                          className="h-3.5 w-3.5 shrink-0"
                          style={{ color: '#ff8c5a' }}
                          aria-hidden="true"
                        />
                        <span>{tab.name}</span>
                        <span
                          className="font-mono text-[12px] tabular-nums"
                          style={{ color: 'var(--feat-muted)' }}
                        >
                          {tab.count}
                        </span>
                      </span>
                    ) : (
                      <span
                        key={tab.name}
                        className={`items-center gap-1 px-2 py-1 text-[12px] ${
                          idx === 2 ? 'hidden sm:inline-flex' : 'inline-flex'
                        }`}
                        style={{ color: 'var(--feat-muted)' }}
                      >
                        <span>{tab.name}</span>
                        <span
                          className="font-mono text-[12px] tabular-nums"
                          style={{ color: 'var(--feat-faint)' }}
                        >
                          {tab.count}
                        </span>
                      </span>
                    ),
                  )}
                </div>
                <span
                  className="inline-flex shrink-0 items-center gap-1.5 font-mono text-[12px] tabular-nums"
                  style={{ color: 'var(--feat-muted)' }}
                >
                  <Pin
                    className="h-3 w-3 shrink-0"
                    style={{ color: '#ff8c5a' }}
                    aria-hidden="true"
                  />
                  <span>{c.folders.pinnedBadge}</span>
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
                      {row.pinned ? (
                        <Pin
                          className="h-3.5 w-3.5 shrink-0"
                          style={{ color: '#ff6728' }}
                          aria-hidden="true"
                        />
                      ) : (
                        <MessageSquare
                          className="h-3.5 w-3.5 shrink-0"
                          style={{ color: 'var(--feat-faint)' }}
                          aria-hidden="true"
                        />
                      )}
                      <span className="truncate font-medium" style={{ color: 'var(--feat-title)' }}>
                        {row.title}
                      </span>
                    </div>
                    <div
                      className="flex shrink-0 items-center gap-2 text-[12px] tabular-nums"
                      style={{ color: 'var(--feat-faint)' }}
                    >
                      {row.tags.map((tag, tagIdx) => (
                        <span
                          key={tag.label}
                          className={`items-center gap-1.5 rounded-[5px] px-2 py-0.5 text-[12px] ${
                            tagIdx === 0 ? 'hidden sm:inline-flex' : 'hidden md:inline-flex'
                          }`}
                          style={{
                            backgroundColor: 'var(--feat-pill)',
                            color: 'var(--feat-muted)',
                          }}
                        >
                          <span
                            className="h-1.5 w-1.5 shrink-0 rounded-full"
                            style={{ backgroundColor: tag.dot }}
                            aria-hidden="true"
                          />
                          <span>{tag.label}</span>
                        </span>
                      ))}
                      <span className="ml-1">{row.time}</span>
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
          <article
            data-reveal
            data-reveal-delay="1"
            className="op-panel-card flex flex-col justify-between lg:col-span-2"
          >
            <div className="op-panel-visual flex-1 p-5">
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
                <span className="rounded-[6px] bg-[color:var(--accent-tint)] px-2 py-0.5 font-mono text-[12px] text-[color:var(--accent-strong)]">
                  {'{{project}}'}
                </span>
                <span className="rounded-[6px] bg-[color:var(--accent-tint)] px-2 py-0.5 font-mono text-[12px] text-[color:var(--accent-strong)]">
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
                    className="op-bento-pulse h-3.5 w-3.5 shrink-0 bg-[color:var(--bg-soft)] text-[color:var(--accent)]"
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
          <article
            data-reveal
            data-reveal-delay="2"
            className="op-panel-card flex flex-col justify-between lg:col-span-2"
          >
            <div className="op-panel-visual flex-1 space-y-2.5 p-5">
              <div className="flex items-center justify-between rounded-[8px] bg-[color:var(--card)] px-3 py-2 text-[12.5px] [box-shadow:inset_0_0_0_0.5px_var(--line)]">
                <span className="inline-flex items-center gap-1.5 font-medium text-[color:var(--title)]">
                  <Lock className="h-3.5 w-3.5 text-[color:var(--muted)]" aria-hidden="true" />
                  <span>{c.focus.lockLabel}</span>
                </span>
                <span className="inline-flex items-center gap-1.5 font-mono text-[12px] text-[color:var(--muted)]">
                  <span
                    className="op-bento-pulse h-1.5 w-1.5 rounded-full bg-[color:var(--ok)]"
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

          {/* Card 5 (bottom-right, 2 cols): Zen mode, clean view & wide layout */}
          <article
            data-reveal
            data-reveal-delay="3"
            className="op-panel-card flex flex-col justify-between lg:col-span-2"
          >
            <div className="op-panel-visual flex-1 space-y-2.5 p-5">
              <div className="flex items-center justify-between gap-2 rounded-[8px] bg-[color:var(--card)] px-3 py-2 text-[12.5px] [box-shadow:inset_0_0_0_0.5px_var(--line)]">
                <span className="inline-flex min-w-0 items-center gap-1.5 font-medium text-[color:var(--title)]">
                  <EyeClosed
                    className="h-3.5 w-3.5 shrink-0 text-[color:var(--muted)]"
                    aria-hidden="true"
                  />
                  <span className="truncate">{c.layout.zenLabel}</span>
                </span>
                <span className="inline-flex shrink-0 items-center gap-2 text-[12px] text-[color:var(--faint)]">
                  <span>{c.layout.zenHint}</span>
                  <span
                    aria-hidden="true"
                    className="inline-flex h-[16px] w-[28px] items-center justify-end rounded-full bg-[color:var(--solid)] p-[2px]"
                  >
                    <span className="h-3 w-3 rounded-full bg-[color:var(--on-solid)]" />
                  </span>
                </span>
              </div>

              <div className="flex items-center justify-between gap-2 px-3 py-1 text-[12.5px] text-[color:var(--faint)]">
                <span className="inline-flex min-w-0 items-center gap-1.5 text-[color:var(--muted)]">
                  <WandSparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span className="truncate">{c.layout.cleanLabel}</span>
                </span>
                <span className="truncate text-[12px]">{c.layout.cleanHint}</span>
              </div>

              <div className="rounded-[8px] bg-[color:var(--card)] px-3 py-2.5 [box-shadow:inset_0_0_0_0.5px_var(--line-strong)]">
                <div className="flex items-center justify-between gap-2 text-[12.5px]">
                  <span className="inline-flex min-w-0 items-center gap-1.5 font-medium text-[color:var(--title)]">
                    <MoveHorizontal
                      className="h-3.5 w-3.5 shrink-0 text-[color:var(--accent-vivid)]"
                      aria-hidden="true"
                    />
                    <span className="truncate">{c.layout.widthLabel}</span>
                  </span>
                  <span className="shrink-0 font-mono text-[12px] font-medium text-[color:var(--title)] tabular-nums">
                    {c.layout.widthValue}
                  </span>
                </div>
                <div
                  className="relative mt-2.5 h-1.5 w-full rounded-full bg-[color:var(--rim)]"
                  aria-hidden="true"
                >
                  <div
                    className="op-bento-width-fill h-full rounded-full bg-[color:var(--accent-vivid)]"
                    style={{ width: c.layout.widthValue }}
                  />
                  <span
                    className="op-bento-width-thumb absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[color:var(--card)] ring-[1.5px] ring-[color:var(--accent-vivid)]"
                    style={{ left: c.layout.widthValue }}
                  />
                </div>
              </div>
            </div>

            <div className="p-5">
              <h3 className="text-[15px] font-semibold text-[color:var(--title)]">
                {c.layout.title}
              </h3>
              <p className="mt-1.5 text-[13.5px] leading-relaxed text-[color:var(--muted)]">
                {c.layout.desc}
              </p>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
