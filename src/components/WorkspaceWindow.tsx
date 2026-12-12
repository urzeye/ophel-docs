import React, { useEffect, useRef, useState } from 'react';
import {
  AddToQueueIcon,
  AnchorIcon,
  BatchIcon,
  CheckIcon,
  ChevronDownIcon,
  ClearIcon,
  CollapseAllIcon,
  ConversationIcon,
  CopyIcon,
  DeleteIcon,
  EditIcon,
  ExpandAllIcon,
  ExportIcon,
  EyeIcon,
  FolderMoveIcon,
  FolderPlusIcon,
  GlobeIcon,
  ImportIcon,
  LevelZeroQueryIcon,
  LocateIcon,
  MinimizeIcon,
  MoreHorizontalIcon,
  OutlineIcon,
  PinIcon,
  PlusIcon,
  PromptIcon,
  PromptQueueIcon,
  ScrollBottomIcon,
  ScrollTopIcon,
  SearchIcon,
  SettingsIcon,
  SnapToEdgeIcon,
  SparkleIcon,
  StarIcon,
  SyncIcon,
  TagIcon,
  ThemeDarkIcon,
  ThemeLightIcon,
  TimeIcon,
  UserQueryIcon,
  VariableIcon,
} from './OphelPanelIcons';
import { WorkspaceExportModal, type ExportModalMode } from './WorkspaceExportModal';
import { WorkspaceCodeBlock } from './WorkspaceCodeBlock';
import { WorkspaceLaunchRetroView } from './WorkspaceLaunchRetroView';

export type WorkspaceTab = 'outline' | 'chats' | 'prompts';

/** Official DeepSeek DeepThink / thinking-chain atom glyph */
function DeepSeekThinkIcon({ size = 16 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="shrink-0"
    >
      <path
        d="M8.00192 6.64454C8.75026 6.64454 9.35732 7.25169 9.35739 8.00001C9.35739 8.74838 8.7503 9.35548 8.00192 9.35548C7.25367 9.35533 6.64743 8.74829 6.64743 8.00001C6.6475 7.25178 7.25371 6.64468 8.00192 6.64454Z"
        fill="currentColor"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M9.97165 1.29981C11.5853 0.718916 13.271 0.642197 14.3144 1.68555C15.3577 2.72902 15.2811 4.41466 14.7002 6.02833C14.4707 6.66561 14.1504 7.32937 13.75 8.00001C14.1504 8.67062 14.4707 9.33444 14.7002 9.97169C15.2811 11.5854 15.3578 13.271 14.3144 14.3145C13.271 15.3579 11.5854 15.2811 9.97165 14.7002C9.3344 14.4708 8.67059 14.1505 7.99997 13.75C7.32933 14.1505 6.66558 14.4708 6.02829 14.7002C4.41461 15.2811 2.72899 15.3578 1.68552 14.3145C0.642155 13.271 0.71887 11.5854 1.29977 9.97169C1.52915 9.33454 1.84865 8.67049 2.24899 8.00001C1.84866 7.32953 1.52915 6.66544 1.29977 6.02833C0.718852 4.41459 0.64207 2.729 1.68552 1.68555C2.72897 0.642112 4.41456 0.718887 6.02829 1.29981C6.66541 1.52918 7.32949 1.8487 7.99997 2.24903C8.67045 1.84869 9.33451 1.52919 9.97165 1.29981ZM12.9404 9.2129C12.4391 9.893 11.8616 10.5681 11.2148 11.2149C10.568 11.8616 9.89296 12.4391 9.21286 12.9404C9.62532 13.1579 10.0271 13.338 10.4121 13.4766C11.9146 14.0174 12.9172 13.8738 13.3955 13.3955C13.8737 12.9173 14.0174 11.9146 13.4765 10.4121C13.3379 10.0271 13.1578 9.62535 12.9404 9.2129ZM3.05856 9.2129C2.84121 9.62523 2.66197 10.0272 2.52341 10.4121C1.98252 11.9146 2.12627 12.9172 2.60446 13.3955C3.08278 13.8737 4.08544 14.0174 5.58786 13.4766C5.97264 13.338 6.37389 13.1577 6.7861 12.9404C6.10624 12.4393 5.43168 11.8614 4.78513 11.2149C4.13823 10.5679 3.55992 9.89313 3.05856 9.2129ZM7.99899 3.792C7.23179 4.31419 6.45306 4.95512 5.70407 5.70411C4.95509 6.45309 4.31415 7.23184 3.79196 7.99903C4.3143 8.76666 4.95471 9.54653 5.70407 10.2959C6.45309 11.0449 7.23271 11.6848 7.99997 12.207C8.76725 11.6848 9.54683 11.0449 10.2959 10.2959C11.0449 9.54686 11.6848 8.76729 12.207 8.00001C11.6848 7.23275 11.0449 6.45312 10.2959 5.70411C9.5465 4.95475 8.76662 4.31434 7.99899 3.792ZM5.58786 2.52344C4.08533 1.98255 3.08272 2.12625 2.60446 2.6045C2.12621 3.08275 1.98252 4.08536 2.52341 5.5879C2.66189 5.97253 2.8414 6.37409 3.05856 6.78614C3.55983 6.10611 4.1384 5.43189 4.78513 4.78516C5.43186 4.13843 6.10606 3.55987 6.7861 3.0586C6.37405 2.84144 5.97249 2.66192 5.58786 2.52344ZM13.3955 2.6045C12.9172 2.12631 11.9146 1.98257 10.4121 2.52344C10.0272 2.66201 9.62519 2.84125 9.21286 3.0586C9.8931 3.55996 10.5679 4.13827 11.2148 4.78516C11.8614 5.43172 12.4392 6.10627 12.9404 6.78614C13.1577 6.37393 13.338 5.97267 13.4765 5.5879C14.0174 4.08549 13.8736 3.08281 13.3955 2.6045Z"
        fill="currentColor"
      />
    </svg>
  );
}

interface WorkspaceWindowProps {
  locale?: 'en' | 'zh';
  forcedTheme?: 'light' | 'dark' | 'auto';
  themeOverrides?: React.CSSProperties;
  onHeaderThemeToggle?: (originEl: HTMLButtonElement) => void;
  onActiveTabChange?: (tab: WorkspaceTab) => void;
  interactive?: boolean;
  defaultTab?: WorkspaceTab;
  defaultChatId?: string;
  compact?: boolean;
  autoDemoJumpId?: string;
  autoDemoSequence?: readonly string[];
}

interface OutlineNode {
  id: string;
  /** 0 = User question, 1–6 = Markdown H1–H6 */
  level: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  title: string;
  emoji?: string;
  starred?: boolean;
  hasChildren?: boolean;
  turn: number;
}

interface DocSection {
  heading: string;
  emoji: string;
  summary: string;
  bullets: string[];
  code: string;
  codeLang: string;
  turn: number;
}

interface ChatTagDef {
  id: string;
  label: string;
  bg: string;
  text: string;
}

interface ChatItem {
  id: string;
  title: string;
  pinned?: boolean;
  tags: string[];
  docKey: string;
}

interface ChatFolder {
  id: string;
  name: string;
  emoji: string;
  tint: string;
  isInbox?: boolean;
  items: ChatItem[];
}

interface PromptEntry {
  id: string;
  title: string;
  category: string;
  platforms: string[];
  varCount: number;
  pinned?: boolean;
  recent?: boolean;
  summary: string;
  previewLines: Array<
    | { type: 'paragraph'; parts: Array<{ text: string; isVar?: boolean }> }
    | { type: 'heading'; text: string }
    | { type: 'list'; items: Array<Array<{ text: string; isVar?: boolean }>> }
  >;
}

interface ChainEntry {
  id: string;
  title: string;
  emoji: string;
  steps: string[];
  varCount: number;
}

/** Exact Ophel OutlineTab user query badge: 💬 emoji + circular turn index pill */
function UserQueryBadge({ turn }: { turn: number }) {
  return (
    <span className="relative mr-1 inline-flex h-[22px] w-[22px] shrink-0 items-center justify-center">
      <span className="text-[14px] leading-none" aria-hidden="true">
        💬
      </span>
      <span
        className="absolute -right-[4px] -bottom-[2px] z-10 flex h-[13px] min-w-[13px] items-center justify-center rounded-full px-[3px] text-[9.5px] font-bold leading-none tabular-nums"
        style={{
          color: 'var(--gh-badge-text)',
          background: 'var(--gh-badge-bg)',
          border: '1px solid var(--gh-badge-border)',
          boxShadow: '0 0 0 1.5px var(--gh-badge-shadow)',
        }}
      >
        {turn}
      </span>
    </span>
  );
}

const OUTLINE_DATA: Record<'en' | 'zh', OutlineNode[]> = {
  zh: [
    {
      id: 'q1',
      level: 0,
      turn: 1,
      hasChildren: true,
      title: '从 0 到 1 设计全球多活、多租户实时知识引擎架构，要求 RPO = 0 且支持大客户独立分片。',
    },
    {
      id: 'overview',
      level: 1,
      turn: 1,
      emoji: '🎯',
      hasChildren: true,
      title: '核心架构目标与约束',
    },
    { id: 'latency', level: 2, turn: 1, emoji: '⚡', starred: true, title: '全球低延迟与多活 SLO' },
    {
      id: 'isolation',
      level: 1,
      turn: 1,
      emoji: '🔐',
      hasChildren: true,
      starred: true,
      title: '多租户数据隔离方案',
    },
    {
      id: 'logical',
      level: 2,
      turn: 1,
      emoji: '🛡️',
      hasChildren: true,
      title: '行级策略与租户上下文注入',
    },
    {
      id: 'physical',
      level: 3,
      turn: 1,
      emoji: '🚀',
      hasChildren: true,
      title: '大客户独立集群与路由表',
    },
    { id: 'kms', level: 4, turn: 1, emoji: '🔑', title: '区域 KMS 密钥轮换与合规驻留' },
    {
      id: 'q2',
      level: 0,
      turn: 2,
      hasChildren: true,
      title: '补充跨可用区脑裂防护方案与月度灰度演练检查清单。',
    },
    {
      id: 'failover',
      level: 1,
      turn: 2,
      emoji: '🧭',
      hasChildren: true,
      starred: true,
      title: '跨可用区容灾与自动降级',
    },
    {
      id: 'runbook',
      level: 2,
      turn: 2,
      emoji: '📋',
      hasChildren: true,
      title: '脑裂防护与租约切换手册',
    },
    { id: 'canary', level: 3, turn: 2, emoji: '🚦', title: '月度故障注入与演练清单' },
    {
      id: 'q3',
      level: 0,
      turn: 3,
      hasChildren: true,
      title: '给出生产级可观测性告警阈值、Trace 采样策略与 10 万 QPS 压测基线。',
    },
    {
      id: 'metrics',
      level: 1,
      turn: 3,
      emoji: '📊',
      hasChildren: true,
      starred: true,
      title: '核心可观测性与黄金指标',
    },
    { id: 'tracing', level: 2, turn: 3, emoji: '🔎', title: '租户级 Trace 采样与慢查询脱敏' },
    { id: 'benchmark', level: 2, turn: 3, emoji: '🧪', title: '10 万 QPS 压测与回归基线' },
    {
      id: 'q4',
      level: 0,
      turn: 4,
      hasChildren: true,
      title: '混合检索管道怎么同时兼顾向量语义召回与租户 ACL 实时生效？',
    },
    {
      id: 'rag-pipeline',
      level: 1,
      turn: 4,
      emoji: '🧠',
      hasChildren: true,
      starred: true,
      title: '混合检索与权限前置过滤',
    },
    {
      id: 'vector-index',
      level: 2,
      turn: 4,
      emoji: '🗂️',
      hasChildren: true,
      title: '分区 HNSW 索引与热冷分层',
    },
    {
      id: 'acl-filter',
      level: 3,
      turn: 4,
      emoji: '🔒',
      hasChildren: true,
      title: '毫秒级权限位图与撤权传播',
    },
    { id: 'rerank-cache', level: 4, turn: 4, emoji: '⚖️', title: '重排结果缓存与语义去重' },
    {
      id: 'q5',
      level: 0,
      turn: 5,
      hasChildren: true,
      title: '增量索引与 CDC 同步链路如何避免写放大和乱序覆盖？',
    },
    {
      id: 'cdc-stream',
      level: 1,
      turn: 5,
      emoji: '🔄',
      hasChildren: true,
      starred: true,
      title: 'CDC 增量同步与乱序幂等',
    },
    {
      id: 'outbox',
      level: 2,
      turn: 5,
      emoji: '📦',
      hasChildren: true,
      title: 'Transactional Outbox 与微批合并',
    },
    {
      id: 'backfill',
      level: 3,
      turn: 5,
      emoji: '🧱',
      hasChildren: true,
      title: '索引重建与双写灰度切流',
    },
    { id: 'dlq-replay', level: 4, turn: 5, emoji: '🧯', title: '死信队列分级重试与积压反压' },
    {
      id: 'q6',
      level: 0,
      turn: 6,
      hasChildren: true,
      title: '最后算一笔账：百万级文档规模下如何系统压降存储与推理成本？',
    },
    {
      id: 'finops',
      level: 1,
      turn: 6,
      emoji: '💰',
      hasChildren: true,
      starred: true,
      title: '成本拆解与多级降本策略',
    },
    {
      id: 'quantization',
      level: 2,
      turn: 6,
      emoji: '🗜️',
      hasChildren: true,
      title: '向量二值量化与分层对象存储',
    },
    {
      id: 'prompt-cache',
      level: 3,
      turn: 6,
      emoji: '♻️',
      hasChildren: true,
      title: '前缀缓存命中率优化与配额限流',
    },
    { id: 'cost-guard', level: 4, turn: 6, emoji: '📉', title: '租户级预算熔断与异常用量告警' },
  ],
  en: [
    {
      id: 'q1',
      level: 0,
      turn: 1,
      hasChildren: true,
      title:
        'Design a global multi-region, multi-tenant knowledge engine with RPO = 0 and seamless shard promotion.',
    },
    {
      id: 'overview',
      level: 1,
      turn: 1,
      emoji: '🎯',
      hasChildren: true,
      title: 'Architecture Goals & SLOs',
    },
    {
      id: 'latency',
      level: 2,
      turn: 1,
      emoji: '⚡',
      starred: true,
      title: 'Multi-Region Latency Budget',
    },
    {
      id: 'isolation',
      level: 1,
      turn: 1,
      emoji: '🔐',
      hasChildren: true,
      starred: true,
      title: 'Multi-Tenant Isolation Model',
    },
    {
      id: 'logical',
      level: 2,
      turn: 1,
      emoji: '🛡️',
      hasChildren: true,
      title: 'Row-Level Policies & Context',
    },
    {
      id: 'physical',
      level: 3,
      turn: 1,
      emoji: '🚀',
      hasChildren: true,
      title: 'Dedicated Shards & Routing',
    },
    { id: 'kms', level: 4, turn: 1, emoji: '🔑', title: 'Regional KMS Rotation & Residency' },
    {
      id: 'q2',
      level: 0,
      turn: 2,
      hasChildren: true,
      title: 'Add cross-AZ split-brain fencing mechanics and a monthly canary game-day checklist.',
    },
    {
      id: 'failover',
      level: 1,
      turn: 2,
      emoji: '🧭',
      hasChildren: true,
      starred: true,
      title: 'Cross-AZ Failover & Recovery',
    },
    {
      id: 'runbook',
      level: 2,
      turn: 2,
      emoji: '📋',
      hasChildren: true,
      title: 'Split-Brain Mitigation Runbook',
    },
    { id: 'canary', level: 3, turn: 2, emoji: '🚦', title: 'Monthly Chaos Drill Checklist' },
    {
      id: 'q3',
      level: 0,
      turn: 3,
      hasChildren: true,
      title:
        'Define production observability alert thresholds, trace sampling, and a 100k QPS load baseline.',
    },
    {
      id: 'metrics',
      level: 1,
      turn: 3,
      emoji: '📊',
      hasChildren: true,
      starred: true,
      title: 'Observability & Golden Signals',
    },
    { id: 'tracing', level: 2, turn: 3, emoji: '🔎', title: 'Tenant Trace Sampling & Redaction' },
    { id: 'benchmark', level: 2, turn: 3, emoji: '🧪', title: '100k QPS Load Test Baseline' },
    {
      id: 'q4',
      level: 0,
      turn: 4,
      hasChildren: true,
      title:
        'How should the hybrid retrieval pipeline combine vector recall with real-time tenant ACL enforcement?',
    },
    {
      id: 'rag-pipeline',
      level: 1,
      turn: 4,
      emoji: '🧠',
      hasChildren: true,
      starred: true,
      title: 'Hybrid Retrieval & Pre-Filter ACLs',
    },
    {
      id: 'vector-index',
      level: 2,
      turn: 4,
      emoji: '🗂️',
      hasChildren: true,
      title: 'Partitioned HNSW & Hot-Cold Tiers',
    },
    {
      id: 'acl-filter',
      level: 3,
      turn: 4,
      emoji: '🔒',
      hasChildren: true,
      title: 'Millisecond ACL Bitmaps & Revocation',
    },
    { id: 'rerank-cache', level: 4, turn: 4, emoji: '⚖️', title: 'Rerank Cache & Semantic Dedup' },
    {
      id: 'q5',
      level: 0,
      turn: 5,
      hasChildren: true,
      title:
        'How do we avoid write amplification and out-of-order overwrites in the incremental CDC indexing pipeline?',
    },
    {
      id: 'cdc-stream',
      level: 1,
      turn: 5,
      emoji: '🔄',
      hasChildren: true,
      starred: true,
      title: 'CDC Pipeline & Idempotent Ordering',
    },
    {
      id: 'outbox',
      level: 2,
      turn: 5,
      emoji: '📦',
      hasChildren: true,
      title: 'Transactional Outbox & Micro-Batching',
    },
    {
      id: 'backfill',
      level: 3,
      turn: 5,
      emoji: '🧱',
      hasChildren: true,
      title: 'Shadow Reindex & Dual-Write Cutover',
    },
    { id: 'dlq-replay', level: 4, turn: 5, emoji: '🧯', title: 'Tiered DLQ Replay & Backpressure' },
    {
      id: 'q6',
      level: 0,
      turn: 6,
      hasChildren: true,
      title:
        'Finally, break down unit economics and how to curb storage and inference spend at 10M+ documents.',
    },
    {
      id: 'finops',
      level: 1,
      turn: 6,
      emoji: '💰',
      hasChildren: true,
      starred: true,
      title: 'Unit Economics & FinOps Guardrails',
    },
    {
      id: 'quantization',
      level: 2,
      turn: 6,
      emoji: '🗜️',
      hasChildren: true,
      title: 'Binary Vector Quantization & Tiered S3',
    },
    {
      id: 'prompt-cache',
      level: 3,
      turn: 6,
      emoji: '♻️',
      hasChildren: true,
      title: 'Prefix Caching & Per-Tenant Quotas',
    },
    {
      id: 'cost-guard',
      level: 4,
      turn: 6,
      emoji: '📉',
      title: 'Budget Circuit Breakers & Spend Alerts',
    },
  ],
};

