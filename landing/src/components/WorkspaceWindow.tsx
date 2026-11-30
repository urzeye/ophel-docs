import React, { useState } from 'react';
import {
  Anchor,
  ArrowDown,
  ArrowUp,
  BookOpen,
  Check,
  ChevronDown,
  ChevronRight,
  Folder,
  ListTree,
  MessageSquare,
  MessageSquareText,
  Moon,
  Pin,
  Search,
  Settings,
  SlidersHorizontal,
  Sparkles,
  Star,
  Sun,
} from 'lucide-react';

export type WorkspaceTab = 'outline' | 'chats' | 'prompts';

interface WorkspaceWindowProps {
  locale?: 'en' | 'zh';
  forcedTheme?: 'light' | 'dark' | 'auto';
  interactive?: boolean;
  defaultTab?: WorkspaceTab;
  compact?: boolean;
}

interface OutlineNode {
  id: string;
  /** 0 = User question, 1–6 = Markdown H1–H6 */
  level: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  title: string;
  starred?: boolean;
  turn: 1 | 2;
}

const OUTLINE_DATA: Record<'en' | 'zh', OutlineNode[]> = {
  zh: [
    {
      id: 'q1',
      level: 0,
      turn: 1,
      title: '从 0 到 1 设计全球多活多租户知识引擎，要求 RPO = 0',
    },
    { id: 'overview', level: 1, turn: 1, title: '1. 核心架构目标与约束' },
    { id: 'latency', level: 2, turn: 1, title: '1.1 全球低延迟与多活 SLO', starred: true },
    { id: 'isolation', level: 1, turn: 1, title: '2. 多租户数据隔离方案', starred: true },
    { id: 'logical', level: 2, turn: 1, title: '2.1 行级策略与租户上下文注入' },
    { id: 'physical', level: 3, turn: 1, title: '2.1.1 大客户独立集群与路由表' },
    {
      id: 'q2',
      level: 0,
      turn: 2,
      title: '补充跨可用区脑裂防护与灰度演练检查清单',
    },
    { id: 'failover', level: 1, turn: 2, title: '3. 跨可用区容灾与自动降级', starred: true },
    { id: 'runbook', level: 2, turn: 2, title: '3.1 脑裂防护与租约切换手册' },
  ],
  en: [
    {
      id: 'q1',
      level: 0,
      turn: 1,
      title: 'Design a multi-region, multi-tenant engine (RPO = 0)',
    },
    { id: 'overview', level: 1, turn: 1, title: '1. Architecture Goals & SLOs' },
    { id: 'latency', level: 2, turn: 1, title: '1.1 Multi-Region Latency Budget', starred: true },
    { id: 'isolation', level: 1, turn: 1, title: '2. Multi-Tenant Isolation Model', starred: true },
    { id: 'logical', level: 2, turn: 1, title: '2.1 Row-Level Policies & Context' },
    { id: 'physical', level: 3, turn: 1, title: '2.1.1 Dedicated Shards & Routing' },
    {
      id: 'q2',
      level: 0,
      turn: 2,
      title: 'Add cross-AZ split-brain fencing & canary checklist',
    },
    { id: 'failover', level: 1, turn: 2, title: '3. Cross-AZ Failover & Recovery', starred: true },
    { id: 'runbook', level: 2, turn: 2, title: '3.1 Split-Brain Mitigation Runbook' },
  ],
};

const DOC_SECTIONS: Record<
  'en' | 'zh',
  Record<
    string,
    {
      heading: string;
      summary: string;
      bullets: string[];
      code: string;
      codeLang: string;
      turn: 1 | 2;
    }
  >
