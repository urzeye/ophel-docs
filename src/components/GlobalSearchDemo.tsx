import React, { useEffect, useRef, useState } from 'react';
import { Keyboard, Search } from 'lucide-react';
import { getShortcuts, useIsMac } from '../lib/platform';

type Locale = 'en' | 'zh';
type SearchCategory = 'all' | 'outline' | 'chats' | 'prompts' | 'settings';

interface SearchEntry {
  id: string;
  category: Exclude<SearchCategory, 'all'>;
  title: string;
  // Outline specific
  outlineRole?: 'query' | 'reply';
  outlineCode?: string;
  // Conversation specific
  platformId?: 'deepseek' | 'gemini' | 'claude' | 'chatgpt';
  platformName?: string;
  isOffsite?: boolean;
  folderLabel?: string;
  // Prompts / Settings
  meta?: string;
  snippet?: string;
}

const PLATFORM_ICON_SRC: Record<
  NonNullable<SearchEntry['platformId']>,
  { src: string; invertDark?: boolean }
> = {
  deepseek: { src: '/icons/deepseek.svg' },
  gemini: { src: '/icons/gemini.png' },
  claude: { src: '/icons/claude.svg' },
  chatgpt: { src: '/icons/chatgpt.png', invertDark: true },
};

const SEARCH_ENTRIES: Record<Locale, SearchEntry[]> = {
  zh: [
    // Outline items (mirrors Screenshot 6)
    {
      id: 'o-1',
      category: 'outline',
      outlineRole: 'query',
      outlineCode: 'Q1',
      title: '从 0 到 1 设计全球多活多租户知识引擎，要求 RPO = 0',
    },
    {
      id: 'o-2',
      category: 'outline',
      outlineRole: 'reply',
      outlineCode: 'H1',
      title: '🎯 核心架构目标与约束',
    },
    {
      id: 'o-3',
      category: 'outline',
      outlineRole: 'reply',
      outlineCode: 'H2',
      title: '🔐 多租户数据隔离方案 · PostgreSQL RLS',
    },
    {
      id: 'o-4',
      category: 'outline',
      outlineRole: 'reply',
      outlineCode: 'H3',
      title: '🛡️ 行级策略与租户上下文注入',
    },
    {
      id: 'o-5',
      category: 'outline',
      outlineRole: 'query',
      outlineCode: 'Q2',
      title: '补充跨可用区脑裂防护与灰度演练检查清单',
    },
    {
      id: 'o-6',
      category: 'outline',
      outlineRole: 'reply',
      outlineCode: 'H2',
      title: '📋 脑裂防护与租约切换手册',
    },
    // Chat items (mirrors Screenshot 7: DeepSeek local + Gemini/Claude/ChatGPT offsite)
    {
      id: 'c-1',
      category: 'chats',
      platformId: 'deepseek',
      platformName: 'DeepSeek',
      isOffsite: false,
      folderLabel: '📥 收件箱',
      title: 'GitHub Actions 自动发布与只读权限配置',
    },
    {
      id: 'c-2',
      category: 'chats',
      platformId: 'deepseek',
      platformName: 'DeepSeek',
      isOffsite: false,
      folderLabel: '💼 系统架构',
      title: 'PostgreSQL RLS 连接池压测与隔离分析',
    },
    {
      id: 'c-3',
      category: 'chats',
      platformId: 'gemini',
      platformName: 'Gemini',
      isOffsite: true,
      folderLabel: '📥 收件箱',
      title: 'GitHub Copilot 代码评审与规则沉淀',
    },
    {
      id: 'c-4',
      category: 'chats',
      platformId: 'claude',
      platformName: 'Claude',
      isOffsite: true,
      folderLabel: '🔍 技术调研',
      title: 'Kafka 分区重平衡与幂等消费实践笔记',
    },
    {
      id: 'c-5',
      category: 'chats',
      platformId: 'chatgpt',
      platformName: 'ChatGPT',
      isOffsite: true,
      folderLabel: '✨ 扩展实践',
      title: 'GitHub Star 增长复盘与开源文档架构',
    },
    // Prompts
    {
      id: 'p-1',
      category: 'prompts',
      title: '代码优化 · Clean Code 重构模板',
      meta: '分类：编程 · 3 个变量',
      snippet: '你是 {{language}} 专家，请按 Clean Code 重构 {{code}}…',
    },
    {
      id: 'p-2',
      category: 'prompts',
      title: '系统容灾评审清单（含 {{service}} 变量）',
      meta: '分类：架构 · 支持队列发送',
      snippet: '针对 {{service}} 梳理单可用区故障下的 RPO/RTO 边界…',
    },
    // Settings
    {
      id: 's-1',
      category: 'settings',
      title: '外观主题 · 24 套浅深预置与自定义 CSS',
      meta: '设置 → 外观主题',
    },
    {
      id: 's-2',
      category: 'settings',
      title: '快捷键位 · 自定义全局搜索 Ctrl+K / 双击 Shift',
      meta: '设置 → 快捷键位',
    },
  ],
  en: [
    {
      id: 'o-1',
      category: 'outline',
      outlineRole: 'query',
      outlineCode: 'Q1',
      title: 'Design a global multi-region, multi-tenant engine (RPO = 0)',
    },
    {
      id: 'o-2',
      category: 'outline',
      outlineRole: 'reply',
      outlineCode: 'H1',
      title: '🎯 Architecture Goals & SLOs',
    },
    {
      id: 'o-3',
      category: 'outline',
      outlineRole: 'reply',
      outlineCode: 'H2',
      title: '🔐 Multi-Tenant Isolation Model · PostgreSQL RLS',
    },
    {
      id: 'o-4',
      category: 'outline',
      outlineRole: 'reply',
      outlineCode: 'H3',
      title: '🛡️ Row-Level Policies & Context Injection',
    },
    {
      id: 'o-5',
      category: 'outline',
      outlineRole: 'query',
      outlineCode: 'Q2',
      title: 'Add cross-AZ split-brain fencing & canary checklist',
    },
    {
      id: 'o-6',
      category: 'outline',
      outlineRole: 'reply',
      outlineCode: 'H2',
      title: '📋 Split-Brain Mitigation Runbook',
    },
    {
      id: 'c-1',
      category: 'chats',
      platformId: 'deepseek',
      platformName: 'DeepSeek',
      isOffsite: false,
      folderLabel: '📥 Inbox',
      title: 'GitHub Actions release pipeline & read-only scopes',
    },
    {
      id: 'c-2',
      category: 'chats',
      platformId: 'deepseek',
      platformName: 'DeepSeek',
      isOffsite: false,
      folderLabel: '💼 Architecture',
      title: 'PostgreSQL RLS connection pool load analysis',
    },
    {
      id: 'c-3',
      category: 'chats',
      platformId: 'gemini',
      platformName: 'Gemini',
      isOffsite: true,
      folderLabel: '📥 Inbox',
      title: 'GitHub Copilot review rules & prompt templates',
    },
    {
      id: 'c-4',
      category: 'chats',
      platformId: 'claude',
      platformName: 'Claude',
      isOffsite: true,
      folderLabel: '🔍 Research',
      title: 'Kafka rebalance tuning & idempotent consumers',
    },
    {
      id: 'c-5',
      category: 'chats',
      platformId: 'chatgpt',
      platformName: 'ChatGPT',
      isOffsite: true,
      folderLabel: '✨ Extensions',
      title: 'GitHub open-source docs & release notes playbook',
    },
    {
      id: 'p-1',
      category: 'prompts',
      title: 'Code Optimization · Clean Code Refactor',
      meta: 'Coding · 3 vars',
      snippet: 'You are a {{language}} expert. Refactor {{code}} with Clean Code…',
    },
    {
      id: 'p-2',
      category: 'prompts',
      title: 'Failover Runbook Checklist ({{service}} template)',
      meta: 'Architecture · Queue ready',
      snippet: 'Audit single-AZ RPO/RTO boundaries for {{service}}…',
    },
    {
      id: 's-1',
      category: 'settings',
      title: 'Appearance · 24 Built-in Themes & Custom CSS',
      meta: 'Settings → Appearance',
    },
    {
      id: 's-2',
      category: 'settings',
      title: 'Keyboard Shortcuts · Global Search Ctrl+K / Double Shift',
      meta: 'Settings → Keyboard Shortcuts',
    },
  ],
};