const DOC_SECTIONS: Record<'en' | 'zh', Record<string, DocSection>> = {
  zh: {
    q1: {
      turn: 1,
      emoji: '💬',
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
      emoji: '🎯',
      heading: '核心架构目标与约束',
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
      emoji: '⚡',
      heading: '全球低延迟与多活 SLO',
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
      emoji: '🔐',
      heading: '多租户数据隔离方案',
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
      emoji: '🛡️',
      heading: '行级策略与租户上下文注入',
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
      emoji: '🚀',
      heading: '大客户独立集群与路由表',
      summary: '通过轻量租户目录服务动态下发数据源映射，迁移过程对业务代码完全透明。',
      bullets: ['支持双写校验后再切流，迁移窗口零停机', '独立 KMS 密钥托管，满足区域数据驻留要求'],
      codeLang: 'json',
      code: `{ "tenant": "acme-eu", "tier": "dedicated", "cluster": "pg-eu-04" }`,
    },
    kms: {
      turn: 1,
      emoji: '🔑',
      heading: '区域 KMS 密钥轮换与合规驻留',
      summary:
        '按租户签发信封加密数据密钥（DEK），由本地区域 KMS 主密钥托管，确保欧盟与亚太数据不出境。',
      bullets: [
        '每 90 天自动轮换 DEK 并保留历史密钥版本号，支持在线无感解密旧快照',
        '支持企业客户接入 BYOK（自带密钥），随时一键吊销立即阻断数据读取',
      ],
      codeLang: 'yaml',
      code: `kms_envelope:
  region_pin: eu-central-1
  rotation_days: 90
  byok_revocation_sla: < 30s`,
    },
    q2: {
      turn: 2,
      emoji: '💬',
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
      emoji: '🧭',
      heading: '跨可用区容灾与自动降级',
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
      emoji: '📋',
      heading: '脑裂防护与租约切换手册',
      summary: '旧主失去多数派心跳后立即自降为只读并拒绝写入，直到重新同步日志追平。',
      bullets: ['客户端内置幂等键与指数退避重试', '状态面板实时标注当前主节点与同步延迟'],
      codeLang: 'ts',
      code: `if (!lease.isValid(now)) {
  throw new ReadOnlyReplicaError('Lease expired, fencing writes');
}`,
    },
    canary: {
      turn: 2,
      emoji: '🚦',
      heading: '月度故障注入与演练清单',
      summary:
        '通过自动化 Chaos 任务定期演练单可用区黑洞、DNS 劫持与慢磁盘注入，用真实指标验证容灾预案不腐化。',
      bullets: [
        '演练前自动校验备份新鲜度与从库复制延迟 < 20ms，否则中止注入',
        '演练后自动输出 RTO、丢失事务数与 P99 抖动报告并归档审计',
      ],
      codeLang: 'yaml',
      code: `chaos_drill:
  schedule: "0 3 1 * *"
  fault: az_network_blackhole
  abort_if_error_rate_gt: 0.005`,
    },
    q3: {
      turn: 3,
      emoji: '💬',
      heading: 'Q3 · 生产可观测性与压测基线',
      summary:
        '围绕延迟、复制滞后与租户隔离错误率建立红线告警，并通过 10 万 QPS 持续混沌压测验证容量裕度。',
      bullets: [
        '关键告警按租户分级聚合，防止单租户抖动引发全局告警风暴',
        '每次发布前自动回放生产读流量镜像并校验 P99 退化不超过 5%',
      ],
      codeLang: 'txt',
      code: `[SLO] p99=94ms · rep_lag=18ms · rls_mismatch=0`,
    },
    metrics: {
      turn: 3,
      emoji: '📊',
      heading: '核心可观测性与黄金指标',
      summary:
        '以延迟、饱和度、复制滞后与连接池等待时长四项指标为核心，接入 Prometheus 与 OpenTelemetry 全链路追踪。',
      bullets: [
        '主从同步延迟超过 250ms 自动将读权重切向健康副本',
        '所有慢查询自动脱敏并携带 tenant_id 与 trace_id 上报',
      ],
      codeLang: 'yaml',
      code: `alerts:
  replication_lag_ms: { warn: 150, critical: 300 }
  rls_context_missing: { critical: 1, page: true }
  pool_wait_p99_ms: { warn: 20, critical: 60 }`,
    },
    tracing: {
      turn: 3,
      emoji: '🔎',
      heading: '租户级 Trace 采样与慢查询脱敏',
      summary:
        '采用尾部采样（Tail-Based Sampling）策略：正常请求 1% 抽样，所有错误或耗时超过 200ms 的链路 100% 留存。',
      bullets: [
        'Trace Span 强制注入 tenant_tier 与 shard_id，秒级定位噪声邻居',
        'SQL 绑定参数在 Collector 边车自动哈希脱敏，杜绝 PII 落入日志',
      ],
      codeLang: 'ts',
      code: `span.setAttributes({
  'tenant.tier': ctx.tier,
  'db.shard': router.shardOf(ctx.tenantId),
  'sampling.keep': latencyMs > 200 || Boolean(err),
});`,
    },
    benchmark: {
      turn: 3,
      emoji: '🧪',
      heading: '10 万 QPS 压测与回归基线',
      summary:
        '在三可用区 90/10 读写混合流量下持续压测 60 分钟，同时注入单可用区断网故障，验证零丢数与无毛刺切流。',
      bullets: [
        '10 万 QPS 稳态下 P99 读取 94ms、写入 186ms，CPU 留有 38% 裕度',
        '故障演练期间写错误率峰值 0.02%，自动重试后全部幂等收敛',
      ],
      codeLang: 'txt',
      code: `wrk2 -t16 -c400 -d60m -R100000 https://edge.ophel.internal/query
  Latency p99: 94.2ms | Errors: 0 | Failover RTO: 14.8s`,
    },
    q4: {
      turn: 4,
      emoji: '💬',
      heading: 'Q4 · 混合检索与租户 ACL 实时生效',
      summary:
        '结合 BM25 词法召回与分区 HNSW 向量检索，在索引扫描前强制注入权限位图，杜绝越权片段进入重排与生成上下文。',
      bullets: [
        '采用 RRF 融合词法与语义双路候选集，兼顾专有名词精确匹配与意图泛化',
        '权限判定下沉到检索层前置过滤，避免后置过滤造成 Top-K 召回空洞',
      ],
      codeLang: 'ts',
      code: `const candidates = await hybridSearch(query, {
  tenantId: ctx.tenantId,
  aclBitmap: await aclStore.getBitmap(ctx.userId),
  topK: 40,
});`,
    },
    'rag-pipeline': {
      turn: 4,
      emoji: '🧠',
      heading: '混合检索与权限前置过滤',
      summary:
        '单次查询并行触发 BM25 倒排索引与稠密向量检索，通过 Reciprocal Rank Fusion（RRF）融合排序，延迟控制在 45ms 以内。',
      bullets: [
        '针对代码标识符、错误码等精确词条动态提升词法权重，防止语义漂移',
        '所有召回候选在离开存储节点前完成 tenant_id 与 ACL 双重断言',
      ],
      codeLang: 'ts',
      code: `export function rrfScore(bm25Rank: number, vecRank: number, k = 60) {
  return 1 / (k + bm25Rank) + 1 / (k + vecRank);
}`,
    },
    'vector-index': {
      turn: 4,
      emoji: '🗂️',
      heading: '分区 HNSW 索引与热冷分层',
      summary:
        '按租户规模自动选择「共享分桶索引」或「独立 HNSW 分区」，活跃 30 天内分片常驻内存，冷分片按需 mmap 加载。',
      bullets: [
        '超千万向量大租户独享图索引，避免高频更新拖慢共享段合并（Compaction）',
        '冷数据段下沉 NVMe + 对象存储缓存，单节点内存占用压降 68%',
      ],
      codeLang: 'yaml',
      code: `hnsw_tiering:
  hot_window_days: 30
  ef_search: 96
  dedicated_threshold_vectors: 2_000_000`,
    },
    'acl-filter': {
      turn: 4,
      emoji: '🔒',
      heading: '毫秒级权限位图与撤权传播',
      summary:
        '将文档所属空间与角色组压缩为 Roaring Bitmap，权限变更通过事件总线在 500ms 内广播至全球边缘检索节点。',
      bullets: [
        '离职员工或回收文档链接在毫秒级失效，无需重建底层向量索引',
        '每个查询响应附带 acl_epoch 版本号，可供安全审计链路回溯验证',
      ],
      codeLang: 'sql',
      code: `SELECT doc_id, score FROM vec_chunks
WHERE tenant_id = $1 AND acl_group_id = ANY($2::int[])
ORDER BY embedding <=> $3 LIMIT 32;`,
    },
    'rerank-cache': {
      turn: 4,
      emoji: '⚖️',
      heading: '重排结果缓存与语义去重',
      summary:
        '对高频相似问句建立租户隔离的语义缓存，并对同一文档重叠切片执行 MMR 去重，避免上下文窗口浪费。',
      bullets: [
        '缓存键严格绑定 (tenant_id, acl_epoch, query_vec_hash)，绝不跨权限复用',
        '同一文档最多保留 2 个高分切片，为跨文档多视角证据留出 Token 预算',
      ],
      codeLang: 'ts',
      code: `const cacheKey = \`rerank:\${ctx.tenantId}:\${aclEpoch}:\${queryHash}\`;
const hit = await redis.getBuffer(cacheKey);`,
    },
    q5: {
      turn: 5,
      emoji: '💬',
      heading: 'Q5 · CDC 增量同步与乱序幂等设计',
      summary:
        '以数据库 WAL 与 Transactional Outbox 作为唯一事实源，配合单调版本号与微批去重消除写放大与乱序覆盖。',
      bullets: [
        '文档连续编辑在 3 秒滑动窗口内折叠为单次向量化任务，减少 70% 无效 Embedding',
        '写入向量库时校验 doc_version > stored_version，彻底免疫消息乱序',
      ],
      codeLang: 'txt',
      code: `[CDC] coalesced=74% · out_of_order_dropped=12 · lag_p99=1.4s`,
    },
    'cdc-stream': {
      turn: 5,
      emoji: '🔄',
      heading: 'CDC 增量同步与乱序幂等',
      summary:
        '消费 PostgreSQL 逻辑复制槽将变更写入 Kafka，按 (tenant_id, doc_id) 分区保序，并携带逻辑时钟版本实现幂等覆盖。',
      bullets: [
        '仅当切片内容 SHA-256 发生变化时才触发重新向量化，未改段落直接复用旧向量',
        '软删除事件立即写入墓碑标记，检索层即时隐藏，后台异步清理图索引',
      ],
      codeLang: 'ts',
      code: `if (incoming.version <= current.version) {
  return { status: 'ignored_stale_event' };
}`,
    },
    outbox: {
      turn: 5,
      emoji: '📦',
      heading: 'Transactional Outbox 与微批合并',
      summary:
        '业务写入与 Outbox 事件在同一本地事务提交，Relay 进程按文档维度做短窗聚合后再批量投递，兼顾原子性与高吞吐。',
      bullets: [
        '彻底规避「库已写成功但 MQ 发送失败」的双写不一致隐患',
        'Embedding Worker 按 64 条切片打包批推理，GPU 利用率提升至 82%',
      ],
      codeLang: 'sql',
      code: `INSERT INTO cdc_outbox (tenant_id, doc_id, doc_version, op)
VALUES ($1, $2, $3, 'UPSERT')
ON CONFLICT (tenant_id, doc_id) DO UPDATE SET doc_version = EXCLUDED.doc_version;`,
    },
    backfill: {
      turn: 5,
      emoji: '🧱',
      heading: '索引重建与双写灰度切流',
      summary:
        '升级 Embedding 模型或分片扩容时，创建影子集合并开启双写，离线回填追平后按租户灰度切换读别名。',
      bullets: [
        '回填任务限速在集群 IOPS 预算 20% 以内，避免干扰线上实时检索延迟',
        '对比新旧索引 Top-10 召回重叠率达标后再下线旧集合，随时可秒级回切',
      ],
      codeLang: 'bash',
      code: `ophel-ctl index cutover --alias prod_v2 --shadow prod_v3 --canary-tenants 5%`,
    },
    'dlq-replay': {
      turn: 5,
      emoji: '🧯',
      heading: '死信队列分级重试与积压反压',
      summary:
        '将瞬时超时（429/503）与格式坏数据分流至不同重试队列，同时根据消费者积压动态限流大客户批量导入。',
      bullets: [
        '大租户批量灌库自动降级至低优先级队列，确保常规实时保存秒级可见',
        '坏文档自动隔离进 DLQ 并回传可读错误原因，不阻塞同分区其他租户',
      ],
      codeLang: 'yaml',
      code: `dlq_policy:
  transient_backoff_s: [5, 30, 120, 600]
  bulk_import_concurrency: 4
  isolate_poison_pill: true`,
    },
    q6: {
      turn: 6,
      emoji: '💬',
      heading: 'Q6 · 百万级文档规模 FinOps 降本方案',
      summary:
        '通过二值量化压缩内存、冷热分层对象存储、Prompt 前缀缓存与租户预算熔断，将百万文档单租户综合成本压降 62%。',
      bullets: [
        '向量检索采用「二值粗排 + FP16 精排」两阶段架构，内存直降 8 倍',
        '系统提示词与共享知识前缀固定排序，最大化推理侧 Prefix Cache 命中',
      ],
      codeLang: 'txt',
      code: `[FinOps] memory -78% · inference_cost -54% · recall@10 delta -0.4%`,
    },
    finops: {
      turn: 6,
      emoji: '💰',
      heading: '成本拆解与多级降本策略',
      summary:
        '在千万级切片规模下，成本大头集中在向量内存（48%）、重排/推理 Token（37%）与跨区流量（15%），需按维度逐项治理。',
      bullets: [
        '区域内读副本优先本地消化，跨区同步仅传压缩 WAL 与增量位图',
        '按查询复杂度自动路由轻量模型与深度思考模型，简单事实问答不走长推理',
      ],
      codeLang: 'yaml',
      code: `cost_breakdown_target:
  vector_ram_share: 22%
  inference_token_share: 31%
  cross_az_egress_budget_pct: < 8%`,
    },
    quantization: {
      turn: 6,
      emoji: '🗜️',
      heading: '向量二值量化与分层对象存储',
      summary:
        '常驻内存仅保存 1-bit 二值量化向量用于百级候选粗排，再从本地 NVMe 仅回读 Top-100 原始 FP16 向量精确打分。',
      bullets: [
        '1536 维向量单条内存从 6KB 降至 192B，召回率仅损失 0.4%',
        '超过 90 天未访问的归档知识库自动转存低频对象存储，按需秒级唤醒',
      ],
      codeLang: 'ts',
      code: `const coarse = hnswBinary.search(qBin, { topK: 120 });
const refined = await rescoreFP16(coarse, qVec, { topK: 20 });`,
    },
    'prompt-cache': {
      turn: 6,
      emoji: '♻️',
      heading: '前缀缓存命中率优化与配额限流',
      summary:
        '将稳定的系统指令、工具定义与企业术语表固定置于上下文最前端，使多轮追问的 Prompt Cache 命中率稳定在 85% 以上。',
      bullets: [
        '动态时间戳与检索切片严格放到消息尾部，避免破坏前缀 KV 缓存复用',
        '按租户套餐配置 Token 桶与并发上限，超额自动排队而非硬报错',
      ],
      codeLang: 'ts',
      code: `const messages = [
  { role: 'system', content: stableSystemPrompt, cacheControl: 'ephemeral' },
  { role: 'user', content: \`[Context]\\n\${retrievedChunks}\\n\\n\${question}\` },
];`,
    },
    'cost-guard': {
      turn: 6,
      emoji: '📉',
      heading: '租户级预算熔断与异常用量告警',
      summary:
        '实时汇总每个租户的检索 QPS、Embedding 与推理 Token 消耗，触发 80% 预警、100% 自动降级轻量模型，防止账单失控。',
      bullets: [
        '异常循环脚本触发单分钟用量尖刺时自动限速并推送 Webhook 通知管理员',
        '账单计量事件与调用链路绑定，支持大客户自助导出按项目分摊明细',
      ],
      codeLang: 'yaml',
      code: `budget_guard:
  soft_alert_pct: 80
  hard_limit_action: downgrade_to_flash_lite
  anomaly_spike_multiplier: 5.0`,
    },
  },
  en: {
    q1: {
      turn: 1,
      emoji: '💬',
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
      emoji: '🎯',
      heading: 'Architecture Goals & SLOs',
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
      emoji: '⚡',
      heading: 'Multi-Region Latency Budget',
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
      emoji: '🔐',
      heading: 'Multi-Tenant Isolation Model',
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
      emoji: '🛡️',
      heading: 'Row-Level Policies & Context',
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
      emoji: '🚀',
      heading: 'Dedicated Shards & Routing',
      summary:
        'A lightweight directory maps high-volume workspaces to dedicated clusters without application code changes.',
      bullets: [
        'Dual-write verification enables zero-downtime shard promotion',
        'Per-tenant KMS keys guarantee regional data residency',
      ],
      codeLang: 'json',
      code: `{ "tenant": "acme-eu", "tier": "dedicated", "cluster": "pg-eu-04" }`,
    },
    kms: {
      turn: 1,
      emoji: '🔑',
      heading: 'Regional KMS Rotation & Residency',
      summary:
        'Issues per-tenant envelope DEKs pinned to regional KMS keys so EU and APAC payloads never cross sovereignty boundaries.',
      bullets: [
        'Automated 90-day key rotation retains version headers for seamless snapshot reads',
        'Enterprise BYOK revocation blocks decryption across all regions in under 30 seconds',
      ],
      codeLang: 'yaml',
      code: `kms_envelope:
  region_pin: eu-central-1
  rotation_days: 90
  byok_revocation_sla: < 30s`,
    },
    q2: {
      turn: 2,
      emoji: '💬',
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
      emoji: '🧭',
      heading: 'Cross-AZ Failover & Recovery',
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
      emoji: '📋',
      heading: 'Split-Brain Mitigation Runbook',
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
    canary: {
      turn: 2,
      emoji: '🚦',
      heading: 'Monthly Chaos Drill Checklist',
      summary:
        'Scheduled fault injection exercises AZ blackholes, DNS stalls, and disk latency so failover runbooks stay continuously verified.',
      bullets: [
        'Pre-flight gates verify fresh snapshots and replica lag < 20ms before injection',
        'Post-drill scorecards log RTO, committed write delta, and p99 jitter for audits',
      ],
      codeLang: 'yaml',
      code: `chaos_drill:
  schedule: "0 3 1 * *"
  fault: az_network_blackhole
  abort_if_error_rate_gt: 0.005`,
    },
    q3: {
      turn: 3,
      emoji: '💬',
      heading: 'Q3 · Production Observability & Load Baseline',
      summary:
        'Sets alert thresholds around replication lag, pool wait time, and tenant context checks, verified under sustained 100k QPS chaos testing.',
      bullets: [
        'Per-tenant alert aggregation prevents noisy neighbors from waking on-call',
        'Pre-release shadow replay blocks deploys with > 5% p99 latency regression',
      ],
      codeLang: 'txt',
      code: `[SLO] p99=94ms · rep_lag=18ms · rls_mismatch=0`,
    },
    metrics: {
      turn: 3,
      emoji: '📊',
      heading: 'Observability & Golden Signals',
      summary:
        'Tracks latency, saturation, replication lag, and connection pool wait time end-to-end with Prometheus and OpenTelemetry traces.',
      bullets: [
        'Replicas exceeding 250ms lag automatically drain read traffic',
        'Slow query logs redact payloads while retaining tenant_id and trace_id',
      ],
      codeLang: 'yaml',
      code: `alerts:
  replication_lag_ms: { warn: 150, critical: 300 }
  rls_context_missing: { critical: 1, page: true }
  pool_wait_p99_ms: { warn: 20, critical: 60 }`,
    },
    tracing: {
      turn: 3,
      emoji: '🔎',
      heading: 'Tenant Trace Sampling & Redaction',
      summary:
        'Tail-based sampling retains 1% of healthy calls while keeping 100% of error spans or requests slower than 200ms.',
      bullets: [
        'Every span stamps tenant.tier and db.shard to isolate noisy neighbors fast',
        'Collector sidecars hash SQL bind values before export so PII never hits logs',
      ],
      codeLang: 'ts',
      code: `span.setAttributes({
  'tenant.tier': ctx.tier,
  'db.shard': router.shardOf(ctx.tenantId),
  'sampling.keep': latencyMs > 200 || Boolean(err),
});`,
    },
    benchmark: {
      turn: 3,
      emoji: '🧪',
      heading: '100k QPS Load Test Baseline',
      summary:
        'Sustained 60-minute 90/10 read-write soak across three availability zones with live AZ blackhole injection confirms RPO = 0.',
      bullets: [
        '100k QPS steady state holds 94ms p99 reads and 186ms p99 writes at 62% CPU',
        'Transient failover errors peak at 0.02% and converge cleanly via idempotent retries',
      ],
      codeLang: 'txt',
      code: `wrk2 -t16 -c400 -d60m -R100000 https://edge.ophel.internal/query
  Latency p99: 94.2ms | Errors: 0 | Failover RTO: 14.8s`,
    },
    q4: {
      turn: 4,
      emoji: '💬',
      heading: 'Q4 · Hybrid Retrieval & Real-Time ACLs',
      summary:
        'Combines BM25 lexical recall with partitioned HNSW vector search while applying pre-filter ACL bitmaps before reranking.',
      bullets: [
        'Reciprocal Rank Fusion balances exact symbol lookup with semantic recall',
        'Pre-filter permission checks prevent post-filter Top-K starvation and leaks',
      ],
      codeLang: 'ts',
      code: `const candidates = await hybridSearch(query, {
  tenantId: ctx.tenantId,
  aclBitmap: await aclStore.getBitmap(ctx.userId),
  topK: 40,
});`,
    },
    'rag-pipeline': {
      turn: 4,
      emoji: '🧠',
      heading: 'Hybrid Retrieval & Pre-Filter ACLs',
      summary:
        'Fires parallel BM25 and dense vector probes merged via RRF, completing candidate retrieval inside a 45ms latency envelope.',
      bullets: [
        'Dynamically boosts lexical scoring for stack traces, SKUs, and error codes',
        'Storage nodes enforce tenant_id and ACL assertions prior to returning chunks',
      ],
      codeLang: 'ts',
      code: `export function rrfScore(bm25Rank: number, vecRank: number, k = 60) {
  return 1 / (k + bm25Rank) + 1 / (k + vecRank);
}`,
    },
    'vector-index': {
      turn: 4,
      emoji: '🗂️',
      heading: 'Partitioned HNSW & Hot-Cold Tiers',
      summary:
        'Places smaller tenants in bucketed shared graphs while dedicating isolated HNSW partitions to workspaces above 2M chunks.',
      bullets: [
        'Isolates heavy writers so frequent graph compactions never stall other tenants',
        'Cold 30+ day segments spill to NVMe mmap tiers, cutting RAM usage by 68%',
      ],
      codeLang: 'yaml',
      code: `hnsw_tiering:
  hot_window_days: 30
  ef_search: 96
  dedicated_threshold_vectors: 2_000_000`,
    },
    'acl-filter': {
      turn: 4,
      emoji: '🔒',
      heading: 'Millisecond ACL Bitmaps & Revocation',
      summary:
        'Encodes workspace and group memberships as Roaring Bitmaps propagated globally within 500ms whenever permissions change.',
      bullets: [
        'Revoked users lose access immediately without rebuilding vector indexes',
        'Responses carry an acl_epoch stamp for deterministic security audits',
      ],
      codeLang: 'sql',
      code: `SELECT doc_id, score FROM vec_chunks
WHERE tenant_id = $1 AND acl_group_id = ANY($2::int[])
ORDER BY embedding <=> $3 LIMIT 32;`,
    },
    'rerank-cache': {
      turn: 4,
      emoji: '⚖️',
      heading: 'Rerank Cache & Semantic Dedup',
      summary:
        'Caches reranked answers per (tenant, acl_epoch, query_hash) and applies MMR dedup so overlapping chunks never crowd the prompt.',
      bullets: [
        'ACL epoch scoping guarantees cached snippets never cross permission boundaries',
        'Caps chunks per source document at two to preserve multi-source diversity',
      ],
      codeLang: 'ts',
      code: `const cacheKey = \`rerank:\${ctx.tenantId}:\${aclEpoch}:\${queryHash}\`;
const hit = await redis.getBuffer(cacheKey);`,
    },
    q5: {
      turn: 5,
      emoji: '💬',
      heading: 'Q5 · CDC Sync & Out-of-Order Idempotency',
      summary:
        'Treats Postgres WAL + Transactional Outbox as the single source of truth, coalescing rapid edits and guarding writes with monotonic versions.',
      bullets: [
        '3-second sliding-window coalescing drops 70% of redundant embedding work',
        'Monotonic doc_version checks reject stale retries and out-of-order deliveries',
      ],
      codeLang: 'txt',
      code: `[CDC] coalesced=74% · out_of_order_dropped=12 · lag_p99=1.4s`,
    },
    'cdc-stream': {
      turn: 5,
      emoji: '🔄',
      heading: 'CDC Pipeline & Idempotent Ordering',
      summary:
        'Streams logical replication slots into Kafka partitioned by (tenant_id, doc_id), applying versioned upserts idempotently.',
      bullets: [
        'SHA-256 chunk diffing only re-embeds mutated paragraphs instead of full docs',
        'Soft deletes write instant tombstones while background workers compact graphs',
      ],
      codeLang: 'ts',
      code: `if (incoming.version <= current.version) {
  return { status: 'ignored_stale_event' };
}`,
    },
    outbox: {
      turn: 5,
      emoji: '📦',
      heading: 'Transactional Outbox & Micro-Batching',
      summary:
        'Commits domain writes and outbox records atomically in one transaction; relays coalesce per-doc updates into 64-chunk GPU batches.',
      bullets: [
        'Eliminates dual-write drift when the database commits but the broker fails',
        'Micro-batched inference lifts embedding GPU utilization to 82%',
      ],
      codeLang: 'sql',
      code: `INSERT INTO cdc_outbox (tenant_id, doc_id, doc_version, op)
VALUES ($1, $2, $3, 'UPSERT')
ON CONFLICT (tenant_id, doc_id) DO UPDATE SET doc_version = EXCLUDED.doc_version;`,
    },
    backfill: {
      turn: 5,
      emoji: '🧱',
      heading: 'Shadow Reindex & Dual-Write Cutover',
      summary:
        'Model upgrades spin up a shadow collection with live dual-writes, rate-limited backfill, and per-tenant canary alias cutover.',
      bullets: [
        'Backfill caps disk IOPS at 20% so live search latency stays untouched',
        'Verifies Top-10 recall parity before retiring the legacy index',
      ],
      codeLang: 'bash',
      code: `ophel-ctl index cutover --alias prod_v2 --shadow prod_v3 --canary-tenants 5%`,
    },
    'dlq-replay': {
      turn: 5,
      emoji: '🧯',
      heading: 'Tiered DLQ Replay & Backpressure',
      summary:
        'Separates transient 429/503 retries from malformed poison documents and throttles bulk imports when queue depth rises.',
      bullets: [
        'Large tenant imports route to low-priority lanes so live edits index in seconds',
        'Malformed files quarantine cleanly with actionable user-facing diagnostics',
      ],
      codeLang: 'yaml',
      code: `dlq_policy:
  transient_backoff_s: [5, 30, 120, 600]
  bulk_import_concurrency: 4
  isolate_poison_pill: true`,
    },
    q6: {
      turn: 6,
      emoji: '💬',
      heading: 'Q6 · FinOps & Cost Reduction at 10M+ Docs',
      summary:
        'Combines binary quantization, tiered object storage, prefix caching, and tenant budget circuit breakers to cut unit spend by 62%.',
      bullets: [
        'Two-stage binary coarse search + FP16 rescore cuts vector RAM by 8x',
        'Stable system prefixes keep inference KV cache hit rates above 85%',
      ],
      codeLang: 'txt',
      code: `[FinOps] memory -78% · inference_cost -54% · recall@10 delta -0.4%`,
    },
    finops: {
      turn: 6,
      emoji: '💰',
      heading: 'Unit Economics & FinOps Guardrails',
      summary:
        'At 10M+ chunks, spend concentrates in vector RAM (48%), inference tokens (37%), and cross-AZ egress (15%)—each gets explicit guardrails.',
      bullets: [
        'Local-zone read routing keeps cross-AZ transfer limited to compressed WAL',
        'Complexity routing reserves deep reasoning for multi-hop synthesis queries',
      ],
      codeLang: 'yaml',
      code: `cost_breakdown_target:
  vector_ram_share: 22%
  inference_token_share: 31%
  cross_az_egress_budget_pct: < 8%`,
    },
    quantization: {
      turn: 6,
      emoji: '🗜️',
      heading: 'Binary Vector Quantization & Tiered S3',
      summary:
        'Keeps 1-bit binary vectors resident in RAM for fast Top-120 candidate recall, then fetches only Top-120 FP16 vectors from NVMe.',
      bullets: [
        'Shrinks 1536-dim vectors from 6KB to 192B with only 0.4% recall@10 trade-off',
        'Archives 90-day dormant workspaces to object storage with sub-second rehydration',
      ],
      codeLang: 'ts',
      code: `const coarse = hnswBinary.search(qBin, { topK: 120 });
const refined = await rescoreFP16(coarse, qVec, { topK: 20 });`,
    },
    'prompt-cache': {
      turn: 6,
      emoji: '♻️',
      heading: 'Prefix Caching & Per-Tenant Quotas',
      summary:
        'Pins static system rules, tool schemas, and workspace glossaries at the prompt head to maximize cross-turn prefix cache hits.',
      bullets: [
        'Dynamic timestamps and retrieved snippets stay strictly at the tail',
        'Token-bucket quotas smooth bursts with graceful queueing instead of hard 429s',
      ],
      codeLang: 'ts',
      code: `const messages = [
  { role: 'system', content: stableSystemPrompt, cacheControl: 'ephemeral' },
  { role: 'user', content: \`[Context]\\n\${retrievedChunks}\\n\\n\${question}\` },
];`,
    },
    'cost-guard': {
      turn: 6,
      emoji: '📉',
      heading: 'Budget Circuit Breakers & Spend Alerts',
      summary:
        'Meters per-tenant search, embedding, and generation spend in real time—alerting at 80% and stepping down to lighter models at 100%.',
      bullets: [
        'Runaway client loops triggering 5x spikes throttle automatically with webhook alerts',
        'Usage ledgers tie directly to trace IDs for transparent enterprise chargebacks',
      ],
      codeLang: 'yaml',
      code: `budget_guard:
  soft_alert_pct: 80
  hard_limit_action: downgrade_to_flash_lite
  anomaly_spike_multiplier: 5.0`,
    },
  },
};

/** Authentic Ophel ConversationsTab solid tag colors (matching TAG_COLORS + getReadableTextColor) */
const CHAT_TAGS: ChatTagDef[] = [
  { id: 'urgent', label: 'urgent', bg: '#FF6B6B', text: '#ffffff' },
  { id: 'review', label: 'review', bg: '#FFD700', text: '#1f2937' },
  { id: 'idea', label: 'idea', bg: '#3CB371', text: '#ffffff' },
  { id: 'draft', label: 'draft', bg: '#708090', text: '#ffffff' },
  { id: 'bug', label: 'bug', bg: '#DC143C', text: '#ffffff' },
  { id: 'done', label: 'done', bg: '#9ACD32', text: '#1f2937' },
];

const CHAT_FOLDERS: Record<'en' | 'zh', ChatFolder[]> = {
  zh: [
    {
      id: 'inbox',
      name: '收件箱',
      emoji: '📥',
      tint: 'var(--gh-folder-default)',
      isInbox: true,
      items: [
        {
          id: 'c-multi',
          title: '全球多活与多租户隔离架构设计',
          pinned: true,
          tags: ['review', 'urgent'],
          docKey: 'isolation',
        },
        {
          id: 'c-launch',
          title: 'v2.4 新版上线复盘与灰度策略',
          pinned: true,
          tags: ['review', 'done'],
          docKey: 'logical',
        },
        {
          id: 'c-failover',
          title: '跨可用区 Raft 脑裂防护演练',
          pinned: false,
          tags: ['idea'],
          docKey: 'failover',
        },
      ],
    },
    {
      id: 'work',
      name: '系统架构',
      emoji: '💼',
      tint: 'var(--gh-folder-1)',
      items: [
        {
          id: 'c-shards',
          title: '大客户独立分片与双写切流方案',
          pinned: true,
          tags: ['review', 'urgent'],
          docKey: 'physical',
        },
        {
          id: 'c-rls',
          title: 'PostgreSQL RLS 连接池压测分析',
          pinned: false,
          tags: ['done'],
          docKey: 'logical',
        },
      ],
    },
    {
      id: 'research',
      name: '技术调研',
      emoji: '🔍',
      tint: 'var(--gh-folder-2)',
      items: [
        {
          id: 'c-slo',
          title: '边缘节点 P99 首包延迟优化',
          pinned: true,
          tags: ['draft'],
          docKey: 'latency',
        },
      ],
    },
    {
      id: 'side',
      name: '扩展实践',
      emoji: '✨',
      tint: 'var(--gh-folder-3)',
      items: [
        {
          id: 'c-runbook',
          title: '租约过期只读降级与幂等重试',
          pinned: false,
          tags: ['review'],
          docKey: 'runbook',
        },
      ],
    },
  ],
  en: [
    {
      id: 'inbox',
      name: 'Inbox',
      emoji: '📥',
      tint: 'var(--gh-folder-default)',
      isInbox: true,
      items: [
        {
          id: 'c-multi',
          title: 'Multi-region & tenant isolation model',
          pinned: true,
          tags: ['review', 'urgent'],
          docKey: 'isolation',
        },
        {
          id: 'c-launch',
          title: 'v2.4 launch retro & rollout review',
          pinned: true,
          tags: ['review', 'done'],
          docKey: 'logical',
        },
        {
          id: 'c-failover',
          title: 'Cross-AZ Raft split-brain failover drill',
          pinned: false,
          tags: ['idea'],
          docKey: 'failover',
        },
      ],
    },
    {
      id: 'work',
      name: 'Work',
      emoji: '💼',
      tint: 'var(--gh-folder-1)',
      items: [
        {
          id: 'c-shards',
          title: 'Dedicated shard promotion & dual-write',
          pinned: true,
          tags: ['review', 'urgent'],
          docKey: 'physical',
        },
        {
          id: 'c-rls',
          title: 'PostgreSQL RLS pool context benchmarks',
          pinned: false,
          tags: ['done'],
          docKey: 'logical',
        },
      ],
    },
    {
      id: 'research',
      name: 'Research',
      emoji: '🔍',
      tint: 'var(--gh-folder-2)',
      items: [
        {
          id: 'c-slo',
          title: 'Edge PoP P99 latency budget review',
          pinned: true,
          tags: ['draft'],
          docKey: 'latency',
        },
      ],
    },
    {
      id: 'side',
      name: 'Side Projects',
      emoji: '✨',
      tint: 'var(--gh-folder-3)',
      items: [
        {
          id: 'c-runbook',
          title: 'Lease-expiry fencing & retry runbook',
          pinned: false,
          tags: ['review'],
          docKey: 'runbook',
        },
      ],
    },
  ],
};

const PROMPT_PLATFORMS = [
  { id: 'deepseek', name: 'DeepSeek', icon: '/icons/deepseek.svg' },
  { id: 'chatgpt', name: 'ChatGPT', icon: '/icons/chatgpt.png', invertOnDark: true },
  { id: 'gemini', name: 'Gemini', icon: '/icons/gemini.png' },
  { id: 'claude', name: 'Claude', icon: '/icons/claude.svg' },
  { id: 'aistudio', name: 'AI Studio', icon: '/icons/aistudio.png' },
  { id: 'grok', name: 'Grok', icon: '/icons/grok.png' },
];

const PROMPTS_DATA: Record<'en' | 'zh', PromptEntry[]> = {
  zh: [
    {
      id: 'p-arch',
      title: '多租户架构评审',
      category: '架构',
      platforms: ['deepseek', 'claude', 'chatgpt'],
      varCount: 3,
      pinned: true,
      recent: true,
      summary: '你是资深架构师，围绕 {{system_name}} 的 {{isolation_mode}} 方案评估容灾边界与风险…',
      previewLines: [
        {
          type: 'paragraph',
          parts: [
            { text: '你是资深分布式架构师。请审阅 ' },
            { text: '{{system_name}}', isVar: true },
            { text: ' 的 ' },
            { text: '{{isolation_mode}}', isVar: true },
            { text: ' 多租户隔离方案。' },
          ],
        },
        { type: 'heading', text: '评审要求：' },
        {
          type: 'list',
          items: [
            [{ text: '校验 PostgreSQL RLS 上下文注入与连接池 RESET 边界。' }],
            [
              { text: '验证单可用区故障时是否满足 RPO = 0 且 RTO < ' },
              { text: '{{rto_target}}', isVar: true },
              { text: '。' },
            ],
            [{ text: '输出可执行的灰度演练检查清单与回滚命令。' }],
          ],
        },
      ],
    },
    {
      id: 'p-code',
      title: '代码优化',
      category: '编程',
      platforms: ['deepseek', 'chatgpt', 'claude', 'aistudio', 'gemini', 'grok'],
      varCount: 3,
      recent: true,
      summary:
        '你是 {{language}} 专家。请审阅以下代码，并应用 Clean Code 原则进行重构。**原始代码…',
      previewLines: [
        {
          type: 'paragraph',
          parts: [
            { text: '你是 ' },
            { text: '{{language}}', isVar: true },
            { text: ' 专家。请审阅以下代码，并应用 Clean Code 原则进行重构。' },
          ],
        },
        { type: 'heading', text: '原始代码：' },
        { type: 'paragraph', parts: [{ text: '{{code}}', isVar: true }] },
        { type: 'heading', text: '要求：' },
        {
          type: 'list',
          items: [
            [{ text: '消除冗余逻辑，改进命名以符合社区规范。' }],
            [
              { text: '如果可能，使用 ' },
              { text: '{{version}}', isVar: true },
              { text: ' 的现代语法特性并附简短优化点总结。' },
            ],
          ],
        },
      ],
    },
    {
      id: 'p-sql',
      title: 'RLS 隔离策略生成',
      category: '编程',
      platforms: ['deepseek', 'claude'],
      varCount: 2,
      summary: '为数据表 {{table_name}} 生成带 {{tenant_key}} 前缀索引的 PostgreSQL RLS 策略…',
      previewLines: [
        {
          type: 'paragraph',
          parts: [
            { text: '为数据表 ' },
            { text: '{{table_name}}', isVar: true },
            { text: ' 生成基于 ' },
            { text: '{{tenant_key}}', isVar: true },
            { text: ' 的 PostgreSQL 行级安全策略与复合索引脚本。' },
          ],
        },
      ],
    },
  ],
  en: [
    {
      id: 'p-arch',
      title: 'Multi-Tenant Review',
      category: 'Architecture',
      platforms: ['deepseek', 'claude', 'chatgpt'],
      varCount: 3,
      pinned: true,
      recent: true,
      summary:
        'Act as a principal architect. Audit {{system_name}} under {{isolation_mode}} for failover gaps…',
      previewLines: [
        {
          type: 'paragraph',
          parts: [
            { text: 'Act as a principal distributed systems architect. Review ' },
            { text: '{{system_name}}', isVar: true },
            { text: ' using the ' },
            { text: '{{isolation_mode}}', isVar: true },
            { text: ' isolation model.' },
          ],
        },
        { type: 'heading', text: 'Requirements:' },
        {
          type: 'list',
          items: [
            [{ text: 'Verify PostgreSQL RLS claim injection and pool RESET safety.' }],
            [
              { text: 'Confirm single-AZ outage keeps RPO = 0 and RTO under ' },
              { text: '{{rto_target}}', isVar: true },
              { text: '.' },
            ],
            [{ text: 'Output a canary game-day checklist and rollback commands.' }],
          ],
        },
      ],
    },
    {
      id: 'p-code',
      title: 'Code Refactor',
      category: 'Coding',
      platforms: ['deepseek', 'chatgpt', 'claude', 'aistudio', 'gemini', 'grok'],
      varCount: 3,
      recent: true,
      summary:
        'You are a {{language}} expert. Review the snippet below and apply Clean Code principles…',
      previewLines: [
        {
          type: 'paragraph',
          parts: [
            { text: 'You are a ' },
            { text: '{{language}}', isVar: true },
            { text: ' expert. Review this code and refactor using Clean Code principles.' },
          ],
        },
        { type: 'heading', text: 'Source code:' },
        { type: 'paragraph', parts: [{ text: '{{code}}', isVar: true }] },
        { type: 'heading', text: 'Requirements:' },
        {
          type: 'list',
          items: [
            [{ text: 'Remove redundant logic and tighten error boundaries.' }],
            [
              { text: 'Prefer modern ' },
              { text: '{{version}}', isVar: true },
              { text: ' idioms with a brief summary.' },
            ],
          ],
        },
      ],
    },
    {
      id: 'p-sql',
      title: 'RLS Policy Generator',
      category: 'Coding',
      platforms: ['deepseek', 'claude'],
      varCount: 2,
      summary:
        'Generate PostgreSQL RLS policies and composite indexes for {{table_name}} keyed by {{tenant_key}}…',
      previewLines: [
        {
          type: 'paragraph',
          parts: [
            { text: 'Generate PostgreSQL RLS policies and composite indexes for ' },
            { text: '{{table_name}}', isVar: true },
            { text: ' scoped by ' },
            { text: '{{tenant_key}}', isVar: true },
            { text: '.' },
          ],
        },
      ],
    },
  ],
};

const CHAINS_DATA: Record<'en' | 'zh', ChainEntry[]> = {
  zh: [
    {
      id: 'ch-1',
      title: '多租户架构完整评审链',
      emoji: '🧩',
      steps: ['1. 边界与 SLO 约束拆解', '2. PostgreSQL RLS 策略审查', '3. 跨可用区演练清单'],
      varCount: 3,
    },
    {
      id: 'ch-2',
      title: '长对话复盘与文档沉淀',
      emoji: '📝',
      steps: ['1. 提炼核心技术决策', '2. 生成中英文发布说明'],
      varCount: 2,
    },
  ],
  en: [
    {
      id: 'ch-1',
      title: 'Full Multi-Tenant Audit Chain',
      emoji: '🧩',
      steps: [
        '1. SLO & boundary review',
        '2. PostgreSQL RLS audit',
        '3. Cross-AZ game-day runbook',
      ],
      varCount: 3,
    },
    {
      id: 'ch-2',
      title: 'Thread Distill & Release Notes',
      emoji: '📝',
      steps: ['1. Extract key architecture decisions', '2. Draft concise release summary'],
      varCount: 2,
    },
  ],
};

export function WorkspaceWindow({
  locale = 'en',
  forcedTheme = 'auto',
  themeOverrides,
  onHeaderThemeToggle,
  onActiveTabChange,
  interactive = true,
  defaultTab = 'outline',
  defaultChatId = 'c-multi',
  compact = false,
  autoDemoJumpId,
  autoDemoSequence,
}: WorkspaceWindowProps) {
  const windowRootRef = useRef<HTMLDivElement | null>(null);
  const [activeTab, setActiveTab] = useState<WorkspaceTab>(defaultTab);
  const [mobilePane, setMobilePane] = useState<'panel' | 'chat'>('panel');
  const [activeId, setActiveId] = useState<string>('q1');
  const [prevId, setPrevId] = useState<string>('isolation');
  const activeIdRef = useRef<string>(activeId);
  activeIdRef.current = activeId;
  const [focusedDocId, setFocusedDocId] = useState<string | null>(null);
  const [copiedCodeId, setCopiedCodeId] = useState<string | null>(null);
  const [openThoughtIds, setOpenThoughtIds] = useState<Record<string, boolean>>({});
  const toggleThought = (id: string) => setOpenThoughtIds((prev) => ({ ...prev, [id]: !prev[id] }));

  const chatScrollRef = useRef<HTMLDivElement | null>(null);
  const outlineScrollRef = useRef<HTMLDivElement | null>(null);
  const sectionRefs = useRef<Record<string, HTMLElement | null>>({});
  const outlineItemRefs = useRef<Record<string, HTMLLIElement | null>>({});
  const programmaticScrollLockRef = useRef<number>(0);
  const scrollRafRef = useRef<number | null>(null);

  // Outline tab state (faithful to Ophel OutlineTab)
  const [maxDepth, setMaxDepth] = useState<number>(3);
  const [nodeCollapseOverrides, setNodeCollapseOverrides] = useState<
    Record<string, 'expanded' | 'collapsed'>
  >({});
  const [showQueries, setShowQueries] = useState<boolean>(true);
  const [onlyStarred, setOnlyStarred] = useState<boolean>(false);
  const [outlineQuery, setOutlineQuery] = useState<string>('');
  const [copiedOutlineId, setCopiedOutlineId] = useState<string | null>(null);
  const [locatedOutlineId, setLocatedOutlineId] = useState<string | null>(null);
  const [starredIds, setStarredIds] = useState<Record<string, boolean>>({
    latency: true,
    isolation: true,
    failover: true,
    metrics: true,
    'rag-pipeline': true,
    'cdc-stream': true,
    finops: true,
  });

  // Chats tab state (faithful to Ophel ConversationsTab)
  const [chatFoldersState, setChatFoldersState] = useState<ChatFolder[]>(
    () => CHAT_FOLDERS[locale],
  );
  const [chatQuery, setChatQuery] = useState<string>('');
  const [chatFilterPinned, setChatFilterPinned] = useState<boolean>(false);
  const [chatFilterTag, setChatFilterTag] = useState<string | null>(null);
  const [tagMenuOpen, setTagMenuOpen] = useState<boolean>(false);
  const [targetMenuOpen, setTargetMenuOpen] = useState<boolean>(false);
  const [syncTargetFolderId, setSyncTargetFolderId] = useState<string>('inbox');
  const [syncSpinning, setSyncSpinning] = useState<boolean>(false);
  const [expandedFolderId, setExpandedFolderId] = useState<string | null>('inbox');
  const [activeChatId, setActiveChatId] = useState<string>(defaultChatId);
  const [locatedChatId, setLocatedChatId] = useState<string | null>(null);
  const [batchMode, setBatchMode] = useState<boolean>(false);
  const [selectedChatIds, setSelectedChatIds] = useState<Record<string, boolean>>({});
  const [newFolderOpen, setNewFolderOpen] = useState<boolean>(false);
  const [newFolderEmoji, setNewFolderEmoji] = useState<string>('📁');
  const [newFolderName, setNewFolderName] = useState<string>('');

  // Prompts tab state (faithful to Ophel PromptsTab)
  const [promptView, setPromptView] = useState<'single' | 'chain'>('single');
  const [promptQuery, setPromptQuery] = useState<string>('');
  const [promptCategory, setPromptCategory] = useState<string>('all');
  const [promptPlatform, setPromptPlatform] = useState<string>('deepseek');
  const [platformMenuOpen, setPlatformMenuOpen] = useState<boolean>(false);
  const [pinnedPrompts, setPinnedPrompts] = useState<Record<string, boolean>>({
    'p-arch': true,
  });
  const [selectedPromptId, setSelectedPromptId] = useState<string | null>('p-arch');
  const [previewPromptId, setPreviewPromptId] = useState<string | null>(null);
  const [exportModalMode, setExportModalMode] = useState<ExportModalMode | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const labels =
    locale === 'zh'
      ? {
          address: 'chat.deepseek.com/c/multi-region-architecture',
          promptHeaderTurn1:
            '从 0 到 1 设计全球多活、多租户实时知识引擎架构，要求 RPO = 0 且支持大客户独立分片。',
          promptHeaderTurn2: '补充跨可用区脑裂防护方案与月度灰度演练检查清单。',
          promptHeaderTurn3: '给出生产级可观测性告警阈值、Trace 采样策略与 10 万 QPS 压测基线。',
          promptHeaderTurn4: '混合检索管道怎么同时兼顾向量语义召回与租户 ACL 实时生效？',
          promptHeaderTurn5: '增量索引与 CDC 同步链路如何避免写放大和乱序覆盖？',
          promptHeaderTurn6: '最后算一笔账：百万级文档规模下如何系统压降存储与推理成本？',
          assistantLabel: 'DeepSeek',
          deepThinkTag: '深度思考',
          formatThoughtLabel: (seconds: number) => `已思考（用时 ${seconds} 秒）`,
          turnThoughts: {
            1: {
              seconds: 12,
              summary:
                '先锁定单可用区故障下的 RPO = 0 与租户安全边界，明确控制面与数据面解耦原则。接着对比共享 PostgreSQL RLS 与大客户独立分片在延迟、资源隔离和在线迁移上的代价，最后按架构目标、低延迟 SLO 与隔离方案分层输出，确保各节都能直接落地。',
            },
            2: {
              seconds: 6,
              summary:
                '先明确跨可用区网络分区下的主写入租约与 Fencing Token 校验，再拆解灰度切换与月度故障注入演练清单。',
            },
            3: {
              seconds: 8,
              summary:
                '围绕 P99 延迟、错误率与同步滞后定义黄金告警阈值，结合头部与尾部 Trace 采样策略给出 10 万 QPS 压测基线。',
            },
            4: {
              seconds: 7,
              summary:
                '对比前置过滤与后置重排在百万租户下的召回精度与权限边界，锁定元数据预过滤与实时 ACL 缓存失效链路。',
            },
            5: {
              seconds: 9,
              summary:
                '以事务 Outbox 保证业务写入与变更事件原子落盘，通过单调版本号实现乱序幂等消费，并补充死信队列重放与回填保护。',
            },
            6: {
              seconds: 5,
              summary:
                '按冷热分层存储、向量量化压缩与 Prompt Prefix 缓存拆解单文档成本，最后补上按租户配额的预算熔断护栏。',
            },
          } as Record<number, { seconds: number; summary: string }>,
          altThoughtSummary: (title: string) =>
            `先梳理「${title}」的核心边界与关键约束，再整理可直接落地的实施要点与最小可运行示例。`,
          composerPlaceholder: '给 DeepSeek 发送消息',
          turns: '6 轮长对话 · 11,640 字',
          tabs: { outline: '大纲', chats: '对话', prompts: '提示词' },
          outlineSearch: '搜索大纲...',
          toggleQueries: '显示/隐藏用户问题',
          starredOnly: '收藏',
          expandAll: '展开/折叠全部',
          locateCurrent: '定位当前位置',
          exportChat: '导出对话',
          depthZeroTitle: '0 级：仅看用户提问',
          depthLevelTitle: (d: number) => `展开至 H${d} 标题`,
          emptyOutline: '没有匹配的提问或标题',
          chatSearch: '搜索对话...',
          inboxLabel: '收件箱',
          newFolderTitle: '新建文件夹',
          folderIconLabel: '图标',
          customIconLabel: '自定义图标',
          folderNameLabel: '名称',
          folderNamePlaceholder: '输入文件夹名称',
          cancel: '取消',
          confirm: '确定',
          batchModeTitle: '批量操作',
          syncTitle: '同步对话',
          saveNewChatsTo: '新对话存入',
          syncTargetChanged: (name: string) => `后续对话将存入「${name}」`,
          syncUpToDate: (name: string) => `「${name}」已是最新`,
          folderCreatedToast: (name: string) => `已新建文件夹「${name}」`,
          switchedChatToast: (title: string) => `已切换对话：${title}`,
          batchSelected: (n: number) => `已选 ${n} 个`,
          batchPinTitle: '置顶',
          batchMoveTitle: '移动到当前目标文件夹',
          batchTagTitle: '批量加标签',
          batchDeleteTitle: '删除',
          batchMovedToast: (n: number, name: string) => `已移动 ${n} 个对话到「${name}」`,
          batchPinnedToast: (n: number) => `已更新 ${n} 个对话置顶状态`,
          batchTaggedToast: (n: number) => `已为 ${n} 个对话标记 review`,
          batchDeletedToast: (n: number) => `已删除 ${n} 个对话`,
          pinnedLabel: '已置顶',
          filterPinnedTitle: '筛选置顶',
          filterTagTitle: '按标签筛选',
          manageTags: '管理标签',
          resultsCount: (n: number) => `${n} 个结果`,
          promptSingle: '单条',
          promptChain: '链式',
          promptSearch: '搜索提示词...',
          chainSearch: '搜索链式提示词...',
          allCategory: '全部',
          recentCategory: '最近使用',
          categories: ['架构', '编程'],
          platformFilterTitle: '平台筛选',
          currentPlatformPrefix: '当前平台',
          allPlatforms: '所有平台',
          addPrompt: '添加提示词',
          addChain: '添加链式提示词',
          previewAction: '预览',
          copyAction: '复制',
          pinAction: '置顶',
          unpinAction: '取消置顶',
          insertAction: '填入输入框',
          insertedToast: (title: string) => `已填入输入框：${title}`,
          copiedToast: (title: string) => `已复制：${title}`,
          chainQueuedToast: (title: string) => `已加入提示词队列：${title}`,
          stepsCount: (n: number) => `${n} 个步骤`,
          varsCount: (n: number) => `${n} 个变量`,
          top: '顶部',
          bottom: '底部',
          anchorTitle: '返回锚点',
          copyCodeLabel: '复制',
          copiedCodeLabel: '已复制',
          codeCopiedToast: (lang: string) => `已复制 ${lang} 代码`,
          toggleTheme: '切换并同步深浅主题',
          themeSyncedDark: '已同步深色主题',
          themeSyncedLight: '已同步浅色主题',
          footerHints: {
            outline: '滚动左侧对话体验大纲同步高亮，点击右侧大纲项平滑定位，点右上角月亮同步主题',
            chats: '点击右侧文件夹、标签筛选或会话条目，快速切换历史上下文',
            prompts: '悬停卡片可预览变量高亮、复制或置顶，或切换「链式」体验队列',
          },
        }
      : {
          address: 'chat.deepseek.com/c/multi-region-architecture',
          promptHeaderTurn1:
            'Design a global multi-region, multi-tenant knowledge engine with RPO = 0 and seamless shard promotion.',
          promptHeaderTurn2:
            'Add cross-AZ split-brain fencing mechanics and a monthly canary game-day checklist.',
          promptHeaderTurn3:
            'Define production observability alert thresholds, trace sampling, and a 100k QPS load baseline.',
          promptHeaderTurn4:
            'How should the hybrid retrieval pipeline combine vector recall with real-time tenant ACL enforcement?',
          promptHeaderTurn5:
            'How do we avoid write amplification and out-of-order overwrites in the incremental CDC indexing pipeline?',
          promptHeaderTurn6:
            'Finally, break down unit economics and how to curb storage and inference spend at 10M+ documents.',
          assistantLabel: 'DeepSeek',
          deepThinkTag: 'DeepThink',
          formatThoughtLabel: (seconds: number) => `Thought for ${seconds} seconds`,
          turnThoughts: {
            1: {
              seconds: 12,
              summary:
                'Lock down the single-AZ RPO = 0 boundary and control/data-plane separation first. Next, weigh shared PostgreSQL RLS against dedicated shard promotion across latency, isolation, and live-migration cost, then structure the architecture into clear sections covering SLO targets and tenant boundaries.',
            },
            2: {
              seconds: 6,
              summary:
                'Establish cross-AZ partition lease fencing and monotonic token validation first, then outline canary cutover steps and the monthly game-day runbook.',
            },
            3: {
              seconds: 8,
              summary:
                'Anchor alert thresholds on P99 latency, error budget, and replication lag, then pair tail-based trace sampling with a 100k QPS benchmark baseline.',
            },
            4: {
              seconds: 7,
              summary:
                'Compare pre-filtering vs. post-filtering under strict tenant isolation, settling on metadata pre-filtering paired with real-time ACL cache invalidation.',
            },
            5: {
              seconds: 9,
              summary:
                'Use transactional outbox writes for atomic CDC emission, monotonic sequence guards against out-of-order overwrites, and isolated DLQ replay for safe backfills.',
            },
            6: {
              seconds: 5,
              summary:
                'Break down unit cost across tiered storage, vector quantization, and prompt prefix caching, then add per-tenant budget circuit breakers.',
            },
          } as Record<number, { seconds: number; summary: string }>,
          altThoughtSummary: (title: string) =>
            `Outline the core architectural constraints for “${title}” first, then distill actionable takeaways and a minimal runnable snippet.`,
          composerPlaceholder: 'Message DeepSeek',
          turns: '6 turns · 11,640 words',
          tabs: { outline: 'Outline', chats: 'Chats', prompts: 'Prompts' },
          outlineSearch: 'Search outline...',
          toggleQueries: 'Show/hide user questions',
          starredOnly: 'Favorites',
          expandAll: 'Expand / Collapse all',
          locateCurrent: 'Locate current position',
          exportChat: 'Export chat',
          depthZeroTitle: 'Level 0: User questions only',
          depthLevelTitle: (d: number) => `Expand through H${d} headings`,
          emptyOutline: 'No matching questions or headings',
          chatSearch: 'Search chats...',
          inboxLabel: 'Inbox',
          newFolderTitle: 'New Folder',
          folderIconLabel: 'Icon',
          customIconLabel: 'Custom Icon',
          folderNameLabel: 'Name',
          folderNamePlaceholder: 'Enter folder name',
          cancel: 'Cancel',
          confirm: 'Confirm',
          batchModeTitle: 'Batch Mode',
          syncTitle: 'Sync chats',
          saveNewChatsTo: 'Save new chats to',
          syncTargetChanged: (name: string) => `New chats will go to “${name}”`,
          syncUpToDate: (name: string) => `“${name}” is up to date`,
          folderCreatedToast: (name: string) => `Created folder “${name}”`,
          switchedChatToast: (title: string) => `Switched chat: ${title}`,
          batchSelected: (n: number) => `Selected ${n}`,
          batchPinTitle: 'Pin',
          batchMoveTitle: 'Move to target folder',
          batchTagTitle: 'Toggle tag',
          batchDeleteTitle: 'Delete',
          batchMovedToast: (n: number, name: string) => `Moved ${n} chat(s) to “${name}”`,
          batchPinnedToast: (n: number) => `Updated pin state for ${n} chat(s)`,
          batchTaggedToast: (n: number) => `Tagged ${n} chat(s) with review`,
          batchDeletedToast: (n: number) => `Deleted ${n} chat(s)`,
          pinnedLabel: 'Pinned',
          filterPinnedTitle: 'Filter Pinned',
          filterTagTitle: 'Filter by Tags',
          manageTags: 'Manage Tags',
          resultsCount: (n: number) => `${n} result${n === 1 ? '' : 's'}`,
          promptSingle: 'Single',
          promptChain: 'Chain',
          promptSearch: 'Search prompts...',
          chainSearch: 'Search chains...',
          allCategory: 'All',
          recentCategory: 'Recently used',
          categories: ['Architecture', 'Coding'],
          platformFilterTitle: 'Filter by platform',
          currentPlatformPrefix: 'Current platform',
          allPlatforms: 'All platforms',
          addPrompt: 'Add New Prompt',
          addChain: 'Add Chain',
          previewAction: 'Preview',
          copyAction: 'Copy',
          pinAction: 'Pin',
          unpinAction: 'Unpin',
          insertAction: 'Insert into chat',
          insertedToast: (title: string) => `Inserted into chat: ${title}`,
          copiedToast: (title: string) => `Copied: ${title}`,
          chainQueuedToast: (title: string) => `Queued chain: ${title}`,
          stepsCount: (n: number) => `${n} steps`,
          varsCount: (n: number) => `${n} vars`,
          top: 'Top',
          bottom: 'Bottom',
          anchorTitle: 'Return to Anchor',
          copyCodeLabel: 'Copy',
          copiedCodeLabel: 'Copied',
          codeCopiedToast: (lang: string) => `Copied ${lang} code`,
          toggleTheme: 'Toggle & sync theme',
          themeSyncedDark: 'Synced dark theme',
          themeSyncedLight: 'Synced light theme',
          footerHints: {
            outline:
              'Scroll the chat for live outline sync, click any heading to jump, or toggle theme sync',
            chats: 'Filter by tags or click any folder and chat on the right to switch context',
            prompts: 'Hover any card to preview {{variables}}, pin or copy, or try Chain mode',
          },
        };

  const showToastMessage = (msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => {
      setToastMsg((curr) => (curr === msg ? null : curr));
    }, 2400);
  };

  const handlePanelThemeToggle = (originEl: HTMLButtonElement) => {
    if (!interactive || !onHeaderThemeToggle) return;
    onHeaderThemeToggle(originEl);
  };

  // Derived Outline tree & per-node fold/expand state (matching real Ophel OutlineTab)
  const outlineItems = OUTLINE_DATA[locale];
  const outlineById: Record<string, OutlineNode> = {};
  const parentById: Record<string, string | null> = {};
  const childrenById: Record<string, OutlineNode[]> = {};
  const headingStack: OutlineNode[] = [];
  for (const node of outlineItems) {
    outlineById[node.id] = node;
    childrenById[node.id] = [];
    while (headingStack.length > 0 && headingStack[headingStack.length - 1].level >= node.level) {
      headingStack.pop();
    }
    const parent = headingStack[headingStack.length - 1] ?? null;
    parentById[node.id] = parent ? parent.id : null;
    if (parent) {
      childrenById[parent.id].push(node);
    }
    headingStack.push(node);
  }

  const isNodeExpanded = (id: string): boolean => {
    const kids = childrenById[id] ?? [];
    if (kids.length === 0) return false;
    const override = nodeCollapseOverrides[id];
    if (override === 'expanded') return true;
    if (override === 'collapsed') return false;
    return kids.some((child) => child.level <= maxDepth);
  };

  const toggleOutlineNode = (id: string) => {
    if (!interactive) return;
    const currentlyExpanded = isNodeExpanded(id);
    setNodeCollapseOverrides((prev) => ({
      ...prev,
      [id]: currentlyExpanded ? 'collapsed' : 'expanded',
    }));
  };

  const trimmedOutlineQuery = outlineQuery.trim().toLowerCase();
  const isFlatOutlineFilter = onlyStarred || trimmedOutlineQuery.length > 0;

  const isNodeVisibleInTree = (node: OutlineNode): boolean => {
    if (node.level === 0 && !showQueries) return false;
    const parentId = parentById[node.id];
    if (!parentId) return true;
    const parentNode = outlineById[parentId];
    if (parentNode && parentNode.level === 0 && !showQueries) {
      return node.level <= maxDepth;
    }
    let ancId: string | null = parentId;
    while (ancId) {
      const ancNode = outlineById[ancId];
      if (ancNode && ancNode.level === 0 && !showQueries) break;
      if (!isNodeExpanded(ancId)) return false;
      ancId = parentById[ancId];
    }
    return node.level <= maxDepth || nodeCollapseOverrides[parentId] === 'expanded';
  };

  const visibleOutline = outlineItems.filter((item) => {
    if (item.level === 0 && !showQueries) return false;
    if (onlyStarred && !starredIds[item.id]) return false;
    if (trimmedOutlineQuery && !item.title.toLowerCase().includes(trimmedOutlineQuery)) {
      return false;
    }
    if (isFlatOutlineFilter) return true;
    return isNodeVisibleInTree(item);
  });

  // Derived Chats list
  const chatTagMap = Object.fromEntries(CHAT_TAGS.map((t) => [t.id, t]));
  const folders = chatFoldersState.map((folder) => {
    const filteredItems = folder.items.filter((item) => {
      if (chatFilterPinned && !item.pinned) return false;
      if (chatFilterTag && !item.tags.includes(chatFilterTag)) return false;
      if (chatQuery.trim() && !item.title.toLowerCase().includes(chatQuery.trim().toLowerCase())) {
        return false;
      }
      return true;
    });
    return { ...folder, items: filteredItems };
  });
  const totalFilteredChats = folders.reduce((sum, f) => sum + f.items.length, 0);
  const hasChatFilter = chatFilterPinned || chatFilterTag !== null || chatQuery.trim().length > 0;
  const syncTargetFolder =
    chatFoldersState.find((f) => f.id === syncTargetFolderId) ?? chatFoldersState[0];
  const selectedIdsList = Object.keys(selectedChatIds).filter((id) => selectedChatIds[id]);
  const selectedCount = selectedIdsList.length;

  const PRESET_FOLDER_EMOJIS = [
    '📁',
    '📂',
    '📥',
    '💼',
    '📊',
    '📈',
    '📋',
    '📅',
    '📌',
    '📎',
    '📝',
    '✒️',
    '🔍',
    '💡',
    '💻',
    '⌨️',
    '🔧',
    '⚙️',
    '🤖',
    '🧠',
    '⚡',
    '🔥',
    '✨',
    '🎯',
  ];

  // Map current activeId to the closest visible outline node when depth/filters hide deeper levels
  const visibleOutlineIds = new Set(visibleOutline.map((n) => n.id));
  const syncedOutlineId = (() => {
    if (visibleOutlineIds.has(activeId)) return activeId;
    const idx = outlineItems.findIndex((n) => n.id === activeId);
    for (let i = idx - 1; i >= 0; i -= 1) {
      if (visibleOutlineIds.has(outlineItems[i].id)) return outlineItems[i].id;
    }
    return visibleOutline[0]?.id ?? activeId;
  })();

  const scrollOutlineRowIntoView = (id: string, behavior: ScrollBehavior = 'smooth') => {
    const listEl = outlineScrollRef.current;
    const itemEl = outlineItemRefs.current[id];
    if (!listEl || !itemEl) return;
    const listRect = listEl.getBoundingClientRect();
    const itemRect = itemEl.getBoundingClientRect();
    const relTop = itemRect.top - listRect.top + listEl.scrollTop;
    const relBottom = relTop + itemRect.height;
    const pad = 28;
    if (
      relTop < listEl.scrollTop + pad ||
      relBottom > listEl.scrollTop + listEl.clientHeight - pad
    ) {
      const centeredTop = Math.max(0, relTop - (listEl.clientHeight - itemRect.height) / 2);
      listEl.scrollTo({ top: centeredTop, behavior });
    }
  };

  const scrollChatToSection = (id: string, opts?: { pulse?: boolean; instant?: boolean }) => {
    const container = chatScrollRef.current;
    const target = sectionRefs.current[id];
    if (!container || !target) return;
    const containerRect = container.getBoundingClientRect();
    const targetRect = target.getBoundingClientRect();
    const isFirstItem = id === outlineItems[0]?.id;
    const nextTop = isFirstItem
      ? 0
      : Math.max(0, container.scrollTop + (targetRect.top - containerRect.top) - 20);
    programmaticScrollLockRef.current = Date.now() + (opts?.instant ? 120 : 850);
    if (!opts?.instant) {
      const onScrollEnd = () => {
        programmaticScrollLockRef.current = 0;
      };
      container.addEventListener('scrollend', onScrollEnd, { once: true });
    }
    container.scrollTo({ top: nextTop, behavior: opts?.instant ? 'auto' : 'smooth' });

    if (opts?.pulse) {
      setFocusedDocId(null);
      window.setTimeout(() => {
        setFocusedDocId(id);
        window.setTimeout(() => {
          setFocusedDocId((curr) => (curr === id ? null : curr));
        }, 1200);
      }, 16);
    }
  };

  const handleChatScroll = () => {
    if (!interactive || activeChatId !== 'c-multi') return;
    if (Date.now() < programmaticScrollLockRef.current) return;
    if (scrollRafRef.current !== null) return;

    scrollRafRef.current = window.requestAnimationFrame(() => {
      scrollRafRef.current = null;
      const container = chatScrollRef.current;
      if (!container) return;

      const { scrollTop, clientHeight, scrollHeight } = container;
      let nextId = outlineItems[0]?.id ?? 'q1';

      if (scrollTop <= 12) {
        nextId = outlineItems[0]?.id ?? 'q1';
      } else if (scrollTop + clientHeight >= scrollHeight - 28) {
        nextId = outlineItems[outlineItems.length - 1]?.id ?? nextId;
      } else {
        const containerRect = container.getBoundingClientRect();
        const anchorLine = scrollTop + 116;
        for (const item of outlineItems) {
          const el = sectionRefs.current[item.id];
          if (!el) continue;
          const relTop = el.getBoundingClientRect().top - containerRect.top + scrollTop;
          if (relTop <= anchorLine) {
            nextId = item.id;
          } else {
            break;
          }
        }
      }

      setActiveId((curr) => (curr === nextId ? curr : nextId));
    });
  };

  useEffect(() => {
    if (!interactive || activeTab !== 'outline') return;
    scrollOutlineRowIntoView(syncedOutlineId, 'smooth');
  }, [syncedOutlineId, activeTab, interactive]);

  useEffect(() => {
    return () => {
      if (scrollRafRef.current !== null) {
        window.cancelAnimationFrame(scrollRafRef.current);
      }
    };
  }, []);

  const handleLocateOutline = () => {
    if (!interactive) return;
    const target = syncedOutlineId;
    setActiveId(target);
    scrollOutlineRowIntoView(target, 'smooth');
    scrollChatToSection(target, { pulse: true });
    setLocatedOutlineId(null);
    window.setTimeout(() => {
      setLocatedOutlineId(target);
      window.setTimeout(() => {
        setLocatedOutlineId((curr) => (curr === target ? null : curr));
      }, 1300);
    }, 10);
  };

  const handleLocateChat = () => {
    if (!interactive) return;
    const owner =
      chatFoldersState.find((f) => f.items.some((i) => i.id === activeChatId)) ??
      chatFoldersState.find((f) => f.items.length > 0);
    if (!owner) return;
    const targetId = owner.items.some((i) => i.id === activeChatId)
      ? activeChatId
      : owner.items[0]?.id;
    if (!targetId) return;
    setExpandedFolderId(owner.id);
    setActiveChatId(targetId);
    setLocatedChatId(null);
    window.setTimeout(() => {
      setLocatedChatId(targetId);
      window.setTimeout(() => {
        setLocatedChatId((curr) => (curr === targetId ? null : curr));
      }, 1300);
    }, 10);
  };

  const handleSyncChats = () => {
    if (!interactive || syncSpinning) return;
    setSyncSpinning(true);
    window.setTimeout(() => {
      setSyncSpinning(false);
      showToastMessage(labels.syncUpToDate(syncTargetFolder?.name ?? labels.inboxLabel));
    }, 650);
  };

  const handleCreateFolder = () => {
    const trimmed = newFolderName.trim();
    if (!trimmed) return;
    const tints = [
      'var(--gh-folder-1)',
      'var(--gh-folder-2)',
      'var(--gh-folder-3)',
      'var(--gh-folder-default)',
    ];
    const id = `custom-${Date.now()}`;
    const nextFolder: ChatFolder = {
      id,
      name: trimmed,
      emoji: newFolderEmoji || '📁',
      tint: tints[chatFoldersState.length % tints.length],
      items: [],
    };
    setChatFoldersState((prev) => [...prev, nextFolder]);
    setExpandedFolderId(id);
    setNewFolderName('');
    setNewFolderEmoji('📁');
    setNewFolderOpen(false);
    showToastMessage(labels.folderCreatedToast(trimmed));
  };

  const toggleChatSelection = (id: string) => {
    setSelectedChatIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleFolderSelection = (folder: ChatFolder) => {
    const ids = folder.items.map((i) => i.id);
    if (ids.length === 0) return;
    const allChecked = ids.every((id) => selectedChatIds[id]);
    setSelectedChatIds((prev) => {
      const next = { ...prev };
      for (const id of ids) next[id] = !allChecked;
      return next;
    });
  };

  const handleBatchPin = () => {
    if (selectedCount === 0) return;
    const idSet = new Set(selectedIdsList);
    setChatFoldersState((prev) =>
      prev.map((f) => ({
        ...f,
        items: f.items.map((item) =>
          idSet.has(item.id) ? { ...item, pinned: !item.pinned } : item,
        ),
      })),
    );
    showToastMessage(labels.batchPinnedToast(selectedCount));
  };

  const handleBatchMove = () => {
    if (selectedCount === 0 || !syncTargetFolder) return;
    const idSet = new Set(selectedIdsList);
    const moving: ChatItem[] = [];
    setChatFoldersState((prev) => {
      const stripped = prev.map((f) => {
        const keep: ChatItem[] = [];
        for (const item of f.items) {
          if (idSet.has(item.id) && f.id !== syncTargetFolder.id) {
            moving.push(item);
          } else {
            keep.push(item);
          }
        }
        return { ...f, items: keep };
      });
      return stripped.map((f) =>
        f.id === syncTargetFolder.id ? { ...f, items: [...moving, ...f.items] } : f,
      );
    });
    setExpandedFolderId(syncTargetFolder.id);
    setSelectedChatIds({});
    showToastMessage(labels.batchMovedToast(selectedCount, syncTargetFolder.name));
  };

  const handleBatchTag = () => {
    if (selectedCount === 0) return;
    const idSet = new Set(selectedIdsList);
    setChatFoldersState((prev) =>
      prev.map((f) => ({
        ...f,
        items: f.items.map((item) => {
          if (!idSet.has(item.id)) return item;
          const hasReview = item.tags.includes('review');
          return {
            ...item,
            tags: hasReview ? item.tags.filter((t) => t !== 'review') : ['review', ...item.tags],
          };
        }),
      })),
    );
    showToastMessage(labels.batchTaggedToast(selectedCount));
  };

  const handleBatchDelete = () => {
    if (selectedCount === 0) return;
    const idSet = new Set(selectedIdsList);
    setChatFoldersState((prev) =>
      prev.map((f) => ({
        ...f,
        items: f.items.filter((item) => !idSet.has(item.id)),
      })),
    );
    setSelectedChatIds({});
    showToastMessage(labels.batchDeletedToast(selectedCount));
  };

  // Derived Prompts list
  const prompts = [...PROMPTS_DATA[locale]]
    .filter((p) => {
      if (promptCategory === '__recent__' && !p.recent) return false;
      if (
        promptCategory !== 'all' &&
        promptCategory !== '__recent__' &&
        p.category !== promptCategory
      ) {
        return false;
      }
      if (promptPlatform !== 'all' && !p.platforms.includes(promptPlatform)) return false;
      if (
        promptQuery.trim() &&
        !p.title.toLowerCase().includes(promptQuery.trim().toLowerCase()) &&
        !p.summary.toLowerCase().includes(promptQuery.trim().toLowerCase())
      ) {
        return false;
      }
      return true;
    })
    .sort((a, b) => Number(Boolean(pinnedPrompts[b.id])) - Number(Boolean(pinnedPrompts[a.id])));

  const chains = CHAINS_DATA[locale].filter((ch) => {
    if (!promptQuery.trim()) return true;
    const q = promptQuery.trim().toLowerCase();
    return ch.title.toLowerCase().includes(q) || ch.steps.some((s) => s.toLowerCase().includes(q));
  });
  const previewPrompt = previewPromptId
    ? (PROMPTS_DATA[locale].find((p) => p.id === previewPromptId) ?? null)
    : null;
  const activePlatformObj = PROMPT_PLATFORMS.find((p) => p.id === promptPlatform) ?? null;

  const handleSelectNode = (id: string, opts?: { fromAutoDemo?: boolean }) => {
    if (!interactive) return;
    if (activeChatId !== 'c-multi') {
      setActiveChatId('c-multi');
    }
    if (id !== activeId) {
      setPrevId(activeId);
      setActiveId(id);
    }
    const isSmallViewport =
      !opts?.fromAutoDemo &&
      typeof window !== 'undefined' &&
      window.matchMedia &&
      !window.matchMedia('(min-width: 1024px)').matches;

    if (isSmallViewport && mobilePane !== 'chat') {
      setMobilePane('chat');
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          scrollChatToSection(id, { pulse: true });
        });
      });
      return;
    }

    scrollChatToSection(id, { pulse: true });
  };

  // Gentle cycling outline jump tour on desktop Hero while visible; pauses on hover/offscreen and yields permanently on user interaction.
  const handleSelectNodeRef = useRef(handleSelectNode);
  handleSelectNodeRef.current = handleSelectNode;
  const autoDemoKey = autoDemoSequence?.join(',') ?? autoDemoJumpId ?? '';

  useEffect(() => {
    const seq = autoDemoSequence?.length
      ? autoDemoSequence
      : autoDemoJumpId
        ? [autoDemoJumpId]
        : null;
    if (!seq || seq.length === 0 || !interactive) return;
    if (typeof window === 'undefined') return;

    const prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const desktopMedia = window.matchMedia ? window.matchMedia('(min-width: 1024px)') : null;
    if (desktopMedia && !desktopMedia.matches) return;

    const root = windowRootRef.current;
    if (!root) return;

    let userTakenOver = false;
    let isHovered = false;
    let isInView = true;
    let timerId: number | null = null;
    const isSingleShot = seq.length === 1;

    const clearTimer = () => {
      if (timerId !== null) {
        window.clearTimeout(timerId);
        timerId = null;
      }
    };

    const stopForever = () => {
      userTakenOver = true;
      clearTimer();
    };

    const onPointerEnter = () => {
      isHovered = true;
    };
    const onPointerLeave = () => {
      isHovered = false;
    };

    const scheduleNext = (delayMs: number) => {
      clearTimer();
      if (userTakenOver || !isInView) return;
      timerId = window.setTimeout(() => {
        timerId = null;
        if (userTakenOver || !isInView) return;
        if (desktopMedia && !desktopMedia.matches) return;
        if (isHovered || document.visibilityState !== 'visible') {
          scheduleNext(1500);
          return;
        }
        const currIdx = seq.indexOf(activeIdRef.current);
        const nextId = isSingleShot ? seq[0] : seq[(currIdx + 1) % seq.length];
        if (nextId && nextId !== activeIdRef.current) {
          handleSelectNodeRef.current(nextId, { fromAutoDemo: true });
        }
        if (!isSingleShot) {
          scheduleNext(3800);
        }
      }, delayMs);
    };

    root.addEventListener('pointerenter', onPointerEnter, { passive: true });
    root.addEventListener('pointerleave', onPointerLeave, { passive: true });
    root.addEventListener('pointerdown', stopForever, { passive: true, once: true });
    root.addEventListener('wheel', stopForever, { passive: true, once: true });
    root.addEventListener('keydown', stopForever, { passive: true, once: true });

    let observer: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        (entries) => {
          isInView = Boolean(entries[0]?.isIntersecting);
          if (isInView && !userTakenOver) {
            scheduleNext(2200);
          } else {
            clearTimer();
          }
        },
        { threshold: 0.25 },
      );
      observer.observe(root);
    } else {
      scheduleNext(2200);
    }

    return () => {
      clearTimer();
      observer?.disconnect();
      root.removeEventListener('pointerenter', onPointerEnter);
      root.removeEventListener('pointerleave', onPointerLeave);
      root.removeEventListener('pointerdown', stopForever);
      root.removeEventListener('wheel', stopForever);
      root.removeEventListener('keydown', stopForever);
    };
  }, [autoDemoKey, interactive]);

  const handleOpenChat = (item: ChatItem) => {
    if (!interactive) return;
    setActiveChatId(item.id);
    programmaticScrollLockRef.current = Date.now() + 200;
    chatScrollRef.current?.scrollTo({ top: 0, behavior: 'auto' });
    showToastMessage(labels.switchedChatToast(item.title));
  };

  const handleAnchorReturn = () => {
    if (!interactive) return;
    const target = prevId;
    setPrevId(activeId);
    setActiveId(target);
    scrollChatToSection(target, { pulse: true });
  };

  const toggleStar = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (!interactive) return;
    setStarredIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleCopyOutlineRow = (e: React.MouseEvent, node: OutlineNode) => {
    e.stopPropagation();
    if (!interactive) return;
    setCopiedOutlineId(node.id);
    showToastMessage(labels.copiedToast(node.title));
    window.setTimeout(() => {
      setCopiedOutlineId((curr) => (curr === node.id ? null : curr));
    }, 1500);
  };

  const handleCopyCode = (secId: string, code: string, lang: string) => {
    if (!interactive) return;
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(code).catch(() => {});
    }
    setCopiedCodeId(secId);
    showToastMessage(labels.codeCopiedToast(lang));
    window.setTimeout(() => {
      setCopiedCodeId((curr) => (curr === secId ? null : curr));
    }, 1600);
  };

  const handleInsertPrompt = (title: string, isChain = false) => {
    if (!interactive) return;
    setPreviewPromptId(null);
    showToastMessage(isChain ? labels.chainQueuedToast(title) : labels.insertedToast(title));
  };

  const themeAttr = forcedTheme === 'auto' ? undefined : forcedTheme;
  const isLightForced = forcedTheme === 'light';
  const isDarkForced = forcedTheme === 'dark';
  const sliderDisabled = onlyStarred;
  const isExpandedAll = maxDepth > 0;
  const activeChatItem =
    chatFoldersState.flatMap((f) => f.items).find((i) => i.id === activeChatId) ?? null;
  const isMainThread = !activeChatItem || activeChatItem.id === 'c-multi';
  const chatMetaById: Record<string, { slug: string; turnsZh: string; turnsEn: string }> = {
    'c-launch': {
      slug: 'v24-launch-retro-rollout',
      turnsZh: '4 轮对话 · 3,860 字',
      turnsEn: '4 turns · 3,860 words',
    },
    'c-rls': {
      slug: 'pg-rls-pool-benchmark',
      turnsZh: '6 轮对话 · 3,120 字',
      turnsEn: '6 turns · 3,120 words',
    },
    'c-failover': {
      slug: 'raft-split-brain-drill',
      turnsZh: '8 轮对话 · 4,680 字',
      turnsEn: '8 turns · 4,680 words',
    },
    'c-shards': {
      slug: 'dedicated-shard-dual-write',
      turnsZh: '9 轮对话 · 5,240 字',
      turnsEn: '9 turns · 5,240 words',
    },
    'c-slo': {
      slug: 'edge-p99-latency-budget',
      turnsZh: '5 轮对话 · 2,890 字',
      turnsEn: '5 turns · 2,890 words',
    },
    'c-runbook': {
      slug: 'lease-fencing-runbook',
      turnsZh: '7 轮对话 · 3,740 字',
      turnsEn: '7 turns · 3,740 words',
    },
  };
  const altChatMeta = !isMainThread && activeChatItem ? chatMetaById[activeChatItem.id] : null;
  const currentAddress = altChatMeta ? `chat.deepseek.com/c/${altChatMeta.slug}` : labels.address;
  const currentTurns = altChatMeta
    ? locale === 'zh'
      ? altChatMeta.turnsZh
      : altChatMeta.turnsEn
    : labels.turns;
  const activeSectionTitle = isMainThread
    ? (outlineItems.find((n) => n.id === activeId)?.title ?? outlineItems[0]?.title ?? '')
    : (activeChatItem?.title ?? '');
  const altDocSection =
    !isMainThread && activeChatItem
      ? (DOC_SECTIONS[locale][activeChatItem.docKey] ?? DOC_SECTIONS[locale].logical)
      : null;

  return (
    <div
      ref={windowRootRef}
      data-forced-theme={themeAttr}
      style={themeOverrides}
      className="ophel-panel-surface relative w-full select-none text-left [background:var(--gh-tray-bg)] [color:var(--gh-text)]"
    >
      {/* Clean native macOS browser title bar sitting on cool-gray tray */}
      <div className="flex h-10 items-center justify-between gap-2.5 px-3.5 [background:var(--gh-tray-bg)]">
        <div className="flex items-center gap-3" aria-hidden="true">
          <div className="flex items-center gap-[7px]">
            <span className="h-[11px] w-[11px] rounded-full bg-[#ff5f56] ring-[0.5px] ring-black/10" />
            <span className="h-[11px] w-[11px] rounded-full bg-[#ffbd2e] ring-[0.5px] ring-black/10" />
            <span className="h-[11px] w-[11px] rounded-full bg-[#27c93f] ring-[0.5px] ring-black/10" />
          </div>
          <div className="hidden items-center gap-1.5 sm:flex [color:var(--gh-text-tertiary)]">
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M15 18l-6-6 6-6" />
            </svg>
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="opacity-45"
            >
              <path d="M9 18l6-6-6-6" />
            </svg>
          </div>
        </div>

        <div className="flex max-w-[360px] items-center gap-1.5 truncate rounded-[7px] border px-3 py-[3px] font-mono text-[11.5px] [border-color:var(--gh-border)] [background:var(--gh-bg)] [color:var(--gh-text-secondary)]">
          <svg
            width="11"
            height="11"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className="shrink-0 opacity-55"
          >
            <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
            <path d="M7 11V7a5 5 0 0 1 10 0v4" />
          </svg>
          <span className="truncate">{currentAddress}</span>
        </div>

        <div className="hidden items-center gap-1.5 font-mono text-[11.5px] sm:flex [color:var(--gh-text-tertiary)]">
          <span>{currentTurns}</span>
        </div>
      </div>

      {/* Mobile / Tablet compact view switcher (<1024px) so outline clicks reveal synced AI chat */}
      <div className="flex items-center justify-between gap-2.5 border-t px-3 py-1.5 lg:hidden [border-color:var(--gh-border)] [background:var(--gh-tray-bg)]">
        <div
          role="group"
          aria-label={locale === 'zh' ? '切换预览视图' : 'Switch preview pane'}
          className="inline-flex shrink-0 rounded-[7px] p-0.5 [background:var(--gh-bg-tertiary)]"
        >
          <button
            type="button"
            aria-pressed={mobilePane === 'panel'}
            onClick={() => setMobilePane('panel')}
            className={`shrink-0 cursor-pointer rounded-[5px] px-2.5 py-1 text-[12px] font-medium whitespace-nowrap transition-colors ${
              mobilePane === 'panel'
                ? '[background:var(--gh-bg)] [color:var(--gh-text)] shadow-xs'
                : '[color:var(--gh-text-secondary)]'
            }`}
          >
            {locale === 'zh' ? 'Ophel 面板' : 'Ophel panel'}
          </button>
          <button
            type="button"
            aria-pressed={mobilePane === 'chat'}
            onClick={() => setMobilePane('chat')}
            className={`shrink-0 cursor-pointer rounded-[5px] px-2.5 py-1 text-[12px] font-medium whitespace-nowrap transition-colors ${
              mobilePane === 'chat'
                ? '[background:var(--gh-bg)] [color:var(--gh-text)] shadow-xs'
                : '[color:var(--gh-text-secondary)]'
            }`}
          >
            {locale === 'zh' ? 'AI 对话' : 'AI chat'}
          </button>
        </div>
        <span className="min-w-0 flex-1 truncate text-right text-[11.5px] [color:var(--gh-text-tertiary)]">
          {activeSectionTitle}
        </span>
      </div>

      {/* Main 3-zone layered workbench: Host rail + Pure-white AI Chat Card + Pure-white Ophel Panel Card */}
      <div
        className={`flex flex-col lg:flex-row lg:gap-1.5 lg:px-1.5 lg:pb-1.5 ${
          compact ? 'h-[470px] lg:h-[540px]' : 'h-[500px] lg:h-[640px]'
        }`}
      >
        {/* Zone 1: Narrow Collapsed Host AI Platform Sidebar Rail (authentic DeepSeek context) */}
        <div
          aria-hidden="true"
          className="hidden w-[42px] shrink-0 flex-col items-center justify-between py-2.5 lg:flex [color:var(--gh-text-secondary)]"
        >
          <div className="flex flex-col items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg">
              <img
                src="/icons/deepseek.svg"
                alt=""
                width="20"
                height="20"
                className="h-[20px] w-[20px] object-contain"
              />
            </span>
            <span className="flex h-7 w-7 items-center justify-center rounded-lg opacity-75">
              <PlusIcon size={15} />
            </span>
            <span className="flex h-7 w-7 items-center justify-center rounded-lg opacity-65">
              <ConversationIcon size={15} />
            </span>
            <span className="flex h-7 w-7 items-center justify-center rounded-lg opacity-65">
              <SearchIcon size={14} />
            </span>
          </div>
          <span className="flex h-7 w-7 overflow-hidden rounded-full ring-1 ring-black/10 dark:ring-white/15">
            <img
              src="/icons/user-avatar.webp"
              alt=""
              width="28"
              height="28"
              className="h-7 w-7 object-cover"
            />
          </span>
        </div>

        {/* Zone 2: Pure-White Rounded AI Chat Reading Canvas synced with Outline */}
        <div
          className={`relative min-h-0 min-w-0 flex-1 flex-col overflow-hidden border-t lg:flex lg:rounded-[10px] lg:border [border-color:var(--gh-border)] [background:var(--gh-bg)] ${
            mobilePane === 'chat' ? 'flex' : 'hidden'
          }`}
        >
          {/* Authentic slim host header bar (avoids repeating the left-rail DeepSeek logo) */}
          <div className="flex h-[38px] shrink-0 items-center justify-between gap-3 border-b px-5 [border-color:var(--gh-border)] [background:var(--gh-bg)]">
            <div className="flex items-center gap-2">
              <span className="text-[12.5px] font-semibold [color:var(--gh-text)]">
                {labels.assistantLabel}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full px-2 py-[2px] text-[11px] font-medium [background:var(--gh-primary-soft)] [color:var(--gh-primary-text)]">
                <DeepSeekThinkIcon size={11} />
                <span>{labels.deepThinkTag}</span>
              </span>
            </div>
            <div className="flex min-w-0 items-center gap-1.5 text-[11.5px] [color:var(--gh-text-tertiary)]">
              <span
                className="h-1.5 w-1.5 shrink-0 rounded-full [background:var(--gh-outline-sync-border)]"
                aria-hidden="true"
              />
              <span className="max-w-[230px] truncate">{activeSectionTitle}</span>
            </div>
          </div>

          <div
            ref={chatScrollRef}
            onScroll={handleChatScroll}
            data-testid="chat-scroll-pane"
            className="ophel-chat-scroll min-h-0 flex-1 overflow-y-auto px-6 py-5 sm:px-7"
          >
            {activeChatItem?.id === 'c-launch' ? (
              <WorkspaceLaunchRetroView
                locale={locale}
                interactive={interactive}
                onToast={showToastMessage}
              />
            ) : !isMainThread && activeChatItem && altDocSection ? (
              <div data-testid="switched-chat-view" className="space-y-4 pb-8">
                <div className="flex justify-end">
                  <div className="max-w-[84%] rounded-2xl px-4 py-2.5 text-[13.5px] leading-relaxed [background:var(--gh-chat-bubble-bg)] [color:var(--gh-text)]">
                    {locale === 'zh'
                      ? `围绕「${activeChatItem.title}」，给出核心落地要点与可执行示例。`
                      : `Summarize the core design and runnable snippet for “${activeChatItem.title}”.`}
                  </div>
                </div>

                {/* Authentic DeepSeek inline collapsible thought header (no duplicate model badge) */}
                <div className="space-y-2">
                  <button
                    type="button"
                    tabIndex={interactive ? 0 : -1}
                    aria-expanded={Boolean(openThoughtIds[activeChatItem.id])}
                    onClick={() => interactive && toggleThought(activeChatItem.id)}
                    className={`inline-flex items-center gap-1.5 rounded-md py-0.5 text-[13px] font-normal transition-colors [color:var(--gh-text-secondary)] hover:[color:var(--gh-text)] ${
                      interactive ? 'cursor-pointer' : 'pointer-events-none'
                    }`}
                  >
                    <span className="inline-flex [color:var(--gh-primary-text)]">
                      <DeepSeekThinkIcon size={15} />
                    </span>
                    <span>{labels.formatThoughtLabel(4)}</span>
                    <ChevronDownIcon
                      size={13}
                      style={{
                        opacity: 0.72,
                        transform: openThoughtIds[activeChatItem.id]
                          ? 'rotate(0deg)'
                          : 'rotate(-90deg)',
                        transition: 'transform 0.16s ease',
                      }}
                    />
                  </button>

                  {openThoughtIds[activeChatItem.id] && (
                    <div className="relative pt-0.5 pb-1 pl-5 text-[12.5px] leading-[1.68] [color:var(--gh-text-secondary)]">
                      <span
                        aria-hidden="true"
                        className="absolute top-[9px] left-[5px] h-[5px] w-[5px] rounded-full [background:var(--gh-text-secondary)]"
                      />
                      <span
                        aria-hidden="true"
                        className="absolute top-[20px] bottom-[3px] left-[6.75px] w-[1.5px] rounded-full"
                        style={{
                          background:
                            'color-mix(in srgb, var(--gh-text-tertiary) 45%, transparent)',
                        }}
                      />
                      {labels.altThoughtSummary(activeChatItem.title)}
                    </div>
                  )}
                </div>

                <section className="space-y-2.5">
                  <div className="flex items-center gap-2 text-[15.5px] font-semibold [color:var(--gh-text)]">
                    <span aria-hidden="true">{altDocSection.emoji}</span>
                    <span>{altDocSection.heading}</span>
                  </div>

                  <p className="m-0 text-[13.5px] leading-[1.66] [color:var(--gh-text)]">
                    {altDocSection.summary}
                  </p>

                  <ul className="m-0 space-y-1.5 pl-0 text-[13px] leading-relaxed [color:var(--gh-text-secondary)]">
                    {altDocSection.bullets.map((b) => (
                      <li key={b} className="flex items-start gap-2.5">
                        <span
                          className="mt-[9px] h-[5px] w-[5px] shrink-0 rounded-full [background:var(--gh-text-tertiary)]"
                          aria-hidden="true"
                        />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>

                  <WorkspaceCodeBlock
                    code={altDocSection.code}
                    lang={altDocSection.codeLang}
                    copied={copiedCodeId === activeChatItem.id}
                    interactive={interactive}
                    copyLabel={labels.copyCodeLabel}
                    copiedLabel={labels.copiedCodeLabel}
                    onCopy={() =>
                      handleCopyCode(activeChatItem.id, altDocSection.code, altDocSection.codeLang)
                    }
                  />
                </section>

                <div
                  aria-hidden="true"
                  className="flex items-center gap-3 pt-0.5 [color:var(--gh-text-tertiary)]"
                >
                  <CopyIcon size={13} />
                  <SyncIcon size={13} />
                </div>
              </div>
            ) : (
              <div className="space-y-7 pb-24">
                {(
                  [
                    {
                      turn: 1 as const,
                      qId: 'q1',
                      promptText: labels.promptHeaderTurn1,
                      sectionIds: [
                        'overview',
                        'latency',
                        'isolation',
                        'logical',
                        'physical',
                        'kms',
                      ],
                    },
                    {
                      turn: 2 as const,
                      qId: 'q2',
                      promptText: labels.promptHeaderTurn2,
                      sectionIds: ['failover', 'runbook', 'canary'],
                    },
                    {
                      turn: 3 as const,
                      qId: 'q3',
                      promptText: labels.promptHeaderTurn3,
                      sectionIds: ['metrics', 'tracing', 'benchmark'],
                    },
                    {
                      turn: 4 as const,
                      qId: 'q4',
                      promptText: labels.promptHeaderTurn4,
                      sectionIds: ['rag-pipeline', 'vector-index', 'acl-filter', 'rerank-cache'],
                    },
                    {
                      turn: 5 as const,
                      qId: 'q5',
                      promptText: labels.promptHeaderTurn5,
                      sectionIds: ['cdc-stream', 'outbox', 'backfill', 'dlq-replay'],
                    },
                    {
                      turn: 6 as const,
                      qId: 'q6',
                      promptText: labels.promptHeaderTurn6,
                      sectionIds: ['finops', 'quantization', 'prompt-cache', 'cost-guard'],
                    },
                  ] as const
                ).map(({ turn, qId, promptText, sectionIds }) => {
                  const isQueryFocused = focusedDocId === qId;
                  return (
                    <div
                      key={qId}
                      className={
                        turn > 1
                          ? 'space-y-5 border-t pt-6 [border-color:var(--gh-border)]'
                          : 'space-y-4'
                      }
                    >
                      {/* User prompt bubble (scroll anchor for level-0 query node) */}
                      <div
                        ref={(el) => {
                          sectionRefs.current[qId] = el;
                        }}
                        data-section-id={qId}
                        className={`flex justify-end rounded-xl py-0.5 transition-colors ${
                          isQueryFocused ? 'ophel-chat-target-highlight px-2' : ''
                        }`}
                      >
                        <div className="max-w-[84%] rounded-2xl px-4 py-2.5 text-[13.5px] leading-relaxed [background:var(--gh-chat-bubble-bg)] [color:var(--gh-text)]">
                          {promptText}
                        </div>
                      </div>

                      {/* Authentic DeepSeek inline collapsible thought header & vertical-rail reasoning block */}
                      {(() => {
                        const thought = labels.turnThoughts[turn];
                        if (!thought) return null;
                        const isThoughtOpen = Boolean(openThoughtIds[qId]);
                        return (
                          <div className="space-y-2">
                            <button
                              type="button"
                              tabIndex={interactive ? 0 : -1}
                              aria-expanded={isThoughtOpen}
                              onClick={() => interactive && toggleThought(qId)}
                              className={`inline-flex items-center gap-1.5 rounded-md py-0.5 text-[13px] font-normal transition-colors [color:var(--gh-text-secondary)] hover:[color:var(--gh-text)] ${
                                interactive ? 'cursor-pointer' : 'pointer-events-none'
                              }`}
                            >
                              <span className="inline-flex [color:var(--gh-primary-text)]">
                                <DeepSeekThinkIcon size={15} />
                              </span>
                              <span>{labels.formatThoughtLabel(thought.seconds)}</span>
                              <ChevronDownIcon
                                size={13}
                                style={{
                                  opacity: 0.72,
                                  transform: isThoughtOpen ? 'rotate(0deg)' : 'rotate(-90deg)',
                                  transition: 'transform 0.16s ease',
                                }}
                              />
                            </button>

                            {isThoughtOpen && (
                              <div className="relative pt-0.5 pb-1 pl-5 text-[12.5px] leading-[1.68] [color:var(--gh-text-secondary)]">
                                <span
                                  aria-hidden="true"
                                  className="absolute top-[9px] left-[5px] h-[5px] w-[5px] rounded-full [background:var(--gh-text-secondary)]"
                                />
                                <span
                                  aria-hidden="true"
                                  className="absolute top-[20px] bottom-[3px] left-[6.75px] w-[1.5px] rounded-full"
                                  style={{
                                    background:
                                      'color-mix(in srgb, var(--gh-text-tertiary) 45%, transparent)',
                                  }}
                                />
                                {thought.summary}
                              </div>
                            )}
                          </div>
                        );
                      })()}

                      {/* Continuous multi-section Markdown-style AI response */}
                      <div className="space-y-6">
                        {sectionIds.map((secId) => {
                          const sec = DOC_SECTIONS[locale][secId];
                          const nodeMeta = outlineItems.find((n) => n.id === secId);
                          if (!sec) return null;
                          const isSectionFocused = focusedDocId === secId;
                          const level = nodeMeta?.level ?? 1;
                          const headingSizeClass =
                            level === 1
                              ? 'text-[15.5px] font-semibold'
                              : level === 2
                                ? 'text-[14.5px] font-semibold'
                                : 'text-[13.5px] font-semibold';

                          return (
                            <section
                              key={secId}
                              ref={(el) => {
                                sectionRefs.current[secId] = el;
                              }}
                              data-section-id={secId}
                              className={`-mx-2 space-y-2.5 rounded-lg px-2 py-1.5 transition-colors ${
                                isSectionFocused ? 'ophel-chat-target-highlight' : ''
                              }`}
                            >
                              <div
                                className={`flex items-center gap-2 ${headingSizeClass} [color:var(--gh-text)]`}
                              >
                                <span aria-hidden="true">{sec.emoji}</span>
                                <span>{sec.heading}</span>
                              </div>

                              <p className="m-0 text-[13.5px] leading-[1.66] [color:var(--gh-text)]">
                                {sec.summary}
                              </p>

                              <ul className="m-0 space-y-1.5 pl-0 text-[13px] leading-relaxed [color:var(--gh-text-secondary)]">
                                {sec.bullets.map((b) => (
                                  <li key={b} className="flex items-start gap-2.5">
                                    <span
                                      className="mt-[9px] h-[5px] w-[5px] shrink-0 rounded-full [background:var(--gh-text-tertiary)]"
                                      aria-hidden="true"
                                    />
                                    <span>{b}</span>
                                  </li>
                                ))}
                              </ul>

                              <WorkspaceCodeBlock
                                code={sec.code}
                                lang={sec.codeLang}
                                copied={copiedCodeId === secId}
                                interactive={interactive}
                                copyLabel={labels.copyCodeLabel}
                                copiedLabel={labels.copiedCodeLabel}
                                onCopy={() => handleCopyCode(secId, sec.code, sec.codeLang)}
                              />
                            </section>
                          );
                        })}
                      </div>

                      {/* Subtle authentic host response footer icons */}
                      <div
                        aria-hidden="true"
                        className="flex items-center gap-3 pt-0.5 [color:var(--gh-text-tertiary)]"
                      >
                        <CopyIcon size={13} />
                        <SyncIcon size={13} />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Authentic Ophel PromptPreviewModal overlay */}
          {interactive && previewPrompt && (
            <div
              onClick={() => setPreviewPromptId(null)}
              className="absolute inset-0 z-20 flex items-center justify-center bg-black/35 p-5"
            >
              <div
                role="dialog"
                aria-label={previewPrompt.title}
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-[540px] overflow-hidden rounded-[14px] border [border-color:var(--gh-border)] [background:var(--gh-bg)] shadow-[0_20px_50px_rgba(0,0,0,0.22)]"
              >
                <div
                  className="flex items-start justify-between gap-3 border-b px-5 py-4 [border-color:var(--gh-border)]"
                  style={{
                    background:
                      'linear-gradient(180deg, color-mix(in srgb, var(--gh-primary) 5%, var(--gh-bg)) 0%, var(--gh-bg) 100%)',
                  }}
                >
                  <div className="min-w-0 space-y-2">
                    <div className="flex items-center gap-2.5">
                      <span className="truncate text-[16px] font-semibold [color:var(--gh-text)]">
                        {previewPrompt.title}
                      </span>
                      <span className="inline-flex items-center rounded-full px-2 py-0.5 text-[12px] font-medium [background:var(--gh-bg-tertiary)] [color:var(--gh-text-secondary)]">
                        {previewPrompt.category}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 [color:var(--gh-text-secondary)]">
                      <GlobeIcon size={15} />
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPreviewPromptId(null)}
                    aria-label="Close preview"
                    className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg transition-colors [background:var(--gh-hover)] [color:var(--gh-text-secondary)] hover:[color:var(--gh-text)]"
                  >
                    <ClearIcon size={16} />
                  </button>
                </div>

                <div className="space-y-2.5 px-5 py-4 text-[13px] leading-[1.68] [color:var(--gh-text)]">
                  {previewPrompt.previewLines.map((line, i) => {
                    if (line.type === 'heading') {
                      return (
                        <div key={i} className="pt-0.5 font-semibold [color:var(--gh-text)]">
                          {line.text}
                        </div>
                      );
                    }
                    if (line.type === 'paragraph') {
                      return (
                        <p key={i} className="m-0">
                          {line.parts.map((part, j) =>
                            part.isVar ? (
                              <span
                                key={j}
                                className="mx-0.5 inline-block rounded-[5px] px-1.5 py-0.5 font-mono text-[12px] font-medium [background:var(--gh-var-bg)] [color:var(--gh-var-text)]"
                              >
                                {part.text}
                              </span>
                            ) : (
                              <React.Fragment key={j}>{part.text}</React.Fragment>
                            ),
                          )}
                        </p>
                      );
                    }
                    return (
                      <ol
                        key={i}
                        className="m-0 list-decimal space-y-1 pl-5 [color:var(--gh-text)]"
                      >
                        {line.items.map((itemParts, k) => (
                          <li key={k}>
                            {itemParts.map((part, j) =>
                              part.isVar ? (
                                <span
                                  key={j}
                                  className="mx-0.5 inline-block rounded-[5px] px-1.5 py-0.5 font-mono text-[12px] font-medium [background:var(--gh-var-bg)] [color:var(--gh-var-text)]"
                                >
                                  {part.text}
                                </span>
                              ) : (
                                <React.Fragment key={j}>{part.text}</React.Fragment>
                              ),
                            )}
                          </li>
                        ))}
                      </ol>
                    );
                  })}
                </div>

                <div className="flex items-center justify-end gap-2 border-t px-5 py-2.5 [border-color:var(--gh-border)] [background:var(--gh-bg-secondary)]">
                  <button
                    type="button"
                    onClick={() => handleInsertPrompt(previewPrompt.title)}
                    className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg px-3.5 text-[12.5px] font-medium transition-opacity hover:opacity-90 [background:var(--gh-primary)] [color:var(--gh-text-on-primary)]"
                  >
                    <AddToQueueIcon size={14} color="#ffffff" accentColor="#fde047" />
                    <span>{labels.insertAction}</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Grounded authentic bottom AI composer bar with live toast feedback */}
          <div className="shrink-0 border-t px-4 py-2.5 [border-color:var(--gh-border)] [background:var(--gh-bg)]">
            <div className="flex items-center justify-between gap-3 rounded-[14px] border px-3.5 py-2 text-[12.5px] [border-color:var(--gh-border)] [background:var(--gh-bg-secondary)] [color:var(--gh-text-tertiary)]">
              {toastMsg ? (
                <span className="inline-flex min-w-0 items-center gap-1.5 font-medium [color:var(--gh-primary-text)]">
                  <CheckIcon size={14} color="var(--gh-secondary)" />
                  <span className="truncate">{toastMsg}</span>
                </span>
              ) : (
                <span className="truncate">
                  {activeTab === 'outline'
                    ? labels.composerPlaceholder
                    : labels.footerHints[activeTab]}
                </span>
              )}
              <span
                aria-hidden="true"
                className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full [background:var(--gh-primary)] [color:var(--gh-text-on-primary)]"
              >
                <ScrollTopIcon size={12} color="currentColor" />
              </span>
            </div>
          </div>
        </div>

        {/* Zone 3: 1:1 Authentic Ophel MainPanel Card (google-gradient light / classic-dark dark) */}
        <aside
          aria-label={locale === 'zh' ? 'Ophel 侧边工作台预览' : 'Ophel side panel preview'}
          className={`min-h-0 flex-1 flex-col overflow-hidden border-t lg:flex lg:w-[354px] lg:flex-none lg:shrink-0 lg:rounded-[10px] lg:border [border-color:var(--gh-border)] [background:var(--gh-bg)] ${
            mobilePane === 'panel' ? 'flex' : 'hidden'
          }`}
        >
          {/* 1. Authentic Ophel Header: pastel blue-mint wash + real SparkleIcon aurora gradient + 4 controls */}
          <div
            className="flex h-[44px] shrink-0 items-center justify-between border-b px-3.5 [border-color:var(--gh-border)]"
            style={{ background: 'var(--gh-header-bg)' }}
          >
            <div className="flex items-center gap-[7px]">
              <SparkleIcon size={18} />
              <span className="text-[15px] font-semibold tracking-[-0.015em] [color:var(--gh-text)]">
                Ophel
              </span>
            </div>
            <div className="flex items-center gap-0.5 [color:var(--gh-text-secondary)]">
              <span
                aria-hidden="true"
                className="inline-flex h-7 w-7 items-center justify-center rounded-md"
              >
                <SnapToEdgeIcon size={16} />
              </span>
              {interactive && Boolean(onHeaderThemeToggle) ? (
                <button
                  type="button"
                  data-testid="workspace-theme-toggle"
                  onClick={(e) => handlePanelThemeToggle(e.currentTarget)}
                  title={labels.toggleTheme}
                  aria-label={labels.toggleTheme}
                  className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md transition-colors hover:[background:var(--gh-hover)] hover:[color:var(--gh-text)]"
                >
                  {isDarkForced ? (
                    <ThemeLightIcon size={16} />
                  ) : isLightForced ? (
                    <ThemeDarkIcon size={16} />
                  ) : (
                    <>
                      <span className="ws-auto-sun">
                        <ThemeLightIcon size={16} />
                      </span>
                      <span className="ws-auto-moon">
                        <ThemeDarkIcon size={16} />
                      </span>
                    </>
                  )}
                </button>
              ) : (
                <span
                  aria-hidden="true"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-md"
                >
                  {isDarkForced ? (
                    <ThemeLightIcon size={16} />
                  ) : isLightForced ? (
                    <ThemeDarkIcon size={16} />
                  ) : (
                    <>
                      <span className="ws-auto-sun">
                        <ThemeLightIcon size={16} />
                      </span>
                      <span className="ws-auto-moon">
                        <ThemeDarkIcon size={16} />
                      </span>
                    </>
                  )}
                </span>
              )}
              <span
                aria-hidden="true"
                className="inline-flex h-7 w-7 items-center justify-center rounded-md"
              >
                <SettingsIcon size={16} />
              </span>
              <span
                aria-hidden="true"
                className="inline-flex h-7 w-7 items-center justify-center rounded-md"
              >
                <MinimizeIcon size={16} />
              </span>
            </div>
          </div>

          {/* 2. Authentic 3 Panel Tabs: Outline | Chats | Prompts */}
          <div
            className="grid shrink-0 grid-cols-3 gap-1 border-b px-1.5 pt-1 [border-color:var(--gh-border)] [background:var(--gh-tab-rail-bg)]"
            role={interactive ? 'tablist' : undefined}
          >
            {(
              [
                { id: 'outline', label: labels.tabs.outline, Icon: OutlineIcon },
                { id: 'chats', label: labels.tabs.chats, Icon: ConversationIcon },
                { id: 'prompts', label: labels.tabs.prompts, Icon: PromptIcon },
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
                  onClick={() => {
                    if (!interactive) return;
                    if (id === 'outline' && activeChatId !== 'c-multi') {
                      setActiveChatId('c-multi');
                    }
                    setActiveTab(id);
                    onActiveTabChange?.(id);
                    setTagMenuOpen(false);
                    setPlatformMenuOpen(false);
                    setPreviewPromptId(null);
                  }}
                  className={`relative inline-flex h-[36px] items-center justify-center gap-1.5 rounded-t-[10px] text-[13px] transition-colors ${
                    interactive ? 'cursor-pointer' : 'pointer-events-none'
                  } ${
                    selected
                      ? 'font-semibold [background:var(--gh-bg)] [color:var(--gh-primary-text)]'
                      : 'font-medium [color:var(--gh-text-secondary)] hover:[background:var(--gh-hover)] hover:[color:var(--gh-text)]'
                  }`}
                >
                  <Icon size={15} />
                  <span>{label}</span>
                  {selected && (
                    <span
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] [background:var(--gh-primary)]"
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* ── TAB 1: AUTHENTIC OUTLINE TAB ── */}
          {activeTab === 'outline' && (
            <div className="flex min-h-0 flex-1 flex-col">
              {/* Fixed Toolbar Stack: Row 1 (Ophel SVGs + Search) & Row 2 (7-dot blue slider + H badge) */}
              <div className="shrink-0 space-y-2 border-b px-2.5 py-2 [border-color:var(--gh-border)] [background:var(--gh-bg)]">
                {/* Row 1: Action Icons + Inline Search */}
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    tabIndex={interactive ? 0 : -1}
                    title={labels.toggleQueries}
                    aria-label={labels.toggleQueries}
                    aria-pressed={showQueries}
                    onClick={() => {
                      if (!interactive) return;
                      setShowQueries((prev) => {
                        const next = !prev;
                        if (!next && maxDepth === 0) setMaxDepth(3);
                        return next;
                      });
                    }}
                    className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition-colors ${
                      interactive ? 'cursor-pointer' : 'pointer-events-none'
                    } ${
                      showQueries
                        ? '[background:var(--gh-primary-soft)] [color:var(--gh-primary-text)]'
                        : '[color:var(--gh-text-secondary)] hover:[background:var(--gh-hover)] hover:[color:var(--gh-text)]'
                    }`}
                  >
                    <UserQueryIcon size={14} />
                  </button>

                  <button
                    type="button"
                    tabIndex={interactive ? 0 : -1}
                    title={labels.starredOnly}
                    aria-label={labels.starredOnly}
                    aria-pressed={onlyStarred}
                    onClick={() => interactive && setOnlyStarred((v) => !v)}
                    className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition-colors ${
                      interactive ? 'cursor-pointer' : 'pointer-events-none'
                    } ${
                      onlyStarred
                        ? '[background:var(--gh-primary-soft)] [color:var(--gh-primary-text)]'
                        : '[color:var(--gh-text-secondary)] hover:[background:var(--gh-hover)] hover:[color:var(--gh-text)]'
                    }`}
                  >
                    <StarIcon size={14} filled={onlyStarred} />
                  </button>

                  <button
                    type="button"
                    tabIndex={interactive ? 0 : -1}
                    title={labels.expandAll}
                    aria-label={labels.expandAll}
                    disabled={sliderDisabled}
                    onClick={() => {
                      if (!interactive || sliderDisabled) return;
                      setNodeCollapseOverrides({});
                      setMaxDepth((d) => (d > 0 ? 0 : 6));
                      setShowQueries(true);
                    }}
                    className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition-colors [color:var(--gh-text-secondary)] hover:[background:var(--gh-hover)] hover:[color:var(--gh-text)] disabled:opacity-40 ${
                      interactive ? 'cursor-pointer' : 'pointer-events-none'
                    }`}
                  >
                    {isExpandedAll ? <CollapseAllIcon size={15} /> : <ExpandAllIcon size={15} />}
                  </button>

                  <button
                    type="button"
                    tabIndex={interactive ? 0 : -1}
                    title={labels.locateCurrent}
                    aria-label={labels.locateCurrent}
                    onClick={handleLocateOutline}
                    className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition-colors [color:var(--gh-text-secondary)] hover:[background:var(--gh-hover)] hover:[color:var(--gh-text)] ${
                      interactive ? 'cursor-pointer' : 'pointer-events-none'
                    }`}
                  >
                    <LocateIcon size={15} />
                  </button>

                  <span className="mx-0.5 h-4 w-px shrink-0 opacity-75 [background:var(--gh-border)]" />

                  <button
                    type="button"
                    tabIndex={interactive ? 0 : -1}
                    title={labels.exportChat}
                    aria-label={labels.exportChat}
                    onClick={() => interactive && setExportModalMode('dialog')}
                    className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition-colors [color:var(--gh-primary-text)] hover:[background:var(--gh-primary-soft)] ${
                      interactive ? 'cursor-pointer' : 'pointer-events-none'
                    }`}
                  >
                    <ExportIcon size={15} />
                  </button>

                  <div className="ml-0.5 flex h-[30px] min-w-0 flex-1 items-center gap-1.5 rounded-lg px-2.5 text-[12.5px] [background:var(--gh-bg-tertiary)]">
                    <SearchIcon size={14} color="var(--gh-text-tertiary)" />
                    {interactive ? (
                      <input
                        type="text"
                        value={outlineQuery}
                        onChange={(e) => setOutlineQuery(e.target.value)}
                        placeholder={labels.outlineSearch}
                        aria-label={labels.outlineSearch}
                        className="w-full min-w-0 bg-transparent text-[12.5px] outline-none [color:var(--gh-text)] placeholder:[color:var(--gh-text-tertiary)]"
                      />
                    ) : (
                      <span className="truncate [color:var(--gh-text-tertiary)]">
                        {labels.outlineSearch}
                      </span>
                    )}
                    {interactive && outlineQuery && (
                      <button
                        type="button"
                        onClick={() => setOutlineQuery('')}
                        aria-label="Clear search"
                        className="cursor-pointer [color:var(--gh-text-tertiary)] hover:[color:var(--gh-text)]"
                      >
                        <ClearIcon size={12} />
                      </button>
                    )}
                  </div>
                </div>

                {/* Row 2: Authentic Ophel 7-Dot Connected Level Slider (0–6) + H Badge */}
                <div className="flex items-center gap-2 px-1">
                  <div
                    role={interactive ? 'group' : undefined}
                    aria-label={locale === 'zh' ? '0–6 级大纲深度滑块' : '0–6 outline level slider'}
                    className={`relative flex flex-1 items-center justify-between py-1 ${
                      sliderDisabled ? 'opacity-45' : ''
                    }`}
                  >
                    <div
                      className="pointer-events-none absolute right-[6px] left-[6px] h-[4px] rounded-full [background:var(--gh-border)]"
                      aria-hidden="true"
                    />
                    <div
                      className="pointer-events-none absolute left-[6px] h-[4px] rounded-full transition-[width] duration-150 [background:var(--gh-primary)]"
                      style={{ width: `calc((${maxDepth} / 6) * (100% - 12px))` }}
                      aria-hidden="true"
                    />
                    {[0, 1, 2, 3, 4, 5, 6].map((lvl) => {
                      const active = !sliderDisabled && lvl <= maxDepth;
                      const exact = !sliderDisabled && lvl === maxDepth;
                      return (
                        <button
                          key={lvl}
                          type="button"
                          tabIndex={interactive && !sliderDisabled ? 0 : -1}
                          disabled={sliderDisabled}
                          title={lvl === 0 ? labels.depthZeroTitle : labels.depthLevelTitle(lvl)}
                          aria-label={
                            lvl === 0 ? labels.depthZeroTitle : labels.depthLevelTitle(lvl)
                          }
                          aria-pressed={exact}
                          onClick={() => {
                            if (!interactive || sliderDisabled) return;
                            if (lvl === 0) setShowQueries(true);
                            setNodeCollapseOverrides({});
                            setMaxDepth(lvl);
                          }}
                          className={`relative z-10 flex h-4 w-4 items-center justify-center rounded-full transition-transform ${
                            interactive && !sliderDisabled
                              ? 'cursor-pointer hover:scale-110'
                              : 'pointer-events-none'
                          }`}
                        >
                          <span
                            className="block h-[13px] w-[13px] rounded-full transition-all"
                            style={
                              active
                                ? {
                                    backgroundColor: 'var(--gh-primary)',
                                    border: '2px solid var(--gh-bg)',
                                    boxShadow: '0 0 0 1px var(--gh-primary)',
                                  }
                                : {
                                    backgroundColor: 'var(--gh-slider-dot-bg)',
                                  }
                            }
                          />
                        </button>
                      );
                    })}
                  </div>

                  {/* Level Badge: Real LevelZeroQueryIcon SVG at 0, or H1–H6 */}
                  <span
                    className={`inline-flex h-[20px] min-w-[28px] shrink-0 items-center justify-center rounded-[5px] border px-1.5 text-[11px] font-semibold leading-none tabular-nums [border-color:var(--gh-primary-border)] [background:var(--gh-primary-soft)] [color:var(--gh-primary-text)] ${
                      sliderDisabled ? 'opacity-45' : ''
                    }`}
                  >
                    {maxDepth === 0 ? <LevelZeroQueryIcon size={12} /> : `H${maxDepth}`}
                  </span>
                </div>
              </div>

              {/* Scrollable Outline Tree */}
              <div
                ref={outlineScrollRef}
                data-testid="outline-scroll-pane"
                className="ophel-chat-scroll min-h-0 flex-1 overflow-y-auto px-2 py-2"
              >
                <ul className="space-y-1">
                  {visibleOutline.length === 0 ? (
                    <li className="py-10 text-center text-[12.5px] [color:var(--gh-text-tertiary)]">
                      {labels.emptyOutline}
                    </li>
                  ) : (
                    visibleOutline.map((node, index) => {
                      const isCurrent = node.id === syncedOutlineId;
                      const isLocated = node.id === locatedOutlineId;
                      const isStarred = !!starredIds[node.id];
                      const isQuestion = node.level === 0;
                      const isCopied = copiedOutlineId === node.id;

                      const indentPx = isQuestion
                        ? 8
                        : node.level === 1
                          ? 14
                          : node.level === 2
                            ? 24
                            : node.level === 3
                              ? 34
                              : 44;

                      const rowBg = isCurrent
                        ? 'var(--gh-outline-sync-bg)'
                        : isQuestion
                          ? 'var(--gh-user-query-bg)'
                          : 'transparent';

                      const barColor = isCurrent
                        ? 'var(--gh-outline-sync-border)'
                        : isQuestion
                          ? 'var(--gh-primary)'
                          : null;

                      return (
                        <li
                          key={node.id}
                          ref={(el) => {
                            outlineItemRefs.current[node.id] = el;
                          }}
                          data-outline-id={node.id}
                          data-active={isCurrent ? 'true' : undefined}
                          style={{ background: rowBg }}
                          className={`group relative flex items-center justify-between gap-1 rounded-[8px] pr-1.5 transition-colors ${
                            isQuestion && index > 0 ? 'mt-2.5' : ''
                          } ${isLocated ? 'ophel-locate-highlight' : ''} ${!isCurrent && !isQuestion ? 'hover:[background:var(--gh-hover)]' : ''}`}
                        >
                          {barColor && (
                            <span
                              className="pointer-events-none absolute top-1/2 left-0 w-[3px] -translate-y-1/2 rounded-r-[3px]"
                              style={{
                                height: isCurrent ? '22px' : '16px',
                                backgroundColor: barColor,
                              }}
                              aria-hidden="true"
                            />
                          )}

                          {(() => {
                            const hasChildNodes =
                              !isFlatOutlineFilter && (childrenById[node.id]?.length ?? 0) > 0;
                            const nodeExpanded = hasChildNodes && isNodeExpanded(node.id);
                            const toggleLabel = nodeExpanded
                              ? locale === 'zh'
                                ? '折叠子项'
                                : 'Collapse section'
                              : locale === 'zh'
                                ? '展开子项'
                                : 'Expand section';

                            return (
                              <div
                                style={{ paddingLeft: `${indentPx}px` }}
                                className="flex min-w-0 flex-1 items-center gap-0.5"
                              >
                                {hasChildNodes ? (
                                  <button
                                    type="button"
                                    tabIndex={interactive ? 0 : -1}
                                    aria-label={toggleLabel}
                                    aria-expanded={nodeExpanded}
                                    title={toggleLabel}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      toggleOutlineNode(node.id);
                                    }}
                                    className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded transition-colors hover:[background:var(--gh-hover)] ${
                                      interactive ? 'cursor-pointer' : 'pointer-events-none'
                                    } ${
                                      isQuestion
                                        ? '[color:var(--gh-primary-text)]'
                                        : '[color:var(--gh-text-secondary)]'
                                    }`}
                                  >
                                    <ChevronDownIcon
                                      size={13}
                                      style={{
                                        transform: nodeExpanded ? 'rotate(0deg)' : 'rotate(-90deg)',
                                        transition: 'transform 0.16s ease',
                                      }}
                                    />
                                  </button>
                                ) : (
                                  <span className="h-5 w-5 shrink-0" aria-hidden="true" />
                                )}

                                <button
                                  type="button"
                                  tabIndex={interactive ? 0 : -1}
                                  onClick={() => handleSelectNode(node.id)}
                                  className={`flex min-w-0 flex-1 items-center gap-1 py-[6px] text-left text-[13px] leading-[1.35] [color:var(--gh-text)] ${
                                    interactive ? 'cursor-pointer' : 'pointer-events-none'
                                  }`}
                                >
                                  {isQuestion ? (
                                    <>
                                      <UserQueryBadge turn={node.turn} />
                                      <span className="truncate font-semibold">{node.title}</span>
                                    </>
                                  ) : (
                                    <span className="flex min-w-0 items-center gap-1.5">
                                      {node.emoji && (
                                        <span
                                          className="shrink-0 text-[13.5px] leading-none"
                                          aria-hidden="true"
                                        >
                                          {node.emoji}
                                        </span>
                                      )}
                                      <span
                                        className={`truncate ${
                                          node.level === 1 ? 'font-medium' : 'font-normal'
                                        }`}
                                      >
                                        {node.title}
                                      </span>
                                    </span>
                                  )}
                                </button>
                              </div>
                            );
                          })()}

                          {/* Hover Copy + Always-visible Bookmark Star (exact real Ophel OutlineTab) */}
                          <div className="flex shrink-0 items-center gap-0.5">
                            {interactive && (
                              <button
                                type="button"
                                tabIndex={-1}
                                title={labels.copyAction}
                                aria-label={labels.copyAction}
                                onClick={(e) => handleCopyOutlineRow(e, node)}
                                className="inline-flex h-5 w-5 cursor-pointer items-center justify-center rounded opacity-0 transition-opacity group-hover:opacity-100 [color:var(--gh-text-secondary)] hover:[background:var(--gh-hover)]"
                              >
                                {isCopied ? (
                                  <CheckIcon size={12} color="#10b981" />
                                ) : (
                                  <CopyIcon size={12} />
                                )}
                              </button>
                            )}
                            <button
                              type="button"
                              tabIndex={interactive ? 0 : -1}
                              onClick={(e) => toggleStar(e, node.id)}
                              aria-label={isStarred ? 'Unstar' : 'Star'}
                              className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded transition-opacity ${
                                interactive ? 'cursor-pointer' : 'pointer-events-none'
                              } ${
                                isStarred
                                  ? 'opacity-100'
                                  : 'opacity-40 group-hover:opacity-85 [color:var(--gh-text-tertiary)]'
                              }`}
                            >
                              <StarIcon
                                size={13}
                                filled={isStarred}
                                color={isStarred ? '#f59e0b' : 'currentColor'}
                              />
                            </button>
                          </div>
                        </li>
                      );
                    })
                  )}
                </ul>
              </div>
            </div>
          )}

          {/* ── TAB 2: AUTHENTIC CHATS TAB ── */}
          {activeTab === 'chats' && (
            <div className="relative flex min-h-0 flex-1 flex-col">
              {/* Top Action Toolbar + Search + Tag Filter Dropdown */}
              <div className="shrink-0 space-y-2 border-b px-2.5 py-2 [border-color:var(--gh-border)] [background:var(--gh-bg)]">
                {/* Row 1: New folder / Batch / Locate | Sync + Target Folder Dropdown */}
                <div className="relative flex items-center gap-1">
                  <button
                    type="button"
                    tabIndex={interactive ? 0 : -1}
                    title={labels.newFolderTitle}
                    aria-label={labels.newFolderTitle}
                    onClick={() => {
                      if (!interactive) return;
                      setTargetMenuOpen(false);
                      setTagMenuOpen(false);
                      setNewFolderOpen(true);
                    }}
                    className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition-colors [color:var(--gh-text-secondary)] hover:[background:var(--gh-hover)] hover:[color:var(--gh-text)] ${
                      interactive ? 'cursor-pointer' : 'pointer-events-none'
                    }`}
                  >
                    <FolderPlusIcon size={16} />
                  </button>

                  <button
                    type="button"
                    tabIndex={interactive ? 0 : -1}
                    title={labels.batchModeTitle}
                    aria-label={labels.batchModeTitle}
                    aria-pressed={batchMode}
                    onClick={() => {
                      if (!interactive) return;
                      setBatchMode((prev) => {
                        if (prev) setSelectedChatIds({});
                        return !prev;
                      });
                    }}
                    className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition-colors ${
                      interactive ? 'cursor-pointer' : 'pointer-events-none'
                    } ${
                      batchMode
                        ? '[background:var(--gh-primary-soft)] [color:var(--gh-primary-text)]'
                        : '[color:var(--gh-text-secondary)] hover:[background:var(--gh-hover)] hover:[color:var(--gh-text)]'
                    }`}
                  >
                    <BatchIcon size={16} />
                  </button>

                  <button
                    type="button"
                    tabIndex={interactive ? 0 : -1}
                    title={labels.locateCurrent}
                    aria-label={labels.locateCurrent}
                    onClick={handleLocateChat}
                    className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition-colors [color:var(--gh-text-secondary)] hover:[background:var(--gh-hover)] hover:[color:var(--gh-text)] ${
                      interactive ? 'cursor-pointer' : 'pointer-events-none'
                    }`}
                  >
                    <LocateIcon size={16} />
                  </button>

                  <span className="mx-0.5 h-4 w-px shrink-0 opacity-75 [background:var(--gh-border)]" />

                  <button
                    type="button"
                    tabIndex={interactive ? 0 : -1}
                    title={labels.syncTitle}
                    aria-label={labels.syncTitle}
                    onClick={handleSyncChats}
                    className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition-colors [color:var(--gh-text-secondary)] hover:[background:var(--gh-hover)] hover:[color:var(--gh-text)] ${
                      interactive ? 'cursor-pointer' : 'pointer-events-none'
                    }`}
                  >
                    <SyncIcon size={16} className={syncSpinning ? 'ophel-sync-spinning' : ''} />
                  </button>

                  <div className="relative ml-0.5 min-w-0 flex-1">
                    <button
                      type="button"
                      tabIndex={interactive ? 0 : -1}
                      aria-expanded={targetMenuOpen}
                      aria-label={labels.saveNewChatsTo}
                      onClick={() => {
                        if (!interactive) return;
                        setTagMenuOpen(false);
                        setTargetMenuOpen((v) => !v);
                      }}
                      className={`flex h-[30px] w-full min-w-0 items-center justify-between gap-1 rounded-lg border px-2.5 text-[12.5px] font-medium transition-colors [color:var(--gh-text)] ${
                        interactive ? 'cursor-pointer' : 'pointer-events-none'
                      } ${
                        targetMenuOpen
                          ? '[border-color:var(--gh-primary)] [background:var(--gh-bg)] ring-2 ring-[#4285f4]/15'
                          : 'border-transparent [background:var(--gh-bg-tertiary)] hover:[background:var(--gh-hover)]'
                      }`}
                    >
                      <span className="inline-flex min-w-0 items-center gap-1.5">
                        <span className="text-[14px] leading-none" aria-hidden="true">
                          {syncTargetFolder?.emoji ?? '📥'}
                        </span>
                        <span className="truncate">
                          {syncTargetFolder?.name ?? labels.inboxLabel}
                        </span>
                      </span>
                      <ChevronDownIcon
                        size={13}
                        color="var(--gh-text-secondary)"
                        style={{
                          transform: targetMenuOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                          transition: 'transform 0.16s ease',
                        }}
                      />
                    </button>

                    {/* Authentic "Save new chats to" Target Folder Dropdown */}
                    {interactive && targetMenuOpen && (
                      <div className="absolute top-[calc(100%+5px)] right-0 z-30 w-[184px] overflow-hidden rounded-[10px] border p-1 [border-color:var(--gh-border)] [background:var(--gh-bg)] shadow-[0_10px_28px_rgba(0,0,0,0.16)]">
                        <div className="mb-1 flex items-center gap-1.5 border-b px-2.5 py-1.5 text-[11.5px] font-medium [border-color:var(--gh-border)] [color:var(--gh-text-secondary)]">
                          <FolderMoveIcon size={13} color="var(--gh-primary-text)" />
                          <span>{labels.saveNewChatsTo}</span>
                        </div>
                        <div className="space-y-0.5">
                          {chatFoldersState.map((folder) => {
                            const selected = folder.id === syncTargetFolderId;
                            return (
                              <button
                                key={folder.id}
                                type="button"
                                onClick={() => {
                                  setSyncTargetFolderId(folder.id);
                                  setTargetMenuOpen(false);
                                  showToastMessage(labels.syncTargetChanged(folder.name));
                                }}
                                className={`flex w-full cursor-pointer items-center gap-2 rounded-[7px] px-2.5 py-1.5 text-left text-[12.5px] font-medium transition-colors ${
                                  selected
                                    ? '[background:var(--gh-primary)] [color:var(--gh-text-on-primary)]'
                                    : '[color:var(--gh-text)] hover:[background:var(--gh-hover)]'
                                }`}
                              >
                                <span className="text-[14px] leading-none" aria-hidden="true">
                                  {folder.emoji}
                                </span>
                                <span className="truncate">{folder.name}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Row 2: Segmented Search Input + Embedded Ophel Pin / Tag / Clear Controls */}
                <div className="relative flex h-[32px] items-center gap-1 rounded-lg pr-1 pl-2.5 [background:var(--gh-bg-tertiary)]">
                  <SearchIcon size={14} color="var(--gh-text-tertiary)" />
                  {interactive ? (
                    <input
                      type="text"
                      value={chatQuery}
                      onChange={(e) => setChatQuery(e.target.value)}
                      placeholder={labels.chatSearch}
                      aria-label={labels.chatSearch}
                      className="w-full min-w-0 bg-transparent text-[12.5px] outline-none [color:var(--gh-text)] placeholder:[color:var(--gh-text-tertiary)]"
                    />
                  ) : (
                    <span className="flex-1 truncate text-[12.5px] [color:var(--gh-text-tertiary)]">
                      {labels.chatSearch}
                    </span>
                  )}

                  <button
                    type="button"
                    tabIndex={interactive ? 0 : -1}
                    title={labels.filterPinnedTitle}
                    aria-label={labels.filterPinnedTitle}
                    aria-pressed={chatFilterPinned}
                    onClick={() => interactive && setChatFilterPinned((v) => !v)}
                    className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md transition-colors ${
                      interactive ? 'cursor-pointer' : 'pointer-events-none'
                    } ${
                      chatFilterPinned
                        ? '[background:var(--gh-primary-soft)] [color:var(--gh-primary-text)]'
                        : '[color:var(--gh-text-secondary)] hover:[background:var(--gh-hover)]'
                    }`}
                  >
                    <PinIcon size={14} />
                  </button>

                  <button
                    type="button"
                    tabIndex={interactive ? 0 : -1}
                    title={labels.filterTagTitle}
                    aria-label={labels.filterTagTitle}
                    aria-expanded={tagMenuOpen}
                    onClick={() => interactive && setTagMenuOpen((v) => !v)}
                    className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md transition-colors ${
                      interactive ? 'cursor-pointer' : 'pointer-events-none'
                    } ${
                      tagMenuOpen || chatFilterTag
                        ? '[background:var(--gh-primary-soft)] [color:var(--gh-primary-text)]'
                        : '[color:var(--gh-text-secondary)] hover:[background:var(--gh-hover)]'
                    }`}
                  >
                    <TagIcon size={14} />
                  </button>

                  <button
                    type="button"
                    disabled={!hasChatFilter}
                    onClick={() => {
                      setChatQuery('');
                      setChatFilterPinned(false);
                      setChatFilterTag(null);
                      setTagMenuOpen(false);
                    }}
                    aria-label="Clear filters"
                    className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md transition-colors [color:var(--gh-text-tertiary)] ${
                      hasChatFilter
                        ? 'cursor-pointer hover:[background:var(--gh-danger-bg)] hover:[color:var(--gh-danger)]'
                        : 'pointer-events-none opacity-40'
                    }`}
                  >
                    <ClearIcon size={13} />
                  </button>

                  {/* Authentic Tag Filter Dropdown (matching Ophel screenshot) */}
                  {interactive && tagMenuOpen && (
                    <div className="absolute top-[calc(100%+5px)] right-0 z-20 w-[178px] overflow-hidden rounded-[9px] border [border-color:var(--gh-border)] [background:var(--gh-bg)] shadow-[0_8px_24px_rgba(0,0,0,0.16)]">
                      <div className="space-y-0.5 p-1">
                        {CHAT_TAGS.map((tg) => {
                          const selected = chatFilterTag === tg.id;
                          return (
                            <button
                              key={tg.id}
                              type="button"
                              onClick={() => {
                                setChatFilterTag(selected ? null : tg.id);
                                setTagMenuOpen(false);
                              }}
                              className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-md px-2.5 py-1.5 text-left text-[12.5px] transition-colors ${
                                selected
                                  ? 'font-medium [background:var(--gh-primary-soft)] [color:var(--gh-primary-text)]'
                                  : '[color:var(--gh-text)] hover:[background:var(--gh-hover)]'
                              }`}
                            >
                              <span className="inline-flex items-center gap-2">
                                <span
                                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                                  style={{ backgroundColor: tg.bg }}
                                  aria-hidden="true"
                                />
                                <span>{tg.label}</span>
                              </span>
                              {selected && <CheckIcon size={13} color="var(--gh-primary-text)" />}
                            </button>
                          );
                        })}
                      </div>
                      <div className="border-t p-1.5 text-center [border-color:var(--gh-border)] [background:var(--gh-bg-secondary)]">
                        <span className="block py-0.5 text-[12px] font-medium [color:var(--gh-primary-text)]">
                          {labels.manageTags}
                        </span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Filter Result Count + Removable Chips */}
                {hasChatFilter && (
                  <div className="flex flex-wrap items-center gap-1.5 px-0.5 text-[12px] [color:var(--gh-text-secondary)]">
                    <span>{labels.resultsCount(totalFilteredChats)}</span>
                    {chatFilterPinned && (
                      <button
                        type="button"
                        onClick={() => setChatFilterPinned(false)}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-full border px-2 py-0.5 text-[11.5px] [border-color:var(--gh-border)] [background:var(--gh-bg-secondary)] [color:var(--gh-text)]"
                      >
                        <PinIcon size={11} />
                        <span>{labels.pinnedLabel}</span>
                        <ClearIcon size={10} />
                      </button>
                    )}
                    {chatFilterTag && chatTagMap[chatFilterTag] && (
                      <button
                        type="button"
                        onClick={() => setChatFilterTag(null)}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-full border px-2 py-0.5 text-[11.5px] [border-color:var(--gh-border)] [background:var(--gh-bg-secondary)] [color:var(--gh-text)]"
                      >
                        <span
                          className="h-2 w-2 rounded-full"
                          style={{ backgroundColor: chatTagMap[chatFilterTag].bg }}
                        />
                        <span>{chatTagMap[chatFilterTag].label}</span>
                        <ClearIcon size={10} />
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Rainbow Tinted Folders with Real Ophel Emojis + Solid Tag Pills */}
              <div className="min-h-0 flex-1 space-y-1.5 overflow-y-auto px-2 py-2 no-scrollbar">
                {folders.map((folder) => {
                  const isOpen = hasChatFilter || expandedFolderId === folder.id;
                  if (hasChatFilter && folder.items.length === 0) return null;
                  const folderAllSelected =
                    folder.items.length > 0 && folder.items.every((i) => selectedChatIds[i.id]);
                  return (
                    <div key={folder.id} className="space-y-1">
                      <div
                        style={{ background: folder.tint }}
                        className="flex w-full items-center justify-between gap-2 rounded-[8px] px-3 py-2 text-left text-[13.5px] font-medium [color:var(--gh-text)] transition-opacity hover:opacity-95"
                      >
                        <div className="flex min-w-0 flex-1 items-center gap-2">
                          {batchMode && (
                            <input
                              type="checkbox"
                              checked={folderAllSelected}
                              onChange={() => toggleFolderSelection(folder)}
                              aria-label={folder.name}
                              className="h-3.5 w-3.5 shrink-0 cursor-pointer accent-[#4285f4]"
                            />
                          )}
                          <button
                            type="button"
                            tabIndex={interactive ? 0 : -1}
                            aria-expanded={isOpen}
                            onClick={() => {
                              if (!interactive || hasChatFilter) return;
                              setExpandedFolderId((prev) =>
                                prev === folder.id ? null : folder.id,
                              );
                            }}
                            className={`flex min-w-0 flex-1 items-center justify-between gap-2 text-left ${
                              interactive ? 'cursor-pointer' : 'pointer-events-none'
                            }`}
                          >
                            <span className="inline-flex min-w-0 items-center gap-2">
                              <span className="text-[16px] leading-none" aria-hidden="true">
                                {folder.emoji}
                              </span>
                              <span className="truncate">{folder.name}</span>
                            </span>
                            <span className="inline-flex shrink-0 items-center gap-1.5 text-[12px] font-normal [color:var(--gh-text-secondary)]">
                              <span>({folder.items.length})</span>
                              <MoreHorizontalIcon size={16} />
                              <ChevronDownIcon
                                size={13}
                                style={{
                                  transform: isOpen ? 'rotate(0deg)' : 'rotate(-90deg)',
                                  transition: 'transform 0.18s ease',
                                }}
                              />
                            </span>
                          </button>
                        </div>
                      </div>

                      {isOpen && (
                        <ul className="ml-3 space-y-0.5 border-l pl-2.5 [border-color:var(--gh-border)]">
                          {folder.items.map((item) => {
                            const selected = activeChatId === item.id;
                            const isLocated = locatedChatId === item.id;
                            const isChecked = !!selectedChatIds[item.id];
                            return (
                              <li key={item.id}>
                                <button
                                  type="button"
                                  tabIndex={interactive ? 0 : -1}
                                  onClick={() => {
                                    if (!interactive) return;
                                    if (batchMode) {
                                      toggleChatSelection(item.id);
                                      return;
                                    }
                                    handleOpenChat(item);
                                  }}
                                  className={`flex w-full items-center justify-between gap-2 rounded-[7px] px-2 py-1.5 text-left text-[12.5px] transition-colors ${
                                    interactive ? 'cursor-pointer' : 'pointer-events-none'
                                  } ${isLocated ? 'ophel-locate-highlight' : ''} ${
                                    selected && !batchMode
                                      ? 'font-medium [background:var(--gh-primary-soft)] [color:var(--gh-primary-text)]'
                                      : '[color:var(--gh-text)] hover:[background:var(--gh-hover)]'
                                  }`}
                                >
                                  <span className="flex min-w-0 items-center gap-1.5">
                                    {batchMode && (
                                      <input
                                        type="checkbox"
                                        readOnly
                                        tabIndex={-1}
                                        checked={isChecked}
                                        className="pointer-events-none h-3.5 w-3.5 shrink-0 accent-[#4285f4]"
                                      />
                                    )}
                                    {item.pinned && (
                                      <PinIcon size={12} color="var(--gh-primary-text)" />
                                    )}
                                    <span className="truncate">{item.title}</span>
                                  </span>
                                  {item.tags.length > 0 && (
                                    <span className="flex shrink-0 items-center gap-1">
                                      {item.tags.slice(0, 2).map((tagId) => {
                                        const tg = chatTagMap[tagId];
                                        if (!tg) return null;
                                        return (
                                          <span
                                            key={tagId}
                                            style={{ backgroundColor: tg.bg, color: tg.text }}
                                            className="rounded-[4px] px-1.5 py-[2px] text-[10.5px] font-medium leading-[1.2]"
                                          >
                                            {tg.label}
                                          </span>
                                        );
                                      })}
                                    </span>
                                  )}
                                </button>
                              </li>
                            );
                          })}
                        </ul>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Authentic Ophel Batch Mode Action Bar */}
              {interactive && batchMode && (
                <div className="flex shrink-0 items-center justify-between gap-2 border-t px-3 py-1.5 [border-color:var(--gh-border)] [background:var(--gh-bg-secondary)]">
                  <span className="text-[12px] font-medium tabular-nums [color:var(--gh-text-secondary)]">
                    {labels.batchSelected(selectedCount)}
                  </span>
                  <div className="flex items-center gap-0.5">
                    <button
                      type="button"
                      disabled={selectedCount === 0}
                      title={labels.batchPinTitle}
                      aria-label={labels.batchPinTitle}
                      onClick={handleBatchPin}
                      className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md transition-colors [color:var(--gh-text-secondary)] hover:[background:var(--gh-hover)] hover:[color:var(--gh-text)] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <PinIcon size={14} />
                    </button>
                    <button
                      type="button"
                      disabled={selectedCount === 0}
                      title={labels.batchMoveTitle}
                      aria-label={labels.batchMoveTitle}
                      onClick={handleBatchMove}
                      className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md transition-colors [color:var(--gh-text-secondary)] hover:[background:var(--gh-hover)] hover:[color:var(--gh-text)] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <FolderMoveIcon size={15} />
                    </button>
                    <button
                      type="button"
                      disabled={selectedCount === 0}
                      title={labels.batchTagTitle}
                      aria-label={labels.batchTagTitle}
                      onClick={handleBatchTag}
                      className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md transition-colors [color:var(--gh-text-secondary)] hover:[background:var(--gh-hover)] hover:[color:var(--gh-text)] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <TagIcon size={14} />
                    </button>
                    <button
                      type="button"
                      disabled={selectedCount === 0}
                      title={labels.batchDeleteTitle}
                      aria-label={labels.batchDeleteTitle}
                      onClick={handleBatchDelete}
                      className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md transition-colors [color:var(--gh-danger)] hover:[background:var(--gh-danger-bg)] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <DeleteIcon size={14} />
                    </button>
                    <button
                      type="button"
                      aria-label={labels.cancel}
                      onClick={() => {
                        setBatchMode(false);
                        setSelectedChatIds({});
                      }}
                      className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md transition-colors [color:var(--gh-text-secondary)] hover:[background:var(--gh-hover)] hover:[color:var(--gh-text)]"
                    >
                      <ClearIcon size={14} />
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ── TAB 3: AUTHENTIC PROMPTS TAB ── */}
          {activeTab === 'prompts' && (
            <div className="relative flex min-h-0 flex-1 flex-col">
              {/* Row 1: Concave Single/Chain Toggle + Search + ImportIcon */}
              <div
                className={`shrink-0 px-2.5 py-2 [background:var(--gh-bg)] ${
                  promptView === 'chain' ? 'border-b [border-color:var(--gh-border)]' : ''
                }`}
              >
                <div className="flex items-center gap-1.5">
                  <div
                    className="inline-flex h-[30px] shrink-0 items-center gap-0.5 rounded-lg p-[3px]"
                    style={{ background: 'var(--gh-switch-track)' }}
                  >
                    <button
                      type="button"
                      tabIndex={interactive ? 0 : -1}
                      onClick={() => interactive && setPromptView('single')}
                      className={`h-6 min-w-[40px] rounded-[6px] px-2 text-[12px] font-semibold transition-all ${
                        interactive ? 'cursor-pointer' : 'pointer-events-none'
                      } ${
                        promptView === 'single'
                          ? '[background:var(--gh-switch-active)] [color:var(--gh-text)] shadow-[0_1px_2px_rgba(0,0,0,0.1)]'
                          : '[color:var(--gh-text-secondary)] hover:[color:var(--gh-text)]'
                      }`}
                    >
                      {labels.promptSingle}
                    </button>
                    <button
                      type="button"
                      tabIndex={interactive ? 0 : -1}
                      onClick={() => {
                        if (!interactive) return;
                        setPromptView('chain');
                        setPlatformMenuOpen(false);
                      }}
                      className={`h-6 min-w-[40px] rounded-[6px] px-2 text-[12px] font-semibold transition-all ${
                        interactive ? 'cursor-pointer' : 'pointer-events-none'
                      } ${
                        promptView === 'chain'
                          ? '[background:var(--gh-switch-active)] [color:var(--gh-text)] shadow-[0_1px_2px_rgba(0,0,0,0.1)]'
                          : '[color:var(--gh-text-secondary)] hover:[color:var(--gh-text)]'
                      }`}
                    >
                      {labels.promptChain}
                    </button>
                  </div>

                  <div className="flex h-[30px] min-w-0 flex-1 items-center gap-1.5 rounded-lg px-2.5 text-[12.5px] [background:var(--gh-bg-tertiary)]">
                    <SearchIcon size={14} color="var(--gh-text-tertiary)" />
                    {interactive ? (
                      <input
                        type="text"
                        value={promptQuery}
                        onChange={(e) => setPromptQuery(e.target.value)}
                        placeholder={
                          promptView === 'single' ? labels.promptSearch : labels.chainSearch
                        }
                        aria-label={labels.promptSearch}
                        className="w-full min-w-0 bg-transparent text-[12.5px] outline-none [color:var(--gh-text)] placeholder:[color:var(--gh-text-tertiary)]"
                      />
                    ) : (
                      <span className="truncate [color:var(--gh-text-tertiary)]">
                        {labels.promptSearch}
                      </span>
                    )}
                  </div>

                  <span
                    className="inline-flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-lg [color:var(--gh-text-secondary)]"
                    aria-hidden="true"
                  >
                    <ImportIcon size={15} />
                  </span>
                </div>
              </div>

              {/* Row 2 (Single view): Category Chips + Platform Filter / Recent / Settings */}
              {promptView === 'single' && (
                <div className="flex shrink-0 items-center border-b [border-color:var(--gh-border)] [background:var(--gh-bg)]">
                  <div className="flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto py-1.5 pr-1 pl-2.5 no-scrollbar">
                    {[
                      { id: 'all', label: labels.allCategory },
                      ...labels.categories.map((c) => ({ id: c, label: c })),
                    ].map((cat) => {
                      const active = promptCategory === cat.id;
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          tabIndex={interactive ? 0 : -1}
                          onClick={() => interactive && setPromptCategory(cat.id)}
                          className={`shrink-0 rounded-full px-2.5 py-1 text-[12px] font-medium leading-none transition-colors ${
                            interactive ? 'cursor-pointer' : 'pointer-events-none'
                          } ${
                            active
                              ? '[background:var(--gh-primary-soft)] [color:var(--gh-primary-text)]'
                              : '[background:var(--gh-bg-tertiary)] [color:var(--gh-text-secondary)] hover:[color:var(--gh-text)]'
                          }`}
                        >
                          {cat.label}
                        </button>
                      );
                    })}
                  </div>

                  <div className="relative flex shrink-0 items-center gap-0.5 border-l px-1.5 py-1 [border-color:var(--gh-border)]">
                    <button
                      type="button"
                      tabIndex={interactive ? 0 : -1}
                      title={labels.platformFilterTitle}
                      aria-label={labels.platformFilterTitle}
                      aria-expanded={platformMenuOpen}
                      onClick={() => interactive && setPlatformMenuOpen((v) => !v)}
                      className={`inline-flex h-7 w-7 items-center justify-center rounded-lg transition-colors ${
                        interactive
                          ? 'cursor-pointer hover:[background:var(--gh-hover)]'
                          : 'pointer-events-none'
                      }`}
                    >
                      {activePlatformObj ? (
                        <img
                          src={activePlatformObj.icon}
                          alt=""
                          width="16"
                          height="16"
                          className={`h-4 w-4 rounded-[3px] object-contain ${
                            activePlatformObj.invertOnDark ? 'icon-invert-on-dark' : ''
                          }`}
                        />
                      ) : (
                        <GlobeIcon size={16} color="var(--gh-text-secondary)" />
                      )}
                    </button>

                    <button
                      type="button"
                      tabIndex={interactive ? 0 : -1}
                      title={labels.recentCategory}
                      aria-label={labels.recentCategory}
                      aria-pressed={promptCategory === '__recent__'}
                      onClick={() =>
                        interactive &&
                        setPromptCategory((curr) => (curr === '__recent__' ? 'all' : '__recent__'))
                      }
                      className={`inline-flex h-7 w-7 items-center justify-center rounded-lg transition-colors ${
                        interactive ? 'cursor-pointer' : 'pointer-events-none'
                      } ${
                        promptCategory === '__recent__'
                          ? '[background:var(--gh-primary-soft)] [color:var(--gh-primary-text)]'
                          : '[color:var(--gh-text-secondary)] hover:[background:var(--gh-hover)]'
                      }`}
                    >
                      <TimeIcon size={16} />
                    </button>

                    <span
                      className="inline-flex h-7 w-7 items-center justify-center rounded-lg [color:var(--gh-text-secondary)]"
                      aria-hidden="true"
                    >
                      <SettingsIcon size={16} />
                    </span>

                    {/* Authentic Ophel Platform Filter Dropdown */}
                    {interactive && platformMenuOpen && (
                      <div className="absolute top-[calc(100%+6px)] right-1 z-20 w-[212px] overflow-hidden rounded-[10px] border p-1.5 [border-color:var(--gh-border)] [background:var(--gh-bg)] shadow-[0_8px_24px_rgba(0,0,0,0.16)]">
                        <div className="mb-1 border-b px-2 pb-1.5 text-[12px] font-semibold [border-color:var(--gh-border)] [color:var(--gh-text-secondary)]">
                          {labels.platformFilterTitle}
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setPromptPlatform('deepseek');
                            setPlatformMenuOpen(false);
                          }}
                          className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-[7px] px-2 py-1.5 text-left text-[12.5px] ${
                            promptPlatform === 'deepseek'
                              ? 'font-medium [background:var(--gh-hover)] [color:var(--gh-text)]'
                              : '[color:var(--gh-text)] hover:[background:var(--gh-hover)]'
                          }`}
                        >
                          <span className="inline-flex min-w-0 items-center gap-2">
                            <img
                              src="/icons/deepseek.svg"
                              alt=""
                              width="16"
                              height="16"
                              className="h-4 w-4 shrink-0 object-contain"
                            />
                            <span className="truncate">
                              {labels.currentPlatformPrefix} · DeepSeek
                            </span>
                          </span>
                          {promptPlatform === 'deepseek' && (
                            <CheckIcon size={14} color="var(--gh-primary-text)" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setPromptPlatform('all');
                            setPlatformMenuOpen(false);
                          }}
                          className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-[7px] px-2 py-1.5 text-left text-[12.5px] ${
                            promptPlatform === 'all'
                              ? 'font-medium [background:var(--gh-hover)] [color:var(--gh-text)]'
                              : '[color:var(--gh-text)] hover:[background:var(--gh-hover)]'
                          }`}
                        >
                          <span className="inline-flex items-center gap-2">
                            <GlobeIcon size={16} color="var(--gh-text-secondary)" />
                            <span>{labels.allPlatforms}</span>
                          </span>
                          {promptPlatform === 'all' && (
                            <CheckIcon size={14} color="var(--gh-primary-text)" />
                          )}
                        </button>
                        <div className="my-1 h-px [background:var(--gh-border)]" />
                        {PROMPT_PLATFORMS.filter((p) => p.id !== 'deepseek').map((pl) => (
                          <button
                            key={pl.id}
                            type="button"
                            onClick={() => {
                              setPromptPlatform(pl.id);
                              setPlatformMenuOpen(false);
                            }}
                            className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-[7px] px-2 py-1.5 text-left text-[12.5px] ${
                              promptPlatform === pl.id
                                ? 'font-medium [background:var(--gh-hover)] [color:var(--gh-text)]'
                                : '[color:var(--gh-text)] hover:[background:var(--gh-hover)]'
                            }`}
                          >
                            <span className="inline-flex items-center gap-2">
                              <img
                                src={pl.icon}
                                alt=""
                                width="16"
                                height="16"
                                className={`h-4 w-4 shrink-0 rounded-[3px] object-contain ${
                                  pl.invertOnDark ? 'icon-invert-on-dark' : ''
                                }`}
                              />
                              <span>{pl.name}</span>
                            </span>
                            {promptPlatform === pl.id && (
                              <CheckIcon size={14} color="var(--gh-primary-text)" />
                            )}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Prompt / Chain Cards */}
              <div className="min-h-0 flex-1 space-y-2 overflow-y-auto p-2 no-scrollbar">
                {promptView === 'single'
                  ? prompts.map((prompt) => {
                      const isPinned = !!pinnedPrompts[prompt.id];
                      const isSelected = selectedPromptId === prompt.id;
                      const isPreviewing = previewPromptId === prompt.id;
                      return (
                        <div
                          key={prompt.id}
                          data-active={isSelected || isPreviewing ? 'true' : undefined}
                          onClick={() => {
                            if (!interactive) return;
                            setSelectedPromptId(prompt.id);
                            handleInsertPrompt(prompt.title);
                          }}
                          className={`ophel-prompt-card relative rounded-[8px] border p-3 transition-colors ${
                            interactive ? 'cursor-pointer' : ''
                          } ${
                            isSelected || isPreviewing
                              ? '[border-color:var(--gh-primary)] [background:var(--gh-bg)]'
                              : '[border-color:var(--gh-border)] [background:var(--gh-bg)] hover:[border-color:var(--gh-primary)]'
                          }`}
                        >
                          {/* Header row: Title + { } varCount badge on left; Globe + Category on right */}
                          <div className="mb-1.5 flex items-center justify-between gap-2">
                            <div className="flex min-w-0 items-center gap-1.5">
                              <span className="truncate text-[13.5px] font-semibold [color:var(--gh-text)]">
                                {prompt.title}
                              </span>
                              <span className="inline-flex h-[18px] shrink-0 items-center gap-0.5 rounded-full px-1.5 text-[11px] leading-none tabular-nums [background:var(--gh-bg-tertiary)] [color:var(--gh-text-secondary)]">
                                <VariableIcon size={11} />
                                <span>{prompt.varCount}</span>
                              </span>
                            </div>

                            <div className="inline-flex shrink-0 items-center gap-1.5">
                              <GlobeIcon size={14} color="var(--gh-text-secondary)" />
                              <span className="rounded-[4px] px-1.5 py-[2px] text-[11.5px] [background:var(--gh-bg-tertiary)] [color:var(--gh-text-secondary)]">
                                {prompt.category}
                              </span>
                            </div>
                          </div>

                          <p className="m-0 line-clamp-2 text-[12.5px] leading-[1.55] [color:var(--gh-text-secondary)]">
                            {prompt.summary}
                          </p>

                          {/* Exact Ophel Hover Action Toolbar: Pin | Eye | Copy | More | Edit | Delete(red) */}
                          <div className="ophel-prompt-actions absolute top-2 right-2 flex items-center gap-0.5 rounded-r-[6px]">
                            <button
                              type="button"
                              tabIndex={interactive ? 0 : -1}
                              title={isPinned ? labels.unpinAction : labels.pinAction}
                              aria-label={isPinned ? labels.unpinAction : labels.pinAction}
                              onClick={(e) => {
                                e.stopPropagation();
                                if (!interactive) return;
                                setPinnedPrompts((prev) => ({
                                  ...prev,
                                  [prompt.id]: !prev[prompt.id],
                                }));
                              }}
                              className={`inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-[5px] transition-colors ${
                                isPinned
                                  ? '[background:var(--gh-primary-soft)] [color:var(--gh-primary-text)]'
                                  : '[color:var(--gh-text-secondary)] hover:[background:var(--gh-hover)]'
                              }`}
                            >
                              <PinIcon size={14} filled={isPinned} />
                            </button>

                            <button
                              type="button"
                              tabIndex={interactive ? 0 : -1}
                              title={labels.previewAction}
                              aria-label={labels.previewAction}
                              onClick={(e) => {
                                e.stopPropagation();
                                if (!interactive) return;
                                setSelectedPromptId(prompt.id);
                                setPreviewPromptId(isPreviewing ? null : prompt.id);
                              }}
                              className={`inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-[5px] transition-colors ${
                                isPreviewing
                                  ? '[background:var(--gh-primary-soft)] [color:var(--gh-primary-text)]'
                                  : '[color:var(--gh-text-secondary)] hover:[background:var(--gh-hover)]'
                              }`}
                            >
                              <EyeIcon size={14} />
                            </button>

                            <button
                              type="button"
                              tabIndex={interactive ? 0 : -1}
                              title={labels.copyAction}
                              aria-label={labels.copyAction}
                              onClick={(e) => {
                                e.stopPropagation();
                                if (!interactive) return;
                                showToastMessage(labels.copiedToast(prompt.title));
                              }}
                              className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-[5px] transition-colors [color:var(--gh-text-secondary)] hover:[background:var(--gh-hover)]"
                            >
                              <CopyIcon size={14} />
                            </button>

                            <span
                              className="inline-flex h-6 w-6 items-center justify-center rounded-[5px] [color:var(--gh-text-secondary)]"
                              aria-hidden="true"
                            >
                              <MoreHorizontalIcon size={14} />
                            </span>

                            <span
                              className="inline-flex h-6 w-6 items-center justify-center rounded-[5px] [color:var(--gh-text-secondary)]"
                              aria-hidden="true"
                            >
                              <EditIcon size={14} />
                            </span>

                            <span
                              className="inline-flex h-6 w-6 items-center justify-center rounded-[5px] [color:var(--gh-danger)]"
                              aria-hidden="true"
                            >
                              <DeleteIcon size={14} />
                            </span>
                          </div>
                        </div>
                      );
                    })
                  : chains.map((chain) => (
                      <div
                        key={chain.id}
                        className="rounded-[8px] border p-2.5 transition-colors [border-color:var(--gh-border)] [background:var(--gh-bg)] hover:[border-color:var(--gh-primary)]"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex min-w-0 items-center gap-1.5">
                            <span className="text-[14px] leading-none" aria-hidden="true">
                              {chain.emoji}
                            </span>
                            <span className="truncate text-[13px] font-semibold [color:var(--gh-text)]">
                              {chain.title}
                            </span>
                          </span>
                          <button
                            type="button"
                            tabIndex={interactive ? 0 : -1}
                            onClick={() => handleInsertPrompt(chain.title, true)}
                            className={`inline-flex h-6 shrink-0 items-center gap-1 rounded-md px-2 text-[12px] font-medium [background:var(--gh-primary-soft)] [color:var(--gh-primary-text)] ${
                              interactive
                                ? 'cursor-pointer hover:opacity-85'
                                : 'pointer-events-none'
                            }`}
                          >
                            <PromptQueueIcon size={13} />
                            <span>{locale === 'zh' ? '运行' : 'Run'}</span>
                          </button>
                        </div>
                        <div className="mt-1.5 flex items-center gap-2 font-mono text-[11.5px] [color:var(--gh-text-tertiary)]">
                          <span>{labels.stepsCount(chain.steps.length)}</span>
                          <span aria-hidden="true">·</span>
                          <span>{labels.varsCount(chain.varCount)}</span>
                        </div>
                        <ul className="mt-1.5 space-y-0.5 text-[12px] [color:var(--gh-text-secondary)]">
                          {chain.steps.map((step) => (
                            <li key={step} className="truncate">
                              {step}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
              </div>

              {/* Authentic Bottom "+ 添加提示词" full-width outlined button */}
              <div className="shrink-0 px-2 pt-1.5 pb-2 [background:var(--gh-bg)]">
                <button
                  type="button"
                  tabIndex={interactive ? 0 : -1}
                  onClick={() =>
                    interactive && setPreviewPromptId(PROMPTS_DATA[locale][0]?.id ?? null)
                  }
                  className={`flex h-9 w-full items-center justify-center gap-1.5 rounded-[8px] border text-[13px] font-medium transition-colors [border-color:var(--gh-border)] [background:var(--gh-bg)] [color:var(--gh-primary-text)] hover:[background:var(--gh-bg-secondary)] ${
                    interactive ? 'cursor-pointer' : 'pointer-events-none'
                  }`}
                >
                  <PlusIcon size={14} />
                  <span>{promptView === 'single' ? labels.addPrompt : labels.addChain}</span>
                </button>
              </div>
            </div>
          )}

          {/* 3. Shared Authentic Ophel Panel Footer: ↑ 顶部 | ⚓ | ↓ 底部 */}
          <div className="grid shrink-0 grid-cols-3 items-center border-t px-3 py-2 [border-color:var(--gh-border)] [background:var(--gh-bg)]">
            <button
              type="button"
              tabIndex={interactive ? 0 : -1}
              onClick={() => handleSelectNode('q1')}
              className={`inline-flex h-8 items-center justify-center gap-1.5 rounded-lg text-[12.5px] font-medium transition-colors [color:var(--gh-text-secondary)] hover:[background:var(--gh-hover)] hover:[color:var(--gh-text)] ${
                interactive ? 'cursor-pointer' : 'pointer-events-none'
              }`}
            >
              <ScrollTopIcon size={14} />
              <span>{labels.top}</span>
            </button>

            <button
              type="button"
              tabIndex={interactive ? 0 : -1}
              onClick={handleAnchorReturn}
              title={labels.anchorTitle}
              aria-label={labels.anchorTitle}
              className={`ophel-anchor-btn mx-auto inline-flex h-8 w-10 items-center justify-center rounded-lg transition-colors [color:var(--gh-text-secondary)] hover:[background:var(--gh-hover)] hover:[color:var(--gh-primary-text)] ${
                interactive ? 'cursor-pointer' : 'pointer-events-none'
              }`}
            >
              <span className="ophel-anchor-icon inline-flex items-center justify-center">
                <AnchorIcon size={15} />
              </span>
            </button>

            <button
              type="button"
              tabIndex={interactive ? 0 : -1}
              onClick={() => handleSelectNode('benchmark')}
              className={`inline-flex h-8 items-center justify-center gap-1.5 rounded-lg text-[12.5px] font-medium transition-colors [color:var(--gh-text-secondary)] hover:[background:var(--gh-hover)] hover:[color:var(--gh-text)] ${
                interactive ? 'cursor-pointer' : 'pointer-events-none'
              }`}
            >
              <ScrollBottomIcon size={14} />
              <span>{labels.bottom}</span>
            </button>
          </div>
        </aside>
      </div>

      {/* Authentic Two-Level Ophel Export Modal (Export Dialog -> Image Export Studio) */}
      {interactive && exportModalMode && (
        <WorkspaceExportModal
          mode={exportModalMode}
          locale={locale}
          onModeChange={setExportModalMode}
          onClose={() => setExportModalMode(null)}
          onComplete={(msg) => {
            setExportModalMode(null);
            showToastMessage(msg);
          }}
        />
      )}

      {/* Authentic Ophel New Folder Modal */}
      {interactive && newFolderOpen && (
        <div
          onClick={() => setNewFolderOpen(false)}
          className="absolute inset-0 z-30 flex items-center justify-center bg-black/35 p-4 backdrop-blur-[1.5px]"
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={labels.newFolderTitle}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[332px] overflow-hidden rounded-[12px] border p-4 [border-color:var(--gh-border)] [background:var(--gh-bg)] shadow-[0_18px_48px_rgba(0,0,0,0.24)]"
          >
            <div className="mb-3 text-[15px] font-semibold [color:var(--gh-text)]">
              {labels.newFolderTitle}
            </div>

            <div className="space-y-2.5">
              <div className="space-y-1.5">
                <div className="text-[12px] font-medium [color:var(--gh-text-secondary)]">
                  {labels.folderIconLabel}
                </div>
                <div className="flex items-center gap-2 rounded-lg border px-2.5 py-1.5 [border-color:var(--gh-border)] [background:var(--gh-bg-secondary)]">
                  <span className="text-[12px] [color:var(--gh-text-secondary)]">
                    {labels.customIconLabel}
                  </span>
                  <span className="inline-flex h-6 min-w-[44px] items-center justify-center rounded-md border text-[15px] [border-color:var(--gh-border)] [background:var(--gh-bg)]">
                    {newFolderEmoji}
                  </span>
                </div>
                <div className="grid grid-cols-8 gap-1 pt-0.5">
                  {PRESET_FOLDER_EMOJIS.map((em) => {
                    const active = newFolderEmoji === em;
                    return (
                      <button
                        key={em}
                        type="button"
                        onClick={() => setNewFolderEmoji(em)}
                        className={`flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-[15px] transition-colors ${
                          active
                            ? 'border [border-color:var(--gh-primary)] [background:var(--gh-primary-soft)]'
                            : 'hover:[background:var(--gh-hover)]'
                        }`}
                      >
                        {em}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="ophel-new-folder-name"
                  className="block text-[12px] font-medium [color:var(--gh-text-secondary)]"
                >
                  {labels.folderNameLabel}
                </label>
                <input
                  id="ophel-new-folder-name"
                  type="text"
                  value={newFolderName}
                  onChange={(e) => setNewFolderName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleCreateFolder();
                  }}
                  placeholder={labels.folderNamePlaceholder}
                  className="h-9 w-full rounded-lg border px-3 text-[13px] outline-none [border-color:var(--gh-border)] [background:var(--gh-bg)] [color:var(--gh-text)] placeholder:[color:var(--gh-text-tertiary)] focus:[border-color:var(--gh-primary)] focus:ring-2 focus:ring-[#4285f4]/20"
                />
              </div>
            </div>

            <div className="mt-4 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setNewFolderOpen(false)}
                className="inline-flex h-8 cursor-pointer items-center rounded-lg border px-3.5 text-[12.5px] font-medium transition-colors [border-color:var(--gh-border)] [background:var(--gh-bg)] [color:var(--gh-text)] hover:[background:var(--gh-hover)]"
              >
                {labels.cancel}
              </button>
              <button
                type="button"
                disabled={!newFolderName.trim()}
                onClick={handleCreateFolder}
                className="inline-flex h-8 cursor-pointer items-center rounded-lg px-4 text-[12.5px] font-medium transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-45 [background:var(--gh-primary)] [color:var(--gh-text-on-primary)]"
              >
                {labels.confirm}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