> = {
  zh: {
    q1: {
      turn: 1,
      heading: 'Q1 · 全球多活与多租户架构蓝图',
      summary:
        '以下从架构目标、多租户隔离模型与分片路由策略三部分拆解，确保单可用区故障时 RPO = 0 且支持大客户无感迁移。',
      bullets: [
        '所有写链路强制校验 tenant_id，控制面与数据面解耦',
        '常规租户共享集群 + PostgreSQL RLS，大客户按需升级独立分片',
        '边缘节点就近终结 TLS，读请求按延迟权重路由至最近副本',
      ],
      codeLang: 'yaml',
      code: `architecture_blueprint:
  rpo: 0
  rto_target: < 30s
  isolation: hybrid (RLS + dedicated shards)`,
    },
    overview: {
      turn: 1,
      heading: '1. 核心架构目标与约束',
      summary:
        '面向全球多区域部署的实时知识引擎，要求在单可用区故障时保证 RPO = 0、RTO < 30s，同时维持清晰的租户安全边界。',
      bullets: [
        '所有写链路默认校验 tenant_id，不在应用层假设单一地域',
        '控制面与数据面解耦，支持按大客户级别无缝升级为独立分片',
        '关键配置变更支持灰度和 60 秒内一键回滚',
      ],
      codeLang: 'yaml',
      code: `region_policy:
  active_zones: [ap-east-1, eu-central-1, us-west-2]
  failover_rto: 25s
  consistency: strong-per-tenant`,
    },
    latency: {
      turn: 1,
      heading: '1.1 全球低延迟与多活 SLO',
      summary: '边缘节点就近终结 TLS 并缓存只读元数据，将 99 分位首包延迟稳定压在 120ms 以内。',
      bullets: [
        '写请求路由至租户主分片，读副本按延迟权重自动就近分发',
        '热点键通过本地 L1 缓存与版本号校验防止雪崩',
      ],
      codeLang: 'ts',
      code: `export const sloBudget = {
  p99ReadMs: 110,
  p99WriteMs: 240,
  errorRateMax: 0.0005,
};`,
    },
    isolation: {
      turn: 1,
      heading: '2. 多租户数据隔离方案',
      summary:
        '采用「逻辑共享 + 关键客户物理隔离」的混合模型，在成本效率与合规审计之间取得工程平衡。',
      bullets: [
        '默认租户共享集群并通过 PostgreSQL RLS 强制行级隔离',
        '合规与超大流量租户独享数据库实例，经由网关路由表透明切换',
        '审计日志全链路透传 trace_id 与 tenant_scope',
      ],
      codeLang: 'sql',
      code: `CREATE POLICY tenant_isolation ON conversations
  USING (tenant_id = current_setting('app.tenant_id')::uuid);`,
    },
    logical: {
      turn: 1,
      heading: '2.1 行级策略与租户上下文注入',
      summary: '网关在鉴权完成后签发短期上下文令牌，连接池借出连接时自动注入会话级租户参数。',
      bullets: [
        '事务结束自动 RESET 会话状态，杜绝连接复用串号',
        '所有查询计划强制走租户前缀复合索引',
      ],
      codeLang: 'ts',
      code: `await db.tx(async (tx) => {
  await tx.execute(sql\`SET LOCAL app.tenant_id = \${ctx.tenantId}\`);
  return tx.select().from(threads).limit(40);
});`,
    },
    physical: {
      turn: 1,
      heading: '2.1.1 大客户独立集群与路由表',
      summary: '通过轻量租户目录服务动态下发数据源映射，迁移过程对业务代码完全透明。',
      bullets: ['支持双写校验后再切流，迁移窗口零停机', '独立 KMS 密钥托管，满足区域数据驻留要求'],
      codeLang: 'json',
      code: `{ "tenant": "acme-eu", "tier": "dedicated", "cluster": "pg-eu-04" }`,
    },
    q2: {
      turn: 2,
      heading: 'Q2 · 跨可用区脑裂防护与演练',
      summary:
        '在多活架构之上补充 Raft 多数派租约防护机制与月度故障注入演练清单，确保切换过程不丢事务。',
      bullets: [
        '旧主节点租约失效后立刻自降只读，阻断隔离区幽灵写入',
        '每月在预发环境模拟单可用区断网，校验 10 秒内告警触达',
      ],
      codeLang: 'txt',
      code: `[PASS] Quorum election completed in 4.2s · 0 writes lost`,
    },
    failover: {
      turn: 2,
      heading: '3. 跨可用区容灾与自动降级',
      summary: '基于 Raft 共识与租约心跳自动识别分区故障，30 秒内完成主节点安全切换并避免脑裂。',
      bullets: [
        '预热只读备用节点，故障切换时跳过冷缓存重建阶段',
        '非核心推荐与离线分析自动降级，优先保障核心读写链路',
      ],
      codeLang: 'bash',
      code: `ophel-ctl failover --zone ap-east-1b --verify-quorum --dry-run=false`,
    },
    runbook: {
      turn: 2,
      heading: '3.1 脑裂防护与租约切换手册',
      summary: '旧主失去多数派心跳后立即自降为只读并拒绝写入，直到重新同步日志追平。',
      bullets: ['客户端内置幂等键与指数退避重试', '状态面板实时标注当前主节点与同步延迟'],
      codeLang: 'ts',
      code: `if (!lease.isValid(now)) {
  throw new ReadOnlyReplicaError('Lease expired, fencing writes');
}`,
    },
  },
  en: {
    q1: {
      turn: 1,
      heading: 'Q1 · Global Multi-Tenant Blueprint',
      summary:
        'Structured across latency budgets, hybrid tenant isolation, and shard routing so single-AZ outages keep RPO = 0 with zero-downtime enterprise promotion.',
      bullets: [
        'Every write enforces tenant_id context while decoupling control and data planes',
        'Standard tenants share PostgreSQL RLS; enterprise accounts graduate to dedicated shards',
        'Edge PoPs terminate TLS and route reads by live replica latency',
      ],
      codeLang: 'yaml',
      code: `architecture_blueprint:
  rpo: 0
  rto_target: < 30s
  isolation: hybrid (RLS + dedicated shards)`,
    },
    overview: {
      turn: 1,
      heading: '1. Architecture Goals & SLOs',
      summary:
        'A multi-region knowledge engine targeting RPO = 0 and RTO < 30s during single-AZ outages while enforcing strict tenant isolation.',
      bullets: [
        'Every write path enforces tenant_id context with zero single-region assumptions',
        'Control plane decouples routing so enterprise accounts graduate to dedicated shards',
        'Config rollouts ship with canary gates and sub-minute rollback',
      ],
      codeLang: 'yaml',
      code: `region_policy:
  active_zones: [us-west-2, eu-central-1, ap-east-1]
  failover_rto: 25s
  consistency: strong-per-tenant`,
    },
    latency: {
      turn: 1,
      heading: '1.1 Multi-Region Latency Budget',
      summary:
        'Edge PoPs terminate TLS and cache read-only metadata to keep p99 time-to-first-byte under 120ms.',
      bullets: [
        'Writes pin to the tenant primary while read replicas route by live latency',
        'Local L1 cache versioning prevents thundering-herd spikes',
      ],
      codeLang: 'ts',
      code: `export const sloBudget = {
  p99ReadMs: 110,
  p99WriteMs: 240,
  errorRateMax: 0.0005,
};`,
    },
    isolation: {
      turn: 1,
      heading: '2. Multi-Tenant Isolation Model',
      summary:
        'A hybrid logical-plus-dedicated topology balances infrastructure efficiency with strict enterprise compliance.',
      bullets: [
        'Standard workspaces share compute with mandatory PostgreSQL RLS policies',
        'Regulated tenants run on isolated shards via transparent gateway routing',
        'Every audit log propagates trace_id and tenant_scope end to end',
      ],
      codeLang: 'sql',
      code: `CREATE POLICY tenant_isolation ON conversations
  USING (tenant_id = current_setting('app.tenant_id')::uuid);`,
    },
    logical: {
      turn: 1,
      heading: '2.1 Row-Level Policies & Context',
      summary:
        'The gateway stamps a short-lived tenant claim injected into each pooled database transaction automatically.',
      bullets: [
        'Transaction-local settings reset cleanly on pool release',
        'Composite indexes lead with tenant_id across every hot table',
      ],
      codeLang: 'ts',
      code: `await db.tx(async (tx) => {
  await tx.execute(sql\`SET LOCAL app.tenant_id = \${ctx.tenantId}\`);
  return tx.select().from(threads).limit(40);
});`,
    },
    physical: {
      turn: 1,
      heading: '2.1.1 Dedicated Shards & Routing',
      summary:
        'A lightweight directory maps high-volume workspaces to dedicated clusters without application code changes.',
      bullets: [
        'Dual-write verification enables zero-downtime shard promotion',
        'Per-tenant KMS keys guarantee regional data residency',
      ],
      codeLang: 'json',
      code: `{ "tenant": "acme-eu", "tier": "dedicated", "cluster": "pg-eu-04" }`,
    },
    q2: {
      turn: 2,
      heading: 'Q2 · Split-Brain Fencing & Canary Drill',
      summary:
        'Adds Raft quorum lease fencing and monthly fault-injection checks to guarantee zero committed write loss during zone failovers.',
      bullets: [
        'An isolated primary drops to read-only immediately once its lease expires',
        'Monthly staging blackhole drills verify < 10s alerting and clean promotion',
      ],
      codeLang: 'txt',
      code: `[PASS] Quorum election completed in 4.2s · 0 writes lost`,
    },
    failover: {
      turn: 2,
      heading: '3. Cross-AZ Failover & Recovery',
      summary:
        'Raft consensus and lease fencing detect zone partitions automatically and promote a warm standby in under 30 seconds.',
      bullets: [
        'Pre-warmed read standbys avoid cold-cache stalls after promotion',
        'Secondary enrichment gracefully sheds load to protect core writes',
      ],
      codeLang: 'bash',
      code: `ophel-ctl failover --zone us-west-2b --verify-quorum --dry-run=false`,
    },
    runbook: {
      turn: 2,
      heading: '3.1 Split-Brain Mitigation Runbook',
      summary:
        'An isolated primary fences writes the moment its quorum lease expires and rejoins as a follower once connectivity returns.',
      bullets: [
        'Idempotency keys make client retries safe across leadership changes',
        'Status telemetry surfaces active leader and replication lag',
      ],
      codeLang: 'ts',
      code: `if (!lease.isValid(now)) {
  throw new ReadOnlyReplicaError('Lease expired, fencing writes');
}`,
    },
  },
};

