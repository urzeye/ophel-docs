#!/usr/bin/env node
/**
 * Generate static Open Graph (1200x630) and GitHub Social Preview (1280x640) PNGs
 * using local Fontsource fonts, authentic Ophel UI tokens, and headless Chromium/Edge.
 *
 * Outputs in ophel-docs:
 *   - public/og/home-en-v2.png  (1200x630) + synced to public/og-image.png
 *   - public/og/home-zh-v2.png  (1200x630)
 *   - public/og/docs-en-v2.png  (1200x630) + synced to public/images/og-cover.png
 *   - public/og/docs-zh-v2.png  (1200x630)
 *
 * Optional sibling repo output (auto-detected when ../ophel/docs/media/github exists):
 *   - ../ophel/docs/media/github/social-preview.png (1280x640)
 */

import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';
import sharp from 'sharp';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');
const PUBLIC_DIR = path.join(REPO_ROOT, 'public');
const OG_DIR = path.join(PUBLIC_DIR, 'og');
const OPHEL_GITHUB_MEDIA_DIR = path.resolve(REPO_ROOT, '..', 'ophel', 'docs', 'media', 'github');

fs.mkdirSync(OG_DIR, { recursive: true });

/** Crisp vector OpenAI / ChatGPT monochrome bloom mark (#141417 on light) */
const CHATGPT_SVG = `
<svg viewBox="0 0 24 24" width="19" height="19" fill="currentColor" xmlns="http://www.w3.org/2000/svg" style="display:block;color:#141417;">
  <path d="M22.2819 9.8211a5.9847 5.9847 0 0 0-.5157-4.9108 6.0462 6.0462 0 0 0-6.5098-2.9A6.0651 6.0651 0 0 0 4.9807 4.1818a5.9847 5.9847 0 0 0-3.9977 2.9 6.0462 6.0462 0 0 0 .7427 7.0966 5.98 5.98 0 0 0 .511 4.9107 6.051 6.051 0 0 0 6.5146 2.9001A5.9847 5.9847 0 0 0 13.2599 24a6.0557 6.0557 0 0 0 5.7718-4.2058 5.9894 5.9894 0 0 0 3.9977-2.9001 6.0557 6.0557 0 0 0-.7475-7.0729zm-9.022 12.6081a4.4755 4.4755 0 0 1-2.8764-1.0408l.1419-.0804 4.7783-2.7582a.7948.7948 0 0 0 .3927-.6813v-6.7369l2.02 1.1686a.071.071 0 0 1 .038.052v5.5826a4.504 4.504 0 0 1-4.4945 4.4944zm-9.6607-4.1254a4.4708 4.4708 0 0 1-.5346-3.0137l.142.0852 4.783 2.7582a.7712.7712 0 0 0 .7806 0l5.8428-3.3685v2.3324a.0804.0804 0 0 1-.0332.0615L9.74 19.9502a4.4992 4.4992 0 0 1-6.1408-1.6464zM2.3408 7.8956a4.485 4.485 0 0 1 2.3655-1.9728V11.6a.7664.7664 0 0 0 .3879.6765l5.8144 3.3543-2.0201 1.1685a.0757.0757 0 0 1-.071 0l-4.8303-2.7865A4.504 4.504 0 0 1 2.3408 7.872zm16.5963 3.8558L13.1038 8.364 15.1192 7.2a.0757.0757 0 0 1 .071 0l4.8303 2.7913a4.4944 4.4944 0 0 1-.6765 8.1042v-5.6772a.79.79 0 0 0-.407-.667zm2.0107-3.0231l-.142-.0852-4.7735-2.7818a.7759.7759 0 0 0-.7854 0L9.409 9.2297V6.8974a.0662.0662 0 0 1 .0284-.0615l4.8303-2.7866a4.4992 4.4992 0 0 1 6.6802 4.66zM8.3065 12.863l-2.02-1.1638a.0804.0804 0 0 1-.038-.0567V6.0742a4.4992 4.4992 0 0 1 7.3757-3.4537l-.142.0805L8.704 5.459a.7948.7948 0 0 0-.3927.6813zm1.0976-2.3654l2.602-1.4998 2.6069 1.4998v2.9994l-2.5974 1.4997-2.6067-1.4997Z"/>
</svg>`;

/** Verbatim Ophel SparkleIcon (light aurora gradient #4285f4 -> #34a853) */
const SPARKLE_SVG = `
<svg viewBox="0 0 1024 1024" width="20" height="20" xmlns="http://www.w3.org/2000/svg" style="display:block;flex-shrink:0;overflow:visible;">
  <defs>
    <linearGradient id="ophel-sparkle" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#4285f4" />
      <stop offset="100%" stop-color="#34a853" />
    </linearGradient>
  </defs>
  <g style="fill:url(#ophel-sparkle);stroke:url(#ophel-sparkle);stroke-width:12;stroke-linejoin:round;stroke-linecap:round;">
    <path d="M380.77 475.76c-2.29 0-4.29-1.55-4.85-3.77l-11.9-47.04-47.08-14.51a5.002 5.002 0 0 1-3.52-5.05c0.13-2.29 1.8-4.2 4.05-4.64l46.76-8.95 11.53-46.79c0.55-2.23 2.55-3.8 4.85-3.8h0.01c2.3 0 4.3 1.56 4.85 3.79l11.67 46.8 46.77 8.95c2.26 0.43 3.93 2.34 4.05 4.64a4.994 4.994 0 0 1-3.52 5.05l-47.07 14.5-11.76 47.03a4.986 4.986 0 0 1-4.84 3.79z m-41.69-68.96l30.57 9.42a5 5 0 0 1 3.38 3.55l7.71 30.49 7.62-30.47a5.01 5.01 0 0 1 3.38-3.57l30.57-9.42-30.18-5.77a5.006 5.006 0 0 1-3.91-3.7L380.66 367l-7.47 30.32c-0.47 1.9-2 3.35-3.92 3.71l-30.19 5.77zM513.43 939.45h-0.04c-8-0.02-14.96-5.46-16.93-13.21L415.8 607.36l-319.06-98.3a17.495 17.495 0 0 1-12.32-17.7c0.45-8.03 6.32-14.72 14.22-16.22l191.92-36.28c9.5-1.8 18.65 4.45 20.45 13.95s-4.45 18.65-13.94 20.45l-122.51 23.16 260.96 80.4c5.84 1.8 10.31 6.51 11.81 12.43l66.26 261.97 46.87-181.85c2.41-9.36 11.95-14.99 21.31-12.58s14.99 11.95 12.58 21.31l-63.97 248.22c-2 7.73-8.97 13.13-16.95 13.13zM826.61 540.39c-7.44 0-14.35-4.79-16.69-12.27-2.89-9.22 2.24-19.04 11.46-21.94l31.03-9.73-261.1-49.94a17.496 17.496 0 0 1-13.69-12.96l-65.07-260.98-47.06 190.3c-2.32 9.38-11.8 15.11-21.19 12.79-9.38-2.32-15.11-11.81-12.79-21.19l63.97-258.72a17.497 17.497 0 0 1 16.97-13.3h0.02c8.03 0 15.04 5.47 16.98 13.27l79.41 318.52 318.43 60.91a17.5 17.5 0 0 1 14.18 16.18c0.46 8.01-4.58 15.3-12.23 17.7l-97.39 30.55c-1.74 0.55-3.5 0.81-5.24 0.81zM842.91 908.24c-2.29 0-4.29-1.55-4.85-3.77l-11.9-47.04-47.08-14.51a5.002 5.002 0 0 1-3.52-5.05c0.13-2.29 1.8-4.21 4.05-4.64l46.76-8.95 11.53-46.79c0.55-2.23 2.55-3.8 4.85-3.8h0.01c2.3 0 4.3 1.56 4.85 3.79l11.67 46.8 46.77 8.95c2.26 0.43 3.93 2.34 4.05 4.64a4.994 4.994 0 0 1-3.52 5.05l-47.07 14.5-11.76 47.03a4.975 4.975 0 0 1-4.84 3.79z m-41.68-68.96l30.57 9.42a5 5 0 0 1 3.38 3.55l7.71 30.49 7.62-30.47a5.01 5.01 0 0 1 3.38-3.57l30.57-9.42-30.18-5.77a5.006 5.006 0 0 1-3.91-3.7l-7.56-30.33-7.47 30.32c-0.47 1.9-2 3.35-3.92 3.71l-30.19 5.77zM874.6 220.76c-1.85 0-3.73-0.3-5.58-0.93l-67.48-23.04c-4.37-1.49-7.9-4.6-9.94-8.76-2.04-4.16-2.34-8.85-0.85-13.22l23.05-67.47c3.09-9.03 12.95-13.87 21.98-10.79l67.48 23.04c4.37 1.49 7.9 4.6 9.94 8.76 2.04 4.16 2.34 8.85 0.85 13.22L891 209.04c-2.45 7.19-9.2 11.72-16.4 11.72z m-64.06-42.03l62.4 21.31 21.31-62.39-62.4-21.31-21.31 62.39zM147.92 229.91a9.91 9.91 0 0 1-3.34-0.58 9.982 9.982 0 0 1-6.49-7.61l-17.36-93.88c-0.65-3.51 0.62-7.11 3.34-9.43 2.72-2.32 6.47-3.01 9.83-1.82l89.99 31.91a9.982 9.982 0 0 1 6.49 7.61c0.65 3.51-0.62 7.11-3.34 9.43l-72.63 61.97a9.951 9.951 0 0 1-6.49 2.4z m-4.38-88.67l11.06 59.82 46.28-39.49-57.34-20.33zM170.16 908.56c-29.21 0-52.97-23.76-52.97-52.96s23.76-52.96 52.97-52.96 52.97 23.76 52.97 52.96-23.76 52.96-52.97 52.96z m0-85.92c-18.18 0-32.97 14.79-32.97 32.96 0 18.18 14.79 32.96 32.97 32.96s32.97-14.79 32.97-32.96c0-18.18-14.79-32.96-32.97-32.96z" />
    <path d="M720.52 570.25c-4.83 0-9.57-2.33-12.46-6.63-4.62-6.88-2.79-16.2 4.08-20.82 59.91-40.27 107.08-81.41 136.42-118.97 27-34.56 36.95-64.05 28.02-83.02-9.9-21.04-43.7-32.21-95.17-31.46-55 0.81-127.81 15.68-205.01 41.87-7.84 2.66-16.36-1.54-19.02-9.38-2.66-7.84 1.54-16.36 9.38-19.02 81.25-27.57 155.32-42.6 214.21-43.46 81.98-1.2 112 25.81 122.76 48.69 9.9 21.04 12.46 57.94-31.53 114.26-31.26 40.03-80.82 83.39-143.33 125.4a15.005 15.005 0 0 1-8.35 2.54zM206.58 758.85c-19.37 0-36.69-1.63-51.82-4.9-32.77-7.08-54.56-21.65-64.74-43.3-12.12-25.77-6.13-57.5 17.79-94.3 20.83-32.03 55.73-67.88 100.95-103.69 6.49-5.14 15.93-4.05 21.07 2.45 5.14 6.49 4.05 15.93-2.45 21.07-42.7 33.81-75.35 67.19-94.42 96.53-12.3 18.91-25.02 45.57-15.8 65.17 12.64 26.87 65.89 37.07 142.46 27.28 84.33-10.77 188.04-43.64 292.05-92.54 9.16-4.31 18.36-8.76 27.37-13.24 7.42-3.69 16.42-0.67 20.11 6.74 3.69 7.42 0.67 16.42-6.74 20.11-9.2 4.58-18.61 9.14-27.97 13.54-106.76 50.2-213.66 83.99-301.01 95.15-20.52 2.62-39.51 3.93-56.85 3.93z" />
    <path d="M598.89 616.45a16.71 16.71 0 1 0 33.42 0 16.71 16.71 0 1 0-33.42 0Z" />
    <path d="M664.77 608.33h-18.14c-4.2 0-7.64-3.44-7.64-7.64v-18.14c0-4.2 3.44-7.64 7.64-7.64h18.14c4.2 0 7.64 3.44 7.64 7.64v18.14c0 4.2-3.44 7.64-7.64 7.64zM690.73 554.4l-12.28 21.27c-0.98 1.7 0.25 3.83 2.21 3.83h24.57c1.97 0 3.2-2.13 2.21-3.83l-12.28-21.27c-0.99-1.7-3.45-1.7-4.43 0z" />
  </g>
</svg>`;

