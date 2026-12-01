# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Desktop power users (engineers, researchers, writers, analysts, and daily heavy AI users) who run long multi-turn conversations across ChatGPT, Gemini, Claude, DeepSeek, Kimi, Doubao/Dola, and other AI web platforms. They repeatedly lose track of earlier answers in hundred-screen threads, switch across multiple AI sites, and copy-paste recurring prompts.

## Product Purpose

Ophel Atlas is a free, open-source (GPLv3) browser extension and userscript that turns sprawling AI web chats into structured, navigable, reusable knowledge directly inside each AI site — without requiring an account or leaving the browser.

## Positioning

A local-first, zero-account, open-source workbench that sits natively beside AI chats across 16 built-in platforms and 18 one-click community Site Packs (34 total sites plus custom self-hosted URLs), combining real-time H1–H6 outline navigation, return anchors, cross-platform `Ctrl/⌘ + K` Global Search, project folders with multi-workspace isolation, `{{variable}}` prompt templates and queues, shareable long-image and Markdown/ZIP export, 24 built-in themes with radial dark/light switching, scroll lock and completion alerts, and signed rule hot-updates when AI sites change layout.

## Operating Context

- Desktop browsers: Chrome (and Chromium-based browsers), Microsoft Edge, Firefox, Safari (macOS experimental 24-hour temporary extension), plus Tampermonkey / Violentmonkey / ScriptCat userscripts and offline GitHub Releases.
- Real usage occurs inside long AI chat pages where the Ophel side panel overlays or docks beside the conversation without disrupting native chat behavior.
- Unified website and documentation live at the repository root (Astro 6 + React 19 + `@astrojs/mdx` + Tailwind CSS v4) serving English (`/`, `/docs/*`) and Simplified Chinese (`/zh/`, `/docs/zh/*`), alongside subpages `/download/`, `/changelog/`, `/sponsor/`, `/thanks/`, `/privacy/`, and `/uninstall/`.

## Capabilities and Constraints

- **Verified counts**: 16 built-in AI platforms + 18 community Site Packs = 34 supported sites, plus custom domains for self-hosted tools (Open WebUI, LibreChat, NextChat, DeepSeek Harness).
- **Privacy truth**: 100% local browser storage by default, zero account required, zero background telemetry, on-demand optional permissions, optional user-configured WebDAV backups (7 per device).
- **Terminology alignment**: Use official labels (`Site Packs` / `适配中心` & `站点适配包`, `Chats` / `对话`, `Global Search` / `全局搜索`, `Zen Mode` / `禅模式`, `Clean Mode` / `净化模式`, `Qianwen` / `通义千问`, `Qwen Studio`, `Doubao / Dola` / `豆包 / Dola`, `Gemini Notebook`).
- **Hard retention constraints (user-confirmed)**:
  - Preserve the dual-row user reviews marquee (`ReviewsMarquee`) and all existing real Chrome Web Store review entries in `src/lib/reviews.ts`.
  - Preserve the hidden Tooltivity badge link (`.footer-tooltivity-link`) at the bottom of `Footer.astro`.
  - Maintain style compatibility across existing subpages (`/download/`, `/changelog/`, `/privacy/`, `/uninstall/`) when updating global tokens.
- **Uninventable claims**: Never fabricate user counts, star counts, benchmarks, pricing tiers, or unsupported browser/mobile claims.

## Brand Commitments

- **Craft bar & aesthetic pin (user-confirmed)**: Prioritize desktop-instrument restraint, precision, and typographic polish — crisp pure-white / deep-charcoal dual light/dark neutral surfaces (`#ffffff` / `#f7f7f8` and `#0e0f11` / `#15171a`), `0.5px` hairline borders, calibrated `Inter Variable` display typography (`580` EN / `650` ZH), generous vertical rhythm, architectural rectangles over pill clutter, minimalist monochrome chrome/selection, one restrained flame-orange accent (`#f2581b` graphic / `#c2410c` text in light; `#ff6728` graphic / `#ff8c5a` text in dark, 100% aligned with `/thanks/`), and a dedicated warm-rose token (`#be123c` / `#fb7185`) scoped solely to Sponsor Angel Support.
- **Presentation strategy (user-confirmed)**: Hybrid sharp showcase combining interactive HTML/CSS live UI components (Hero workbench, light/dark theme comparison slider, interactive outline & anchor explorer, `⌘K` search & bento UI miniatures) alongside the real 24-second DeepSeek screen recording (`ophel-demo.webm` / `.mp4`) presented cleanly without heavy dark chrome.
- **Scope**: English (`/`) and Simplified Chinese (`/zh/`) homepages, editorial changelog pages (`/changelog/`, `/zh/changelog/`), and browser installation pages (`/download/`, `/zh/download/`) share the unified `DESIGN.md` system; remaining legal/utility pages stay token-compatible.

## Evidence on Hand

- Real 24s DeepSeek demo recording: `public/media/ophel-demo.webm`, `public/media/ophel-demo.mp4`, `public/media/ophel-demo-poster.webp`.
- Real Chrome Web Store 5-star reviews with authentic names and avatars: `src/lib/reviews.ts`.
- Real platform & Site Pack registry and icons: `src/lib/supported-platforms.ts`, `public/icons/`.
- Real release versions and synced dates from changelog parser: `src/lib/changelog.ts`.
- Brand logo: `public/logo.png`, `public/favicon.*`.
- GitHub stars count: fetched at build time (`src/lib/github.ts`) and refreshed client-side via CDN-cached Shields JSON (`img.shields.io/github/stars/urzeye/ophel.json`, 15-minute `sessionStorage` cache) rather than hardcoded.

## Product Principles

1. **Show the workspace, not slogans**: Prove how Ophel turns chaotic long AI threads into structured documents right in the viewport.
2. **Clarity over chrome**: Keep 95% of the page calm neutral surfaces so product UI details and real interactions stand out effortlessly.
3. **Earn trust through transparency**: Communicate local-first storage, on-demand permissions, Safari Beta caveats, and GPLv3 openness plainly.
4. **Respect every visitor's workflow**: Auto-detect the visitor's browser for the primary install button, provide a desktop link copy fallback on mobile, and honor `prefers-reduced-motion` and keyboard navigation.

## Accessibility & Inclusion

- WCAG AA contrast (≥4.5:1 body text, ≥3:1 large text and UI controls) across both light and dark themes.
- Full keyboard navigation for interactive tabs, sliders, accordions, and dialogs; skip-to-content link; `prefers-reduced-motion` support pausing marquee and video autoplay.
- Bilingual parity between English (`/`) and Simplified Chinese (`/zh/`).