interface HighlightSegment {
  text: string;
  match: 'none' | 'exact' | 'fuzzy';
}

function getFuzzyIndexes(text: string, query: string): number[] | null {
  const hay = text.toLowerCase();
  const needle = query.toLowerCase().replace(/\s+/g, '');
  if (!needle) return null;
  const indexes: number[] = [];
  let cursor = 0;
  for (let i = 0; i < needle.length; i += 1) {
    const found = hay.indexOf(needle[i], cursor);
    if (found === -1) return null;
    indexes.push(found);
    cursor = found + 1;
  }
  return indexes;
}

function splitHighlighted(text: string, query: string, fuzzy: boolean): HighlightSegment[] {
  const q = query.trim();
  if (!q) return [{ text, match: 'none' }];

  const lower = text.toLowerCase();
  const lowerQ = q.toLowerCase();

  // Exact substring matches (case-insensitive)
  if (lower.includes(lowerQ)) {
    const parts: HighlightSegment[] = [];
    let pos = 0;
    let idx = lower.indexOf(lowerQ, pos);
    while (idx !== -1) {
      if (idx > pos) parts.push({ text: text.slice(pos, idx), match: 'none' });
      parts.push({ text: text.slice(idx, idx + q.length), match: 'exact' });
      pos = idx + q.length;
      idx = lower.indexOf(lowerQ, pos);
    }
    if (pos < text.length) parts.push({ text: text.slice(pos), match: 'none' });
    return parts;
  }

  // Fuzzy subsequence character highlight (amber tint like real Ophel)
  if (fuzzy) {
    const indexes = getFuzzyIndexes(text, q);
    if (indexes && indexes.length > 0) {
      const idxSet = new Set(indexes);
      const parts: HighlightSegment[] = [];
      let buf = '';
      let bufMatch: 'none' | 'fuzzy' = 'none';
      for (let i = 0; i < text.length; i += 1) {
        const cur: 'none' | 'fuzzy' = idxSet.has(i) ? 'fuzzy' : 'none';
        if (buf && cur !== bufMatch) {
          parts.push({ text: buf, match: bufMatch });
          buf = '';
        }
        buf += text[i];
        bufMatch = cur;
      }
      if (buf) parts.push({ text: buf, match: bufMatch });
      return parts;
    }
  }

  return [{ text, match: 'none' }];
}

