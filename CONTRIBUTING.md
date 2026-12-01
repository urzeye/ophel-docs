# Contributing to Ophel Atlas Documentation

Thank you for helping improve the Ophel Atlas documentation and website.

## Before you edit

- Verify every default value, keyboard shortcut, permission, capability, and settings path against the [ophel](https://github.com/urzeye/ophel) source code.
- Keep English (`src/content/docs/en/*.mdx`) and Chinese (`src/content/docs/zh/*.mdx`) pages structurally mirrored. Every internal link inside Chinese docs must start with `/zh/` (or `/docs/zh/`).
- Do not edit `src/data/changelog-en.mdx` or `src/data/changelog-zh.mdx` directly—they are generated from `ophel/CHANGELOG*.md` via `node scripts/sync-changelog.mjs`.
- Follow the terminology and MDX conventions in [AGENTS.md](AGENTS.md).

## Local development

1. Fork and clone this repository, then create a branch for your changes.
2. Install dependencies and start the unified Astro dev server (serves both the marketing pages and `/docs/*`):

   ```bash
   pnpm install
   pnpm dev
   ```

## Verification before opening a PR

Run these checks at the repository root:

```bash
pnpm typecheck
pnpm format:check
pnpm build
```

## Writing guidelines

- Write clearly and directly in plain language for users.
- Use active voice, second person ("you"), and sentence case headings.
- Keep product terms consistent with the UI labels in `ophel/src/locales/{en,zh-CN}/index.ts` (for example, **Site Packs** / **适配中心**, **Chats** / **对话**, **Global Search** / **全局搜索**).
- Preserve existing frontmatter `icon` and `keywords` fields, avoid putting JSX tags inside Markdown headings, and use `@docs/snippets/icon`, `@docs/snippets/shortcut`, and `@docs/snippets/docs-video` for icons, shortcuts, and MP4 videos.
