---
name: Ophel Atlas Landing
description: Calm, neutral desktop-instrument landing and subpage system with dual light/dark themes, monochrome chrome, a single restrained burnt-orange accent, and a dedicated warm-rose sponsor token.
colors:
  accent-orange: '#c2410c'
  accent-orange-strong: '#9a3412'
  accent-orange-vivid: '#f2581b'
  accent-orange-dark: '#ff8c5a'
  accent-orange-dark-strong: '#ffb08a'
  accent-orange-dark-vivid: '#ff6728'
  love-rose-light: '#be123c'
  love-rose-dark: '#fb7185'
  info-blue-light: '#2563eb'
  info-blue-dark: '#60a5fa'
  callout-note-light: '#0969da'
  callout-note-dark: '#4493f8'
  callout-tip-light: '#1a7f37'
  callout-tip-dark: '#3fb950'
  callout-important-light: '#8250df'
  callout-important-dark: '#ab7df8'
  callout-warning-light: '#9a6700'
  callout-warning-dark: '#d29922'
  callout-caution-light: '#cf222e'
  callout-caution-dark: '#f85149'
  solid-light: '#18181b'
  solid-dark: '#f4f4f5'
  canvas-light: '#ffffff'
  surface-soft-light: '#f7f7f8'
  rim-light: '#f1f1f3'
  card-subtle-light: '#fafafa'
  title-light: '#141417'
  ink-light: '#27272a'
  muted-light: '#52525b'
  faint-light: '#5e5e68'
  canvas-dark: '#0e0f11'
  surface-soft-dark: '#15171a'
  rim-dark: '#1d2024'
  card-dark: '#141619'
  card-subtle-dark: '#181a1e'
  title-dark: '#f5f5f7'
  ink-dark: '#e4e4e7'
  muted-dark: '#a1a1aa'
  faint-dark: '#92929d'
  status-ok-light: '#15803d'
  status-ok-dark: '#4ade80'
  amber-light: '#b45309'
  amber-dark: '#fbbf24'
  danger-light: '#b42318'
  danger-dark: '#f87171'
  tag-blue-light: '#2563eb'
  tag-blue-dark: '#60a5fa'
  tag-violet-light: '#7c3aed'
  tag-violet-dark: '#a78bfa'
typography:
  display:
    fontFamily: "'Inter Variable', 'Inter', ui-sans-serif, system-ui, -apple-system, 'PingFang SC', 'Segoe UI', sans-serif"
    fontSize: 'clamp(36px, 4.8vw, 64px)'
    fontWeight: 580
    lineHeight: 1.08
    letterSpacing: '-0.032em'
  display-zh:
    fontFamily: "'Inter Variable', 'Inter', ui-sans-serif, system-ui, -apple-system, 'PingFang SC', 'Segoe UI', sans-serif"
    fontSize: 'clamp(36px, 4.3vw, 58px)'
    fontWeight: 650
    lineHeight: 1.14
    letterSpacing: '-0.015em'
  headline:
    fontFamily: "'Inter Variable', 'Inter', ui-sans-serif, system-ui, -apple-system, 'PingFang SC', 'Segoe UI', sans-serif"
    fontSize: 'clamp(30px, 4.1vw, 50px)'
    fontWeight: 550
    lineHeight: 1.12
    letterSpacing: '-0.03em'
  title:
    fontFamily: "'Inter Variable', 'Inter', ui-sans-serif, system-ui, -apple-system, 'PingFang SC', 'Segoe UI', sans-serif"
    fontSize: '15px'
    fontWeight: 600
    lineHeight: 1.4
    letterSpacing: '-0.015em'
  body:
    fontFamily: "'Inter Variable', 'Inter', ui-sans-serif, system-ui, -apple-system, 'PingFang SC', 'Segoe UI', sans-serif"
    fontSize: '16px'
    fontWeight: 400
    lineHeight: 1.55
  lede:
    fontFamily: "'Inter Variable', 'Inter', ui-sans-serif, system-ui, -apple-system, 'PingFang SC', 'Segoe UI', sans-serif"
    fontSize: 'clamp(15.5px, 1.2vw, 17px)'
    fontWeight: 400
    lineHeight: 1.65
  ui-md:
    fontFamily: "'Inter Variable', 'Inter', ui-sans-serif, system-ui, -apple-system, 'PingFang SC', 'Segoe UI', sans-serif"
    fontSize: '14.5px'
    fontWeight: 450
    lineHeight: 1.5
  ui:
    fontFamily: "'Inter Variable', 'Inter', ui-sans-serif, system-ui, -apple-system, 'PingFang SC', 'Segoe UI', sans-serif"
    fontSize: '14px'
    fontWeight: 450
    lineHeight: 1.5
  ui-sm:
    fontFamily: "'Inter Variable', 'Inter', ui-sans-serif, system-ui, -apple-system, 'PingFang SC', 'Segoe UI', sans-serif"
    fontSize: '13px'
    fontWeight: 450
    lineHeight: 1.45
  caption:
    fontFamily: "'Inter Variable', 'Inter', ui-sans-serif, system-ui, -apple-system, 'PingFang SC', 'Segoe UI', sans-serif"
    fontSize: '12.5px'
    fontWeight: 450
    lineHeight: 1.45
  label:
    fontFamily: "'JetBrains Mono Variable', 'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace"
    fontSize: '12px'
    fontWeight: 500
    lineHeight: 1.4
