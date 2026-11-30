---
name: Ophel Atlas Landing
description: Calm, Kettu-calibrated neutral desktop-instrument marketing surface with dual light/dark themes and a single restrained teal accent.
colors:
  accent-teal: '#0b6e69'
  accent-teal-strong: '#085955'
  accent-teal-dark: '#2dd4bf'
  canvas-light: '#ffffff'
  surface-soft-light: '#f7f7f8'
  rim-light: '#f1f1f3'
  title-light: '#141417'
  ink-light: '#27272a'
  muted-light: '#52525b'
  faint-light: '#5e5e68'
  canvas-dark: '#0e0f11'
  surface-soft-dark: '#15171a'
  card-dark: '#141619'
  title-dark: '#f5f5f7'
  ink-dark: '#e4e4e7'
  muted-dark: '#a1a1aa'
  faint-dark: '#92929d'
  amber-star: '#b45309'
  tag-blue: '#2563eb'
  tag-violet: '#7c3aed'
typography:
  display:
    fontFamily: "'Inter Variable', 'Inter', ui-sans-serif, system-ui, -apple-system, 'PingFang SC', 'Segoe UI', sans-serif"
    fontSize: 'clamp(36px, 5.4vw, 74px)'
    fontWeight: 560
    lineHeight: 1.05
    letterSpacing: '-0.035em'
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
    letterSpacing: '-0.01em'
  body:
    fontFamily: "'Inter Variable', 'Inter', ui-sans-serif, system-ui, -apple-system, 'PingFang SC', 'Segoe UI', sans-serif"
    fontSize: '16px'
    fontWeight: 400
    lineHeight: 1.55
  ui:
    fontFamily: "'Inter Variable', 'Inter', ui-sans-serif, system-ui, -apple-system, 'PingFang SC', 'Segoe UI', sans-serif"
    fontSize: '14px'
    fontWeight: 450
    lineHeight: 1.5
  label:
    fontFamily: "'JetBrains Mono Variable', 'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace"
    fontSize: '12px'
    fontWeight: 500
    lineHeight: 1.4
rounded:
  xs: '6px'
  sm: '8px'
  md: '9px'
  lg: '14px'
  xl: '16px'
  surface: '18px'
spacing:
  xs: '8px'
  sm: '12px'
  md: '20px'
  lg: '48px'
  section: '112px'
components:
  button-primary:
    backgroundColor: '{colors.title-light}'
    textColor: '{colors.canvas-light}'
    rounded: '{rounded.md}'
    height: '42px'
    padding: '0 18px'
  button-secondary:
    backgroundColor: '{colors.canvas-light}'
    textColor: '{colors.title-light}'
    rounded: '{rounded.md}'
    height: '42px'
    padding: '0 18px'
  panel-card:
    backgroundColor: '{colors.canvas-light}'
    textColor: '{colors.ink-light}'
    rounded: '{rounded.xl}'
    padding: '20px'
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

Ophel Atlas's landing surface treats the browser extension like a finely tuned desktop reading instrument rather than a loud SaaS campaign. Over 95% of every viewport stays calm pure white in light mode or deep charcoal in dark mode so that crisp interactive UI demonstrations—live outlines, light/dark comparisons, `⌘K` Global Search, and real user voices—carry the visual authority.

Every surface rejects warm ambient aura washes, multi-color gradient headers, eyebrow kickers, and pill-badge clutter. Instead, optical `0.5px` hairline rings, medium-weight display lettering (`540–560`), and generous `112px` section breathing room create an effortless studio rhythm across English and Simplified Chinese.

**Key Characteristics:**

- Pure white (`#ffffff`) and deep charcoal (`#0e0f11`) dual themes toggled seamlessly with a View Transitions radial sweep matching the extension's own theme switch.
- Single restrained deep teal accent reserved strictly for active navigation markers, focus rings, and interactive highlights.
- Integrated single-level split panels with soft top visual bands rather than nested cards inside cards.
- High-sharpness live interactive HTML/CSS product demonstrations paired with clean lazy-loaded video playback.

## Colors

The palette commits to ultra-clean neutral grays anchored by a single calm teal voice so neither light nor dark mode ever competes with the product workspace.

### Primary