const DEEPSEEK_THINK_SVG = `
<svg width="11" height="11" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
  <path d="M8.00192 6.64454C8.75026 6.64454 9.35732 7.25169 9.35739 8.00001C9.35739 8.74838 8.7503 9.35548 8.00192 9.35548C7.25367 9.35533 6.64743 8.74829 6.64743 8.00001C6.6475 7.25178 7.25371 6.64468 8.00192 6.64454Z" fill="currentColor"/>
  <path fill-rule="evenodd" clip-rule="evenodd" d="M9.97165 1.29981C11.5853 0.718916 13.271 0.642197 14.3144 1.68555C15.3577 2.72902 15.2811 4.41466 14.7002 6.02833C14.4707 6.66561 14.1504 7.32937 13.75 8.00001C14.1504 8.67062 14.4707 9.33444 14.7002 9.97169C15.2811 11.5854 15.3578 13.271 14.3144 14.3145C13.271 15.3579 11.5854 15.2811 9.97165 14.7002C9.3344 14.4708 8.67059 14.1505 7.99997 13.75C7.32933 14.1505 6.66558 14.4708 6.02829 14.7002C4.41461 15.2811 2.72899 15.3578 1.68552 14.3145C0.642155 13.271 0.71887 11.5854 1.29977 9.97169C1.52915 9.33454 1.84865 8.67049 2.24899 8.00001C1.84866 7.32953 1.52915 6.66544 1.29977 6.02833C0.718852 4.41459 0.64207 2.729 1.68552 1.68555C2.72897 0.642112 4.41456 0.718887 6.02829 1.29981C6.66541 1.52918 7.32949 1.8487 7.99997 2.24903C8.67045 1.84869 9.33451 1.52919 9.97165 1.29981ZM7.99899 3.792C7.23179 4.31419 6.45306 4.95512 5.70407 5.70411C4.95509 6.45309 4.31415 7.23184 3.79196 7.99903C4.3143 8.76666 4.95471 9.54653 5.70407 10.2959C6.45309 11.0449 7.23271 11.6848 7.99997 12.207C8.76725 11.6848 9.54683 11.0449 10.2959 10.2959C11.0449 9.54686 11.6848 8.76729 12.207 8.00001C11.6848 7.23275 11.0449 6.45312 10.2959 5.70411C9.5465 4.95475 8.76662 4.31434 7.99899 3.792Z" fill="currentColor"/>
</svg>`;

const PLATFORM_TILES = {
  en: [
    { id: 'chatgpt', svg: CHATGPT_SVG },
    { id: 'gemini', src: '/public/icons/gemini.png' },
    { id: 'claude', src: '/public/icons/claude.svg' },
    { id: 'aistudio', src: '/public/icons/aistudio.png' },
    { id: 'notebook', src: '/public/icons/notebook.png' },
    { id: 'deepseek', src: '/public/icons/deepseek.svg' },
    { id: 'grok', src: '/public/icons/grok.png' },
  ],
  zh: [
    { id: 'chatgpt', svg: CHATGPT_SVG },
    { id: 'gemini', src: '/public/icons/gemini.png' },
    { id: 'claude', src: '/public/icons/claude.svg' },
    { id: 'aistudio', src: '/public/icons/aistudio.png' },
    { id: 'deepseek', src: '/public/icons/deepseek.svg' },
    { id: 'doubao', src: '/public/icons/doubao.png' },
    { id: 'kimi', src: '/public/icons/kimi.png' },
    { id: 'qianwen', src: '/public/icons/qianwen.png' },
  ],
};