rounded:
  xs: '6px'
  sm-tight: '7px'
  sm: '8px'
  md: '9px'
  md-lg: '10px'
  lg: '14px'
  xl: '16px'
  surface: '18px'
  pill: '9999px'
spacing:
  xs: '8px'
  sm: '12px'
  md: '20px'
  lg: '48px'
  section: '112px'
components:
  button-primary:
    backgroundColor: '{colors.solid-light}'
    textColor: '{colors.canvas-light}'
    rounded: '{rounded.md}'
    height: '41px'
    padding: '0 18px'
  button-secondary:
    backgroundColor: '{colors.canvas-light}'
    textColor: '{colors.title-light}'
    rounded: '{rounded.md}'
    height: '41px'
    padding: '0 18px'
  button-sm:
    backgroundColor: '{colors.canvas-light}'
    textColor: '{colors.title-light}'
    rounded: '{rounded.sm}'
    height: '35px'
    padding: '0 14px'
  panel-card:
    backgroundColor: '{colors.canvas-light}'
    textColor: '{colors.ink-light}'
    rounded: '{rounded.xl}'
    padding: '20px'
  directory-tile:
    backgroundColor: '{colors.canvas-light}'
    textColor: '{colors.ink-light}'
    rounded: '{rounded.md}'
    padding: '9px 11px'
  status-badge:
    backgroundColor: '{colors.surface-soft-light}'
    textColor: '{colors.accent-teal}'
    rounded: '{rounded.xs}'
    padding: '2.5px 8px'
  review-card:
    backgroundColor: '{colors.canvas-light}'
    textColor: '{colors.muted-light}'
    rounded: '{rounded.lg}'
    width: '340px'
    padding: '18px 20px'
---

# Design System: Ophel Atlas Landing

## Overview

**Creative North Star: "The Precision Reading Instrument"**

Ophel Atlas's web presence treats the browser extension like a finely tuned desktop reading instrument rather than a loud SaaS campaign. Across the marketing homepage, editorial changelog ledger, and installation directory, over 95% of every viewport stays calm pure white in light mode or deep charcoal in dark mode so that crisp interactive UI demonstrations—live outlines, light/dark theme comparisons, `⌘K` Global Search, structured release notes, and real user voices—carry the visual authority.

Every surface rejects warm ambient aura washes, multi-color gradient headers, eyebrow kickers, and pill-badge clutter. Instead, optical `0.5px` hairline rings, calibrated Latin/CJK display weights, and generous vertical rhythm create an effortless studio cadence across English and Simplified Chinese.

**Key Characteristics:**

- Pure white (`#ffffff`) and deep charcoal (`#0e0f11`) dual themes toggled seamlessly with a `380ms` circular View Transitions reveal matching the extension's own theme switch.
- Single restrained flame-orange accent (`#f2581b` graphic / `#c2410c` text in light mode; `#ff6728` graphic / `#ff8c5a` text in dark mode — 100% aligned with `/thanks/`) reserved strictly for search match highlights, focus rings, latest timeline dot, and sparse focal markers—keeping navigation, tabs, filters, and inline text links calm monochrome with subtle underlines.
- Dedicated warm-rose emotion token (`#be123c` light / `#fb7185` dark) scoped exclusively to Sponsor Angel Support (`special love`) recognition.
- Integrated single-level split panels with flat soft-surface visual bands rather than nested cards inside cards.
- High-sharpness live interactive HTML/CSS product demonstrations paired with clean lazy-loaded video playback and consistent `.k-agent-card` platform directories across pages.

## Colors

The palette commits to ultra-clean neutral grays anchored by a single restrained burnt-orange accent, with strict role separation across monochrome UI chrome, dedicated warm-rose sponsor appreciation, and collision-free semantic status tokens.