const CHATS_DATA = {
  zh: [
    {
      folder: '系统架构设计',
      count: 4,
      items: [
        {
          title: '全球多活与租户隔离设计',
          tag: '架构',
          color: 'var(--tag-teal)',
          pinned: true,
          time: '刚刚',
        },
        {
          title: 'PostgreSQL RLS 性能基准分析',
          tag: '数据库',
          color: 'var(--tag-blue)',
          time: '2 小时前',
        },
      ],
    },
    {
      folder: '产品与发布',
      count: 3,
      items: [
        {
          title: 'v1.3.6 更新日志中英文润色',
          tag: '文档',
          color: 'var(--tag-amber)',
          time: '昨天',
        },
        {
          title: '竞品交互细节拆解笔记',
          tag: '调研',
          color: 'var(--tag-violet)',
          time: '3 天前',
        },
      ],
    },
  ],
  en: [
    {
      folder: 'Architecture',
      count: 4,
      items: [
        {
          title: 'Multi-region failover & tenant isolation',
          tag: 'Specs',
          color: 'var(--tag-teal)',
          pinned: true,
          time: 'Now',
        },
        {
          title: 'PostgreSQL RLS index benchmarks',
          tag: 'DB',
          color: 'var(--tag-blue)',
          time: '2h ago',
        },
      ],
    },
    {
      folder: 'Product & Release',
      count: 3,
      items: [
        {
          title: 'v1.3.6 release notes polish',
          tag: 'Docs',
          color: 'var(--tag-amber)',
          time: 'Yesterday',
        },
        {
          title: 'Landing page craft teardown',
          tag: 'Design',
          color: 'var(--tag-violet)',
          time: '3d ago',
        },
      ],
    },
  ],
};

