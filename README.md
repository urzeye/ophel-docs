# Ophel Atlas Documentation & Website

This repository contains the unified Astro marketing site, documentation site, and data sync scripts for [Ophel Atlas](https://github.com/urzeye/ophel).

- Website: <https://ophel.app>
- Documentation (English): <https://ophel.app/docs/>
- Documentation (中文): <https://ophel.app/docs/zh/>

Ophel Atlas is a browser extension and userscript that adds a real-time outline, chat folders and tags, prompt templates, multi-format export, and global search to 16 built-in AI chat platforms plus community Site Packs.

## Repository layout

```text
.
├── astro.config.mjs                     # Unified Astro site config, redirects, sitemap & prefetch
├── src/
│   ├── content/docs/en/                 # English MDX documentation pages
│   ├── content/docs/zh/                 # Chinese MDX documentation pages (mirrored structure)
│   ├── components/docs/                 # Docs layout, sidebar, TOC, callouts, tabs, snippets
│   ├── data/                            # Synced changelog MDX, supporters.json & contributors.json
│   ├── lib/docs-nav.ts                  # Bilingual docs sidebar tree, breadcrumbs & pagination
│   └── pages/                           # Static route generators for marketing pages, /docs/* & /docs/zh/*
├── public/
│   ├── images/                          # Screenshots, icons (synced with ophel), and panel media
│   ├── _redirects                       # Cloudflare Pages legacy redirects & /docs/images/* rewrite
│   └── _headers                         # Cloudflare Pages caching, canonical & security headers
└── scripts/
    ├── sync.mjs                         # Runs all sync scripts in order (`pnpm sync` / `pnpm sync:local`)
    ├── sync-changelog.mjs               # Generates src/data/changelog-{en,zh}.mdx from the ophel repo
    ├── sync-supporters.mjs              # Syncs src/data/supporters.json and sponsor QR assets
    └── sync-contributors.mjs            # Syncs .all-contributorsrc and first-contribution dates
```

## Unified Astro site

The repository root builds the entire `ophel.app` site statically—including `/`, `/zh/`, `/download/`, `/zh/download/`, `/changelog/`, `/zh/changelog/`, `/sponsor/`, `/zh/sponsor/`, `/thanks/`, `/zh/thanks/`, `/privacy/`, `/zh/privacy/`, `/uninstall/`, `/docs/*`, and `/docs/zh/*`:

- Documentation pages use `@astrojs/mdx` + Astro Content Collections (`src/content.config.ts`) and share `BaseLayout.astro`, `Navbar.astro`, `Footer.astro`, `DESIGN.md`, and the circular light/dark theme switcher.
- Shared MDX components (`Note`, `Tip`, `Warning`, `Card`, `CardGroup`, `Steps`, `Step`, `Tabs`, `Tab`, `Accordion`, `AccordionGroup`) are registered globally via `DocsMdxContent.astro`.
- Reusable snippets live in `src/components/docs/snippets/` (`@docs/snippets/*`):
  - `icon` — inline `/images/icons/*` SVG/PNG icons with dark-mode adaptation.
  - `shortcut` — cross-platform Windows/Linux & macOS keyboard shortcut badges and legend.
  - `docs-video` — MP4 video wrapper.
  - `theme-preset-grid` — visual grid of all 24 built-in theme presets.
- Legacy redirects (including `/docs/changelog` → `/changelog/`, `/docs/site-packs/*`, `/docs/data/migration`, and `/docs/images/*` → `/images/*`) are configured in `astro.config.mjs` and `public/_redirects`.

Run locally:

```bash
pnpm install
pnpm dev
```

Run checks and build:

```bash
pnpm typecheck
pnpm format:check
pnpm build
```

## Syncing data from `ophel`

Run all data sync scripts in order (changelog, supporters & sponsor QR assets, and contributors):

```bash
pnpm sync            # fetch all from GitHub
pnpm sync:local      # read all from a local ../ophel checkout
```

You can also run individual scripts:

- `pnpm sync:changelog` / `node scripts/sync-changelog.mjs --local` — generates `src/data/changelog-en.mdx` and `src/data/changelog-zh.mdx` from `../ophel/CHANGELOG*.md` (also runs weekly via `.github/workflows/sync-changelog.yml`). Do not manually edit generated changelog MDX files.
- `pnpm sync:supporters` / `node scripts/sync-supporters.mjs --local` — syncs `src/data/supporters.json` and `public/media/sponsor/` (also runs daily via `.github/workflows/sync-supporters.yml`).
- `pnpm sync:contributors` / `node scripts/sync-contributors.mjs --local` — syncs `src/data/contributors.json` from `.all-contributorsrc` (also runs daily via `.github/workflows/sync-supporters.yml`).

## Deployment

The entire `ophel.app` site (marketing pages, `/docs/*`, `/docs/zh/*`, `/llms.txt`, and `/404.html`) builds statically from the repository root (`pnpm build` → `dist/`) and deploys directly to Cloudflare Pages with `ophel.app` bound as a Custom Domain. Legacy URL redirects and caching/security headers are handled natively via `public/_redirects` and `public/_headers`.

## Uninstall survey

When a user uninstalls the extension, the browser opens `https://ophel.app/uninstall/` (configured via `chrome.runtime.setUninstallURL` in the `ophel` repo with version, browser, language, and install-age query parameters).

- Page source: `src/pages/uninstall/index.astro` (supports all 11 UI languages).
- Submissions go directly to PostHog (`POSTHOG_API_KEY` / `POSTHOG_HOST` at the top of that file) as `uninstall_survey_submitted` events with a random `distinct_id` and no personal identifiers.

## Contributing & style

See [CONTRIBUTING.md](CONTRIBUTING.md) and [AGENTS.md](AGENTS.md) for terminology, bilingual mirroring rules, and verification requirements.

## Related links

- Main repository: <https://github.com/urzeye/ophel>
- Issues & feedback: <https://github.com/urzeye/ophel/issues>
