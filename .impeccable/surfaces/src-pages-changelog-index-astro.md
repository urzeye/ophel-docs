---
version: 1
slug: 'src-pages-changelog-index-astro'
primary_target: 'src/pages/changelog/index.astro'
related_targets: ['src/pages/zh/changelog/index.astro']
---

# Ophel Atlas Changelog (`src/pages/changelog/index.astro`, `src/pages/zh/changelog/index.astro`)

- **Scope**: Bilingual release notes pages (`/changelog/` and `/zh/changelog/`).
- **Visitor mode**: Read.
- **Audience & job**: Existing and evaluating Ophel Atlas users scanning what changed in the latest version, verifying platform bug fixes, or looking up historical releases across 91 versions (`v1.0.0`–`v1.3.7`).
- **Primary action**: Read release updates comfortably, jump directly to a version permalink (`#v1.3.7`), filter by release series/category/keyword (including ISO dates and `@username`), and open the latest download or GitHub Release tag.
- **Constraints**: Build-time read strictly from `src/data/changelog-en.mdx` and `src/data/changelog-zh.mdx` (preserving synced `description="YYYY-MM-DD"` release dates without fabricating missing early dates); preserve full light/dark parity using `DESIGN.md` tokens; strip raw emoji prefixes from category headings in favor of custom calibrated category SVG icons (rocket / sparkles / wrench & screwdriver); render leading release announcements in calm hairline callout notices and per-release `@username` mentions as circular GitHub contributor avatars; properly render nested bullets, `h4` subheadings, links, images, and blockquotes without leaking MDX comments or reference-link definitions.

## Direction contract

- **THESIS**: Frame Ophel Atlas's 90-release history as a calm, scannable editorial release ledger — refusing the legacy boxed pill-badge list in favor of a continuous sticky-metadata timeline where the reading column stays effortless and uncluttered.
- **OWN-WORLD**: Inherits Ophel's pure-white (`#ffffff` / `#f7f7f8`) and deep-charcoal (`#0e0f11` / `#15171a`) neutral canvas, `0.5px` optical hairlines, single deep teal accent (`#0b6e69` light / `#2dd4bf` dark) reserved for the latest release dot, active series/filter states, and focus rings, `Inter Variable` reading prose (`15px`, `1.72` leading, `65–72ch` measure), and `JetBrains Mono Variable` tabular version numbers and issue IDs.
- **STORY**: Visitors immediately see where they are via active navbar state, read the centered masthead and latest release count, scan the newest version (`v1.3.6` with sticky left metadata, latest badge, and semantic change counts) in the first viewport, filter or search across all 90 releases with `/` when looking for a specific site or fix, and jump straight to Download or GitHub Release.
- **FIRST VIEWPORT**: Sticky seamless header with active `Changelog` state; centered `960px` masthead (`Changelog` display title, single-sentence lede, compact release total + GitHub links); quiet single-row series/category/search filter bar; and the top of the 3-column sticky timeline (`164px` sticky version meta | `28px` hairline rail + accent dot | calm prose column) showing the latest release immediately above the fold.
- **FORM**: 3-column sticky editorial timeline ledger inheriting Ophel's established neutral instrument design system (`seed: none (established-world surface)`).
- **FINISH**: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance.
