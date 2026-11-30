# Contributing to Ophel Atlas Documentation

Thank you for helping improve the Ophel Atlas documentation and website.

## Before you edit

- Verify every default value, keyboard shortcut, permission, capability, and settings path against the [ophel](https://github.com/urzeye/ophel) source code.
- Keep English (`landing/src/content/docs/en/*.mdx`) and Chinese (`landing/src/content/docs/zh/*.mdx`) pages structurally mirrored. Every internal link inside Chinese docs must start with `/zh/` (or `/docs/zh/`).
- Do not edit `changelog.mdx` or `zh/changelog.mdx` directly—they are generated from `ophel/CHANGELOG*.md` via `node scripts/sync-changelog.mjs`.
- Follow the terminology and MDX conventions in [AGENTS.md](AGENTS.md).

## Local development

1. Fork and clone this repository, then create a branch for your changes.
2. Install dependencies and start the unified Astro dev server (serves both the landing pages and `/docs/*`):

   ```bash
   pnpm --dir landing install
   pnpm --dir landing dev
   ```

## Verification before opening a PR

Run the checks relevant to the files you changed:

- **Website & Docs (`landing/`)**:

  ```bash
  pnpm --dir landing typecheck
  pnpm --dir landing format:check
  pnpm --dir landing build
  ```

- **Cloudflare Worker (`worker/`)**:

  ```bash
  pnpm --dir worker typecheck
  ```

## Writing guidelines

- Write clearly and directly in plain language for users.
- Use active voice, second person ("you"), and sentence case headings.
- Keep product terms consistent with the UI labels in `ophel/src/locales/{en,zh-CN}/index.ts` (for example, **Site Packs** / **适配中心**, **Chats** / **对话**, **Global Search** / **全局搜索**).
- Preserve existing frontmatter `icon` and `keywords` fields, avoid putting JSX tags inside Markdown headings, and use `@docs/snippets/icon`, `@docs/snippets/shortcut`, and `@docs/snippets/docs-video` for icons, shortcuts, and MP4 videos.