function matchesEntry(entry: SearchEntry, rawQuery: string, fuzzy: boolean): boolean {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return true;
  const hay = [
    entry.title,
    entry.folderLabel ?? '',
    entry.platformName ?? '',
    entry.meta ?? '',
    entry.snippet ?? '',
    entry.outlineCode ?? '',
  ]
    .join(' ')
    .toLowerCase();

  if (hay.includes(q)) return true;
  if (fuzzy) return getFuzzyIndexes(hay, q) !== null;
  return false;
}

function HighlightedText({ text, query, fuzzy }: { text: string; query: string; fuzzy: boolean }) {
  const segs = splitHighlighted(text, query, fuzzy);
  return (
    <>
      {segs.map((seg, i) => {
        if (seg.match === 'none') return <React.Fragment key={i}>{seg.text}</React.Fragment>;
        return (
          <mark
            key={i}
            className="rounded-[4px] px-[2px] text-inherit"
            style={
              seg.match === 'fuzzy'
                ? {
                    background: 'rgba(245, 158, 11, 0.22)',
                    boxShadow: 'inset 0 -1px 0 rgba(217, 119, 6, 0.5)',
                  }
                : {
                    background: 'rgba(99, 102, 241, 0.2)',
                  }
            }
          >
            {seg.text}
          </mark>
        );
      })}
    </>
  );
}