const HOME_COPY = {
  en: {
    domain: 'ophel.app',
    githubDomain: 'github.com/urzeye/ophel',
    githubTag: 'GPLv3 · Open Source',
    h1Line1: 'Long AI chats,',
    h1Line2: 'finally readable.',
    sub: 'Real-time outlines, chat folders & prompts — right beside every AI chat.',
    githubSub:
      'Local-first browser extension & userscript for live outlines, folders, prompts & global search.',
    moreSites: '30+ sites',
    channels: 'Chrome · Edge · Firefox · Safari · Userscript · Local-first',
    tabs: { outline: 'Outline', chats: 'Chats', prompts: 'Prompts' },
    searchPlaceholder: 'Filter headings…',
    assistant: 'DeepSeek',
    deepThink: 'DeepThink',
    thoughtLabel: 'Thought for 5 seconds',
    turns: '6 turns',
    chatPrompt: 'Design a multi-region, multi-tenant knowledge engine with RPO = 0.',
    chatHeading: 'Multi-Tenant Data Isolation',
    chatBody:
      'Enforce PostgreSQL RLS for standard tenants and promote enterprise accounts to dedicated shards.',
    chatBullets: [
      'Zero-downtime shard promotion in under 30s',
      'Full trace_id audit log across every region',
    ],
    composerPlaceholder: 'Message DeepSeek…',
    codeTitle: 'sql',
    codeLines: [
      '<span class="kw">CREATE POLICY</span> <span class="fn">tenant_iso</span>',
      '  <span class="kw">ON</span> <span class="key">documents</span> <span class="kw">USING</span> (',
      '    <span class="key">tenant_id</span> = <span class="fn">current_tenant</span>()',
      '  );',
    ],
    outline: [
      { type: 'q', turn: 1, text: 'Design a multi-region, multi-tenant engine…' },
      { type: 'h', level: 1, emoji: '🎯', text: 'Core Architecture & SLOs' },
      { type: 'h', level: 2, emoji: '⚡', text: 'Global Multi-Active Latency', star: true },
      {
        type: 'h',
        level: 1,
        emoji: '🔐',
        text: 'Multi-Tenant Data Isolation',
        star: true,
        active: true,
      },
      { type: 'h', level: 2, emoji: '🛡️', text: 'Row-Level Security Policies' },
      { type: 'h', level: 3, emoji: '🚀', text: 'Dedicated Enterprise Shards' },
      { type: 'q', turn: 2, text: 'Add multi-AZ split-brain failover runbook…' },
      { type: 'h', level: 1, emoji: '🧭', text: 'Multi-AZ Failover & Runbook', star: true },
      { type: 'h', level: 2, emoji: '📋', text: 'Split-Brain & Lease Switchover' },
    ],
    footer: { top: 'Top', bottom: 'Bottom' },
  },
  zh: {
    domain: 'ophel.app',
    githubDomain: 'github.com/urzeye/ophel',
    githubTag: 'GPLv3 · 开源免费',
    h1Line1: '长 AI 对话，',
    h1Line2: '一眼看清',
    sub: '实时大纲、对话文件夹与提示词库，<br />直接长在你的 AI 对话窗旁边。',
    githubSub: '本地优先的浏览器扩展与油猴脚本，<br />提供实时大纲、文件夹归档、提示词与全局秒搜。',
    moreSites: '30+ 站点',
    channels: 'Chrome · Edge · Firefox · Safari · 油猴脚本 · 本地优先',
    tabs: { outline: '大纲', chats: '对话', prompts: '提示词' },
    searchPlaceholder: '筛选当前大纲…',
    assistant: 'DeepSeek',
    deepThink: '深度思考',
    thoughtLabel: '已深度思考（用时 5 秒）',
    turns: '6 轮对话',
    chatPrompt: '从 0 到 1 设计全球多活、多租户实时知识引擎，要求 RPO = 0。',
    chatHeading: '多租户数据隔离方案',
    chatBody: '常规租户通过 PostgreSQL RLS 行级策略隔离，大客户支持零停机平滑升级独立分片。',
    chatBullets: ['独立分片 30 秒内零停机平滑切流', '审计日志全链路透传 trace_id'],
    composerPlaceholder: '给 DeepSeek 发送消息…',
    codeTitle: 'sql',
    codeLines: [
      '<span class="kw">CREATE POLICY</span> <span class="fn">tenant_iso</span>',
      '  <span class="kw">ON</span> <span class="key">documents</span> <span class="kw">USING</span> (',
      '    <span class="key">tenant_id</span> = <span class="fn">current_tenant</span>()',
      '  );',
    ],
    outline: [
      { type: 'q', turn: 1, text: '设计全球多活多租户知识引擎，RPO = 0…' },
      { type: 'h', level: 1, emoji: '🎯', text: '核心架构目标与约束' },
      { type: 'h', level: 2, emoji: '⚡', text: '全球低延迟与多活 SLO', star: true },
      { type: 'h', level: 1, emoji: '🔐', text: '多租户数据隔离方案', star: true, active: true },
      { type: 'h', level: 2, emoji: '🛡️', text: '行级策略与租户上下文注入' },
      { type: 'h', level: 3, emoji: '🚀', text: '大客户独立集群与路由表' },
      { type: 'q', turn: 2, text: '补充跨可用区脑裂防护与灰度演练清单…' },
      { type: 'h', level: 1, emoji: '🧭', text: '跨可用区容灾与自动降级', star: true },
      { type: 'h', level: 2, emoji: '📋', text: '脑裂防护与租约切换手册' },
    ],
    footer: { top: '顶部', bottom: '底部' },
  },
};

const DOCS_COPY = {
  en: {
    badge: 'Docs',
    h1Line1: 'Ophel',
    h1Line2: 'Documentation.',
    sub: 'Guides for real-time outlines, chat folders, Site Packs, keyboard shortcuts & local-first privacy.',
    chips: ['Quick Start', 'Outline & Chats', 'Site Packs', 'WebDAV Sync'],
    footerLine: 'ophel.app/docs · Bilingual EN & 中文 · Open Source',
    url: 'ophel.app/docs/features/outline',
    searchHint: 'Search docs…',
    sidebar: [
      {
        group: 'GETTING STARTED',
        items: [
          { label: 'Overview', active: false },
          { label: 'Installation', active: false },
          { label: 'Panel Overview', active: false },
        ],
      },
      {
        group: 'FEATURES',
        items: [
          { label: 'Outline', active: true },
          { label: 'Chats & Folders', active: false },
          { label: 'Prompts & Queue', active: false },
          { label: 'Global Search', active: false },
        ],
      },
      {
        group: 'ENHANCEMENTS',
        items: [
          { label: 'Site Packs', active: false },
          { label: 'Reading & Zen', active: false },
          { label: 'Data & Privacy', active: false },
        ],
      },
    ],
    breadcrumb: 'Docs / Features / Outline',
    articleTitle: 'Outline Navigation',
    articleLead:
      'Build a live table of contents for every user prompt and AI heading, filter by H1–H6 depth, and jump back with anchors.',
    shortcutsTitle: 'Essential shortcuts',
    shortcuts: [
      { keys: ['Ctrl/⌘', 'K'], label: 'Global Search across sites' },
      { keys: ['Alt', 'O'], label: 'Toggle Ophel side panel' },
      { keys: ['Alt', 'Z'], label: 'Return to last reading anchor' },
    ],
    tipTitle: 'Tip',
    tipBody:
      'Drag the 0–6 depth slider to view user questions only (Level 0) or expand full H1–H6 sections.',
    prevDoc: { dir: 'Previous', title: 'Panel Overview' },
    nextDoc: { dir: 'Next', title: 'Chats & Folders' },
    langPill: '中文',
    tocHeading: 'On this page',
    tocItems: [
      { label: 'Depth slider', active: true },
      { label: 'User queries', active: false },
      { label: 'Starred focus', active: false },
      { label: 'Return anchor', active: false },
      { label: 'Shortcuts', active: false },
    ],
  },
  zh: {
    badge: '官方文档',
    h1Line1: 'Ophel',
    h1Line2: '官方文档',
    sub: '安装指南、实时大纲、站点适配包、<br />快捷键位与本地优先隐私说明。',
    chips: ['快速开始', '大纲与对话', '适配中心', 'WebDAV 同步'],
    footerLine: 'ophel.app/docs/zh · 中英双语同步 · 开源免费',
    url: 'ophel.app/docs/zh/features/outline',
    searchHint: '搜索文档…',
    sidebar: [
      {
        group: '快速开始',
        items: [
          { label: '产品简介', active: false },
          { label: '安装指南', active: false },
          { label: '面板总览', active: false },
        ],
      },
      {
        group: '核心功能',
        items: [
          { label: '实时大纲', active: true },
          { label: '对话与文件夹', active: false },
          { label: '提示词与队列', active: false },
          { label: '全局搜索', active: false },
        ],
      },
      {
        group: '扩展与数据',
        items: [
          { label: '适配中心', active: false },
          { label: '阅读与禅模式', active: false },
          { label: '数据与隐私', active: false },
        ],
      },
    ],
    breadcrumb: '文档 / 核心功能 / 实时大纲',
    articleTitle: '实时大纲导航',
    articleLead: '自动提取每轮用户提问与 AI 回复的 H1–H6 标题树，支持分级筛选、星标聚焦与锚点回溯。',
    shortcutsTitle: '常用快捷键',
    shortcuts: [
      { keys: ['Ctrl/⌘', 'K'], label: '唤起跨平台全局搜索' },
      { keys: ['Alt', 'O'], label: '展开或收起 Ophel 面板' },
      { keys: ['Alt', 'Z'], label: '一键返回上次阅读锚点' },
    ],
    tipTitle: '提示',
    tipBody: '拖动 0–6 级深度滑块，可在「仅看用户提问（0 级）」与完整 H1–H6 目录树之间自由切换。',
    prevDoc: { dir: '上一篇', title: '面板总览' },
    nextDoc: { dir: '下一篇', title: '对话与文件夹' },
    langPill: 'EN',
    tocHeading: '本页目录',
    tocItems: [
      { label: '深度滑块', active: true },
      { label: '用户提问节点', active: false },
      { label: '星标聚焦', active: false },
      { label: '返回锚点', active: false },
      { label: '快捷键位', active: false },
    ],
  },
};