const PROMPTS_DATA = {
  zh: [
    {
      title: '架构评审清单',
      category: '研发',
      body: '请作为资深系统架构师，围绕 {{system_name}} 的 {{failure_mode}} 给出可验证的容灾方案与回滚步骤。',
      vars: ['{{system_name}}', '{{failure_mode}}'],
    },
    {
      title: '长文结构化提炼',
      category: '写作',
      body: '将上方超过 {{word_count}} 字的讨论整理为可执行摘要，保留关键决策与待确认风险。',
      vars: ['{{word_count}}'],
    },
    {
      title: '中英双语技术润色',
      category: '文档',
      body: '按 {{tone}} 语气重写以下说明，避免翻译腔，保持 UI 术语与产品一致。',
      vars: ['{{tone}}'],
    },
  ],
  en: [
    {
      title: 'Architecture Review',
      category: 'Engineering',
      body: 'Act as a staff engineer. Review {{system_name}} for {{failure_mode}} and output a verifiable failover runbook.',
      vars: ['{{system_name}}', '{{failure_mode}}'],
    },
    {
      title: 'Thread Distillation',
      category: 'Writing',
      body: 'Summarize this {{word_count}}-word thread into crisp decisions, open questions, and next steps.',
      vars: ['{{word_count}}'],
    },
    {
      title: 'Release Copy Polish',
      category: 'Docs',
      body: 'Rewrite these notes in a {{tone}} voice using plain language and exact UI labels.',
      vars: ['{{tone}}'],
    },
  ],
};

