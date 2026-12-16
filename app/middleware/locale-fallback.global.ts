import type { Collections } from '@nuxt/content'

// If a page is not translated yet, send the reader to the same page in the
// default language (English) instead of showing a 404.
// The redirect also works on the static site: the prerenderer turns it into
// a redirect page, and GitHub Pages' 404 fallback runs it in the browser.
const DEFAULT_LOCALE = 'en'
const FALLBACK_LOCALES = ['id']

export default defineNuxtRouteMiddleware(async (to) => {
  const [, locale, ...rest] = to.path.split('/')
  if (!locale || !FALLBACK_LOCALES.includes(locale) || !rest.length) return
  if (to.path.startsWith('/_')) return

  const exists = await queryCollection(`docs_${locale}` as keyof Collections).path(to.path).first()
  if (exists) return

  const fallbackPath = ['', DEFAULT_LOCALE, ...rest].join('/')
  const fallback = await queryCollection(`docs_${DEFAULT_LOCALE}` as keyof Collections).path(fallbackPath).first()
  if (!fallback) return

  return navigateTo({ path: fallbackPath, query: { fallback: locale } }, { redirectCode: 302 })
})