### Primary

- **Flame Orange (Light)** (`accent-orange-vivid` `#f2581b` for dots, progress bars, and icons; `accent-orange` `#c2410c` / `accent-orange-strong` `#9a3412` for search match `<mark>` hits and small badges at ≥5.18:1 on white): Harmonized 1:1 with `/thanks/`.
- **Flame Orange (Dark)** (`accent-orange-dark-vivid` `#ff6728` for graphic anchors; `accent-orange-dark` `#ff8c5a` / `accent-orange-dark-strong` `#ffb08a` for search match hits and badges at ≥8.0:1 on `#0e0f11`).

### Neutral

- **Pure White Canvas** (`canvas-light`) & **Deep Charcoal Canvas** (`canvas-dark`): Primary page ground for light and dark modes.
- **Quiet Soft Surface & Subtle Card** (`surface-soft-light`, `card-subtle-light`, `rim-light` / dark counterparts): Flat secondary sections, monochrome active sidebar/TOC/filter states, integrated Bento preview bands, notice callouts, and secondary channel cards.
- **Solid Action Ink** (`solid-light`, `solid-dark`): Primary CTA button fills with inverted text (`--on-solid`).
- **Carbon Title & Neutral Text Hierarchy** (`title-light`, `ink-light`, `muted-light`, `faint-light` / dark counterparts): Calibrated for ≥4.5:1 WCAG AA contrast across white and soft-gray surfaces.

### Semantic Accents

- **Warm Rose** (`love-rose-light` `#be123c` / `love-rose-dark` `#fb7185`): Scoped strictly to `/sponsor/` featured Angel Support (`special love`) recognition—never mixed with links or warnings.
- **Slate Info Blue** (`info-blue-light` `#2563eb` / `info-blue-dark` `#60a5fa`): Documentation `<Note>` callouts, changelog info notices, and changelog Bug Fixes wrench icon (decoupled from warm orange and amber).
- **Warm Amber** (`amber-light` / `amber-dark`): Authentic 5-star review icons, documentation `<Warning>` callouts, and experimental macOS Safari badges.
- **Calibrated Violet** (`tag-violet-*`): Changelog Improvements sparkles icon and subtle tags.
- **Status Green & Danger Red** (`status-ok-*`, `danger-*`): Success indicators (copied confirmations, verified badges, `<Tip>` callouts) and breaking-change warning icons.

### Named Rules

**The Role-Separated Restraint Rule.** Over 95% of every viewport remains calm neutral monochrome—including inline text links (`--title` with `--line-strong` underline), docs sidebar active rows, TOC indicators, tabs, filter chips, section numbers, and secondary links. Flame orange appears only on search `<mark>` hits, focus rings, and sparse focal markers; warm rose appears only on Sponsor Angel Support.

**The AA Neutral Floor Rule.** Secondary and faint metadata text never drop below `#5e5e68` on light surfaces or `#92929d` on dark surfaces, keeping all functional copy at ≥4.5:1 contrast.

## Typography

**Display & Body Font:** Self-hosted `Inter Variable` (`@fontsource-variable/inter`) paired with `ui-sans-serif, system-ui, -apple-system, 'PingFang SC', 'Segoe UI', sans-serif` (zero third-party font network blocking; Windows resolves CJK cleanly to `Microsoft YaHei UI` and macOS to `PingFang SC`).
**Label/Mono Font:** Self-hosted `JetBrains Mono Variable` (`@fontsource-variable/jetbrains-mono`) with `ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`.

**Character:** Neutral grotesque Latin lettering (`cv02`, `cv03`, `cv04`, `cv11`) paired with crisp native UI CJK rendering. English display headlines use tight tracking (`-0.032em`) at `580` weight, while `:lang(zh)` headlines step to `650` weight with `-0.015em` tracking and `1.14` line-height so CJK glyphs maintain authority without crowding.

### Hierarchy

