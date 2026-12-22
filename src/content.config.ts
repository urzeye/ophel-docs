import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const docs = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/docs' }),
  schema: z.object({
    title: z.string(),
    seoTitle: z.string().optional(),
    sidebarTitle: z.string().optional(),
    description: z.string(),
    icon: z.string().optional(),
    keywords: z.array(z.string()).optional(),
  }),
});

export const collections = { docs };
