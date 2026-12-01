import type { APIRoute } from 'astro';
import { buildDocsSearchIndex } from '../../lib/docs-search';

export const GET: APIRoute = async () => {
  const index = await buildDocsSearchIndex('en');
  return new Response(JSON.stringify(index), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
    },
  });
};