function sharedBaseStyles({ width, height, padX, padY, gap, leftWidth }) {
  return `
  @font-face {
    font-family: 'Inter Variable';
    src: url('/fonts/inter-latin.woff2') format('woff2-variations');
    font-weight: 100 900;
    font-style: normal;
    font-display: block;
  }
  @font-face {
    font-family: 'Inter Variable';
    src: url('/fonts/inter-latin-ext.woff2') format('woff2-variations');
    font-weight: 100 900;
    font-style: normal;
    font-display: block;
  }
  @font-face {
    font-family: 'JetBrains Mono Variable';
    src: url('/fonts/jetbrains-mono-latin.woff2') format('woff2-variations');
    font-weight: 100 800;
    font-style: normal;
    font-display: block;
  }

  * { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --font-sans: 'Inter Variable', 'PingFang SC', 'Microsoft YaHei UI', 'Segoe UI', system-ui, sans-serif;
    --font-mono: 'JetBrains Mono Variable', ui-monospace, Consolas, monospace;

    --canvas-bg: linear-gradient(135deg, #ffffff 0%, #fcfcfd 56%, #f4f5f7 100%);
    --grid-line: rgba(24, 24, 27, 0.042);
    --warm-glow: rgba(242, 88, 27, 0.052);
    --title: #141417;
    --ink: #27272a;
    --muted: #52525b;
    --faint: #6c6c77;
    --line: rgba(24, 24, 27, 0.085);
    --line-strong: rgba(24, 24, 27, 0.14);
    --tile-bg: #ffffff;
    --chip-bg: #f4f4f6;
    --accent: #f2581b;
    --accent-text: #c2410c;
    --accent-tint: rgba(242, 88, 27, 0.085);
    --accent-border: rgba(242, 88, 27, 0.24);

    --gh-tray-bg: #f3f4f6;
    --gh-bg: #ffffff;
    --gh-bg-secondary: #f9fafb;
    --gh-bg-tertiary: #f3f4f6;
    --gh-text: #1f2937;
    --gh-text-secondary: #6b7280;
    --gh-text-tertiary: #8d94a1;
    --gh-border: #e5e7eb;
    --gh-primary: #4285f4;
    --gh-primary-text: #1a73e8;
    --gh-primary-soft: rgba(66, 133, 244, 0.11);
    --gh-primary-border: rgba(66, 133, 244, 0.24);
    --gh-header-bg: linear-gradient(135deg, #eef4ff 0%, #edf9f2 100%);
    --gh-tab-rail-bg: #f9fafb;
    --gh-user-query-bg: rgba(66, 133, 244, 0.08);
    --gh-outline-sync-bg: rgba(16, 185, 129, 0.12);
    --gh-outline-sync-border: #10b981;
    --gh-slider-dot-bg: #d1d5db;
    --gh-badge-bg: #ffffff;
    --gh-badge-text: #4b5563;
    --gh-badge-border: #d1d5db;
    --gh-chat-bubble-bg: #eff6ff;
    --gh-code-bg: #fafbfc;
    --gh-code-header: #f4f5f7;
    --syn-kw: #8250df;
    --syn-key: #0550ae;
    --syn-fn: #6639ba;

    --window-shadow:
      0 0 0 1px rgba(24, 24, 27, 0.09),
      0 26px 56px -22px rgba(24, 24, 27, 0.18),
      0 8px 20px -10px rgba(24, 24, 27, 0.08);
  }

  html, body {
    width: ${width}px;
    height: ${height}px;
    overflow: hidden;
    font-family: var(--font-sans);
    background: var(--canvas-bg);
    color: var(--title);
    -webkit-font-smoothing: antialiased;
    font-feature-settings: 'cv02', 'cv03', 'cv04', 'cv11';
  }

  .card {
    position: relative;
    width: ${width}px;
    height: ${height}px;
    padding: ${padY}px ${padX}px;
    display: flex;
    align-items: stretch;
    gap: ${gap}px;
    overflow: hidden;
  }

  .grid-backdrop {
    position: absolute;
    inset: 0;
    background-image:
      linear-gradient(to right, var(--grid-line) 1px, transparent 1px),
      linear-gradient(to bottom, var(--grid-line) 1px, transparent 1px);
    background-size: 28px 28px;
    -webkit-mask-image: radial-gradient(ellipse 68% 84% at 76% 52%, #000 30%, transparent 82%);
    mask-image: radial-gradient(ellipse 68% 84% at 76% 52%, #000 30%, transparent 82%);
    pointer-events: none;
  }

  .warm-bloom {
    position: absolute;
    inset: 0;
    background: radial-gradient(560px 380px at 84% 92%, var(--warm-glow), transparent 72%);
    pointer-events: none;
  }

  .left {
    position: relative;
    z-index: 2;
    width: ${leftWidth}px;
    flex: none;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    padding: 4px 0;
  }

  .brand-row {
    display: flex;
    align-items: center;
    gap: 11px;
  }
  .brand-logo {
    width: 36px;
    height: 36px;
    border-radius: 9px;
    display: block;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.12);
  }
  .brand-name {
    font-size: 23px;
    font-weight: 660;
    letter-spacing: -0.028em;
    color: var(--title);
  }
  .brand-sep {
    width: 1px;
    height: 15px;
    background: var(--line-strong);
    margin: 0 2px;
  }
  .brand-meta {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    font-family: var(--font-mono);
    font-size: 13.5px;
    font-weight: 500;
    color: var(--muted);
    letter-spacing: -0.01em;
  }
  .flame-dot {
    width: 7px;
    height: 7px;
    border-radius: 999px;
    background: var(--accent);
    box-shadow: 0 0 0 3px var(--accent-tint);
    flex: none;
  }
  .accent-tag {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    height: 25px;
    padding: 0 9px;
    border-radius: 6px;
    background: var(--accent-tint);
    border: 1px solid var(--accent-border);
    font-family: var(--font-mono);
    font-size: 12px;
    font-weight: 560;
    color: var(--accent-text);
  }
  .headline-accent-dot {
    color: var(--accent);
  }

  .stage {
    position: relative;
    z-index: 2;
    flex: 1;
    min-width: 0;
    border-radius: 14px;
    background: var(--gh-tray-bg);
    box-shadow: var(--window-shadow);
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }

  .win-bar {
    height: 34px;
    flex: none;
    padding: 0 12px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    background: var(--gh-tray-bg);
  }
  .traffic-lights {
    display: flex;
    align-items: center;
    gap: 6px;
  }
  .tl {
    width: 9.5px;
    height: 9.5px;
    border-radius: 999px;
    box-shadow: inset 0 0 0 0.5px rgba(0, 0, 0, 0.14);
  }
  .tl-r { background: #ff5f56; }
  .tl-y { background: #ffbd2e; }
  .tl-g { background: #27c93f; }

  .url-pill {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    height: 22px;
    padding: 0 11px;
    border-radius: 6px;
    background: var(--gh-bg);
    border: 1px solid var(--gh-border);
    font-family: var(--font-mono);
    font-size: 11px;
    color: var(--gh-text-secondary);
  }
  .win-right-meta {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-family: var(--font-mono);
    font-size: 10.5px;
    color: var(--gh-text-tertiary);
  }
  .kbd-chip {
    display: inline-flex;
    align-items: center;
    height: 19px;
    padding: 0 6px;
    border-radius: 5px;
    background: var(--gh-bg);
    border: 1px solid var(--gh-border);
    color: var(--gh-text-secondary);
    font-family: var(--font-mono);
    font-size: 10px;
    font-weight: 600;
  }
`;
}