- **Display (EN / ZH)** (`580` EN `clamp(36px, 4.8vw, 64px)` / `1.08`; `650` ZH `clamp(36px, 4.3vw, 58px)` / `1.14`): Page hero and masthead `h1` titles only, never paired with an eyebrow kicker.
- **Headline** (`550`, `clamp(30px, 4.1vw, 50px)`, `1.12` line-height, `-0.03em` EN / `-0.015em` ZH): Major section headings (with compact CTA variant `clamp(26px, 3.2vw, 38px)`).
- **Title** (`600`, `15px–17px`, `1.4` line-height): Bento cards, install channel headings, changelog categories, and panel headers.
- **Lede** (`400`, `clamp(15.5px, 1.2vw, 17px)`, `1.65` light / `1.66` dark line-height): Single-sentence section introductions capped at `68ch` (`38em` ZH).
- **Body** (`400`, `15px–16px`, `1.55–1.72` line-height): Standard UI copy (`16px` / `1.55`) and long-form editorial changelog prose (`15px` / `1.72`).
- **UI & Metadata** (`450`, `13px–15px`, `tabular-nums`): Navigation links, filter tabs, release counts, and directory tiles.
- **Label / Mono** (`500`, `12px` floor, `tabular-nums`): Version numbers, release dates, keyboard shortcuts (`<kbd>`), issue IDs, and badges—never below `12px`.

### Named Rules

**The Bilingual Display Calibration Rule.** English display headings stay at `580` (`-0.032em`), section headings at `550`, and Simplified Chinese `h1` titles step up to `650` (`-0.015em`, `1.14` leading) so CJK headlines match Latin optical presence without collapsing into heavy blocks.

**The 12px Functional Floor Rule.** No functional label, code header, release date, or metadata tag renders below `12px`.

## Layout

Primary marketing sections align to a `1200px` centered container (`.k-wrap`), while focused Read/Operate subpages narrow intentionally for reading comfort (`960px` on `/changelog/`, `1040px` on `/download/`), all using `16px` mobile and `24px` desktop (`>= 640px`) horizontal gutters.

Homepage sections open with `112px` top spacing (`76px` at `<= 768px`) in this exact cadence:

1. Centered Hero & full-width (`1200px`) interactive workspace stage + continuous platform marquee (`Hero`)
2. Interactive feature stages: light/dark theme comparison slider, live outline & anchor explorer, and `⌘K` Global Search + 24s DeepSeek demo recording (`Features`)
3. Asymmetric 5-card visual capability overview (`BentoGrid`)
4. Dual-orbit platform constellation + expandable 6-column directory (`Platforms`)
5. Full-bleed dual-row Chrome Web Store user reviews marquee (`ReviewsMarquee`)
6. Three-column privacy guarantees + split closing CTA panel (`FinalCta`)
7. Seamless four-column footer (`Footer`)

Responsive breakpoints: `640px` (`sm`), `768px` (`md`), `960px` (single-row changelog toolbar), and `1024px` (`lg`, desktop vs compact mobile/tablet sub-navbar switch).

## Elevation & Depth

Depth relies on razor-thin `0.5px` optical hairline rings (`box-shadow: 0 0 0 0.5px ...`) combined with soft tonal layering (`--bg-soft`) and diffuse ambient shadows reserved strictly for hero/comparison stages and floating controls. Resting content cards stay flat against the canvas.

### Shadow Vocabulary

- **Hairline Card (`--shadow`)** (`0 0 0 0.5px rgba(24, 24, 27, 0.08), 0 1px 2px 0 rgba(24, 24, 27, 0.04)`): Default optical edge for cards, secondary buttons, directory tiles, and split panels.
- **Floating Control (`--shadow-md`)** (`0 0 0 0.5px rgba(24, 24, 27, 0.09), 0 12px 28px -12px rgba(24, 24, 27, 0.12), 0 2px 6px -1px rgba(24, 24, 27, 0.05)`): Skip links, popovers, and elevated hover states.
- **Workspace Stage Frame (`.k-stage-frame`)** (`0 0 0 1px rgba(24, 24, 27, 0.075), 0 24px 60px -22px rgba(24, 24, 27, 0.14), 0 4px 14px -4px rgba(24, 24, 27, 0.05)`): Full-width interactive Hero and Theme Comparison windows (deepens cleanly in dark mode).

### Named Rules

**The Zero Nested-Card Rule.** Preview bands inside Bento cards, split explorers, and closing CTAs separate from copy with a flat soft-surface band and a `0.5px` divider—never a bordered, shadowed card nested inside another card.

## Shapes

Controls reject full-pill `999px` capsules in favor of crisp architectural rectangles: `6px` for micro-badges and `<kbd>` chips, `8px–9px` for buttons, filter tabs, and directory tiles, `10px` for icon plates and notice callouts, `14px` for review and install channel cards, `16px` for integrated split panels and Hero windows, and `18px` for flat soft-surface pillar blocks. Circular geometry is reserved solely for user/contributor avatars, timeline dots, the theme-slider drag knob, and the orbital platform constellation.

## Components

### Buttons

