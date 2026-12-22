import {
  BUILTIN_PLATFORM_COUNT,
  SITE_PACK_COUNT,
  TOTAL_SUPPORTED_SITES,
} from '../lib/supported-platforms';

export type LandingLocale = 'en' | 'zh';
export type LandingPageKey = 'chatgpt' | 'gemini' | 'ai-toolbox-alternative';
export type RichSegment = string | { shortcut: string; mac?: string; sameOnMac?: boolean };
export type RichText = string | readonly RichSegment[];

export interface LandingCapability {
  tag: string;
  title: RichText;
  desc: RichText;
  docHref?: string;
  docLabel?: string;
}

export interface LandingComparisonRow {
  criterion: string;
  ophel: RichText;
  freemium: string;
  singleSite: string;
}

export interface LandingFaq {
  question: string;
  answer: string;
}

export interface LandingRelatedLink {
  label: string;
  desc: string;
  href: string;
}

export interface LandingPageContent {
  locale: LandingLocale;
  path: string;
  alternatePath: string;
  crumbLabel: string;
  title: string;
  description: string;
  keywords: string[];
  kicker: string;
  h1: string;
  lede: string;
  summaryPoints: RichText[];
  capabilitiesHeading: string;
  capabilitiesLead: string;
  capabilities: LandingCapability[];
  comparison?: {
    heading: string;
    lead: string;
    disclaimer: string;
    columns: [string, string, string, string];
    rows: LandingComparisonRow[];
  };
  fitSection?: {
    heading: string;
    chooseOphelTitle: string;
    chooseOphelItems: string[];
    considerOtherTitle: string;
    considerOtherItems: string[];
  };
  stepsHeading: string;
  steps: Array<{ num: string; title: string; desc: RichText }>;
  faqHeading: string;
  faqs: LandingFaq[];
  relatedHeading: string;
  relatedLinks: LandingRelatedLink[];
}

