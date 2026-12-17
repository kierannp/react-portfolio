import { defineCollection } from "astro:content"
import { glob } from "astro/loaders"
import { z } from "astro/zod"

// One .md or .mdx file per post in src/content/writing/. The filename is the
// URL: src/content/writing/burnside-and-benzene.mdx -> /writing/burnside-and-benzene/
const writing = defineCollection({
  loader: glob({ pattern: "**/*.{md,mdx}", base: "./src/content/writing" }),
  schema: z.object({
    title: z.string(),
    // One or two sentences: used on the index, in search results and link previews.
    description: z.string(),
    date: z.coerce.date(),
    updated: z.coerce.date().optional(),
    tags: z.array(z.string()).default([]),
    // Drafts show up in `npm run dev` only; they are never built or deployed.
    draft: z.boolean().default(false),
  }),
})

export const collections = { writing }
