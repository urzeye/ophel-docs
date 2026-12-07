import type { APIRoute } from 'astro';
import { buildChangelogRssXml } from '../lib/rss';

export const prerender = true;

export const GET: APIRoute = () => {
  return new Response(buildChangelogRssXml('en'), {
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
    },
  });
};