export const LANDING_PAGES: Record<LandingPageKey, Record<LandingLocale, LandingPageContent>> = {
  chatgpt: {
    en: {
      locale: 'en',
      path: '/chatgpt/',
      alternatePath: '/zh/chatgpt/',
      crumbLabel: 'Ophel Atlas for ChatGPT',
      title: 'ChatGPT Outline, Folders & Prompt Library Extension · Ophel Atlas',
      description:
        'Free, open-source Chrome, Edge & Firefox extension for ChatGPT. Navigate long threads with a live H1–H6 outline, organize chats in unlimited local folders, queue prompts, and export Markdown or ZIP.',
      keywords: [
        'chatgpt outline extension',
        'chatgpt folders extension',
        'navigate long chatgpt conversations',
        'chatgpt prompt library',
        'export chatgpt to markdown',
        'Ophel Atlas',
      ],
      kicker: 'CHATGPT WORKFLOW',
      h1: 'Live outline, folders, and prompt queues for ChatGPT.',
      lede: 'Ophel Atlas (Ophel) is a free, GPLv3 open-source browser extension (Chrome Featured) that docks a structured side panel right beside chatgpt.com — with zero account required and 100% local storage.',
      summaryPoints: [
        'Free forever under GPLv3 — no folder cap, no prompt cap, no login',
        'Auto-built live table of contents for prompts and H1–H6 headings',
        [
          'Personal & Team workspace isolation, API-first export, and ',
          { shortcut: 'ctrl+k' },
          ' cross-site search',
        ],
      ],
      capabilitiesHeading: 'Built for long ChatGPT research and coding sessions',
      capabilitiesLead:
        'Everything runs directly on chatgpt.com and stays synced across your other AI platforms when you switch to Gemini, Claude, or DeepSeek.',
      capabilities: [
        {
          tag: 'OUTLINE',
          title: 'Real-time outline with 0–6 depth folding',
          desc: 'Automatically lists every user prompt and AI Markdown heading (H1–H6) as answers stream in. Drop to level 0 for questions only, star decisive conclusions, filter by keyword, or bounce back with the return anchor.',
          docHref: '/docs/features/outline/',
          docLabel: 'Smart Outline docs',
        },
        {
          tag: 'FOLDERS & TAGS',
          title: 'Unlimited local folders, colored tags & workspace isolation',
          desc: 'Group sprawling ChatGPT history into flat project folders with 30 preset tag colors and pins. Ophel isolates personal and Team workspaces automatically and switches threads in-page while preserving ChatGPT Project and GPT URLs.',
          docHref: '/docs/features/conversations/',
          docLabel: 'Chat Management docs',
        },
        {
          tag: 'PROMPTS',
          title: 'Variable prompt templates & sequential send queue',
          desc: 'Store reusable templates with {{var}}, {{var:default}}, and {{var:opt1|opt2}} dropdowns. Quote highlighted reply text in one click, or queue multi-step prompts to send automatically as each response finishes.',
          docHref: '/docs/features/prompts/',
          docLabel: 'Prompt Library docs',
        },
        {
          tag: 'EXPORT',
          title: 'API-first export to Markdown, ZIP, HTML, JSON & share cards',
          desc: 'Export full threads or selected turns cleanly via ChatGPT APIs — including Markdown, HTML, JSON, TXT, ZIP bundles with embedded images, or theme-matched PNG/JPG shareable long images.',
          docHref: '/docs/features/export/',
          docLabel: 'Chat Export docs',
        },
        {
          tag: 'GLOBAL SEARCH',
          title: [{ shortcut: 'ctrl+k' }, ' search across ChatGPT, Gemini & Claude'],
          desc: 'Search your current ChatGPT outline, synced chats across all built-in AI platforms, saved prompts, and settings from one keyboard-first bar with folder:, tag:, and type: filters.',
          docHref: '/docs/features/global-search/',
          docLabel: 'Global Search docs',
        },
        {
          tag: 'READING',
          title: 'Scroll lock, completion alerts & long-chat performance',
          desc: 'Keep reading earlier turns without auto-scroll snapping you to the bottom, get desktop notifications and tab status markers (⏳/✅) when generation ends, and double-click LaTeX or Mermaid blocks to copy.',
          docHref: '/docs/enhancements/reading/',
          docLabel: 'Reading Enhancements docs',
        },
      ],
      stepsHeading: 'Set up on ChatGPT in 3 steps',
      steps: [
        {
          num: '01',
          title: 'Install Ophel Atlas free',
          desc: 'Add Ophel Atlas from the Chrome Web Store, Microsoft Edge Add-ons, Firefox Add-ons, or via Tampermonkey / ScriptCat userscript.',
        },
        {
          num: '02',
          title: 'Open chatgpt.com',
          desc: 'Refresh any ChatGPT conversation. The Ophel side panel docks quietly on the side with live Outline, Chats, and Prompts tabs.',
        },
        {
          num: '03',
          title: 'Jump, file, and search with shortcuts',
          desc: [
            'Click any outline heading to jump instantly, file threads into local folders, or press ',
            { shortcut: 'ctrl+k' },
            ' to search across all synced chats.',
          ],
        },
      ],
      faqHeading: 'Frequently asked questions about Ophel Atlas on ChatGPT',
      faqs: [
        {
          question: 'Does Ophel Atlas work alongside native ChatGPT Projects and GPTs?',
          answer:
            'Yes. Ophel runs locally on top of chatgpt.com, preserves native ChatGPT Project and custom GPT URLs during in-page switching, and isolates personal and Team workspaces automatically.',
        },
        {
          question: 'Is there any limit on folders, prompts, or exports in the free version?',
          answer:
            'No. Ophel Atlas is 100% free and open source under GPLv3 with no paid tier, no account login, and no limits on folders, tags, prompt templates, or exports.',
        },
        {
          question: 'Does Ophel send my ChatGPT conversations to an external server?',
          answer:
            'Never. Your chat metadata, folders, tags, bookmarks, and prompts stay in your browser local storage by default. Optional WebDAV sync connects directly to a server you own.',
        },
        {
          question: 'Which browsers are supported for ChatGPT?',
          answer:
            'Ophel Atlas supports Chrome (plus Brave, Arc, Vivaldi), Microsoft Edge, Firefox, experimental macOS Safari builds, and Tampermonkey / Violentmonkey / ScriptCat userscripts. Core features run across every build; browser-specific limitations (such as desktop notifications on Safari or global browser shortcuts in userscripts) are listed in the Installation guide.',
        },
      ],
      relatedHeading: 'Explore related pages',
      relatedLinks: [
        {
          label: 'Ophel Atlas for Gemini',
          desc: 'Folders, Deep Research & Canvas outlines, watermark removal, and AI Studio support.',
          href: '/gemini/',
        },
        {
          label: 'Compare vs AI Toolbox & alternatives',
          desc: 'Side-by-side comparison of free limits, privacy, open source, and platform coverage.',
          href: '/compare/ai-toolbox-alternative/',
        },
        {
          label: 'Smart Outline documentation',
          desc: 'Full shortcut reference, level slider, bookmarks, and outline copy.',
          href: '/docs/features/outline/',
        },
      ],
    },
    zh: {
      locale: 'zh',
      path: '/zh/chatgpt/',
      alternatePath: '/chatgpt/',
      crumbLabel: 'ChatGPT 大纲与文件夹插件',
      title: 'ChatGPT 实时大纲、对话文件夹与提示词库扩展 · Ophel Atlas',
      description:
        '开源免费的 ChatGPT 浏览器扩展（Chrome 精选扩展）：为长对话生成实时大纲目录，提供无限本地文件夹、工作区隔离、变量提示词队列与 Markdown/ZIP/长图导出。',
      keywords: [
        'ChatGPT大纲插件',
        'ChatGPT文件夹插件',
        'ChatGPT长对话导航',
        'ChatGPT提示词库',
        'ChatGPT导出Markdown',
        'Ophel Atlas',
      ],
      kicker: 'CHATGPT 工作流增强',
      h1: '给 ChatGPT 加上实时大纲、无限文件夹与提示词队列',
      lede: 'Ophel Atlas（Ophel）是一款 GPLv3 开源免费的浏览器扩展（Chrome 商店精选扩展）与油猴脚本，直接停靠在 chatgpt.com 一侧，无需注册账号，数据 100% 留在本地浏览器。',
      summaryPoints: [
        'GPLv3 完全免费开源——文件夹、标签、提示词与导出均无数量上限',
        '实时提取每轮提问与 H1–H6 标题，百屏长对话一键定位不卡顿',
        [
          '自动隔离个人与 Team 工作空间，支持 API 级无损导出与 ',
          { shortcut: 'ctrl+k' },
          ' 跨站秒搜',
        ],
      ],
      capabilitiesHeading: '为高频 ChatGPT 研发、调研与长文写作打造',
      capabilitiesLead:
        '全部功能在 chatgpt.com 原生体验之上无缝运行，并且当你切换到 Gemini、Claude 或 DeepSeek 时，保持完全一致的快捷键与工作流。',
      capabilities: [
        {
          tag: '实时大纲',
          title: '0–6 级实时目录树与星标聚焦',
          desc: '随 AI 流式输出自动刷新目录树。拖动层级滑块在「仅看提问」与 H1–H6 标题间自由切换，支持星标收藏关键结论、关键词秒筛与返回锚点一键回溯。',
          docHref: '/docs/zh/features/outline/',
          docLabel: '查看实时大纲文档',
        },
        {
          tag: '对话管理',
          title: '无限本地文件夹、彩色标签与工作空间隔离',
          desc: '用平级项目文件夹、30 种彩色标签和置顶整理历史记录。自动隔离 ChatGPT 个人与团队工作区，页内无刷新切换对话并保留 Project 与 GPTs 原始链接。',
          docHref: '/docs/zh/features/conversations/',
          docLabel: '查看对话管理文档',
        },
        {
          tag: '提示词工作流',
          title: '变量模板与多步自动发送队列',
          desc: '支持 {{变量}}、{{变量:默认值}} 和 {{变量:选项1|选项2}} 下拉填空，划词一键引用回复片段，或把多条后续追问排入队列，每轮回复完成后自动发送下一条。',
          docHref: '/docs/zh/features/prompts/',
          docLabel: '查看提示词词库文档',
        },
        {
          tag: '无损导出',
          title: 'API 级多格式导出与高清分享长图',
          desc: '通过接口完整导出整段对话或选定轮次，支持纯净 Markdown、带图附件 ZIP、HTML、JSON、TXT 以及自动匹配配色的 PNG/JPG 分享长图。',
          docHref: '/docs/zh/features/export/',
          docLabel: '查看对话导出文档',
        },
        {
          tag: '全局搜索',
          title: ['按 ', { shortcut: 'ctrl+k' }, ' 跨平台检索所有 AI 结论'],
          desc: '一个搜索框同时检索当前 ChatGPT 大纲、跨平台已同步的历史对话、提示词库与设置项，支持 folder:、tag:、type: 等精准过滤语法。',
          docHref: '/docs/zh/features/global-search/',
          docLabel: '查看全局搜索文档',
        },
        {
          tag: '长文阅读',
          title: '滚动锁定、生成完成提醒与公式复制',
          desc: '流式生成时开启「滚动锁定」不再强行拉回底部；后台生成结束自动桌面通知并在标签页显示 ⏳/✅ 状态，支持双击复制 LaTeX 公式与 Mermaid 图表。',
          docHref: '/docs/zh/enhancements/reading/',
          docLabel: '查看阅读增强文档',
        },
      ],
      stepsHeading: '三步在 ChatGPT 上启用 Ophel Atlas',
      steps: [
        {
          num: '01',
          title: '免费安装扩展或脚本',
          desc: '前往 Chrome 应用商店、Microsoft Edge 外接程序商店、Firefox 附加组件站或 Greasy Fork / ScriptCat 一键安装。',
        },
        {
          num: '02',
          title: '打开 chatgpt.com',
          desc: '刷新任意 ChatGPT 对话页，Ophel 侧边面板会自动停靠在屏幕一侧，提供大纲、对话与提示词三个主标签。',
        },
        {
          num: '03',
          title: '用大纲与快捷键接管长对话',
          desc: [
            '点击大纲节点直达历史回复，把常用对话拖入项目文件夹，随时按 ',
            { shortcut: 'ctrl+k' },
            ' 跨站捞回过往结论。',
          ],
        },
      ],
      faqHeading: 'ChatGPT 使用常见问题',
      faqs: [
        {
          question: 'Ophel Atlas 会和 ChatGPT 原生 Projects 或 GPTs 冲突吗？',
          answer:
            '不会。Ophel 在本地层叠加侧栏能力，页内跳转时完整保留原生 Project 和自定义 GPT 的 URL，且自动隔离个人与 Team 工作空间的本地数据。',
        },
        {
          question: '免费版对文件夹、提示词或导出数量有限制吗？',
          answer:
            '没有任何限制。Ophel Atlas 采用 GPLv3 开源协议，永久免费、无需登录，不设文件夹或提示词数量付费墙。',
        },
        {
          question: '我的 ChatGPT 聊天记录会上传到第三方服务器吗？',
          answer:
            '绝不会。文件夹、标签、书签与提示词默认全部保存在浏览器本地存储；如果开启 WebDAV 同步，数据也只会直连你自己配置的服务器。',
        },
        {
          question: '支持哪些浏览器使用？',
          answer:
            '支持 Chrome（及 Brave、Arc、Vivaldi 等 Chromium 浏览器）、Microsoft Edge、Firefox、macOS Safari 实验版，以及 Tampermonkey / Violentmonkey / ScriptCat 油猴脚本。核心功能在各形态下均可用，Safari 与油猴的运行时差异已在安装指南中列出。',
        },
      ],
      relatedHeading: '继续了解',
      relatedLinks: [
        {
          label: 'Gemini 文件夹与大纲插件专题',
          desc: '解决 Gemini 原生缺文件夹痛点，支持 Deep Research、Canvas、去水印与 AI Studio。',
          href: '/zh/gemini/',
        },
        {
          label: '对比 AI Toolbox 等同类插件',
          desc: '透明对比免费额度、本地隐私、开源协议与多平台支持范围。',
          href: '/zh/compare/ai-toolbox-alternative/',
        },
        {
          label: '实时大纲完整文档',
          desc: '查看全部快捷键、层级展开、星标书签与大纲复制用法。',
          href: '/docs/zh/features/outline/',
        },
      ],
    },
  },

  gemini: {
    en: {
      locale: 'en',
      path: '/gemini/',
      alternatePath: '/zh/gemini/',
      crumbLabel: 'Ophel Atlas for Gemini',
      title: 'Gemini Chat Folders, Outline & Watermark Removal · Ophel Atlas',
      description:
        'Free, open-source browser extension for Google Gemini, AI Studio, and Gemini Notebook. Add unlimited local chat folders, live outlines for chats/Deep Research/Canvas, watermark removal, and clean exports.',
      keywords: [
        'gemini chat folders',
        'google gemini folders extension',
        'gemini outline extension',
        'organize gemini chats',
        'gemini deep research outline',
        'gemini watermark remover',
        'Ophel Atlas',
      ],
      kicker: 'GOOGLE GEMINI ECOSYSTEM',
      h1: 'Unlimited chat folders and live outlines for Google Gemini.',
      lede: 'Google Gemini still lists chat history in one flat stream. Ophel Atlas (Ophel) adds unlimited local folders, colored tags, multi-source outlines (Chat, Deep Research, Canvas), and watermark removal across Gemini, Google AI Studio, and Gemini Notebook — 100% free and open source.',
      summaryPoints: [
        'Unlimited project folders, 30 tag colors, pins & per-Google-account isolation',
        'Multi-source outline for Gemini Chat, Deep Research reports & Canvas documents',
        'One extension covers Gemini, Gemini Enterprise, AI Studio, Gemini Notebook & 30+ sites',
      ],
      capabilitiesHeading: 'Designed around every Google Gemini workflow',
      capabilitiesLead:
        'Built specifically for how Gemini, AI Studio, and Gemini Notebook render long conversations, research reports, and generated media.',
      capabilities: [
        {
          tag: 'FOLDERS & ISOLATION',
          title: 'Unlimited local folders with per-account isolation',
          desc: 'File Gemini conversations into flat project folders with emoji icons, colored tags, and pins. Switching between personal and work Google accounts keeps each account’s local chat list strictly isolated.',
          docHref: '/docs/features/conversations/',
          docLabel: 'Chat Management docs',
        },
        {
          tag: 'MULTI-SOURCE OUTLINE',
          title: 'Outline switcher for Chat, Deep Research & Canvas',
          desc: 'Jump across long Gemini conversations, multi-section Deep Research reports, and side-by-side Canvas documents with an H1–H6 depth slider, keyword search, and bookmarks.',
          docHref: '/docs/features/outline/',
          docLabel: 'Smart Outline docs',
        },
        {
          tag: 'GOOGLE AI SUITE',
          title: 'Native adapters for AI Studio, Notebook & Enterprise',
          desc: 'Beyond gemini.google.com, Ophel includes dedicated built-in adapters for Google AI Studio (API-first outline & export), Gemini Notebook (Sources / Chat / Studio 3-source outline), and Gemini Enterprise.',
          docHref: '/docs/',
          docLabel: 'Supported platforms table',
        },
        {
          tag: 'MEDIA & EXPORT',
          title: 'Gemini image watermark removal & ZIP/Markdown export',
          desc: 'Remove Gemini image watermarks locally with on-demand permissions (Chrome, Edge, Firefox & userscript; not supported on Safari), and export full or selected turns to Markdown, HTML, JSON, TXT, shareable PNG/JPG cards, or ZIP bundles with images.',
          docHref: '/docs/features/export/',
          docLabel: 'Export & media docs',
        },
        {
          tag: 'PROMPTS & SEARCH',
          title: ['Reusable prompt library & ', { shortcut: 'ctrl+k' }, ' cross-site search'],
          desc: 'Insert {{variable}} templates, queue follow-up prompts automatically, and search synced Gemini chats alongside ChatGPT and Claude threads from one keyboard shortcut.',
          docHref: '/docs/features/global-search/',
          docLabel: 'Global Search docs',
        },
        {
          tag: 'PRIVACY FIRST',
          title: 'Zero account, zero telemetry, optional WebDAV backup',
          desc: 'GPLv3 open source and a Chrome Web Store Featured extension. Folders, tags, and prompts live in chrome.storage.local by default, with optional scheduled backups to your own WebDAV server.',
          docHref: '/docs/data/privacy/',
          docLabel: 'Privacy & local storage',
        },
      ],
      stepsHeading: 'Organize Google Gemini chats in 3 steps',
      steps: [
        {
          num: '01',
          title: 'Install Ophel Atlas',
          desc: 'Install free from the Chrome Web Store, Microsoft Edge Add-ons, Firefox Add-ons, or via userscript (Greasy Fork / ScriptCat).',
        },
        {
          num: '02',
          title: 'Open gemini.google.com and sync chats',
          desc: 'Open the Chats tab in the Ophel side panel and click Sync to index your Gemini history titles locally without touching your message content.',
        },
        {
          num: '03',
          title: 'Create folders, tag threads & navigate outlines',
          desc: [
            'Drag chats into project folders, switch between Chat / Deep Research / Canvas outlines, and press ',
            { shortcut: 'ctrl+k' },
            ' anytime to locate past answers.',
          ],
        },
      ],
      faqHeading: 'Frequently asked questions about Ophel Atlas on Gemini',
      faqs: [
        {
          question: 'Does Ophel Atlas support nested subfolders for Gemini?',
          answer:
            'Ophel intentionally uses single-level project folders paired with unlimited multi-color tags and pins. Combining one folder per project with multiple tags keeps drag-and-drop fast and lets you cross-filter with folder: and tag: in Global Search.',
        },
        {
          question: 'Will my personal and work Google accounts mix chats in Gemini?',
          answer:
            'No. Ophel resolves the active signed-in Google account on gemini.google.com and isolates synced folders, tags, and local metadata per account.',
        },
        {
          question: 'Does it work on Google AI Studio and Gemini Notebook too?',
          answer:
            'Yes. Both Google AI Studio (aistudio.google.com) and Gemini Notebook (notebook.google.com) have dedicated built-in adapters. Gemini Notebook includes a 3-source outline switcher covering Sources, Chat, and Studio outputs.',
        },
        {
          question: 'How does Ophel handle Gemini website redesigns?',
          answer:
            'Ophel supports optional signed read-only rule updates so adapter selectors can adapt quickly when AI sites change DOM structure without waiting days for browser store reviews.',
        },
      ],
      relatedHeading: 'Explore related pages',
      relatedLinks: [
        {
          label: 'Ophel Atlas for ChatGPT',
          desc: 'Live outlines, workspace-isolated folders, prompt queues, and API-first export on chatgpt.com.',
          href: '/chatgpt/',
        },
        {
          label: 'Compare vs AI Toolbox & alternatives',
          desc: 'See how Ophel compares against paid folder extensions on pricing, privacy, and platform depth.',
          href: '/compare/ai-toolbox-alternative/',
        },
        {
          label: 'Chat Management documentation',
          desc: 'Details on bounded sync, safe missing-chat review with undo, and account isolation.',
          href: '/docs/features/conversations/',
        },
      ],
    },
    zh: {
      locale: 'zh',
      path: '/zh/gemini/',
      alternatePath: '/gemini/',
      crumbLabel: 'Gemini 文件夹与大纲插件',
      title: 'Gemini 对话文件夹、实时大纲与去水印扩展 · Ophel Atlas',
      description:
        '开源免费的 Google Gemini 浏览器扩展（Chrome 精选扩展）：支持无限本地文件夹、多账号隔离、Deep Research / Canvas 多源大纲、图片去水印，并同步覆盖 AI Studio 与 Gemini Notebook。',
      keywords: [
        'Gemini文件夹插件',
        'Gemini对话大纲',
        'Gemini整理历史对话',
        'Gemini去水印插件',
        'Google AI Studio插件',
        'Ophel Atlas',
      ],
      kicker: 'GOOGLE GEMINI 生态增强',
      h1: '为 Google Gemini 补齐无限文件夹与多源实时大纲',
      lede: 'Google Gemini 原生历史记录只有单列时间线，没有文件夹分类，长篇 Deep Research 报告也很难跳转。Ophel Atlas（Ophel）在本地提供无限文件夹、彩色标签、对话/Deep Research/Canvas 三源大纲与去水印，完全免费开源。',
      summaryPoints: [
        '无限本地项目文件夹 + 30 色标签 + 置顶，个人与工作 Google 账号自动隔离',
        '原生支持 Gemini 对话、Deep Research 报告与 Canvas 文档三源实时大纲',
        '同一套面板同步覆盖 Gemini、Gemini 企业版、AI Studio 与 Gemini Notebook',
      ],
      capabilitiesHeading: '深度贴合 Google Gemini 全家桶使用场景',
      capabilitiesLead:
        '不止适配 gemini.google.com，同时为 AI Studio、Gemini Notebook 和企业版内置专属适配器。',
      capabilities: [
        {
          tag: '文件夹与隔离',
          title: '无限本地文件夹与 Google 多账号隔离',
          desc: '支持自定义 Emoji 图标的平级项目文件夹、彩色多标签与置顶，并支持批量移动与整理。在同一浏览器切换多个 Google 账号时，本地对话列表自动按账号隔离不串台。',
          docHref: '/docs/zh/features/conversations/',
          docLabel: '查看对话管理文档',
        },
        {
          tag: '多源实时大纲',
          title: '对话 / Deep Research / Canvas 一键切换大纲',
          desc: '在大纲顶部自由切换普通对话、Deep Research 长研究报告与右侧 Canvas 文档的目录树，配合 0–6 级展开、星标书签与关键词过滤，长报告阅读不迷路。',
          docHref: '/docs/zh/features/outline/',
          docLabel: '查看实时大纲文档',
        },
        {
          tag: 'Google AI 全家桶',
          title: '内置 AI Studio、Gemini Notebook 与企业版适配',
          desc: 'Google AI Studio 支持 API 级完整大纲与导出及侧栏折叠；Gemini Notebook 支持 Sources / Chat / Studio 三源大纲与 DOM 快照导出；Gemini 企业版也已原生内置支持。',
          docHref: '/docs/zh/',
          docLabel: '查看内置平台清单',
        },
        {
          tag: '媒体与导出',
          title: 'Gemini 图片去水印与多格式无损导出',
          desc: '在 Chrome、Edge、Firefox 与油猴脚本中按需开启 Gemini 生成图片去水印（Safari 实验版暂不支持）；支持把完整或选定对话导出为 Markdown、带图附件 ZIP、HTML、JSON、TXT 与自动配色分享长图。',
          docHref: '/docs/zh/features/export/',
          docLabel: '查看导出与内容增强文档',
        },
        {
          tag: '提示词与秒搜',
          title: ['跨平台变量提示词库与 ', { shortcut: 'ctrl+k' }, ' 全局搜索'],
          desc: [
            '把常用调研、写作、代码提示词保存为带 {{变量}} 的模板并排队自动发送；按下 ',
            { shortcut: 'ctrl+k' },
            ' 同时搜遍 Gemini、ChatGPT 与 Claude 的已同步记录。',
          ],
          docHref: '/docs/zh/features/global-search/',
          docLabel: '查看全局搜索文档',
        },
        {
          tag: '隐私安全',
          title: '零账号、零遥测、可选 WebDAV 自动备份',
          desc: 'GPLv3 开源免费，Chrome 应用商店精选扩展。所有分类与提示词默认仅保存在浏览器本地存储，敏感权限按需申请，支持直连自己的 WebDAV 定时备份。',
          docHref: '/docs/zh/data/privacy/',
          docLabel: '查看隐私与本地存储说明',
        },
      ],
      stepsHeading: '三步开始整理你的 Gemini 对话',
      steps: [
        {
          num: '01',
          title: '安装 Ophel Atlas',
          desc: '从 Chrome 应用商店、Edge 外接程序商店、Firefox 附加组件站或 Greasy Fork / ScriptCat 免费安装。',
        },
        {
          num: '02',
          title: '打开 gemini.google.com 并同步目录',
          desc: '在 Ophel 侧栏切换到「对话」标签点击同步，仅在本地索引标题与链接，绝不上传对话正文。',
        },
        {
          num: '03',
          title: '用文件夹归类并用多源大纲跳转',
          desc: [
            '把历史对话拖入项目文件夹，阅读 Deep Research 或 Canvas 时一键切换大纲源，随时按 ',
            { shortcut: 'ctrl+k' },
            ' 秒搜。',
          ],
        },
      ],
      faqHeading: 'Gemini 使用常见问题',
      faqs: [
        {
          question: 'Ophel Atlas 在 Gemini 上支持多级嵌套子文件夹吗？',
          answer:
            'Ophel 刻意采用「单层项目文件夹 + 无限彩色多标签 + 置顶」的轻量组合，拖拽归类更快，并通过全局搜索里的 folder: 和 tag: 语法实现多维交叉筛选。',
        },
        {
          question: '我在同一个 Chrome 里登录了个人和公司两个 Google 账号，对话会混在一起吗？',
          answer:
            '不会。Ophel 会自动识别当前登录的 Google 账号，将不同账号的同步对话、文件夹与标签完全隔离存放。',
        },
        {
          question: '同样支持 Google AI Studio 和 Gemini Notebook 吗？',
          answer:
            '支持。两者均为内置平台：AI Studio 支持 API 级完整大纲和导出；Gemini Notebook 支持 Sources、Chat 与 Studio 产物的三源目录切换。',
        },
        {
          question: 'Gemini 官网改版导致失效怎么办？',
          answer:
            'Ophel 内置只读签名规则热更新机制，可在官网改版后快速下发适配规则，无需苦等浏览器商店多日审核。',
        },
      ],
      relatedHeading: '继续了解',
      relatedLinks: [
        {
          label: 'ChatGPT 大纲与文件夹插件专题',
          desc: '了解 ChatGPT 实时大纲、Team 工作区隔离、提示词队列与 API 导出能力。',
          href: '/zh/chatgpt/',
        },
        {
          label: '对比 AI Toolbox 等同类插件',
          desc: '透明对比免费额度上限、开源隐私与多平台支持范围。',
          href: '/zh/compare/ai-toolbox-alternative/',
        },
        {
          label: '对话管理完整文档',
          desc: '查看有上限同步、防误删审阅与 5 秒撤销保护等全部细节。',
          href: '/docs/zh/features/conversations/',
        },
      ],
    },
  },

  'ai-toolbox-alternative': {
    en: {
      locale: 'en',
      path: '/compare/ai-toolbox-alternative/',
      alternatePath: '/zh/compare/ai-toolbox-alternative/',
      crumbLabel: 'AI Toolbox Alternative',
      title: 'Free Open-Source Alternative to AI Toolbox · Ophel Atlas',
      description:
        'Looking for a free, open-source alternative to AI Toolbox (ChatGPT Toolbox) or Sortbase with no folder caps? Compare Ophel Atlas on pricing, privacy, outlines, and 34 supported AI platforms.',
      keywords: [
        'ai toolbox alternative',
        'chatgpt toolbox alternative',
        'free ai chat folders extension',
        'open source chatgpt organizer',
        'best extension to organize chatgpt and gemini chats',
        'Ophel Atlas',
      ],
      kicker: 'OBJECTIVE COMPARISON',
      h1: 'A free, open-source alternative to paid AI chat organizers.',
      lede: 'Many popular AI chat organizers (such as AI Toolbox / ChatGPT Toolbox or Sortbase) cap free folders and prompts behind a paid plan. Ophel Atlas (Ophel) gives you unlimited local folders, live outlines, prompt queues, and exports across 34 AI platforms — 100% free under GPLv3.',
      summaryPoints: [
        'Zero paywall: unlimited folders, tags, prompt templates, queues & exports',
        'GPLv3 open source + Chrome Web Store Featured extension + 100% local by default',
        `Broader reach: ${BUILTIN_PLATFORM_COUNT} built-in platforms + ${SITE_PACK_COUNT} Site Packs (${TOTAL_SUPPORTED_SITES} sites, including self-hosted Open WebUI)`,
      ],
      comparison: {
        heading: 'How Ophel Atlas compares across key workflow criteria',
        lead: 'A factual breakdown based on public store listings and Ophel source code so you can choose the tool that fits how you work.',
        disclaimer:
          'Third-party extension pricing and free-tier limits can change over time; verify current tiers on each extension’s Chrome Web Store listing.',
        columns: [
          'Capability',
          'Ophel Atlas (Ophel)',
          'Typical Freemium Organizers (e.g. AI Toolbox, Sortbase)',
          'Single-Platform Utilities (e.g. Gemini-only / ChatGPT-only)',
        ],
        rows: [
          {
            criterion: 'Pricing & free limits',
            ophel: '100% free (GPLv3). No folder, tag, prompt, or export caps.',
            freemium:
              'Freemium; free tiers commonly cap folders (e.g. 2–10) or prompts before requiring Pro.',
            singleSite: 'Free or freemium; often paywalls export, sync, or subfolder depth.',
          },
          {
            criterion: 'Source code & privacy',
            ophel:
              'Open source on GitHub, no account required, 100% browser-local storage, zero telemetry.',
            freemium: 'Usually closed source; cloud sync features often require an account.',
            singleSite: 'Mixed; most are closed source.',
          },
          {
            criterion: 'Supported AI platforms',
            ophel: `${BUILTIN_PLATFORM_COUNT} built-in (ChatGPT, Gemini, Claude, AI Studio, DeepSeek, Grok, etc.) + ${SITE_PACK_COUNT} Site Packs (${TOTAL_SUPPORTED_SITES} total, incl. Open WebUI & LibreChat).`,
            freemium: 'Typically 1–4 major Western platforms (ChatGPT, Gemini, Claude, Grok).',
            singleSite: '1 platform only (requires separate extensions if you use multiple AIs).',
          },
          {
            criterion: 'Live chat outline',
            ophel:
              'H1–H6 depth slider, user-question toggle, bookmarks, return anchor, plus Deep Research / Canvas / Artifact / Notebook document outlines.',
            freemium: 'Often omitted or basic jump list without multi-source document outlines.',
            singleSite: 'Strong on one site, unavailable elsewhere.',
          },
          {
            criterion: 'Folder hierarchy',
            ophel:
              'Single-level project folders + unlimited 30-color multi-tags + pins + multi-account isolation.',
            freemium: 'Frequently offers multi-level nested subfolders (often in paid tiers).',
            singleSite: 'Varies; some Gemini/ChatGPT tools support nested folders.',
          },
          {
            criterion: 'Cross-site global search',
            ophel: [
              { shortcut: 'ctrl+k' },
              ' searches current outline, synced chats across sites, prompts & settings with filter syntax.',
            ],
            freemium: 'Usually limited to one platform or Pro-tier cloud index.',
            singleSite: 'Current platform only.',
          },
          {
            criterion: 'Sync & backup',
            ophel:
              'JSON full backup + optional scheduled sync to your own WebDAV server (keeps 7 snapshots/device).',
            freemium: 'Managed vendor cloud sync (usually paid).',
            singleSite: 'Local JSON export or Chrome sync.',
          },
          {
            criterion: 'Browsers & distribution',
            ophel:
              'Chrome (Featured), Edge, Firefox, experimental macOS Safari, plus Tampermonkey / ScriptCat userscript (core features on all; runtime differences documented).',
            freemium: 'Primarily Chrome / Chromium stores.',
            singleSite: 'Primarily Chrome Web Store.',
          },
        ],
      },
      fitSection: {
        heading: 'Which option is actually right for you?',
        chooseOphelTitle: 'Choose Ophel Atlas if you want:',
        chooseOphelItems: [
          'One free, open-source side panel across ChatGPT, Gemini, Claude, DeepSeek, AI Studio, and self-hosted tools',
          'Unlimited folders, tags, variable prompt templates, prompt queues, and clean Markdown/ZIP/image exports without subscriptions',
          'Deep reading navigation (live H1–H6 outlines, bookmarks, scroll lock, done alerts) alongside chat organization',
          'Strict local-first privacy with inspectable GPLv3 code and optional self-hosted WebDAV sync',
        ],
        considerOtherTitle: 'Another tool may fit better if you require:',
        considerOtherItems: [
          'Deep multi-level nested subfolder trees (Ophel uses flat folders + multi-tags by design)',
          'Turnkey managed cloud sync across devices without configuring your own WebDAV server',
          'Only native ChatGPT Projects on a paid ChatGPT plan with zero browser extensions installed',
        ],
      },
      capabilitiesHeading: 'What makes Ophel Atlas practical day to day',
      capabilitiesLead:
        'Beyond removing paywalls, Ophel combines outline navigation, chat folders, and prompt automation in one lightweight side panel.',
      capabilities: [
        {
          tag: 'NO SUBSCRIPTIONS',
          title: 'Inspectable GPLv3 code with zero feature gating',
          desc: 'No paid tiers or paywalls in any build: every capability supported by your runtime (Chrome, Edge, Firefox, experimental macOS Safari, or userscript — exact runtime differences such as Safari notifications/watermark limits and userscript browser shortcuts are listed in the Installation matrix) is unlocked under GPLv3, and you can export your data anytime.',
          docHref: '/docs/installation/',
          docLabel: 'Platform capability comparison',
        },
        {
          tag: 'ALL-IN-ONE PANEL',
          title: 'Replace 3–5 separate extensions with one',
          desc: [
            'Combine live outlines, folders and tags, variable prompt queues, ',
            { shortcut: 'ctrl+k' },
            ' global search, 24 synced themes, scroll lock, and Markdown/ZIP/PNG exports without overlapping sidebars.',
          ],
          docHref: '/docs/panel-overview/',
          docLabel: 'Panel Overview',
        },
        {
          tag: 'EXTENSIBLE',
          title: 'Community Site Packs & self-hosted AI support',
          desc: 'Install community Site Packs in one click for Perplexity, Notion AI, Manus, Duck.ai, Open WebUI, LibreChat, and NextChat — or bind your own self-hosted URL.',
          docHref: '/docs/enhancements/site-extensions/',
          docLabel: 'Site Packs docs',
        },
      ],
      stepsHeading: 'Switch to Ophel Atlas in 3 steps',
      steps: [
        {
          num: '01',
          title: 'Install Ophel Atlas alongside or in place of your current tool',
          desc: 'Add it free from Chrome Web Store, Edge Add-ons, Firefox Add-ons, or Greasy Fork. No account setup needed.',
        },
        {
          num: '02',
          title: 'Sync existing chats locally in seconds',
          desc: 'Open any of the 11 built-in platforms with chat history (such as ChatGPT, Gemini, Claude, DeepSeek, AI Studio, or Grok), click Sync in the Chats tab, and organize threads into unlimited project folders and color tags.',
        },
        {
          num: '03',
          title: 'Import prompts and back up via JSON or WebDAV',
          desc: 'Keep your prompt templates and folder setup portable with one-click JSON backup or automated WebDAV snapshots.',
        },
      ],
      faqHeading: 'Comparison FAQ',
      faqs: [
        {
          question:
            'Why is Ophel Atlas completely free when competing extensions charge monthly fees?',
          answer:
            'Because Ophel runs 100% locally in your browser without hosting your chats on paid cloud infrastructure. Development is open source (GPLv3) and supported voluntarily by the community.',
        },
        {
          question:
            'Can Ophel Atlas replace both a ChatGPT outline extension and a Gemini folder extension?',
          answer:
            'Yes. Both ChatGPT and Gemini (plus Claude, DeepSeek, AI Studio, and Grok) are built-in platforms with full Outline, Chats, Prompts, Global Search, and Export support.',
        },
        {
          question:
            'How do I keep my folders and prompts in sync across two computers without an Ophel account?',
          answer:
            'Connect your own WebDAV server (such as Nextcloud, Jianguoyun, or a NAS) under Settings → Data & Permissions → WebDAV Sync, or transfer a local Full Backup JSON file.',
        },
      ],
      relatedHeading: 'Explore related pages',
      relatedLinks: [
        {
          label: 'Ophel Atlas for ChatGPT',
          desc: 'Live outlines, Team workspace isolation, prompt queues, and API exports for chatgpt.com.',
          href: '/chatgpt/',
        },
        {
          label: 'Ophel Atlas for Gemini',
          desc: 'Unlimited local folders, Deep Research & Canvas outlines, and watermark removal.',
          href: '/gemini/',
        },
        {
          label: 'Download & install all channels',
          desc: 'Direct links for Chrome, Edge, Firefox, Safari Beta, Greasy Fork, and GitHub Releases.',
          href: '/download/',
        },
      ],
    },
    zh: {
      locale: 'zh',
      path: '/zh/compare/ai-toolbox-alternative/',
      alternatePath: '/compare/ai-toolbox-alternative/',
      crumbLabel: '同类插件对比与免费替代',
      title: '免费开源替代 AI Toolbox 等付费 AI 对话整理插件 · Ophel Atlas',
      description:
        '寻找无文件夹上限、开源免费的 AI Toolbox（ChatGPT Toolbox）/ Sortbase 替代品？透明对比 Ophel Atlas 在免费额度、本地隐私、实时大纲与 34 个 AI 平台支持上的差异。',
      keywords: [
        'AI Toolbox 免费替代',
        'ChatGPT Toolbox 替代',
        '免费开源 ChatGPT 文件夹插件',
        'Gemini 对话整理插件对比',
        'Ophel Atlas',
      ],
      kicker: '客观功能对比',
      h1: '免费开源替代付费 AI 对话整理扩展',
      lede: '不少热门 AI 对话整理插件（如 AI Toolbox / ChatGPT Toolbox、Sortbase 等）在免费版中限制了文件夹或提示词数量。Ophel Atlas（Ophel）采用 GPLv3 开源免费协议，无需登录、不设额度上限，在一个本地侧栏里覆盖 34 个 AI 平台。',
      summaryPoints: [
        '零付费墙：无限文件夹、彩色标签、提示词模板、发送队列与多格式导出',
        'GPLv3 开源 + Chrome 商店精选扩展 + 默认 100% 浏览器本地存储',
        `覆盖更广：${BUILTIN_PLATFORM_COUNT} 个内置平台 + ${SITE_PACK_COUNT} 个社区适配包（共 ${TOTAL_SUPPORTED_SITES} 个站点，含 Open WebUI 等自部署界面）`,
      ],
      comparison: {
        heading: '核心维度客观对比',
        lead: '基于各产品公开商店信息与 Ophel 源码事实整理，帮你快速判断哪类工具更适合自己的工作流。',
        disclaimer: '第三方扩展的定价与免费额度可能随时调整，请以各插件在应用商店的实时说明为准。',
        columns: [
          '对比维度',
          'Ophel Atlas（Ophel）',
          '常见 Freemium 整理插件（如 AI Toolbox、Sortbase）',
          '单平台小工具（仅 ChatGPT 或仅 Gemini）',
        ],
        rows: [
          {
            criterion: '价格与免费上限',
            ophel: 'GPLv3 100% 免费开源，文件夹、标签、提示词、导出均无数量上限。',
            freemium: '免费版通常限制文件夹数（如 2–10 个）或提示词条数，超出需订阅 Pro。',
            singleSite: '免费或部分收费，高级导出/同步常需付费解锁。',
          },
          {
            criterion: '源码与隐私',
            ophel: 'GitHub 公开源码，无需注册账号，默认全部存在本地浏览器，零遥测。',
            freemium: '多为闭源扩展；启用云同步通常需登录第三方账号。',
            singleSite: '大多闭源，隐私策略参差不齐。',
          },
          {
            criterion: '支持 AI 平台数量',
            ophel: `${BUILTIN_PLATFORM_COUNT} 个内置平台（ChatGPT、Gemini、Claude、DeepSeek、豆包、Kimi、通义千问等）+ ${SITE_PACK_COUNT} 个适配包（共 ${TOTAL_SUPPORTED_SITES} 个）。`,
            freemium:
              '通常仅支持 1–4 个海外主流平台（如 ChatGPT/Gemini/Claude/Grok），很少覆盖国产与自部署平台。',
            singleSite: '仅支持单个站点，跨平台使用需安装多个互不打通的插件。',
          },
          {
            criterion: '长对话实时大纲',
            ophel:
              '0–6 级展开、仅看提问、星标书签、返回锚点，且支持 Deep Research / Canvas / Artifact / Notebook 多源文档大纲。',
            freemium: '往往缺少完整实时大纲或仅提供简单提问跳转列表。',
            singleSite: '单站点体验较细，但换平台无法复用。',
          },
          {
            criterion: '文件夹结构',
            ophel: '单层平级项目文件夹 + 无限 30 色多标签 + 置顶 + 多账号/工作空间隔离。',
            freemium: '部分支持多级嵌套子文件夹（多位于付费档）。',
            singleSite: '因插件而异，部分单平台插件支持嵌套文件夹。',
          },
          {
            criterion: '跨平台全局搜索',
            ophel: [
              { shortcut: 'ctrl+k' },
              ' 统一搜索当前大纲、跨站已同步对话、提示词与设置，支持组合过滤语法。',
            ],
            freemium: '通常限单平台搜索或依赖付费云端索引。',
            singleSite: '仅限当前站点内搜索。',
          },
          {
            criterion: '多设备同步与备份',
            ophel:
              '支持完整 JSON 导入导出，以及直连自己 WebDAV 服务器的定时自动备份（每设备保留 7 份）。',
            freemium: '提供官方托管云同步（通常绑定付费会员）。',
            singleSite: '本地 JSON 或 Chrome 同步。',
          },
          {
            criterion: '浏览器与安装形态',
            ophel:
              'Chrome（精选扩展）、Edge、Firefox、macOS Safari 实验版与油猴脚本（核心功能全覆盖，运行时差异已在安装指南标明）。',
            freemium: '主要仅覆盖 Chrome / Chromium 商店。',
            singleSite: '主要仅覆盖 Chrome 商店。',
          },
        ],
      },
      fitSection: {
        heading: '怎么选更适合自己',
        chooseOphelTitle: '如果你更看重以下几点，推荐 Ophel Atlas：',
        chooseOphelItems: [
          '日常同时使用 ChatGPT、Gemini、Claude、DeepSeek、豆包或自部署 Open WebUI，想用一套免费开源面板统一管理',
          '不想被「免费限 2 个文件夹 / 10 条提示词」卡脖子，也不愿为本地整理功能按月付费',
          '既需要文件夹与提示词队列，也重度依赖长对话实时大纲、滚动锁定、完成提醒与高清长图导出',
          '重视隐私安全，偏好可审计源码、零账号登录和自有 WebDAV 备份',
        ],
        considerOtherTitle: '以下情况可以考虑其他方案：',
        considerOtherItems: [
          '强依赖 3–4 层深度嵌套子文件夹目录树（Ophel 设计为平级文件夹 + 多彩色标签）',
          '希望开箱即用官方托管云同步，不想自己配置 WebDAV 网盘地址',
          '只重度使用付费版 ChatGPT 原生 Projects 且不希望安装任何浏览器扩展',
        ],
      },
      capabilitiesHeading: '不止免费：把 3–5 个零散插件合成一个克制面板',
      capabilitiesLead:
        '避免在 AI 页面上同时装大纲插件、文件夹插件、提示词插件和导出插件导致的界面打架与卡顿。',
      capabilities: [
        {
          tag: '零付费墙',
          title: 'GPLv3 全功能免费，零付费墙',
          desc: '所有构建形态均无付费分级与功能阉割：各运行环境实际支持的全部能力均按 GPLv3 免费开放（Safari 实验版暂不支持桌面通知与 Gemini 去水印，油猴版不支持浏览器全局快捷键与 AI Studio 预加载优化，详见安装指南对比表），随时一键导出完整 JSON 备份。',
          docHref: '/docs/zh/installation/',
          docLabel: '查看各运行环境能力对比',
        },
        {
          tag: '一站整合',
          title: '大纲、文件夹、提示词与导出统一交互',
          desc: '统一快捷键与 24 套深浅主题，侧栏支持吸边隐藏与自适应宽度，不遮挡原生 AI 对话区。',
          docHref: '/docs/zh/panel-overview/',
          docLabel: '查看面板总览',
        },
        {
          tag: '持续扩展',
          title: '社区适配包 + 自部署界面绑定',
          desc: '在「设置 → 适配中心」一键启用 Perplexity、Notion AI、Manus、知乎直答、Open WebUI、LibreChat 等 18 个社区适配包，或绑定私有自部署地址。',
          docHref: '/docs/zh/enhancements/site-extensions/',
          docLabel: '了解适配中心',
        },
      ],
      stepsHeading: '三步零成本切换到 Ophel Atlas',
      steps: [
        {
          num: '01',
          title: '免费安装扩展或油猴脚本',
          desc: '前往 Chrome、Edge、Firefox 官方商店或 Greasy Fork 安装，无需注册账号。',
        },
        {
          num: '02',
          title: '在本地同步现有历史对话',
          desc: '在 11 个支持历史对话列表的内置平台（如 ChatGPT、Gemini、Claude、DeepSeek、AI Studio、豆包等）中打开「对话」标签点击同步，即可按项目文件夹与彩色标签归类。',
        },
        {
          num: '03',
          title: '配置提示词与可选 WebDAV 备份',
          desc: '导入或新建带变量的提示词模板，需要多设备同步时直连坚果云、Nextcloud 或自建 WebDAV。',
        },
      ],
      faqHeading: '对比常见问题',
      faqs: [
        {
          question: '为什么同类扩展都在收费，Ophel Atlas 却能完全免费开源？',
          answer:
            'Ophel 采用纯本地架构，不中转也不托管用户的聊天记录，没有高昂的云端存储与服务器账单；项目以 GPLv3 开源并通过社区自愿赞助持续维护。',
        },
        {
          question: '装了 Ophel 之后，还需要单独装 ChatGPT 大纲插件和 Gemini 文件夹插件吗？',
          answer:
            '不需要。ChatGPT、Gemini、Claude、DeepSeek、AI Studio 与 Grok 均为 Ophel 内置平台，一套扩展即可同时提供实时大纲、对话文件夹、提示词库、全局搜索与多格式导出。',
        },
        {
          question: '没有账号体系，换电脑怎么同步文件夹和提示词？',
          answer:
            '既可以在「设置 → 数据与权限 → 本地备份」一键导出/导入全量 JSON，也可以配置自己的 WebDAV（如坚果云、Nextcloud、NAS）开启定时自动备份。',
        },
      ],
      relatedHeading: '继续了解',
      relatedLinks: [
        {
          label: 'ChatGPT 大纲与文件夹插件专题',
          desc: '查看 ChatGPT 长对话实时大纲、Team 工作区隔离与 API 无损导出。',
          href: '/zh/chatgpt/',
        },
        {
          label: 'Gemini 文件夹与大纲插件专题',
          desc: '查看 Gemini 无限文件夹、Deep Research / Canvas 多源大纲与去水印。',
          href: '/zh/gemini/',
        },
        {
          label: '下载与全部安装渠道',
          desc: 'Chrome、Edge、Firefox、macOS Safari 实验版、油猴脚本与 GitHub Releases。',
          href: '/zh/download/',
        },
      ],
    },
  },
};
