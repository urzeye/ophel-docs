import type { APIRoute } from 'astro';
import { getChangelogReleases } from '../../../lib/changelog';

export const prerender = true;

export const GET: APIRoute = () => {
  const releases = getChangelogReleases('zh');
  return new Response(JSON.stringify(releases), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
    },
  });
};
