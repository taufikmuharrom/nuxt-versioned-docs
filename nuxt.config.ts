// Postgres (e.g. Netlify DB) when a URL is set, otherwise local SQLite.
const databaseUrl = process.env.DATABASE_URL || process.env.NETLIFY_DATABASE_URL

export default defineNuxtConfig({
  extends: ['docus'],

  modules: [
    '@nuxtjs/i18n',
    'nuxt-studio',
  ],

  css: ['~/app.css'],

  site: {
    name: 'Versioned Docs',
    url: process.env.NUXT_SITE_URL || process.env.URL || 'http://localhost:3000',
  },

  i18n: {
    defaultLocale: 'en',
    locales: [
      { code: 'en', name: 'English' },
      { code: 'id', name: 'Bahasa Indonesia' },
    ],
  },

  // Serverless functions have no persistent disk, so content uses Postgres there.
  content: databaseUrl
    ? { database: { type: 'postgres', url: databaseUrl } }
    : {},

  // Editor (Nuxt Studio). Writers sign in through /admin (Better Auth),
  // which starts the Studio session. Commits use NUXT_STUDIO_GIT_GITHUB_TOKEN.
  studio: {
    route: '/_studio',
    repository: {
      provider: 'github',
      owner: 'taufikmuharrom',
      repo: 'nuxt-versioned-docs',
      branch: 'main',
    },
  },

  routeRules: {
    // The writer area is rendered in the browser and never prerendered.
    '/admin': { ssr: false, prerender: false, robots: false },
  },

  // Bundle icons at build time.
  icon: {
    serverBundle: {
      collections: ['lucide', 'simple-icons', 'vscode-icons'],
    },
    clientBundle: {
      scan: true,
      icons: [
        'lucide:rocket', 'lucide:shield-check', 'lucide:workflow', 'lucide:scroll-text',
        'lucide:house', 'lucide:list', 'lucide:pencil-line', 'lucide:git-branch',
        'lucide:history', 'lucide:languages', 'lucide:folder-tree', 'vscode-icons:file-type-yaml',
        'lucide:book-open-text', 'lucide:log-out', 'lucide:loader-circle', 'lucide:pencil',
        'lucide:terminal', 'lucide:circle-alert', 'simple-icons:github',
      ],
    },
  },

  nitro: {
    // Docs pages are prerendered and served as static files; /admin and the APIs run as functions.
    prerender: {
      crawlLinks: true,
      failOnError: false,
      routes: ['/en', '/id'],
    },
  },

  compatibilityDate: '2026-12-01',
})
