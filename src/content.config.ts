import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const blogCollection = defineCollection({
  loader: glob({ pattern: '**/[^_]*.md', base: "./src/content/blog" }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    pubDate: z.date(),
    updatedDate: z.date().optional(),
    image: z.string().optional(),
    author: z.string().optional(),
    language: z.string().optional(),
    /** Where the facts in the article come from; listed at the end. */
    sources: z.array(z.object({ title: z.string(), url: z.string().url() })).optional(),
  }),
});

export const collections = {
  'blog': blogCollection,
};