function renderHomeCardHtml({ locale, kind, width, height }) {
  const c = HOME_COPY[locale];
  const isZh = locale === 'zh';
  const isGitHub = kind === 'github';
  const platforms = PLATFORM_TILES[locale];

  const padX = isGitHub ? 56 : 50;
  const padY = isGitHub ? 48 : 44;
  const leftWidth = isGitHub ? 492 : 468;
  const gap = isGitHub ? 36 : 32;
  const panelWidth = isGitHub ? 336 : 320;
  const tileSize = isZh ? 32 : isGitHub ? 34 : 33;
  const tileGap = isZh ? 6 : 7;

  const outlineRowsHtml = c.outline
    .map((item) => {
      if (item.type === 'q') {
        return `
          <div class="ol-row ol-q">
            <span class="ol-bar ol-bar-q"></span>
            <span class="q-badge">
              <span class="q-emoji">💬</span>
              <span class="q-num">${item.turn}</span>
            </span>
            <span class="ol-text ol-text-q">${item.text}</span>
          </div>`;
      }
      const indent = item.level === 1 ? 10 : item.level === 2 ? 22 : 34;
      const cls = item.active ? 'ol-row ol-active' : 'ol-row';
      return `
        <div class="${cls}" style="padding-left:${indent}px;">
          ${item.active ? '<span class="ol-bar ol-bar-active"></span>' : ''}
          <span class="ol-chevron">${item.level <= 2 ? '▾' : ''}</span>
          <span class="ol-emoji">${item.emoji}</span>
          <span class="ol-text ${item.active ? 'ol-text-active' : ''}">${item.text}</span>
          ${item.star ? '<span class="ol-star">★</span>' : ''}
        </div>`;
    })
    .join('\n');

  const sliderDotsHtml = [0, 1, 2, 3, 4, 5, 6]
    .map((lvl) => `<span class="sl-dot ${lvl <= 4 ? 'sl-dot-on' : ''}"></span>`)
    .join('');

  const platformIconsHtml = platforms
    .map((p) => {
      const inner = p.svg ? p.svg : `<img src="${p.src}" alt="" class="pf-img" />`;
      return `<span class="pf-tile">${inner}</span>`;
    })
    .join('');

  return `<!doctype html>
<html lang="${isZh ? 'zh-CN' : 'en'}">
<head>
<meta charset="utf-8" />
<style>
  ${sharedBaseStyles({ width, height, padX, padY, gap, leftWidth })}

  .hero-copy {
    display: flex;
    flex-direction: column;
    gap: ${isZh ? '18px' : '16px'};
    margin-top: -6px;
  }
  .headline {
    font-size: ${isZh ? '54px' : isGitHub ? '54px' : '51px'};
    font-weight: ${isZh ? '700' : '620'};
    line-height: ${isZh ? '1.16' : '1.05'};
    letter-spacing: ${isZh ? '-0.022em' : '-0.038em'};
    color: var(--title);
  }
  .subtitle {
    font-size: ${isZh ? '18px' : '18.5px'};
    font-weight: 420;
    line-height: ${isZh ? '1.62' : '1.52'};
    color: var(--muted);
    max-width: ${isGitHub ? '468px' : '440px'};
  }

  .bottom-meta {
    display: flex;
    flex-direction: column;
    gap: 13px;
  }
  .platform-row {
    display: flex;
    align-items: center;
    gap: ${tileGap}px;
  }
  .pf-tile {
    width: ${tileSize}px;
    height: ${tileSize}px;
    border-radius: 9px;
    background: var(--tile-bg);
    border: 1px solid var(--line-strong);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.04);
    flex: none;
  }
  .pf-img {
    width: 19px;
    height: 19px;
    object-fit: contain;
    display: block;
    border-radius: 4px;
  }
  .pf-more {
    height: ${tileSize}px;
    padding: 0 10px;
    border-radius: 9px;
    background: var(--chip-bg);
    border: 1px solid var(--line-strong);
    display: inline-flex;
    align-items: center;
    font-family: ${isZh ? 'var(--font-sans)' : 'var(--font-mono)'};
    font-size: 12.5px;
    font-weight: 620;
    color: var(--title);
    letter-spacing: -0.01em;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }
  .channels-line {
    font-family: ${isZh ? 'var(--font-sans)' : 'var(--font-mono)'};
    font-size: 12.5px;
    font-weight: 480;
    color: var(--faint);
    letter-spacing: ${isZh ? '0.005em' : '-0.01em'};
  }

  .win-body {
    flex: 1;
    min-height: 0;
    display: flex;
    gap: 6px;
    padding: 0 6px 6px 6px;
  }
  .chat-pane {
    flex: 1;
    min-width: 0;
    border-radius: 9px;
    background: var(--gh-bg);
    border: 1px solid var(--gh-border);
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }
  .chat-head {
    height: 34px;
    flex: none;
    padding: 0 11px;
    border-bottom: 1px solid var(--gh-border);
    display: flex;
    align-items: center;
    gap: 6px;
  }
  .chat-host-icon { width: 15px; height: 15px; }
  .chat-host-name { font-size: 11.5px; font-weight: 620; color: var(--gh-text); }
  .think-pill {
    display: inline-flex;
    align-items: center;
    gap: 3px;
    padding: 2px 6px;
    border-radius: 999px;
    background: var(--gh-primary-soft);
    color: var(--gh-primary-text);
    font-size: 9.5px;
    font-weight: 560;
  }
  .chat-content {
    flex: 1;
    padding: 11px 12px 6px 12px;
    display: flex;
    flex-direction: column;
    gap: 9px;
    overflow: hidden;
  }
  .user-bubble {
    align-self: flex-end;
    max-width: 92%;
    padding: 7.5px 10px;
    border-radius: 11px 11px 3px 11px;
    background: var(--gh-chat-bubble-bg);
    color: var(--gh-text);
    font-size: 10.8px;
    line-height: 1.46;
  }
  .thought-row {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    font-size: 10.5px;
    color: var(--gh-text-secondary);
    padding-left: 2px;
  }
  .thought-row svg { color: var(--gh-primary-text); }
  .chat-sec {
    position: relative;
    padding: 8.5px 10px 9px 11px;
    border-radius: 8px;
    background: var(--gh-outline-sync-bg);
    border: 1px solid rgba(16, 185, 129, 0.26);
  }
  .chat-sec-bar {
    position: absolute;
    left: 0;
    top: 7px;
    bottom: 7px;
    width: 3px;
    border-radius: 0 3px 3px 0;
    background: var(--gh-outline-sync-border);
  }
  .chat-sec-h {
    font-size: 12px;
    font-weight: 660;
    color: var(--gh-text);
    display: flex;
    align-items: center;
    gap: 5px;
    margin-bottom: 4px;
  }
  .chat-sec-p { font-size: 10.5px; line-height: 1.5; color: var(--gh-text-secondary); }
  .code-box {
    border-radius: 8px;
    border: 1px solid var(--gh-border);
    background: var(--gh-code-bg);
    overflow: hidden;
  }
  .code-top {
    height: 22px;
    padding: 0 9px;
    background: var(--gh-code-header);
    border-bottom: 1px solid var(--gh-border);
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-family: var(--font-mono);
    font-size: 9.5px;
    color: var(--gh-text-tertiary);
  }
  .code-body {
    padding: 8px 9px;
    font-family: var(--font-mono);
    font-size: 9.8px;
    line-height: 1.56;
    color: var(--gh-text);
    white-space: pre;
  }
  .kw { color: var(--syn-kw); font-weight: 560; }
  .key { color: var(--syn-key); }
  .fn { color: var(--syn-fn); }
  .chat-bullets {
    list-style: none;
    display: flex;
    flex-direction: column;
    gap: 4.5px;
    padding: 1px 2px 0 2px;
  }
  .chat-bullets li {
    display: flex;
    align-items: flex-start;
    gap: 6px;
    font-size: 10.2px;
    line-height: 1.42;
    color: var(--gh-text-secondary);
  }
  .chat-bullets .b-dot {
    width: 4px;
    height: 4px;
    border-radius: 99px;
    background: var(--gh-text-tertiary);
    margin-top: 5.5px;
    flex: none;
  }
  .chat-actions-row {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 2px 2px 0 2px;
    color: var(--gh-text-tertiary);
    opacity: 0.78;
  }
  .chat-composer {
    margin: auto 10px 10px 10px;
    height: 30px;
    border-radius: 10px;
    border: 1px solid var(--gh-border);
    background: var(--gh-bg-secondary);
    padding: 0 8px 0 10px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 10px;
    color: var(--gh-text-tertiary);
  }
  .send-dot {
    width: 18px;
    height: 18px;
    border-radius: 999px;
    background: var(--gh-primary);
    color: #fff;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-size: 10px;
    font-weight: 700;
  }

  .ophel-panel {
    width: ${panelWidth}px;
    flex: none;
    border-radius: 9px;
    background: var(--gh-bg);
    border: 1px solid var(--gh-border);
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }
  .panel-header {
    height: 40px;
    flex: none;
    padding: 0 12px;
    border-bottom: 1px solid var(--gh-border);
    background: var(--gh-header-bg);
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  .panel-brand { display: flex; align-items: center; gap: 6px; }
  .panel-title { font-size: 14px; font-weight: 660; letter-spacing: -0.015em; color: var(--gh-text); }
  .panel-actions { display: flex; align-items: center; gap: 8px; color: var(--gh-text-secondary); }
  .panel-tabs {
    height: 34px;
    flex: none;
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 3px;
    padding: 4px 6px 0 6px;
    border-bottom: 1px solid var(--gh-border);
    background: var(--gh-tab-rail-bg);
  }
  .p-tab {
    position: relative;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 5px;
    border-radius: 7px 7px 0 0;
    font-size: 11.8px;
    font-weight: 500;
    color: var(--gh-text-secondary);
  }
  .p-tab.active { background: var(--gh-bg); color: var(--gh-primary-text); font-weight: 620; }
  .p-tab.active::after {
    content: '';
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    height: 2px;
    background: var(--gh-primary);
  }
  .panel-tools {
    flex: none;
    padding: 8px 9px 7px 9px;
    border-bottom: 1px solid var(--gh-border);
    display: flex;
    flex-direction: column;
    gap: 7px;
  }
  .tools-row1 { display: flex; align-items: center; gap: 4px; }
  .t-ico {
    width: 24px;
    height: 24px;
    border-radius: 6px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    color: var(--gh-text-secondary);
    flex: none;
  }
  .t-ico.on { background: var(--gh-primary-soft); color: var(--gh-primary-text); }
  .t-search {
    flex: 1;
    height: 25px;
    border-radius: 6px;
    background: var(--gh-bg-tertiary);
    padding: 0 8px;
    display: flex;
    align-items: center;
    gap: 5px;
    font-size: 11px;
    color: var(--gh-text-tertiary);
  }
  .tools-row2 { display: flex; align-items: center; gap: 9px; padding: 0 3px; }
  .slider-track-wrap {
    position: relative;
    flex: 1;
    height: 16px;
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  .slider-rail {
    position: absolute;
    left: 5px;
    right: 5px;
    height: 3.5px;
    border-radius: 99px;
    background: var(--gh-border);
  }
  .slider-fill {
    position: absolute;
    left: 5px;
    width: calc((4 / 6) * (100% - 10px));
    height: 3.5px;
    border-radius: 99px;
    background: var(--gh-primary);
  }
  .sl-dot {
    position: relative;
    z-index: 2;
    width: 11px;
    height: 11px;
    border-radius: 999px;
    background: var(--gh-slider-dot-bg);
  }
  .sl-dot.sl-dot-on {
    background: var(--gh-primary);
    border: 2px solid var(--gh-bg);
    box-shadow: 0 0 0 1px var(--gh-primary);
  }
  .h-badge {
    height: 19px;
    min-width: 26px;
    padding: 0 6px;
    border-radius: 5px;
    background: var(--gh-primary-soft);
    border: 1px solid var(--gh-primary-border);
    color: var(--gh-primary-text);
    font-family: var(--font-mono);
    font-size: 10.5px;
    font-weight: 650;
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }
  .ol-list {
    flex: 1;
    padding: 7px;
    display: flex;
    flex-direction: column;
    gap: 3px;
    overflow: hidden;
  }
  .ol-row {
    position: relative;
    height: 29px;
    padding: 0 8px;
    border-radius: 7px;
    display: flex;
    align-items: center;
    gap: 5px;
    font-size: 11.7px;
    color: var(--gh-text);
  }
  .ol-q { background: var(--gh-user-query-bg); padding-left: 9px; height: 31px; }
  .ol-row + .ol-q { margin-top: 5px; }
  .ol-active { background: var(--gh-outline-sync-bg); font-weight: 620; }
  .ol-bar {
    position: absolute;
    left: 0;
    top: 50%;
    transform: translateY(-50%);
    width: 3px;
    border-radius: 0 3px 3px 0;
  }
  .ol-bar-q { height: 15px; background: var(--gh-primary); }
  .ol-bar-active { height: 20px; background: var(--gh-outline-sync-border); }
  .q-badge {
    position: relative;
    width: 20px;
    height: 20px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex: none;
    margin-right: 2px;
  }
  .q-emoji { font-size: 12.5px; line-height: 1; }
  .q-num {
    position: absolute;
    right: -3px;
    bottom: -1px;
    min-width: 12px;
    height: 12px;
    padding: 0 2.5px;
    border-radius: 99px;
    background: var(--gh-badge-bg);
    border: 1px solid var(--gh-badge-border);
    color: var(--gh-badge-text);
    font-family: var(--font-mono);
    font-size: 8.5px;
    font-weight: 700;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    line-height: 1;
  }
  .ol-chevron {
    width: 10px;
    font-size: 10px;
    color: var(--gh-text-tertiary);
    text-align: center;
    flex: none;
  }
  .ol-emoji { font-size: 12px; flex: none; }
  .ol-text {
    min-width: 0;
    flex: 1;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .ol-text-q { font-weight: 560; }
  .ol-star { font-size: 11px; color: #f59e0b; flex: none; }
  .panel-footer {
    height: 36px;
    flex: none;
    padding: 5px 8px;
    border-top: 1px solid var(--gh-border);
    background: var(--gh-bg);
    display: flex;
    align-items: center;
    gap: 6px;
  }
  .pf-btn {
    flex: 1;
    height: 25px;
    border-radius: 6px;
    border: 1px solid var(--gh-border);
    background: var(--gh-bg-secondary);
    color: var(--gh-text-secondary);
    font-size: 11px;
    font-weight: 520;
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }
  .pf-anchor {
    width: 28px;
    height: 25px;
    flex: none;
    border-radius: 6px;
    border: 1px solid var(--accent-border);
    background: var(--accent-tint);
    color: var(--accent-text);
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }
</style>
</head>
<body>
  <div class="card">
    <div class="grid-backdrop"></div>
    <div class="warm-bloom"></div>

    <div class="left">
      <div class="brand-row">
        <img class="brand-logo" src="/public/apple-touch-icon.png" alt="Ophel" />
        <span class="brand-name">Ophel</span>
        <span class="brand-sep"></span>
        ${
          isGitHub
            ? `<span class="accent-tag"><span class="flame-dot" style="box-shadow:none;width:6px;height:6px;"></span>${c.githubTag}</span>`
            : `<span class="brand-meta"><span class="flame-dot"></span>${c.domain}</span>`
        }
      </div>

      <div class="hero-copy">
        <h1 class="headline">
          ${c.h1Line1}<br />${
            isZh
              ? c.h1Line2
              : c.h1Line2.replace(/\.$/, '<span class="headline-accent-dot">.</span>')
          }
        </h1>
        <p class="subtitle">${isGitHub ? c.githubSub : c.sub}</p>
      </div>

      <div class="bottom-meta">
        <div class="platform-row">
          ${platformIconsHtml}
          <span class="pf-more">${c.moreSites}</span>
        </div>
        <div class="channels-line">
          <span>${isGitHub ? `${c.githubDomain} · 100% Local-first` : c.channels}</span>
        </div>
      </div>
    </div>

    <div class="stage">
      <div class="win-bar">
        <div class="traffic-lights">
          <span class="tl tl-r"></span>
          <span class="tl tl-y"></span>
          <span class="tl tl-g"></span>
        </div>
        <div class="url-pill">
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="opacity:0.65;">
            <rect width="18" height="11" x="3" y="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>
          </svg>
          <span>chat.deepseek.com</span>
        </div>
        <div class="win-right-meta">
          <span class="kbd-chip">⌘K</span>
          <span>${c.turns}</span>
        </div>
      </div>

      <div class="win-body">
        <div class="chat-pane">
          <div class="chat-head">
            <img src="/public/icons/deepseek.svg" alt="" class="chat-host-icon" />
            <span class="chat-host-name">${c.assistant}</span>
            <span class="think-pill">${DEEPSEEK_THINK_SVG}<span>${c.deepThink}</span></span>
          </div>

          <div class="chat-content">
            <div class="user-bubble">${c.chatPrompt}</div>

            <div class="thought-row">
              ${DEEPSEEK_THINK_SVG}
              <span>${c.thoughtLabel}</span>
              <span style="opacity:0.65;font-size:9px;">▾</span>
            </div>

            <div class="chat-sec">
              <span class="chat-sec-bar"></span>
              <div class="chat-sec-h"><span>🔐</span><span>${c.chatHeading}</span></div>
              <p class="chat-sec-p">${c.chatBody}</p>
            </div>

            <div class="code-box">
              <div class="code-top">
                <span>${c.codeTitle}</span>
                <span>RLS · Isolation</span>
              </div>
              <div class="code-body">${c.codeLines.join('\n')}</div>
            </div>

            <ul class="chat-bullets">
              ${c.chatBullets.map((b) => `<li><span class="b-dot"></span><span>${b}</span></li>`).join('')}
            </ul>

            <div class="chat-actions-row">
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"/><path d="M16 16h5v5"/></svg>
            </div>
          </div>

          <div class="chat-composer">
            <span>${c.composerPlaceholder}</span>
            <span class="send-dot">↑</span>
          </div>
        </div>

        <div class="ophel-panel">
          <div class="panel-header">
            <div class="panel-brand">
              ${SPARKLE_SVG}
              <span class="panel-title">Ophel</span>
            </div>
            <div class="panel-actions">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><line x1="2" y1="2" x2="2" y2="22"/><rect x="6" y="4" width="16" height="16" rx="2"/><polyline points="15 9 11 12 15 15"/></svg>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.604.852.997 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>
            </div>
          </div>

          <div class="panel-tabs">
            <div class="p-tab active">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>
              <span>${c.tabs.outline}</span>
            </div>
            <div class="p-tab">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
              <span>${c.tabs.chats}</span>
            </div>
            <div class="p-tab">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z"/></svg>
              <span>${c.tabs.prompts}</span>
            </div>
          </div>

          <div class="panel-tools">
            <div class="tools-row1">
              <span class="t-ico on">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>
              </span>
              <span class="t-ico">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
              </span>
              <span class="t-ico">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M12 2v4m0 12v4M2 12h4m12 0h4"/></svg>
              </span>
              <div class="t-search">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
                <span>${c.searchPlaceholder}</span>
              </div>
            </div>

            <div class="tools-row2">
              <div class="slider-track-wrap">
                <span class="slider-rail"></span>
                <span class="slider-fill"></span>
                ${sliderDotsHtml}
              </div>
              <span class="h-badge">H4</span>
            </div>
          </div>

          <div class="ol-list">
            ${outlineRowsHtml}
          </div>

          <div class="panel-footer">
            <span class="pf-btn">↑ ${c.footer.top}</span>
            <span class="pf-anchor">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="5" r="3"/><line x1="12" y1="22" x2="12" y2="8"/><path d="M5 12H2a10 10 0 0 0 20 0h-3"/></svg>
            </span>
            <span class="pf-btn">↓ ${c.footer.bottom}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</body>
</html>`;
}

