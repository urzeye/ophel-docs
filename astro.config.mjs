// @ts-check
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap, { ChangeFreqEnum } from '@astrojs/sitemap';

import tailwindcss from '@tailwindcss/vite';
import react from '@astrojs/react';
import { remarkDocsLinks } from './src/lib/remark-docs-links.mjs';
import { remarkDocsCallouts } from './src/lib/remark-docs-callouts.mjs';
import { rehypeDocsImages } from './src/lib/rehype-docs-images.mjs';
import { getRouteLastModifiedIso } from './src/lib/git-lastmod.mjs';

// https://astro.build/config
// 纯静态输出 —— Cloudflare Pages 无需适配器即可部署
const isBuildCommand = process.argv.includes('build');
const docsComponentsDir = fileURLToPath(new URL('./src/components/docs', import.meta.url));
const SITE_ORIGIN = 'https://ophel.app';

/**
 * Builds consistent bilingual `hreflang` alternates (`en`, `zh-CN`, `x-default`)
 * matching `<head>` tags across both landing pages and documentation routes.
 * @param {string} url
 */
function buildSitemapHreflangLinks(url) {
  if (url.startsWith(`${SITE_ORIGIN}/docs/`)) {
    const isZhDoc = url.startsWith(`${SITE_ORIGIN}/docs/zh/`);
    const enUrl = isZhDoc ? url.replace(`${SITE_ORIGIN}/docs/zh/`, `${SITE_ORIGIN}/docs/`) : url;
    const zhUrl = isZhDoc ? url : url.replace(`${SITE_ORIGIN}/docs/`, `${SITE_ORIGIN}/docs/zh/`);
    return [
      { lang: 'x-default', url: enUrl },
      { lang: 'en', url: enUrl },
      { lang: 'zh-CN', url: zhUrl },
    ];
  }

  const pathname = new URL(url).pathname;
  const isZhLanding = pathname === '/zh/' || pathname.startsWith('/zh/');
  const enPath = isZhLanding ? pathname.replace(/^\/zh\//, '/') : pathname;
  const zhPath = isZhLanding ? pathname : `/zh${pathname === '/' ? '/' : pathname}`;
  const enUrl = `${SITE_ORIGIN}${enPath}`;
  const zhUrl = `${SITE_ORIGIN}${zhPath}`;
  return [
    { lang: 'x-default', url: enUrl },
    { lang: 'en', url: enUrl },
    { lang: 'zh-CN', url: zhUrl },
  ];
}

export default defineConfig({
  output: 'static',
  site: SITE_ORIGIN,
  prefetch: {
    prefetchAll: true,
    defaultStrategy: 'hover',
  },

  markdown: {
    remarkPlugins: [remarkDocsLinks, remarkDocsCallouts],
    rehypePlugins: [rehypeDocsImages],
    shikiConfig: {
      themes: {
        light: 'github-light-high-contrast',
        dark: 'github-dark',
      },
      defaultColor: false,
    },
  },

  redirects: {
    '/docs/changelog': '/changelog/',
    '/docs/zh/changelog': '/zh/changelog/',
    '/docs/index': '/docs/',
    '/docs/zh/index': '/docs/zh/',
    '/docs/introduction': '/docs/',
    '/docs/zh/introduction': '/docs/zh/',
    '/docs/enhancements/site-extensions/index': '/docs/enhancements/site-extensions/',
    '/docs/zh/enhancements/site-extensions/index': '/docs/zh/enhancements/site-extensions/',
    '/docs/data/migration': '/docs/data/backup-sync/',
    '/docs/zh/data/migration': '/docs/zh/data/backup-sync/',
    '/docs/site-packs': '/docs/enhancements/site-extensions/',
    '/docs/site-packs/installation': '/docs/enhancements/site-extensions/installation/',
    '/docs/site-packs/capabilities': '/docs/enhancements/site-extensions/capabilities/',
    '/docs/site-packs/authoring': '/docs/enhancements/site-extensions/authoring/',
    '/docs/site-packs/faq': '/docs/enhancements/site-extensions/faq/',
    '/docs/zh/site-packs': '/docs/zh/enhancements/site-extensions/',
    '/docs/zh/site-packs/installation': '/docs/zh/enhancements/site-extensions/installation/',
    '/docs/zh/site-packs/capabilities': '/docs/zh/enhancements/site-extensions/capabilities/',
    '/docs/zh/site-packs/authoring': '/docs/zh/enhancements/site-extensions/authoring/',
    '/docs/zh/site-packs/faq': '/docs/zh/enhancements/site-extensions/faq/',
  },

  integrations: [
    mdx(),
    sitemap({
      // 卸载问卷页与 404 页不进入 sitemap（页面自身带 noindex）
      filter: (page) => !page.includes('/uninstall') && !page.includes('/404'),
      // 为各页面设置爬取优先级、更新频率、真实 git lastmod 与完整双语 hreflang
      serialize(item) {
        const pathname = new URL(item.url).pathname;
        const lastmod = getRouteLastModifiedIso(pathname);
        const links = buildSitemapHreflangLinks(item.url);
        const base = {
          ...item,
          ...(lastmod ? { lastmod } : {}),
          links,
        };

        // 首页最高优先级，每周更新
        if (item.url === `${SITE_ORIGIN}/` || item.url === `${SITE_ORIGIN}/zh/`) {
          return {
            ...base,
            changefreq: ChangeFreqEnum.WEEKLY,
            priority: 1.0,
          };
        }
        // 文档入口页与子页
        if (item.url.startsWith(`${SITE_ORIGIN}/docs/`)) {
          const isDocsRoot =
            item.url === `${SITE_ORIGIN}/docs/` || item.url === `${SITE_ORIGIN}/docs/zh/`;
          return {
            ...base,
            changefreq: isDocsRoot ? ChangeFreqEnum.WEEKLY : ChangeFreqEnum.MONTHLY,
            priority: isDocsRoot ? 0.9 : 0.8,
          };
        }
        // changelog 页面月度更新
        if (item.url.includes('/changelog')) {
          return {
            ...base,
            changefreq: ChangeFreqEnum.MONTHLY,
            priority: 0.8,
          };
        }
        // 高意图平台专题与对比落地页
        if (
          item.url.includes('/chatgpt/') ||
          item.url.includes('/gemini/') ||
          item.url.includes('/compare/')
        ) {
          return {
            ...base,
            changefreq: ChangeFreqEnum.MONTHLY,
            priority: 0.9,
          };
        }
        // download 页面较稳定
        if (item.url.includes('/download')) {
          return {
            ...base,
            changefreq: ChangeFreqEnum.MONTHLY,
            priority: 0.9,
          };
        }
        // sponsor 页面随支持者更新
        if (item.url.includes('/sponsor')) {
          return {
            ...base,
            changefreq: ChangeFreqEnum.MONTHLY,
            priority: 0.7,
          };
        }
        // thanks 鸣谢页
        if (item.url.includes('/thanks')) {
          return {
            ...base,
            changefreq: ChangeFreqEnum.MONTHLY,
            priority: 0.7,
          };
        }
        // 隐私政策极少变更
        if (item.url.includes('/privacy')) {
          return {
            ...base,
            changefreq: ChangeFreqEnum.YEARLY,
            priority: 0.3,
          };
        }
        // 其余页面默认
        return {
          ...base,
          changefreq: ChangeFreqEnum.MONTHLY,
          priority: 0.6,
        };
      },
    }),
    react(),
  ],

  vite: {
    // 隔离 build 与 dev 的 Vite 预构建缓存，避免 `astro build` 写入 production 版
    // `react/jsx-dev-runtime`（exports.jsxDEV = void 0）破坏运行中的 `astro dev`
    cacheDir: isBuildCommand ? 'node_modules/.vite-build' : 'node_modules/.vite',
    resolve: {
      alias: {
        '@docs': docsComponentsDir,
      },
    },
    plugins: [tailwindcss()],
  },
});
