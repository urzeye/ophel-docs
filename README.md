# Ophel Atlas Documentation & Website

This repository contains the unified Astro marketing site, documentation site, data sync scripts, and Cloudflare Worker router for [Ophel Atlas](https://github.com/urzeye/ophel).

- Website: <https://ophel.app>
- Documentation (English): <https://ophel.app/docs/>
- Documentation (中文): <https://ophel.app/docs/zh/>

Ophel Atlas is a browser extension and userscript that adds a real-time outline, chat folders and tags, prompt templates, multi-format export, and global search to 16 built-in AI chat platforms plus community Site Packs.

## Repository layout

```text
.
├── changelog.mdx / zh/changelog.mdx     # Synced release data parsed by landing/src/lib/changelog.ts
├── landing/                             # Unified Astro site (marketing pages + /docs/* + /docs/zh/*)
│   ├── src/content/docs/en/             # English MDX documentation pages
│   ├── src/content/docs/zh/             # Chinese MDX documentation pages (mirrored structure)
│   ├── src/components/docs/             # Docs layout, sidebar, TOC, callouts, tabs, snippets
│   ├── src/lib/docs-nav.ts              # Bilingual docs sidebar tree, breadcrumbs & pagination
│   ├── src/pages/docs/                  # Static route generators for /docs/* and /docs/zh/*
│   └── public/images/                   # Screenshots, icons (synced with ophel), and panel media
├── scripts/
│   ├── sync.mjs                         # Runs all sync scripts in order (`pnpm sync` / `pnpm sync:local`)
│   ├── sync-changelog.mjs               # Generates changelog.mdx and zh/changelog.mdx from the ophel repo
│   ├── sync-supporters.mjs              # Syncs supporters.json and sponsor QR assets from the ophel repo
│   └── sync-contributors.mjs            # Syncs .all-contributorsrc and first-contribution dates
└── worker/                              # Cloudflare Worker router for ophel.app
```

## Unified Astro site (`landing/`)

The `landing/` directory builds the entire `ophel.app` site statically—including `/`, `/zh/`, `/download/`, `/zh/download/`, `/changelog/`, `/zh/changelog/`, `/sponsor/`, `/zh/sponsor/`, `/thanks/`, `/zh/thanks/`, `/privacy/`, `/zh/privacy/`, `/uninstall/`, `/docs/*`, and `/docs/zh/*`:

- Documentation pages use `@astrojs/mdx` + Astro Content Collections (`landing/src/content.config.ts`) and share `BaseLayout.astro`, `Navbar.astro`, `Footer.astro`, `DESIGN.md`, and the circular light/dark theme switcher.
- Shared MDX components (`Note`, `Tip`, `Warning`, `Card`, `CardGroup`, `Steps`, `Step`, `Tabs`, `Tab`, `Accordion`, `AccordionGroup`) are registered globally via `DocsMdxContent.astro`.
- Reusable snippets live in `landing/src/components/docs/snippets/` (`@docs/snippets/*`):
  - `icon` — inline `/images/icons/*` SVG/PNG icons with dark-mode adaptation.
  - `shortcut` — cross-platform Windows/Linux & macOS keyboard shortcut badges and legend.
  - `docs-video` — MP4 video wrapper.
  - `theme-preset-grid` — visual grid of all 24 built-in theme presets.
- Legacy redirects (including `/docs/changelog` → `/changelog/`, `/docs/site-packs/*`, `/docs/data/migration`, and `/docs/images/*` → `/images/*`) are configured in `landing/astro.config.mjs` and `landing/public/_redirects`.

Run locally:

```bash
pnpm --dir landing install
pnpm --dir landing dev
```

Run checks and build:

```bash
pnpm --dir landing typecheck
pnpm --dir landing format:check
pnpm --dir landing build
```

## Syncing data from `ophel`

Run all data sync scripts in order (changelog, supporters & sponsor QR assets, and contributors):

```bash
pnpm sync            # fetch all from GitHub
pnpm sync:local      # read all from a local ../ophel checkout
```

You can also run individual scripts:

- `pnpm sync:changelog` / `node scripts/sync-changelog.mjs --local` — generates `changelog.mdx` and `zh/changelog.mdx` from `../ophel/CHANGELOG*.md` (also runs weekly via `.github/workflows/sync-changelog.yml`). Do not manually edit generated changelog MDX files.
- `pnpm sync:supporters` / `node scripts/sync-supporters.mjs --local` — syncs `landing/src/data/supporters.json` and `landing/public/media/sponsor/` (also runs daily via `.github/workflows/sync-supporters.yml`).
- `pnpm sync:contributors` / `node scripts/sync-contributors.mjs --local` — syncs `landing/src/data/contributors.json` from `.all-contributorsrc` (also runs daily via `.github/workflows/sync-supporters.yml`).

## Cloudflare Worker

The `worker/` directory routes production traffic on `ophel.app`:

- `/.well-known/*` passes through directly.
- Legacy `/docs/images/*` requests permanently redirect (`301`) to `/images/*`.
- All other paths (both landing pages and `/docs/*`) are forwarded directly to the Cloudflare Pages deployment.

```bash
pnpm --dir worker install
pnpm --dir worker dev
pnpm --dir worker typecheck
pnpm --dir worker deploy
```

## Uninstall survey

When a user uninstalls the extension, the browser opens `https://ophel.app/uninstall/` (configured via `chrome.runtime.setUninstallURL` in the `ophel` repo with version, browser, language, and install-age query parameters).

- Page source: `landing/src/pages/uninstall/index.astro` (supports all 11 UI languages).
- Submissions go directly to PostHog (`POSTHOG_API_KEY` / `POSTHOG_HOST` at the top of that file) as `uninstall_survey_submitted` events with a random `distinct_id` and no personal identifiers.

## Contributing & style

See [CONTRIBUTING.md](CONTRIBUTING.md) and [AGENTS.md](AGENTS.md) for terminology, bilingual mirroring rules, and verification requirements.

## Related links

- Main repository: <https://github.com/urzeye/ophel>
- Issues & feedback: <https://github.com/urzeye/ophel/issues>