function renderDocsCardHtml({ locale, width, height }) {
  const c = DOCS_COPY[locale];
  const isZh = locale === 'zh';
  const padX = 50;
  const padY = 44;
  const leftWidth = 456;
  const gap = 34;

  const sidebarHtml = c.sidebar
    .map(
      (grp) => `
      <div class="ds-group">
        <div class="ds-group-title">${grp.group}</div>
        ${grp.items
          .map(
            (it) => `
          <div class="ds-item ${it.active ? 'active' : ''}">
            ${it.active ? '<span class="ds-active-bar"></span>' : ''}
            <span>${it.label}</span>
          </div>`,
          )
          .join('')}
      </div>`,
    )
    .join('');

  const shortcutsHtml = c.shortcuts
    .map(
      (s) => `
      <div class="sc-row">
        <div class="sc-keys">${s.keys.map((k) => `<kbd>${k}</kbd>`).join('<span class="sc-plus">+</span>')}</div>
        <span class="sc-label">${s.label}</span>
      </div>`,
    )
    .join('');

  const tocHtml = c.tocItems
    .map(
      (it) => `
      <div class="toc-item ${it.active ? 'active' : ''}">
        ${it.active ? '<span class="toc-bar"></span>' : ''}
        <span>${it.label}</span>
      </div>`,
    )
    .join('');

  return `<!doctype html>
<html lang="${isZh ? 'zh-CN' : 'en'}">
<head>
<meta charset="utf-8" />
<style>
  ${sharedBaseStyles({ width, height, padX, padY, gap, leftWidth })}

  .hero-copy {
    display: flex;
    flex-direction: column;
    gap: ${isZh ? '18px' : '16px'};
    margin-top: -6px;
  }
  .headline {
    font-size: ${isZh ? '54px' : '50px'};
    font-weight: ${isZh ? '700' : '620'};
    line-height: ${isZh ? '1.16' : '1.06'};
    letter-spacing: ${isZh ? '-0.022em' : '-0.036em'};
    color: var(--title);
  }
  .subtitle {
    font-size: ${isZh ? '18px' : '18px'};
    font-weight: 420;
    line-height: ${isZh ? '1.62' : '1.54'};
    color: var(--muted);
    max-width: 432px;
  }

  .bottom-meta {
    display: flex;
    flex-direction: column;
    gap: 13px;
  }
  .chips-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 7px;
  }
  .doc-chip {
    height: 32px;
    padding: 0 11px;
    border-radius: 8px;
    background: var(--tile-bg);
    border: 1px solid var(--line-strong);
    display: inline-flex;
    align-items: center;
    font-size: 12.5px;
    font-weight: 560;
    color: var(--ink);
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.035);
  }
  .channels-line {
    font-family: ${isZh ? 'var(--font-sans)' : 'var(--font-mono)'};
    font-size: 12.5px;
    font-weight: 480;
    color: var(--faint);
  }

  /* Authentic 3-Column Docs Shell matching ophel.app/docs/ */
  .docs-frame {
    flex: 1;
    min-height: 0;
    margin: 0 6px 6px 6px;
    border-radius: 9px;
    background: #ffffff;
    border: 1px solid var(--gh-border);
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }
  .docs-topbar {
    height: 36px;
    flex: none;
    padding: 0 12px;
    border-bottom: 1px solid var(--gh-border);
    display: flex;
    align-items: center;
    justify-content: space-between;
    background: #ffffff;
  }
  .docs-top-l {
    display: flex;
    align-items: center;
    gap: 7px;
  }
  .docs-top-logo {
    width: 18px;
    height: 18px;
    border-radius: 4px;
  }
  .docs-top-name {
    font-size: 12.5px;
    font-weight: 660;
    color: var(--title);
  }
  .docs-top-pill {
    font-family: var(--font-mono);
    font-size: 10px;
    font-weight: 560;
    padding: 1.5px 6px;
    border-radius: 5px;
    background: #f4f4f6;
    color: var(--muted);
  }
  .docs-top-search {
    height: 24px;
    width: 170px;
    padding: 0 7px 0 8px;
    border-radius: 6px;
    background: #f7f7f8;
    border: 1px solid rgba(24, 24, 27, 0.09);
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 10.5px;
    color: #71717a;
  }
  .docs-top-search-l { display: flex; align-items: center; gap: 5px; }

  .docs-shell {
    flex: 1;
    min-height: 0;
    display: flex;
  }

  /* Left Sidebar */
  .ds-sidebar {
    width: 142px;
    flex: none;
    border-right: 1px solid var(--gh-border);
    background: #fafafa;
    padding: 12px 9px;
    display: flex;
    flex-direction: column;
    gap: 13px;
  }
  .ds-group { display: flex; flex-direction: column; gap: 2.5px; }
  .ds-group-title {
    font-family: var(--font-mono);
    font-size: 9px;
    font-weight: 650;
    letter-spacing: 0.04em;
    color: #71717a;
    padding: 0 7px 3px 7px;
  }
  .ds-item {
    position: relative;
    height: 24px;
    padding: 0 8px;
    border-radius: 6px;
    display: flex;
    align-items: center;
    font-size: 11px;
    font-weight: 450;
    color: #52525b;
  }
  .ds-item.active {
    background: #efefF2;
    color: #141417;
    font-weight: 620;
  }
  .ds-active-bar {
    position: absolute;
    left: 0;
    top: 5px;
    bottom: 5px;
    width: 2.5px;
    border-radius: 0 2px 2px 0;
    background: var(--accent);
  }

  /* Center Article */
  .ds-article {
    flex: 1;
    min-width: 0;
    padding: 15px 18px;
    display: flex;
    flex-direction: column;
    gap: 12px;
    background: #ffffff;
  }
  .ds-crumb {
    font-size: 10px;
    font-weight: 500;
    color: #71717a;
    letter-spacing: 0.005em;
  }
  .ds-h1 {
    font-size: 18px;
    font-weight: 680;
    letter-spacing: -0.024em;
    color: #141417;
    padding-bottom: 9px;
    border-bottom: 1px solid rgba(24, 24, 27, 0.09);
  }
  .ds-lead {
    font-size: 11px;
    line-height: 1.62;
    color: #52525b;
  }

  /* GitHub / Obsidian Callout (DESIGN.md callout-tip-light #1a7f37) */
  .ds-tip {
    border-radius: 8px;
    border: 1px solid rgba(26, 127, 55, 0.22);
    border-left: 3px solid #1a7f37;
    background: #f4fbf6;
    padding: 9px 11px;
    display: flex;
    flex-direction: column;
    gap: 4px;
  }
  .ds-tip-head {
    display: flex;
    align-items: center;
    gap: 5px;
    font-size: 10.5px;
    font-weight: 680;
    color: #1a7f37;
  }
  .ds-tip-body {
    font-size: 10.4px;
    line-height: 1.54;
    color: #27272a;
  }

  /* Verified Shortcuts Table Card */
  .sc-card {
    border-radius: 8px;
    border: 1px solid rgba(24, 24, 27, 0.1);
    background: #fafafa;
    padding: 10px 11px;
    display: flex;
    flex-direction: column;
    gap: 7px;
  }
  .sc-title {
    font-size: 10.5px;
    font-weight: 640;
    color: #141417;
    margin-bottom: 1px;
  }
  .sc-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    font-size: 10.3px;
    color: #52525b;
  }
  .sc-keys {
    display: inline-flex;
    align-items: center;
    gap: 3px;
    flex: none;
  }
  .sc-keys kbd {
    display: inline-flex;
    align-items: center;
    height: 19px;
    padding: 0 5.5px;
    border-radius: 5px;
    background: #ffffff;
    border: 1px solid rgba(24, 24, 27, 0.16);
    box-shadow: 0 1px 0 rgba(24, 24, 27, 0.08);
    font-family: var(--font-mono);
    font-size: 9.5px;
    font-weight: 600;
    color: #141417;
  }
  .sc-plus {
    font-size: 9.5px;
    color: #8d94a1;
  }
  .sc-label {
    text-align: right;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  /* Bottom Prev / Next Navigation Cards */
  .ds-pager {
    margin-top: auto;
    padding-top: 10px;
    border-top: 1px solid rgba(24, 24, 27, 0.08);
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 8px;
  }
  .ds-pager-card {
    border-radius: 7px;
    border: 1px solid rgba(24, 24, 27, 0.1);
    background: #fafafa;
    padding: 7px 9px;
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
  .ds-pager-card.next { text-align: right; }
  .ds-pager-dir {
    font-size: 9px;
    font-weight: 520;
    color: #71717a;
  }
  .ds-pager-title {
    font-size: 10.5px;
    font-weight: 620;
    color: #141417;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  /* Right TOC */
  .ds-toc {
    width: 112px;
    flex: none;
    border-left: 1px solid var(--gh-border);
    padding: 14px 10px;
    display: flex;
    flex-direction: column;
    gap: 6px;
    background: #ffffff;
  }
  .toc-head {
    font-size: 10px;
    font-weight: 650;
    color: #141417;
    margin-bottom: 3px;
  }
  .toc-item {
    position: relative;
    padding-left: 9px;
    font-size: 10.2px;
    line-height: 1.5;
    color: #71717a;
    border-left: 1.5px solid rgba(24, 24, 27, 0.08);
  }
  .toc-item.active {
    color: #141417;
    font-weight: 600;
    border-left-color: var(--accent);
  }
</style>
</head>
<body>
  <div class="card">
    <div class="grid-backdrop"></div>
    <div class="warm-bloom"></div>

    <div class="left">
      <div class="brand-row">
        <img class="brand-logo" src="/public/apple-touch-icon.png" alt="Ophel" />
        <span class="brand-name">Ophel</span>
        <span class="brand-sep"></span>
        <span class="accent-tag"><span class="flame-dot" style="box-shadow:none;width:6px;height:6px;"></span>${c.badge}</span>
      </div>

      <div class="hero-copy">
        <h1 class="headline">
          ${c.h1Line1}<br />${
            isZh
              ? c.h1Line2
              : c.h1Line2.replace(/\.$/, '<span class="headline-accent-dot">.</span>')
          }
        </h1>
        <p class="subtitle">${c.sub}</p>
      </div>

      <div class="bottom-meta">
        <div class="chips-row">
          ${c.chips.map((ch) => `<span class="doc-chip">${ch}</span>`).join('')}
        </div>
        <div class="channels-line">${c.footerLine}</div>
      </div>
    </div>

    <div class="stage">
      <div class="win-bar">
        <div class="traffic-lights">
          <span class="tl tl-r"></span>
          <span class="tl tl-y"></span>
          <span class="tl tl-g"></span>
        </div>
        <div class="url-pill">
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="opacity:0.65;">
            <rect width="18" height="11" x="3" y="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>
          </svg>
          <span>${c.url}</span>
        </div>
        <div class="win-right-meta">
          <span class="kbd-chip">${c.langPill}</span>
        </div>
      </div>

      <div class="docs-frame">
        <div class="docs-topbar">
          <div class="docs-top-l">
            <img class="docs-top-logo" src="/public/apple-touch-icon.png" alt="" />
            <span class="docs-top-name">Ophel</span>
            <span class="docs-top-pill">${c.badge}</span>
          </div>
          <div class="docs-top-search">
            <span class="docs-top-search-l">
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
              <span>${c.searchHint}</span>
            </span>
            <span class="kbd-chip" style="height:16px;font-size:9px;">⌘K</span>
          </div>
        </div>

        <div class="docs-shell">
          <aside class="ds-sidebar">${sidebarHtml}</aside>

          <main class="ds-article">
            <div class="ds-crumb">${c.breadcrumb}</div>
            <div class="ds-h1">${c.articleTitle}</div>
            <p class="ds-lead">${c.articleLead}</p>

            <div class="ds-tip">
              <div class="ds-tip-head">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/></svg>
                <span>${c.tipTitle}</span>
              </div>
              <p class="ds-tip-body">${c.tipBody}</p>
            </div>

            <div class="sc-card">
              <div class="sc-title">${c.shortcutsTitle}</div>
              ${shortcutsHtml}
            </div>

            <div class="ds-pager">
              <div class="ds-pager-card">
                <span class="ds-pager-dir">← ${c.prevDoc.dir}</span>
                <span class="ds-pager-title">${c.prevDoc.title}</span>
              </div>
              <div class="ds-pager-card next">
                <span class="ds-pager-dir">${c.nextDoc.dir} →</span>
                <span class="ds-pager-title">${c.nextDoc.title}</span>
              </div>
            </div>
          </main>

          <aside class="ds-toc">
            <div class="toc-head">${c.tocHeading}</div>
            ${tocHtml}
          </aside>
        </div>
      </div>
    </div>
  </div>
</body>
</html>`;
}