- **Shape:** Micro-rounded rectangle (`9px` default `41px` tall, `8px` compact `.k-btn-sm` `35px` tall).
- **Primary (`.k-btn-primary`):** Solid action ink (`#18181b` light / `#f4f4f5` dark) with inverted text, `0 18px` padding, subtle `0.5px` upward hover lift.
- **Secondary (`.k-btn-secondary`):** Card background with `--shadow` hairline ring, shifting to `--bg-soft` on hover.
- **Focus:** Universal `2px solid var(--accent)` focus ring with `2px` offset.

### Navigation (`.k-head`)

- **Style:** Sticky translucent canvas (`54px` mobile / `64px` `>= 768px`) with zero border at scroll top and a `0.5px` bottom hairline once scrolled (`data-scrolled="true"`).
- **Responsive & Active State:** Desktop single-row links switch at `lg` (`1024px`) to a compact single-row scrollable sub-bar below `1024px` so labels never wrap to two lines on tablets. Current routes and the compact `k-btn-secondary k-btn-sm` Install button carry `aria-current="page"` with a subtle `--wash` highlight, alongside the radial light/dark toggle, language switcher, and CDN-cached GitHub star count.

### Integrated Split Panels (`.k-panel-card`)

- **Corner Style:** `16px` outer radius with `overflow: hidden`.
- **Background:** Flat `--bg-soft` visual band separated by a `0.5px` divider from the `--card` copy area under a single `--shadow` hairline.

### Platform Directory Tiles (`.k-agent-card`)

- **Role:** Shared rectangular tile pattern used across both the homepage expandable directory (6 columns) and `/download/` supported platform lists (4 columns).
- **Dark-Mode Icon Parity:** True monochrome black icons (`ChatGPT`, `Tampermonkey`, `GitHub`, `DeepSeek Harness`) apply `.icon-invert-on-dark`; icons with opaque or colored fills remain un-inverted.

### Editorial Changelog Timeline (`.cl-*`)

- **Structure:** Centered `960px` masthead, responsive filter/search toolbar (`role="group"` series & category chips + `/` keyword search, two rows below `960px`, single row `>= 960px`), and a 3-column sticky timeline (`168px` sticky version, ISO release date, badge & counts | `28px` hairline rail & dot | calm `15px` reading column with calibrated category SVGs, hairline `.cl-notice` callouts, and `@username` circular GitHub contributor avatars).

### Download & Install Channels (`.dl-*`)

- **Structure:** Centered `1040px` masthead with synced release version, 3-column Official Browser Stores tier (with progressive Edge/Firefox browser detection), 3-column Userscripts & Safari Experimental tier (preserving `#userscript` and `#safari` anchors), unified GitHub Releases & store-rollout horizontal band, shared `.k-agent-card` platform directory, and 3-column Quick Start panel with `<kbd>` keycaps.

### Signature Components

- **Interactive Workspace Stage (`WorkspaceWindow`):** Full-width live HTML/CSS recreation of an AI chat beside Ophel's Outline / Chats / Prompts panel, reused across both the Hero centerpiece and the dual-layer light/dark comparison slider.
- **Dual-Row Reviews Marquee (`ReviewsMarquee`):** Full Chrome Web Store 5-star review catalog rendered as `340px` (`292px` mobile) neutral hairline cards with edge fade masks, opposite-direction smooth scrolling, hover/offscreen/reduced-motion pause, and explicit Pause/Resume control.

## Do's and Don'ts

### Do:

- **Do** keep ≥95% of each viewport neutral (`#ffffff` / `#f7f7f8` or `#0e0f11` / `#15171a`), use monochrome selection and underlined neutral text links, reserve flame orange for sparse focal markers and search match highlights, and scope warm rose strictly to Sponsor Angel Support.
- **Do** separate preview graphics from card copy with flat tonal bands and `0.5px` dividers (`.k-panel-card`).
- **Do** maintain full light/dark theme parity, apply `.icon-invert-on-dark` only to true alpha-transparent monochrome black icons, and keep all functional text ≥`12px` with ≥4.5:1 contrast.
- **Do** preserve all real Chrome Web Store reviews in `ReviewsMarquee`, `#safari`/`#userscript` anchors on `/download/`, and the hidden `.footer-tooltivity-link` anchor in `Footer.astro`.

### Don't:

- **Don't** add eyebrow kickers above headings, gradient text, colored radial background halos, or rows of `rounded-full` platform/browser capsules.
- **Don't** nest shadowed cards inside rounded containers.
- **Don't** reintroduce heavy dark-blue/black full-width bands that break the continuous light-mode canvas.
- **Don't** use Unicode emoji in place of Lucide or authored SVG UI icons.
