import type { APIRoute } from 'astro';
import { getCollection, type CollectionEntry } from 'astro:content';
import { docIdToSlug } from '../../../lib/docs-links';
import { getDocMarkdownSource, resolveDocFilePath } from '../../../lib/docs-meta';

export async function getStaticPaths() {
  const allDocs = await getCollection('docs');
  const zhDocs = allDocs.filter((entry) => entry.id === 'zh' || entry.id.startsWith('zh/'));

  return zhDocs.map((entry) => ({
    params: { slug: docIdToSlug(entry.id) ?? 'index' },
    props: { entry },
  }));
}

export const GET: APIRoute = ({ props }) => {
  const { entry } = props as { entry: CollectionEntry<'docs'> };
  const absPath = resolveDocFilePath(entry.filePath, entry.id);
  const md = getDocMarkdownSource(absPath, entry.data.title, entry.data.description);
  return new Response(md, {
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
    },
  });
};