const TARGETS = [
  {
    name: 'home-en',
    width: 1200,
    height: 630,
    render: () => renderHomeCardHtml({ locale: 'en', kind: 'home', width: 1200, height: 630 }),
    outputs: [path.join(OG_DIR, 'home-en-v2.png'), path.join(PUBLIC_DIR, 'og-image.png')],
  },
  {
    name: 'home-zh',
    width: 1200,
    height: 630,
    render: () => renderHomeCardHtml({ locale: 'zh', kind: 'home', width: 1200, height: 630 }),
    outputs: [path.join(OG_DIR, 'home-zh-v2.png')],
  },
  {
    name: 'docs-en',
    width: 1200,
    height: 630,
    render: () => renderDocsCardHtml({ locale: 'en', width: 1200, height: 630 }),
    outputs: [
      path.join(OG_DIR, 'docs-en-v2.png'),
      path.join(PUBLIC_DIR, 'images', 'og-cover.png'),
    ],
  },
  {
    name: 'docs-zh',
    width: 1200,
    height: 630,
    render: () => renderDocsCardHtml({ locale: 'zh', width: 1200, height: 630 }),
    outputs: [path.join(OG_DIR, 'docs-zh-v2.png')],
  },
  ...(fs.existsSync(OPHEL_GITHUB_MEDIA_DIR)
    ? [
        {
          name: 'github-social',
          width: 1280,
          height: 640,
          render: () =>
            renderHomeCardHtml({ locale: 'en', kind: 'github', width: 1280, height: 640 }),
          outputs: [path.join(OPHEL_GITHUB_MEDIA_DIR, 'social-preview.png')],
        },
      ]
    : []),
];