export function WorkspaceWindow({
  locale = 'en',
  forcedTheme = 'auto',
  interactive = true,
  defaultTab = 'outline',
  compact = false,
}: WorkspaceWindowProps) {
  const [activeTab, setActiveTab] = useState<WorkspaceTab>(defaultTab);
  const [activeId, setActiveId] = useState<string>('isolation');
  const [prevId, setPrevId] = useState<string>('q1');
  const [maxDepth, setMaxDepth] = useState<number>(6);
  const [showQueries, setShowQueries] = useState<boolean>(true);
  const [onlyStarred, setOnlyStarred] = useState<boolean>(false);
  const [query, setQuery] = useState<string>('');
  const [starredIds, setStarredIds] = useState<Record<string, boolean>>({
    latency: true,
    isolation: true,
    failover: true,
  });
  const [copiedPrompt, setCopiedPrompt] = useState<string | null>(null);

  const outlineItems = OUTLINE_DATA[locale];
  const visibleOutline = outlineItems.filter((item) => {
    if (item.level === 0 && !showQueries) return false;
    if (item.level > maxDepth) return false;
    if (onlyStarred && !starredIds[item.id]) return false;
    if (query.trim() && !item.title.toLowerCase().includes(query.trim().toLowerCase())) {
      return false;
    }
    return true;
  });

  const activeDoc = DOC_SECTIONS[locale][activeId] ?? DOC_SECTIONS[locale].isolation;
  const labels =
    locale === 'zh'
      ? {
          address: 'chat.deepseek.com/c/multi-region-architecture',
          promptHeaderTurn1:
            '从 0 到 1 设计全球多活、多租户实时知识引擎架构，要求 RPO = 0 且支持大客户独立分片。',
          promptHeaderTurn2: '补充跨可用区脑裂防护方案与月度灰度演练检查清单。',
          turns: '14 轮长对话 · 8,420 字',
          tabs: { outline: '大纲', chats: '对话', prompts: '提示词' },
          searchPlaceholder: '筛选提问或目录…',
          depthLabel: '深度',
          promptsOnly: '仅用户提问',
          toggleQueries: '显示/隐藏用户提问',
          depthZeroTitle: '0 级：仅看用户提问',
          depthLevelTitle: (d: number) => `展开至 H${d} 标题`,
          top: '顶部',
          bottom: '底部',
          anchorTitle: '返回跳转前的位置',
          workspace: '工作区：默认',
          localTag: '本地存储',
          cleanCopy: 'Ophel · 纯净复制',
          queueBtn: '加入队列',
          queued: '已加入',
          emptyOutline: '没有匹配的提问或标题',
          starredOnly: '只看星标',
        }
      : {
          address: 'chat.deepseek.com/c/multi-region-architecture',
          promptHeaderTurn1:
            'Design a global multi-region, multi-tenant knowledge engine with RPO = 0 and seamless shard promotion.',
          promptHeaderTurn2:
            'Add cross-AZ split-brain fencing mechanics and a monthly canary game-day checklist.',
          turns: '14 turns · 8,420 words',
          tabs: { outline: 'Outline', chats: 'Chats', prompts: 'Prompts' },
          searchPlaceholder: 'Filter prompts & headings…',
          depthLabel: 'Depth',
          promptsOnly: 'Prompts only',
          toggleQueries: 'Show/hide user prompts',
          depthZeroTitle: 'Level 0: User prompts only',
          depthLevelTitle: (d: number) => `Expand through H${d} headings`,
          top: 'Top',
          bottom: 'Bottom',
          anchorTitle: 'Jump back to previous spot',
          workspace: 'Workspace: Default',
          localTag: 'Local',
          cleanCopy: 'Ophel · Clean copy',
          queueBtn: 'Queue',
          queued: 'Queued',
          emptyOutline: 'No matching prompts or headings',
          starredOnly: 'Starred only',
        };

  const activePromptHeader =
    activeDoc.turn === 2 ? labels.promptHeaderTurn2 : labels.promptHeaderTurn1;
  const headingRange = maxDepth === 1 ? 'H1' : `H1–H${maxDepth}`;
  const depthSummary =
    maxDepth === 0
      ? labels.promptsOnly
      : showQueries
        ? locale === 'zh'
          ? `提问 + ${headingRange}`
          : `Q + ${headingRange}`
        : `${labels.depthLabel} ${headingRange}`;

  const handleSelectNode = (id: string) => {
    if (!interactive || id === activeId) return;
    setPrevId(activeId);
    setActiveId(id);
  };

  const handleAnchorReturn = () => {
    if (!interactive) return;
    const target = prevId;
    setPrevId(activeId);
    setActiveId(target);
  };

  const toggleStar = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (!interactive) return;
    setStarredIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const themeAttr = forcedTheme === 'auto' ? undefined : forcedTheme;

  const isLightForced = forcedTheme === 'light';
  const isDarkForced = forcedTheme === 'dark';

  const surfaceVars: React.CSSProperties | undefined = isLightForced
    ? ({
        '--w-bg': '#ffffff',
        '--w-soft': '#f7f7f8',
        '--w-panel': '#fcfcfd',
        '--w-title': '#18181b',
        '--w-ink': '#27272a',
        '--w-muted': '#52525b',
        '--w-faint': '#61616b',
        '--w-line': 'rgba(24,24,27,0.08)',
        '--w-wash': 'rgba(24,24,27,0.04)',
        '--w-code': '#f4f4f6',
        '--w-accent': '#0b6e69',
        '--w-accent-tint': 'rgba(11,110,105,0.09)',
      } as React.CSSProperties)
    : isDarkForced
      ? ({
          '--w-bg': '#121316',
          '--w-soft': '#181a1e',
          '--w-panel': '#15171b',
          '--w-title': '#f4f4f5',
          '--w-ink': '#e4e4e7',
          '--w-muted': '#a1a1aa',
          '--w-faint': '#8e8e98',
          '--w-line': 'rgba(255,255,255,0.09)',
          '--w-wash': 'rgba(255,255,255,0.05)',
          '--w-code': '#1b1d22',
          '--w-accent': '#2dd4bf',
          '--w-accent-tint': 'rgba(45,212,191,0.12)',
        } as React.CSSProperties)
      : ({
          '--w-bg': 'var(--card)',
          '--w-soft': 'var(--bg-soft)',
          '--w-panel': 'var(--card-subtle)',
          '--w-title': 'var(--title)',
          '--w-ink': 'var(--ink)',
          '--w-muted': 'var(--muted)',
          '--w-faint': 'var(--faint)',
          '--w-line': 'var(--line-strong)',
          '--w-wash': 'var(--wash)',
          '--w-code': 'var(--bg-soft)',
          '--w-accent': 'var(--accent)',
          '--w-accent-tint': 'var(--accent-tint)',
        } as React.CSSProperties);

  return (
    <div
      data-forced-theme={themeAttr}
      style={surfaceVars}
      className="w-full select-none text-left [background:var(--w-bg)] [color:var(--w-ink)]"
    >
      {/* Clean native browser title bar */}
      <div className="flex h-10 items-center justify-between border-b px-3.5 [border-color:var(--w-line)] [background:var(--w-soft)]">
        <div className="flex items-center gap-1.5" aria-hidden="true">
          <span className="h-2.5 w-2.5 rounded-full bg-current opacity-15" />
          <span className="h-2.5 w-2.5 rounded-full bg-current opacity-15" />
          <span className="h-2.5 w-2.5 rounded-full bg-current opacity-15" />
        </div>

        <div className="flex max-w-[340px] items-center gap-1.5 truncate px-2 font-mono text-[12px] [color:var(--w-muted)]">
          <span className="h-1.5 w-1.5 shrink-0 rounded-full [background:var(--w-accent)]" />
          <span className="truncate">{labels.address}</span>
        </div>

        <div className="hidden items-center gap-1.5 font-mono text-[12px] sm:flex [color:var(--w-faint)]">
          <span>{labels.turns}</span>
        </div>
      </div>

      {/* Main split workbench: AI chat document (left) + Ophel panel (right) */}
      <div
        className={`grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_328px] ${
          compact ? 'lg:min-h-[410px]' : 'lg:min-h-[430px]'
        }`}
      >
        {/* Left: Clean AI Chat Reading Canvas (condensed on narrow mobile so Ophel panel stays above fold) */}
        <div className="hidden flex-col justify-between p-5 sm:p-6 lg:flex lg:p-7">
          <div className="space-y-4">
            {/* User prompt row (flat soft tint, no nested shadow box) */}
            <div className="flex justify-end">
              <div className="max-w-[85%] rounded-xl px-3.5 py-2 text-[13px] leading-relaxed [background:var(--w-soft)] [color:var(--w-title)]">
                {activePromptHeader}
              </div>
            </div>

            {/* Active AI response section synced with outline click */}
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-[13px] font-medium [color:var(--w-accent)]">
                <BookOpen className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{activeDoc.heading}</span>
              </div>

              <p className="text-[13.5px] leading-[1.65] [color:var(--w-ink)]">
                {activeDoc.summary}
              </p>

              <ul className="space-y-1.5 pl-0 text-[13px] leading-relaxed [color:var(--w-muted)]">
                {activeDoc.bullets.map((b) => (
                  <li key={b} className="flex items-start gap-2">
                    <span
                      className="mt-[8px] h-1 w-1 shrink-0 rounded-full [background:var(--w-accent)]"
                      aria-hidden="true"
                    />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>

              {/* Crisp code snippet */}
              <div className="overflow-hidden rounded-[9px] border [border-color:var(--w-line)] [background:var(--w-code)]">
                <div className="flex items-center justify-between border-b px-3 py-1.5 font-mono text-[12px] [border-color:var(--w-line)] [color:var(--w-faint)]">
                  <span>{activeDoc.codeLang}</span>
                  <span>{labels.cleanCopy}</span>
                </div>
                <pre className="m-0 overflow-x-auto px-3.5 py-2.5 font-mono text-[12px] leading-[1.58] [color:var(--w-title)]">
                  <code>{activeDoc.code}</code>
                </pre>
              </div>
            </div>
          </div>

          {/* Subtle faded next section hint */}
          <div className="mt-4 flex items-center justify-between border-t pt-3 text-[12px] [border-color:var(--w-line)] [color:var(--w-faint)]">
            <span className="truncate">
              {locale === 'zh'
                ? '点击右侧任意目录章节，左侧正文实时联动定位'
                : 'Click any heading in Ophel on the right to jump instantly'}
            </span>
            <span className="shrink-0 font-mono text-[12px]">⌘K · ⌥D</span>
          </div>
        </div>

        {/* Right: Crisp Ophel Side Panel */}
        <aside
          aria-label={locale === 'zh' ? 'Ophel 侧边工作台预览' : 'Ophel side panel preview'}
          className="flex flex-col border-t lg:border-l lg:border-t-0 [border-color:var(--w-line)] [background:var(--w-panel)]"
        >
          {/* Panel header */}
          <div className="flex h-11 items-center justify-between border-b px-3.5 [border-color:var(--w-line)]">
            <div className="flex items-center gap-2">
              <img
                src="/logo.png"
                alt=""
                width="18"
                height="18"
                className="h-[18px] w-[18px] rounded-[4px]"
              />
              <span className="text-[13px] font-semibold tracking-[-0.01em] [color:var(--w-title)]">
                Ophel
              </span>
            </div>
            <div className="flex items-center gap-1 [color:var(--w-faint)]" aria-hidden="true">
              <span className="inline-flex h-6 w-6 items-center justify-center rounded-md [background:var(--w-wash)]">
                {isDarkForced ? (
                  <Sun className="h-3.5 w-3.5" />
                ) : isLightForced ? (
                  <Moon className="h-3.5 w-3.5" />
                ) : (
                  <>
                    <Sun className="ws-auto-sun h-3.5 w-3.5" />
                    <Moon className="ws-auto-moon h-3.5 w-3.5" />
                  </>
                )}
              </span>
              <span className="inline-flex h-6 w-6 items-center justify-center rounded-md">
                <Settings className="h-3.5 w-3.5" />
              </span>
            </div>
          </div>

          {/* 3 Panel Tabs */}
          <div
            className="grid grid-cols-3 border-b px-2 pt-1 [border-color:var(--w-line)]"
            role={interactive ? 'tablist' : undefined}
          >
            {(
              [
                { id: 'outline', label: labels.tabs.outline, Icon: ListTree },
                { id: 'chats', label: labels.tabs.chats, Icon: MessageSquare },
                { id: 'prompts', label: labels.tabs.prompts, Icon: Sparkles },
              ] as const
            ).map(({ id, label, Icon }) => {
              const selected = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  role={interactive ? 'tab' : undefined}
                  aria-selected={interactive ? selected : undefined}
                  tabIndex={interactive ? 0 : -1}
                  onClick={() => interactive && setActiveTab(id)}
                  className={`relative inline-flex h-9 items-center justify-center gap-1.5 text-[12px] font-medium transition-colors ${
                    interactive ? 'cursor-pointer' : 'pointer-events-none'
                  } ${selected ? '[color:var(--w-title)]' : '[color:var(--w-muted)] hover:[color:var(--w-title)]'}`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{label}</span>
                  {selected && (
                    <span
                      className="absolute inset-x-3 bottom-0 h-[1.5px] rounded-full [background:var(--w-accent)]"
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Tab Body */}
          {activeTab === 'outline' && (
            <div className="flex flex-1 flex-col justify-between">
              <div className="p-3">
                {/* Inline search + user questions toggle + star toggle */}
                <div className="flex items-center gap-1.5">
                  <div className="flex min-w-0 flex-1 items-center gap-1.5 rounded-[7px] px-2.5 py-1.5 text-[12px] [background:var(--w-soft)] [box-shadow:inset_0_0_0_0.5px_var(--w-line)]">
                    <Search
                      className="h-3.5 w-3.5 shrink-0 [color:var(--w-faint)]"
                      aria-hidden="true"
                    />
                    {interactive ? (
                      <input
                        type="text"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder={labels.searchPlaceholder}
                        aria-label={labels.searchPlaceholder}
                        className="w-full bg-transparent text-[12px] outline-none [color:var(--w-title)] placeholder:[color:var(--w-faint)]"
                      />
                    ) : (
                      <span className="truncate [color:var(--w-faint)]">
                        {labels.searchPlaceholder}
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    tabIndex={interactive ? 0 : -1}
                    onClick={() => {
                      if (!interactive) return;
                      setShowQueries((prev) => {
                        const next = !prev;
                        if (!next && maxDepth === 0) setMaxDepth(6);
                        return next;
                      });
                    }}
                    aria-label={labels.toggleQueries}
                    aria-pressed={showQueries}
                    title={labels.toggleQueries}
                    className={`inline-flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-[7px] transition-colors ${
                      interactive ? 'cursor-pointer' : 'pointer-events-none'
                    } ${
                      showQueries
                        ? '[background:var(--w-accent-tint)] [color:var(--w-accent)]'
                        : '[background:var(--w-soft)] [color:var(--w-muted)] hover:[color:var(--w-title)]'
                    }`}
                  >
                    <MessageSquareText className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    tabIndex={interactive ? 0 : -1}
                    onClick={() => interactive && setOnlyStarred((v) => !v)}
                    aria-label={labels.starredOnly}
                    aria-pressed={onlyStarred}
                    title={labels.starredOnly}
                    className={`inline-flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-[7px] transition-colors ${
                      interactive ? 'cursor-pointer' : 'pointer-events-none'
                    } ${
                      onlyStarred
                        ? '[background:var(--w-accent-tint)] [color:var(--w-accent)]'
                        : '[background:var(--w-soft)] [color:var(--w-muted)] hover:[color:var(--w-title)]'
                    }`}
                  >
                    <Star
                      className={`h-3.5 w-3.5 ${onlyStarred ? 'fill-current' : ''}`}
                      aria-hidden="true"
                    />
                  </button>
                </div>

                {/* Full 0–6 depth control (User Questions + H1–H6) */}
                <div className="mt-2.5 flex items-center justify-between gap-1.5 px-0.5 text-[12px] [color:var(--w-faint)]">
                  <span className="inline-flex min-w-0 items-center gap-1 truncate">
                    <SlidersHorizontal className="h-3 w-3 shrink-0" aria-hidden="true" />
                    <span className="truncate">{depthSummary}</span>
                  </span>
                  <div className="flex shrink-0 items-center gap-0.5">
                    {[0, 1, 2, 3, 4, 5, 6].map((d) => {
                      const isSelected = !onlyStarred && maxDepth === d;
                      const isIncluded = !onlyStarred && d < maxDepth;
                      return (
                        <button
                          key={d}
                          type="button"
                          tabIndex={interactive ? 0 : -1}
                          title={d === 0 ? labels.depthZeroTitle : labels.depthLevelTitle(d)}
                          onClick={() => {
                            if (!interactive) return;
                            setOnlyStarred(false);
                            if (d === 0) setShowQueries(true);
                            setMaxDepth(d);
                          }}
                          className={`inline-flex h-5 w-[19px] items-center justify-center rounded text-[12px] font-mono transition-colors ${
                            interactive ? 'cursor-pointer' : 'pointer-events-none'
                          } ${
                            isSelected
                              ? '[background:var(--w-accent-tint)] [color:var(--w-accent)] font-semibold'
                              : isIncluded
                                ? '[color:var(--w-muted)] hover:[background:var(--w-wash)]'
                                : '[color:var(--w-faint)] opacity-60 hover:[background:var(--w-wash)] hover:opacity-100'
                          }`}
                        >
                          {d === 0 ? 'Q' : d}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* User questions + multi-level heading tree list */}
                <ul className="mt-2.5 space-y-0.5">
                  {visibleOutline.length === 0 ? (
                    <li className="py-8 text-center text-[12px] [color:var(--w-faint)]">
                      {labels.emptyOutline}
                    </li>
                  ) : (
                    visibleOutline.map((node, index) => {
                      const isCurrent = node.id === activeId;
                      const isStarred = !!starredIds[node.id];
                      const isQuestion = node.level === 0;
                      const indentClass = isQuestion
                        ? 'pl-2'
                        : node.level === 1
                          ? 'pl-3'
                          : node.level === 2
                            ? 'pl-6'
                            : 'pl-9';
                      return (
                        <li
                          key={node.id}
                          className={`group flex items-center justify-between gap-1 rounded-[7px] pr-1.5 transition-colors ${
                            isQuestion && index > 0 ? 'mt-1.5' : ''
                          } ${
                            isCurrent
                              ? '[background:var(--w-accent-tint)] [color:var(--w-accent)] font-medium'
                              : isQuestion
                                ? '[background:var(--w-soft)] [color:var(--w-title)] hover:[background:var(--w-wash)]'
                                : '[color:var(--w-ink)] hover:[background:var(--w-wash)]'
                          }`}
                        >
                          <button
                            type="button"
                            tabIndex={interactive ? 0 : -1}
                            onClick={() => handleSelectNode(node.id)}
                            className={`flex min-w-0 flex-1 items-center gap-1.5 py-1.5 text-left text-[12.5px] ${indentClass} ${
                              interactive ? 'cursor-pointer' : 'pointer-events-none'
                            }`}
                          >
                            {isQuestion ? (
                              <>
                                <span
                                  className="h-3.5 w-[2px] shrink-0 rounded-full [background:var(--w-accent)]"
                                  aria-hidden="true"
                                />
                                <MessageSquareText
                                  className="h-3 w-3 shrink-0 [color:var(--w-accent)]"
                                  aria-hidden="true"
                                />
                                <span className="shrink-0 font-mono text-[12px] font-semibold [color:var(--w-accent)]">
                                  Q{node.turn}
                                </span>
                                <span className="truncate font-medium">{node.title}</span>
                              </>
                            ) : (
                              <>
                                {node.level === 1 ? (
                                  <ChevronDown
                                    className="h-3 w-3 shrink-0 opacity-50"
                                    aria-hidden="true"
                                  />
                                ) : (
                                  <ChevronRight
                                    className="h-3 w-3 shrink-0 opacity-35"
                                    aria-hidden="true"
                                  />
                                )}
                                <span className="truncate">{node.title}</span>
                              </>
                            )}
                          </button>

                          <button
                            type="button"
                            tabIndex={interactive ? 0 : -1}
                            onClick={(e) => toggleStar(e, node.id)}
                            aria-label={isStarred ? 'Unstar' : 'Star'}
                            className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded transition-opacity ${
                              interactive ? 'cursor-pointer' : 'pointer-events-none'
                            } ${
                              isStarred
                                ? 'text-amber-500 opacity-100'
                                : 'opacity-0 group-hover:opacity-60 focus-visible:opacity-100 hover:!opacity-100 [color:var(--w-faint)]'
                            }`}
                          >
                            <Star
                              className={`h-3 w-3 ${isStarred ? 'fill-current' : ''}`}
                              aria-hidden="true"
                            />
                          </button>
                        </li>
                      );
                    })
                  )}
                </ul>
              </div>

              {/* Panel footer: Top / Return Anchor / Bottom */}
              <div className="flex items-center justify-between gap-2 border-t px-3 py-2.5 [border-color:var(--w-line)]">
                <button
                  type="button"
                  tabIndex={interactive ? 0 : -1}
                  onClick={() => handleSelectNode('q1')}
                  className={`inline-flex h-7 flex-1 items-center justify-center gap-1 rounded-[7px] text-[12px] font-medium transition-colors [background:var(--w-soft)] [color:var(--w-muted)] hover:[color:var(--w-title)] ${
                    interactive ? 'cursor-pointer' : 'pointer-events-none'
                  }`}
                >
                  <ArrowUp className="h-3 w-3" aria-hidden="true" />
                  <span>{labels.top}</span>
                </button>

                <button
                  type="button"
                  tabIndex={interactive ? 0 : -1}
                  onClick={handleAnchorReturn}
                  title={labels.anchorTitle}
                  aria-label={labels.anchorTitle}
                  className={`inline-flex h-7 w-8 shrink-0 items-center justify-center rounded-[7px] transition-colors [background:var(--w-accent-tint)] [color:var(--w-accent)] ${
                    interactive ? 'cursor-pointer' : 'pointer-events-none'
                  }`}
                >
                  <Anchor className="h-3.5 w-3.5" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  tabIndex={interactive ? 0 : -1}
                  onClick={() => handleSelectNode('runbook')}
                  className={`inline-flex h-7 flex-1 items-center justify-center gap-1 rounded-[7px] text-[12px] font-medium transition-colors [background:var(--w-soft)] [color:var(--w-muted)] hover:[color:var(--w-title)] ${
                    interactive ? 'cursor-pointer' : 'pointer-events-none'
                  }`}
                >
                  <ArrowDown className="h-3 w-3" aria-hidden="true" />
                  <span>{labels.bottom}</span>
                </button>
              </div>
            </div>
          )}

          {activeTab === 'chats' && (
            <div className="flex flex-1 flex-col gap-3 p-3">
              <div className="flex items-center justify-between rounded-[7px] px-2.5 py-1.5 text-[12px] font-medium [background:var(--w-soft)] [color:var(--w-muted)]">
                <span>{labels.workspace}</span>
                <span className="font-mono text-[12px] [color:var(--w-accent)]">
                  {labels.localTag}
                </span>
              </div>

              {CHATS_DATA[locale].map((group) => (
                <div key={group.folder} className="space-y-1">
                  <div className="flex items-center justify-between px-1.5 text-[12px] font-medium [color:var(--w-muted)]">
                    <span className="inline-flex items-center gap-1.5">
                      <Folder className="h-3.5 w-3.5 opacity-70" aria-hidden="true" />
                      <span>{group.folder}</span>
                    </span>
                    <span className="font-mono text-[12px] opacity-70">{group.count}</span>
                  </div>
                  <div className="space-y-1">
                    {group.items.map((item) => (
                      <div
                        key={item.title}
                        className="rounded-[8px] px-2.5 py-2 [background:var(--w-soft)]"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="truncate text-[12.5px] font-medium [color:var(--w-title)]">
                            {item.title}
                          </span>
                          {item.pinned && (
                            <Pin
                              className="h-3 w-3 shrink-0 [color:var(--w-accent)]"
                              aria-hidden="true"
                            />
                          )}
                        </div>
                        <div className="mt-1 flex items-center justify-between text-[12px] [color:var(--w-faint)]">
                          <span className="inline-flex items-center gap-1.5">
                            <span
                              className="h-1.5 w-1.5 rounded-full"
                              style={{ backgroundColor: item.color }}
                              aria-hidden="true"
                            />
                            <span>{item.tag}</span>
                          </span>
                          <span>{item.time}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'prompts' && (
            <div className="flex flex-1 flex-col gap-2.5 p-3">
              {PROMPTS_DATA[locale].map((prompt) => {
                const isQueued = copiedPrompt === prompt.title;
                return (
                  <div key={prompt.title} className="rounded-[9px] p-3 [background:var(--w-soft)]">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[12.5px] font-medium [color:var(--w-title)]">
                        {prompt.title}
                      </span>
                      <button
                        type="button"
                        tabIndex={interactive ? 0 : -1}
                        onClick={() => {
                          if (!interactive) return;
                          setCopiedPrompt(prompt.title);
                          window.setTimeout(() => setCopiedPrompt(null), 1600);
                        }}
                        className={`inline-flex h-6 items-center gap-1 rounded-md px-2 text-[12px] font-medium transition-colors ${
                          interactive ? 'cursor-pointer' : 'pointer-events-none'
                        } ${
                          isQueued
                            ? '[background:var(--w-accent-tint)] [color:var(--w-accent)]'
                            : '[background:var(--w-bg)] [color:var(--w-muted)] hover:[color:var(--w-title)]'
                        }`}
                      >
                        {isQueued && <Check className="h-3 w-3" aria-hidden="true" />}
                        <span>{isQueued ? labels.queued : labels.queueBtn}</span>
                      </button>
                    </div>
                    <p className="mt-1.5 line-clamp-2 text-[12px] leading-relaxed [color:var(--w-muted)]">
                      {prompt.body}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1">
                      {prompt.vars.map((v) => (
                        <span
                          key={v}
                          className="rounded px-1.5 py-0.5 font-mono text-[12px] [background:var(--w-accent-tint)] [color:var(--w-accent)]"
                        >
                          {v}
                        </span>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
