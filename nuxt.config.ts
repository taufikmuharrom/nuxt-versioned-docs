// Nuxt Studio needs a server (SSR) for its login and publish routes.
// The public site is a static build (GitHub Pages), so Studio is only
// enabled when STUDIO=true, e.g. on a separate editor deployment.
const enableStudio = process.env.STUDIO === 'true'

export default defineNuxtConfig({
  extends: ['docus'],

  modules: [
    '@nuxtjs/i18n',
    ...(enableStudio ? ['nuxt-studio'] : []),
  ],

  site: {
    name: 'Versioned Docs',
    url: process.env.NUXT_SITE_URL || 'https://taufikmuharrom.github.io/nuxt-versioned-docs',
  },

  i18n: {
    defaultLocale: 'en',
    locales: [
      { code: 'en', name: 'English' },
      { code: 'id', name: 'Bahasa Indonesia' },
    ],
  },

  // Editor (Nuxt Studio) settings. Used only when STUDIO=true.
  studio: {
    route: '/_studio',
    repository: {
      provider: 'github',
      owner: 'taufikmuharrom',
      repo: 'nuxt-versioned-docs',
      branch: 'main',
    },
  },

  // Bundle icons at build time. The static site has no server to fetch them from.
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
      ],
    },
  },

  // GitHub Pages serves the site under /<repo>/, where robots.txt is not allowed.
  robots: {
    robotsTxt: false,
  },

  nitro: {
    prerender: {
      crawlLinks: true,
      failOnError: false,
    },
  },

  compatibilityDate: '2026-12-01',
})