const MIME = {
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.woff2': 'font/woff2',
};

const FONT_MAP = {
  '/fonts/inter-latin.woff2': path.join(
    REPO_ROOT,
    'node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2',
  ),
  '/fonts/inter-latin-ext.woff2': path.join(
    REPO_ROOT,
    'node_modules/@fontsource-variable/inter/files/inter-latin-ext-wght-normal.woff2',
  ),
  '/fonts/jetbrains-mono-latin.woff2': path.join(
    REPO_ROOT,
    'node_modules/@fontsource-variable/jetbrains-mono/files/jetbrains-mono-latin-wght-normal.woff2',
  ),
};

function startServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const urlPath = (req.url || '/').split('?')[0];
      if (FONT_MAP[urlPath]) {
        res.writeHead(200, { 'Content-Type': 'font/woff2' });
        fs.createReadStream(FONT_MAP[urlPath]).pipe(res);
        return;
      }
      if (urlPath.startsWith('/public/')) {
        const rel = urlPath.slice('/public/'.length);
        const filePath = path.join(PUBLIC_DIR, rel);
        if (fs.existsSync(filePath)) {
          const ext = path.extname(filePath);
          res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
          fs.createReadStream(filePath).pipe(res);
          return;
        }
      }
      if (urlPath.startsWith('/render/')) {
        const name = urlPath.slice('/render/'.length);
        const target = TARGETS.find((x) => x.name === name);
        if (target) {
          res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
          res.end(target.render());
          return;
        }
      }
      res.writeHead(404);
      res.end('Not found');
    });
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      resolve({ server, port });
    });
  });
}

function findBrowser() {
  const candidates = [
    process.env.OPHEL_OG_BROWSER,
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
    '/usr/bin/google-chrome',
  ].filter(Boolean);

  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) return candidate;
  }
  throw new Error(
    'No Chromium-based browser found. Set OPHEL_OG_BROWSER=/path/to/chrome or msedge.',
  );
}

async function launchCdp() {
  const exe = findBrowser();
  const proc = spawn(
    exe,
    [
      '--headless=new',
      '--disable-gpu',
      '--hide-scrollbars',
      '--mute-audio',
      '--remote-debugging-port=0',
      '--no-first-run',
      '--no-default-browser-check',
      'about:blank',
    ],
    { stdio: ['ignore', 'ignore', 'pipe'] },
  );

  const wsUrl = await new Promise((resolve, reject) => {
    let stderr = '';
    const timer = setTimeout(() => reject(new Error(`Browser launch timeout: ${stderr}`)), 15000);
    proc.stderr.on('data', (chunk) => {
      stderr += chunk.toString();
      const m = stderr.match(/DevTools listening on (ws:\/\/[^\s]+)/);
      if (m) {
        clearTimeout(timer);
        resolve(m[1]);
      }
    });
    proc.on('exit', (code) => {
      clearTimeout(timer);
      reject(new Error(`Browser exited early (${code}): ${stderr}`));
    });
  });

  const cdpPort = new URL(wsUrl).port;
  const targets = await (await fetch(`http://127.0.0.1:${cdpPort}/json/list`)).json();
  const pageTarget = targets.find((t) => t.type === 'page');
  const ws = new WebSocket(pageTarget.webSocketDebuggerUrl);
  await new Promise((res, rej) => {
    ws.addEventListener('open', res, { once: true });
    ws.addEventListener('error', rej, { once: true });
  });

  let seq = 0;
  const pending = new Map();
  ws.addEventListener('message', (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.error) reject(new Error(msg.error.message));
      else resolve(msg.result);
    }
  });

  const send = (method, params = {}) =>
    new Promise((resolve, reject) => {
      const id = ++seq;
      pending.set(id, { resolve, reject });
      ws.send(JSON.stringify({ id, method, params }));
    });

  await send('Page.enable');
  await send('Runtime.enable');

  return {
    send,
    close: () => {
      ws.close();
      proc.kill();
    },
  };
}

const { server, port } = await startServer();
const cdp = await launchCdp();

try {
  for (const target of TARGETS) {
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: target.width,
      height: target.height,
      deviceScaleFactor: 2,
      mobile: false,
    });
    await cdp.send('Page.navigate', { url: `http://127.0.0.1:${port}/render/${target.name}` });
    await cdp.send('Runtime.evaluate', {
      awaitPromise: true,
      expression: `new Promise(async (resolve) => {
        if (document.readyState !== 'complete') {
          await new Promise(r => window.addEventListener('load', r, { once: true }));
        }
        await document.fonts.ready;
        const imgs = Array.from(document.images);
        await Promise.all(imgs.map(img => img.complete ? img.decode().catch(() => {}) : new Promise(r => { img.onload = img.onerror = r; })));
        requestAnimationFrame(() => requestAnimationFrame(resolve));
      })`,
    });

    const { data } = await cdp.send('Page.captureScreenshot', {
      format: 'png',
      fromSurface: true,
    });
    const pngBuffer = await sharp(Buffer.from(data, 'base64'))
      .resize(target.width, target.height, { kernel: 'lanczos3' })
      .png({ compressionLevel: 9, adaptiveFiltering: true })
      .toBuffer();

    for (const outPath of target.outputs) {
      fs.mkdirSync(path.dirname(outPath), { recursive: true });
      fs.writeFileSync(outPath, pngBuffer);
      const rel = path.relative(REPO_ROOT, outPath);
      console.log(
        `[og] ${target.name} -> ${rel} (${target.width}x${target.height}, ${(pngBuffer.length / 1024).toFixed(1)} KB)`,
      );
    }
  }
} finally {
  cdp.close();
  server.close();
}
