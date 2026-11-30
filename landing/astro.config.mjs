// @ts-check
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap, { ChangeFreqEnum } from '@astrojs/sitemap';

import tailwindcss from '@tailwindcss/vite';
import react from '@astrojs/react';
import { remarkDocsLinks } from './src/lib/remark-docs-links.mjs';

// https://astro.build/config
// 纯静态输出 —— Cloudflare Pages 无需适配器即可部署
const lastmod = () => new Date().toISOString();
const isBuildCommand = process.argv.includes('build');
const docsComponentsDir = fileURLToPath(new URL('./src/components/docs', import.meta.url));

export default defineConfig({
  output: 'static',
  site: 'https://ophel.app',

  markdown: {
    remarkPlugins: [remarkDocsLinks],
    shikiConfig: {
      themes: {
        light: 'github-light',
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
      // 卸载问卷页不进入 sitemap（页面自身带 noindex）
      filter: (page) => !page.includes('/uninstall'),
      // 多语言 sitemap：/zh/* 页面标注为 zh-CN，其余为 en-US
      i18n: {
        defaultLocale: 'en',
        locales: {
          en: 'en-US',
          zh: 'zh-CN',
        },
      },
      // 为各页面设置爬取优先级与更新频率
      serialize(item) {
        // 首页最高优先级，每周更新
        if (item.url === 'https://ophel.app/' || item.url === 'https://ophel.app/zh/') {
          return {
            ...item,
            changefreq: ChangeFreqEnum.WEEKLY,
            priority: 1.0,
            lastmod: lastmod(),
          };
        }
        // 文档入口页与子页（手动配对 /docs/* 与 /docs/zh/* 双语 hreflang）
        if (item.url.startsWith('https://ophel.app/docs/')) {
          const isDocsRoot =
            item.url === 'https://ophel.app/docs/' || item.url === 'https://ophel.app/docs/zh/';
          const isZhDoc = item.url.startsWith('https://ophel.app/docs/zh/');
          const enUrl = isZhDoc
            ? item.url.replace('https://ophel.app/docs/zh/', 'https://ophel.app/docs/')
            : item.url;
          const zhUrl = isZhDoc
            ? item.url
            : item.url.replace('https://ophel.app/docs/', 'https://ophel.app/docs/zh/');
          return {
            ...item,
            changefreq: isDocsRoot ? ChangeFreqEnum.WEEKLY : ChangeFreqEnum.MONTHLY,
            priority: isDocsRoot ? 0.85 : 0.75,
            lastmod: lastmod(),
            links: [
              { lang: 'en-US', url: enUrl },
              { lang: 'zh-CN', url: zhUrl },
            ],
          };
        }
        // changelog 页面月度更新
        if (item.url.includes('/changelog')) {
          return {
            ...item,
            changefreq: ChangeFreqEnum.MONTHLY,
            priority: 0.8,
            lastmod: lastmod(),
          };
        }
        // download 页面较稳定
        if (item.url.includes('/download')) {
          return {
            ...item,
            changefreq: ChangeFreqEnum.MONTHLY,
            priority: 0.9,
            lastmod: lastmod(),
          };
        }
        // sponsor 页面随支持者更新
        if (item.url.includes('/sponsor')) {
          return {
            ...item,
            changefreq: ChangeFreqEnum.MONTHLY,
            priority: 0.7,
            lastmod: lastmod(),
          };
        }
        // thanks 鸣谢页
        if (item.url.includes('/thanks')) {
          return {
            ...item,
            changefreq: ChangeFreqEnum.MONTHLY,
            priority: 0.7,
            lastmod: lastmod(),
          };
        }
        // 隐私政策极少变更
        if (item.url.includes('/privacy')) {
          return {
            ...item,
            changefreq: ChangeFreqEnum.YEARLY,
            priority: 0.3,
            lastmod: lastmod(),
          };
        }
        // 其余页面默认
        return {
          ...item,
          changefreq: ChangeFreqEnum.MONTHLY,
          priority: 0.6,
          lastmod: lastmod(),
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
