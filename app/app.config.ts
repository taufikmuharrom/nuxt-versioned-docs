export default defineAppConfig({
  header: {
    title: 'Versioned Docs',
  },
  navigation: {
    // Each top-level content folder (module) becomes a tab under the header.
    sub: 'header',
  },
  github: {
    url: 'https://github.com/taufikmuharrom/nuxt-versioned-docs',
    branch: 'main',
  },
  ui: {
    colors: {
      primary: 'brand',
      neutral: 'slate',
    },
    button: {
      slots: {
        base: 'font-semibold',
      },
    },
  },
})