const CATEGORY_ORDER: SearchCategory[] = ['all', 'outline', 'chats', 'prompts', 'settings'];

export function GlobalSearchDemo({ locale = 'en' }: { locale?: Locale }) {
  const isZh = locale === 'zh';
  const isMac = useIsMac();
  const shortcuts = getShortcuts(isMac);
  const [query, setQuery] = useState('');
  const [fuzzy, setFuzzy] = useState(true);
  const [activeCat, setActiveCat] = useState<SearchCategory>('all');
  const [activeIdx, setActiveIdx] = useState(0);
  const [helpOpen, setHelpOpen] = useState(false);
  const [jumpedItem, setJumpedItem] = useState<string | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);

  const allEntries = SEARCH_ENTRIES[locale].map((entry) =>
    entry.id === 's-2'
      ? {
          ...entry,
          title: isZh
            ? `快捷键位 · 自定义全局搜索 ${shortcuts.search} / 双击 Shift`
            : `Keyboard Shortcuts · Global Search ${shortcuts.search} / Double Shift`,
        }
      : entry,
  );
  const matchedAll = allEntries.filter((item) => matchesEntry(item, query, fuzzy));

  const counts: Record<SearchCategory, number> = {
    all: matchedAll.length,
    outline: matchedAll.filter((i) => i.category === 'outline').length,
    chats: matchedAll.filter((i) => i.category === 'chats').length,
    prompts: matchedAll.filter((i) => i.category === 'prompts').length,
    settings: matchedAll.filter((i) => i.category === 'settings').length,
  };

  const visibleItems =
    activeCat === 'all' ? matchedAll : matchedAll.filter((i) => i.category === activeCat);

  useEffect(() => {
    setActiveIdx(0);
  }, [query, activeCat, fuzzy]);

  const labels = isZh
    ? {
        fuzzy: '模糊',
        fuzzyTitle: '开启/关闭模糊匹配',
        placeholder: '搜索全部（试试输入 GitHub、RLS、Kafka…）',
        hotkey: shortcuts.search,
        helpTitle: '搜索语法快捷参考',
        helpItems: [
          { token: 'GitHub', desc: '按关键词跨平台高亮检索' },
          { token: 'RLS', desc: '同时命中当前大纲与历史对话' },
          { token: 'Kafka', desc: '定位 Claude 站外历史对话' },
          { token: '主题', desc: '直达 24 套预置外观设置' },
        ],
        tabs: [
          { id: 'all' as const, label: '全部' },
          { id: 'outline' as const, label: '大纲' },
          { id: 'chats' as const, label: '对话' },
          { id: 'prompts' as const, label: '提示词' },
          { id: 'settings' as const, label: '设置' },
        ],
        queryRole: '用户提问',
        replyRole: '回复',
        titleHit: '标题命中',
        offsite: '站外',
        itemCounter: (idx: number, total: number) =>
          total > 0 ? `第 ${idx + 1} 项 · 共 ${total} 项` : '0 项结果',
        emptyTitle: (q: string) => `未找到与「${q}」匹配的内容`,
        emptyHint: '试试点击下面的示例关键词，或按 Esc 清空搜索',
        footerHint: 'Enter 跳转 · ↑↓ 选择 · Tab 分类 · Esc 关闭',
        jumpedPrefix: '已跳转定位：',
        quickTries: ['GitHub', 'RLS', 'Kafka', '主题'],
      }
    : {
        fuzzy: 'Fuzzy',
        fuzzyTitle: 'Toggle fuzzy matching',
        placeholder: 'Search everything (try GitHub, RLS, Kafka…)',
        hotkey: shortcuts.search,
        helpTitle: 'Quick search examples',
        helpItems: [
          { token: 'GitHub', desc: 'Cross-platform highlighted chat matches' },
          { token: 'RLS', desc: 'Matches both live outline & saved chats' },
          { token: 'Kafka', desc: 'Jump straight to offsite Claude threads' },
          { token: 'Theme', desc: 'Open Appearance & 24 built-in themes' },
        ],
        tabs: [
          { id: 'all' as const, label: 'All' },
          { id: 'outline' as const, label: 'Outline' },
          { id: 'chats' as const, label: 'Chats' },
          { id: 'prompts' as const, label: 'Prompts' },
          { id: 'settings' as const, label: 'Settings' },
        ],
        queryRole: 'Prompt',
        replyRole: 'Reply',
        titleHit: 'Title match',
        offsite: 'Offsite',
        itemCounter: (idx: number, total: number) =>
          total > 0 ? `Item ${idx + 1} of ${total}` : '0 results',
        emptyTitle: (q: string) => `No matches for “${q}”`,
        emptyHint: 'Try one of the sample keywords below, or press Esc to clear',
        footerHint: 'Enter jump · ↑↓ select · Tab category · Esc close',
        jumpedPrefix: 'Jumped to: ',
        quickTries: ['GitHub', 'RLS', 'Kafka', 'Theme'],
      };

  const activeCategoryLabel =
    labels.tabs.find((t) => t.id === activeCat)?.label ?? labels.tabs[0].label;

  const triggerJump = (idx: number) => {
    const picked = visibleItems[idx];
    if (!picked) return;
    setActiveIdx(idx);
    setJumpedItem(picked.title);
    window.setTimeout(() => {
      setJumpedItem((curr) => (curr === picked.title ? null : curr));
    }, 2400);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      setQuery('');
      setHelpOpen(false);
      setJumpedItem(null);
      return;
    }
    if (e.key === 'Tab') {
      e.preventDefault();
      const currIdx = CATEGORY_ORDER.indexOf(activeCat);
      const nextIdx = e.shiftKey
        ? (currIdx - 1 + CATEGORY_ORDER.length) % CATEGORY_ORDER.length
        : (currIdx + 1) % CATEGORY_ORDER.length;
      setActiveCat(CATEGORY_ORDER[nextIdx]);
      return;
    }
    if (visibleItems.length === 0) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIdx((i) => (i + 1) % visibleItems.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIdx((i) => (i - 1 + visibleItems.length) % visibleItems.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      triggerJump(activeIdx);
    }
  };

  const hasQuery = query.trim().length > 0;

  return (
    <div
      data-testid="global-search-demo"
      className="ophel-panel-surface relative overflow-hidden rounded-[16px] border [border-color:var(--gh-border)] [background:var(--gh-bg)] [box-shadow:var(--shadow-md)]"
    >
      {/* 1. Authentic Ophel Top Search Row: SearchIcon + Fuzzy Pill + Input + Ctrl+K + ? */}
      <div className="relative flex items-center gap-2 border-b px-4 py-3 [border-color:var(--gh-border)]">
        <Search className="h-4 w-4 shrink-0 [color:var(--gh-text-tertiary)]" aria-hidden="true" />
        <button
          type="button"
          aria-pressed={fuzzy}
          title={labels.fuzzyTitle}
          onClick={() => setFuzzy((v) => !v)}
          className={`inline-flex h-6 shrink-0 cursor-pointer items-center rounded-full border px-2.5 text-[11.5px] font-medium transition-colors ${
            fuzzy
              ? '[border-color:var(--gh-primary)] [background:var(--gh-primary-soft)] [color:var(--gh-primary-text)]'
              : '[border-color:var(--gh-border)] [background:var(--gh-bg-secondary)] [color:var(--gh-text-secondary)] hover:[color:var(--gh-text)]'
          }`}
        >
          {labels.fuzzy}
        </button>

        <input
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setJumpedItem(null);
          }}
          onKeyDown={handleKeyDown}
          placeholder={labels.placeholder}
          aria-label={labels.placeholder}
          className="min-w-0 flex-1 bg-transparent text-[13.5px] outline-none focus-visible:outline-none [color:var(--gh-text)] placeholder:[color:var(--gh-text-tertiary)]"
        />

        <span className="hidden shrink-0 items-center gap-1 rounded-md border px-2 py-0.5 font-mono text-[11.5px] sm:inline-flex [border-color:var(--gh-border)] [background:var(--gh-bg-secondary)] [color:var(--gh-text-secondary)]">
          <Keyboard className="h-3 w-3 opacity-75" aria-hidden="true" />
          <span>{labels.hotkey}</span>
        </span>

        <button
          type="button"
          aria-expanded={helpOpen}
          aria-label={labels.helpTitle}
          onClick={() => setHelpOpen((v) => !v)}
          className={`inline-flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-full border text-[12px] font-medium transition-colors ${
            helpOpen
              ? '[border-color:var(--gh-primary)] [background:var(--gh-primary-soft)] [color:var(--gh-primary-text)]'
              : '[border-color:var(--gh-border)] [background:var(--gh-bg-secondary)] [color:var(--gh-text-secondary)] hover:[color:var(--gh-text)]'
          }`}
        >
          ?
        </button>

        {helpOpen && (
          <div className="absolute top-[52px] right-4 z-20 w-[264px] rounded-[11px] border p-3 [border-color:var(--gh-border)] [background:var(--gh-bg)] shadow-[0_14px_32px_rgba(0,0,0,0.16)]">
            <div className="mb-2 text-[12px] font-semibold [color:var(--gh-text)]">
              {labels.helpTitle}
            </div>
            <div className="space-y-1">
              {labels.helpItems.map((h) => (
                <button
                  key={h.token}
                  type="button"
                  onClick={() => {
                    setQuery(h.token);
                    setActiveCat('all');
                    setHelpOpen(false);
                  }}
                  className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-md px-2 py-1.5 text-left text-[12px] transition-colors hover:[background:var(--gh-hover)]"
                >
                  <span className="rounded px-1.5 py-0.5 font-mono text-[11px] font-medium [background:var(--gh-primary-soft)] [color:var(--gh-primary-text)]">
                    {h.token}
                  </span>
                  <span className="truncate [color:var(--gh-text-secondary)]">{h.desc}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* 2. Authentic Category Filter Pills with Live Dynamic Hit Counts */}
      <div className="flex flex-nowrap items-center gap-1.5 overflow-x-auto border-b px-4 py-2.5 no-scrollbar [border-color:var(--gh-border)] [mask-image:linear-gradient(to_right,black_0%,black_90%,transparent_100%)] sm:[mask-image:none]">
        {labels.tabs.map((tab) => {
          const active = activeCat === tab.id;
          const cnt = counts[tab.id];
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveCat(tab.id)}
              className={`inline-flex h-7 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-2.5 text-[12px] font-medium whitespace-nowrap transition-colors ${
                active
                  ? '[border-color:var(--gh-primary)] [background:var(--gh-primary-soft)] [color:var(--gh-primary-text)]'
                  : '[border-color:var(--gh-border)] [background:var(--gh-bg)] [color:var(--gh-text-secondary)] hover:[background:var(--gh-hover)] hover:[color:var(--gh-text)]'
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`inline-flex min-w-[18px] items-center justify-center rounded-full px-1.5 text-[11px] leading-[16px] tabular-nums ${
                  active
                    ? '[background:var(--gh-bg)] [color:var(--gh-primary-text)]'
                    : '[background:var(--gh-bg-tertiary)] [color:var(--gh-text-tertiary)]'
                }`}
              >
                {cnt}
              </span>
            </button>
          );
        })}
      </div>

      {/* 3. Authentic Context Header Bar: Category Label + Live Counter */}
      <div className="flex items-center justify-between border-b px-4 py-1.5 text-[11.5px] [border-color:var(--gh-border)] [background:var(--gh-bg-secondary)] [color:var(--gh-text-secondary)]">
        <span className="font-medium">{activeCategoryLabel}</span>
        <span className="tabular-nums [color:var(--gh-text-tertiary)]">
          {labels.itemCounter(
            Math.min(activeIdx, Math.max(0, visibleItems.length - 1)),
            visibleItems.length,
          )}
        </span>
      </div>

      {/* 4. FIXED-HEIGHT Scrollable Results Container (Zero Layout Jump!) */}
      <div className="relative">
        <div
          ref={listRef}
          data-testid="global-search-results"
          className="ophel-chat-scroll h-[384px] overflow-y-auto px-3 pt-2.5 pb-4"
        >
          {visibleItems.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center gap-3 px-4 text-center">
              <div className="text-[13.5px] font-medium [color:var(--gh-text)]">
                {labels.emptyTitle(query)}
              </div>
              <p className="m-0 text-[12px] [color:var(--gh-text-tertiary)]">{labels.emptyHint}</p>
              <div className="flex flex-wrap items-center justify-center gap-1.5 pt-1">
                {labels.quickTries.map((tok) => (
                  <button
                    key={tok}
                    type="button"
                    onClick={() => {
                      setQuery(tok);
                      setActiveCat('all');
                    }}
                    className="cursor-pointer rounded-full border px-2.5 py-1 text-[12px] font-medium transition-colors [border-color:var(--gh-border)] [background:var(--gh-bg-secondary)] [color:var(--gh-text-secondary)] hover:[border-color:var(--gh-primary)] hover:[color:var(--gh-primary-text)]"
                  >
                    {tok}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div role="listbox" className="space-y-1">
              {visibleItems.map((item, idx) => {
                const isSelected = idx === activeIdx;

                if (item.category === 'outline') {
                  const isQueryRole = item.outlineRole === 'query';
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      onMouseEnter={() => setActiveIdx(idx)}
                      onClick={() => triggerJump(idx)}
                      className={`relative flex w-full cursor-pointer items-center gap-2 rounded-[9px] py-2 pr-3 pl-3.5 text-left transition-colors ${
                        isSelected
                          ? '[background:var(--gh-hover)]'
                          : 'hover:[background:var(--gh-hover)]'
                      }`}
                    >
                      {/* Thin authentic Ophel query (blue) / reply (purple) left pill mark */}
                      <span
                        aria-hidden="true"
                        className="absolute top-2 bottom-2 left-1 w-[2.5px] rounded-full"
                        style={{ background: isQueryRole ? '#3b82f6' : '#8b5cf6' }}
                      />
                      <span
                        className="inline-flex h-5 shrink-0 items-center rounded-full border px-2 text-[11px] font-medium"
                        style={
                          isQueryRole
                            ? {
                                color: 'var(--gh-gs-query-text)',
                                background: 'rgba(59, 130, 246, 0.14)',
                                borderColor: 'rgba(59, 130, 246, 0.3)',
                              }
                            : {
                                color: 'var(--gh-gs-reply-text)',
                                background: 'rgba(139, 92, 246, 0.14)',
                                borderColor: 'rgba(139, 92, 246, 0.3)',
                              }
                        }
                      >
                        {isQueryRole ? labels.queryRole : labels.replyRole}
                      </span>
                      {item.outlineCode && (
                        <span className="inline-flex h-5 shrink-0 items-center rounded-full border px-1.5 font-mono text-[10.5px] font-semibold [border-color:var(--gh-border)] [background:var(--gh-bg)] [color:var(--gh-text-secondary)]">
                          {item.outlineCode}
                        </span>
                      )}
                      <span className="min-w-0 flex-1 truncate text-[13px] font-medium [color:var(--gh-text)]">
                        <HighlightedText text={item.title} query={query} fuzzy={fuzzy} />
                      </span>
                    </button>
                  );
                }

                if (item.category === 'chats') {
                  const iconMeta = item.platformId ? PLATFORM_ICON_SRC[item.platformId] : null;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      onMouseEnter={() => setActiveIdx(idx)}
                      onClick={() => triggerJump(idx)}
                      className={`flex w-full cursor-pointer flex-col gap-1 rounded-[9px] px-3 py-2 text-left transition-colors ${
                        isSelected
                          ? '[background:var(--gh-hover)]'
                          : 'hover:[background:var(--gh-hover)]'
                      }`}
                    >
                      <div className="flex w-full items-center gap-2">
                        {iconMeta && (
                          <img
                            src={iconMeta.src}
                            alt=""
                            width="15"
                            height="15"
                            loading="lazy"
                            decoding="async"
                            className={`h-[15px] w-[15px] shrink-0 object-contain ${
                              iconMeta.invertDark ? 'icon-invert-on-dark' : ''
                            }`}
                          />
                        )}
                        <span className="min-w-0 flex-1 truncate text-[13px] font-semibold [color:var(--gh-text)]">
                          <HighlightedText text={item.title} query={query} fuzzy={fuzzy} />
                        </span>
                        {item.isOffsite && (
                          <span className="inline-flex shrink-0 items-center rounded-full border px-2 py-[1px] text-[10.5px] font-medium [border-color:var(--gh-border)] [background:var(--gh-bg)] [color:var(--gh-text-secondary)]">
                            {labels.offsite}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2 pl-[23px] text-[11.5px] [color:var(--gh-text-secondary)]">
                        {item.isOffsite && item.platformName && (
                          <>
                            <span>{item.platformName}</span>
                            <span aria-hidden="true">·</span>
                          </>
                        )}
                        <span>{item.folderLabel}</span>
                        {hasQuery && (
                          <span className="rounded-full border px-1.5 py-[0.5px] text-[10.5px] [border-color:var(--gh-border)] [background:var(--gh-bg)] [color:var(--gh-text-tertiary)]">
                            {labels.titleHit}
                          </span>
                        )}
                      </div>
                    </button>
                  );
                }

                // Prompts or Settings row
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onMouseEnter={() => setActiveIdx(idx)}
                    onClick={() => triggerJump(idx)}
                    className={`flex w-full cursor-pointer flex-col gap-0.5 rounded-[9px] px-3 py-2 text-left transition-colors ${
                      isSelected
                        ? '[background:var(--gh-hover)]'
                        : 'hover:[background:var(--gh-hover)]'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span className="inline-flex h-5 shrink-0 items-center rounded-full border px-2 text-[10.5px] font-medium [border-color:var(--gh-border)] [background:var(--gh-bg-secondary)] [color:var(--gh-text-secondary)]">
                        {item.category === 'prompts'
                          ? isZh
                            ? '提示词'
                            : 'Prompt'
                          : isZh
                            ? '设置'
                            : 'Settings'}
                      </span>
                      <span className="min-w-0 flex-1 truncate text-[13px] font-medium [color:var(--gh-text)]">
                        <HighlightedText text={item.title} query={query} fuzzy={fuzzy} />
                      </span>
                    </div>
                    {(item.snippet || item.meta) && (
                      <div className="truncate pl-1 text-[11.5px] [color:var(--gh-text-secondary)]">
                        <HighlightedText
                          text={item.snippet ?? item.meta ?? ''}
                          query={query}
                          fuzzy={fuzzy}
                        />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-5 bg-gradient-to-t from-[var(--gh-bg)] to-transparent"
        />
      </div>

      {/* 5. Authentic Ophel Keyboard Footer Bar */}
      <div className="flex items-center justify-between gap-2 border-t px-4 py-2 text-[11.5px] [border-color:var(--gh-border)] [background:var(--gh-bg-secondary)] [color:var(--gh-text-tertiary)]">
        <span className="truncate">
          {jumpedItem ? (
            <span className="font-medium [color:var(--gh-primary-text)]">
              {labels.jumpedPrefix}
              {jumpedItem}
            </span>
          ) : (
            labels.footerHint
          )}
        </span>
      </div>
    </div>
  );
}
