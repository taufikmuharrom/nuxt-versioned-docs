// Tells the reader when a page is shown in English because the
// translation does not exist yet (see middleware/locale-fallback.global.ts).
const messages: Record<string, { title: string, description: string }> = {
  id: {
    title: 'Belum tersedia dalam Bahasa Indonesia',
    description: 'Halaman ini ditampilkan dalam bahasa Inggris.',
  },
}

export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.hook('page:finish', () => {
    const route = useRoute()
    const locale = route.query.fallback
    if (typeof locale !== 'string' || !messages[locale]) return

    useToast().add({
      ...messages[locale],
      icon: 'i-lucide-languages',
      color: 'info',
      duration: 6000,
    })
  })
})
