import { defineCollection, defineContentConfig, z } from '@nuxt/content'

// Docus defines the docs collections (one per locale).
// This project adds one data collection: release notes, written once as YAML.
// Each file in content/releases/ is one release date.
const changeList = z.array(z.string()).default([])

export default defineContentConfig({
  collections: {
    releases: defineCollection({
      type: 'data',
      source: 'releases/*.yml',
      schema: z.object({
        date: z.string(),
        summary: z.string().optional(),
        modules: z.array(z.object({
          module: z.string(),
          name: z.string(),
          version: z.string(),
          breaking: changeList,
          features: changeList,
          fixes: changeList,
        })),
      }),
    }),
  },
})