- **Deep Instrument Teal** (`accent-teal`): Active outline rows, selected filter highlights, focus rings, return-anchor buttons, and status icons in light mode.
- **Luminous Instrument Teal** (`accent-teal-dark`): High-contrast dark-mode counterpart for active states and highlights.

### Neutral

- **Pure White Canvas** (`canvas-light`) & **Deep Charcoal Canvas** (`canvas-dark`): Primary page ground for light and dark modes.
- **Quiet Soft Surface** (`surface-soft-light`, `surface-soft-dark`): Secondary flat sections, integrated Bento preview bands, and split-panel detail panes.
- **Carbon Title Ink** (`title-light`, `title-dark`): Display headlines, primary buttons (light mode), and active tabs.
- **Body & Secondary Neutral Inks** (`ink-light`, `muted-light`, `faint-light` / dark counterparts): Calibrated for ≥5.4:1 contrast across white and soft gray surfaces so every caption and placeholder exceeds WCAG AA.
- **Warm Review Amber** (`amber-star`): Reserved exclusively for authentic 5-star review icons.

### Named Rules

**The One-Accent Restraint Rule.** Teal appears only on interactive focus, active selection, and small functional indicators—never as full-bleed backgrounds, headline gradients, or decorative ambient blobs.

**The AA Neutral Floor Rule.** Secondary and faint metadata text never drop below `#61616b` on light surfaces or `#8e8e98` on dark surfaces, keeping all functional copy at ≥4.5:1 contrast.

## Typography

**Display & Body Font:** Self-hosted `Inter Variable` (`@fontsource-variable/inter`) paired with `ui-sans-serif, system-ui, -apple-system, 'PingFang SC', 'Segoe UI', sans-serif` (zero third-party font network blocking; Windows resolves CJK cleanly to `Microsoft YaHei UI` and macOS to `PingFang SC`).
**Label/Mono Font:** Self-hosted `JetBrains Mono Variable` (`@fontsource-variable/jetbrains-mono`) with `ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`.

**Character:** Kettu-calibrated neutral grotesque Latin lettering paired with crisp native UI CJK rendering at restrained variable weights (`450–560`). English display type uses tight tracking (`-0.03em` to `-0.035em`), while `:lang(zh)` headlines reset to `letter-spacing: 0` so CJK characters stay balanced and uncramped.

### Hierarchy

- **Display** (`560`, `clamp(36px, 5.4vw, 74px)`, `1.05` / `1.08` ZH line-height): Centered Hero thesis headline only, kept to a single sharp thought.
- **Headline** (`550`, `clamp(30px, 4.1vw, 50px)`, `1.12` line-height): Section headings with `:lang(zh)` zero tracking and no eyebrow kicker.
- **Title** (`600`, `15px`, `1.4` line-height): Bento cards, feature pillars, and panel headings.
- **Body** (`400`, `16px` / lede `16px–18.5px`, `1.55–1.62` line-height): Concise single-sentence section leads capped around `56ch`.
- **UI & Metadata** (`450`, `13.5px–15px`, `tabular-nums`): Navigation links, release pill, channel row, and platform marquee labels — kept above `13.5px` so Windows ClearType/antialiased rendering stays crisp.
- **Label** (`500`, `12px` floor, `tabular-nums`): Compact workspace controls, code headers, and keyboard shortcuts—never smaller than `12px`.

### Named Rules

**The 560 Weight Ceiling Rule.** Display and section headings stay within `540–560` weight so CJK glyphs remain crisp and airy rather than heavy blocks.

**The 12px Functional Floor Rule.** No functional label, code header, or metadata tag renders below `12px`.

## Layout

Content aligns to a `1200px` centered container (`.k-wrap`) with `16px` mobile and `24px` desktop horizontal gutters. Major sections open with `112px` top spacing (`76px` on mobile) and alternate compositions cleanly: centered full-width interactive Hero stage → full-width split comparison slider → integrated two-pane outline explorer → asymmetric `0.44fr / 0.56fr` `⌘K` search & video showcase → orbital platform constellation + borderless 6-column expandable directory → asymmetric `2:4` + `2:2:2` Bento grid → full-bleed harmonious dual-row reviews marquee → three-column privacy guarantees + split closing CTA panel → seamless four-column footer.

## Elevation & Depth

Depth relies on razor-thin `0.5px` optical hairline rings (`box-shadow: 0 0 0 0.5px ...`) combined with diffuse, wide-radius ambient shadows reserved strictly for hero and comparison stages. Resting cards stay flat against the canvas.

### Shadow Vocabulary

- **Hairline Card (`--shadow`)** (`0 0 0 0.5px rgba(24,24,27,0.08), 0 1px 2px 0 rgba(24,24,27,0.04)`): Default crisp edge for review cards, buttons, and split panels.
- **Stage Elevation (`--shadow-lg`)** (`0 0 0 0.5px rgba(24,24,27,0.1), 0 30px 64px -28px rgba(24,24,27,0.2), 0 10px 24px -12px rgba(24,24,27,0.08)`): Primary full-width interactive Hero and Theme Slider windows.

### Named Rules

**The Zero Nested-Card Rule.** Preview bands inside Bento cards, split explorers, and closing CTAs separate from copy with a flat soft-surface band and a `0.5px` divider—never a bordered, shadowed card nested inside another card.

## Shapes

Controls reject full-pill `999px` capsules in favor of crisp architectural rectangles: `8px–9px` for buttons and compact controls, `14px` for marquee review cards, `16px` for integrated split panels and Hero windows, and `18px` for flat soft-surface pillar blocks. Circular geometry is reserved solely for user avatars, the theme-slider drag knob, and the orbital platform constellation.

## Components

### Buttons

- **Shape:** Crisp micro-rounded rectangle (`9px` default, `8px` compact `34px`-tall header/utility size).
- **Primary:** Solid carbon ink (`#18181b` light / `#f4f4f5` dark) with inverted text, `42px` height, `0 18px` horizontal padding.
- **Hover / Focus:** Subtle `0.5px` lift on hover, `2px` teal focus ring with `2px` offset.
- **Secondary:** Pure card ground with `0.5px` hairline ring, shifting to soft surface on hover.

### Integrated Split Panels (`.k-panel-card`)

- **Corner Style:** `16px` rounded outer shell with `overflow: hidden`.
- **Background:** Flat soft-surface visual zone (`--bg-soft`) separated by a `0.5px` divider from the pure card copy zone (`--card`).
- **Shadow Strategy:** Single outer `--shadow` hairline ring; zero inner drop shadows.

### Navigation (`.k-head`)

- **Style:** Sticky translucent canvas (`54px` mobile / `64px` desktop) with zero border at scroll top and a `0.5px` hairline bottom rule once scrolled (`data-scrolled="true"`). Includes a View Transitions radial light/dark toggle beside language, GitHub, and a compact primary install button.

### Signature Components

- **Interactive Workspace Stage (`WorkspaceWindow`)**: Full-width live HTML/CSS recreation of an AI chat beside Ophel's Outline / Chats / Prompts panel, reused as both the Hero centerpiece and the dual-layer light/dark comparison slider.
- **Dual-Row Reviews Marquee (`ReviewsMarquee`)**: Full Chrome Web Store 5-star review catalog rendered as harmonious neutral cards with edge fade masks, opposite-direction smooth scrolling, hover/offscreen/reduced-motion pause, and explicit Pause/Resume control.

## Do's and Don'ts

### Do:

- **Do** keep ≥95% of each viewport neutral (`#ffffff` / `#f7f7f8` or `#0e0f11` / `#15171a`) and reserve teal for active interactive affordances.
- **Do** separate preview graphics from card copy with flat tonal bands and `0.5px` dividers (`.k-panel-card`).
- **Do** maintain full light/dark theme parity and keep all functional text ≥`12px` with ≥4.5:1 contrast.
- **Do** preserve all real Chrome Web Store reviews in `ReviewsMarquee` and the hidden `.footer-tooltivity-link` anchor in `Footer.astro`.

### Don't:

- **Don't** add eyebrow kickers above headings, gradient text, colored radial background halos, or rows of pill-shaped browser/platform capsules.
- **Don't** nest shadowed cards inside rounded containers.
- **Don't** reintroduce heavy dark-blue/black full-width bands that break the continuous light-mode canvas.
- **Don't** use Unicode emoji in place of Lucide/SVG UI icons.
