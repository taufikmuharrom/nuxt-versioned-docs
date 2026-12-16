// Ends the Nuxt Studio session. Called when the writer signs out of /admin.
export default defineEventHandler(async (event) => {
  await clearStudioUserSession(event)
  return { ok: true }
})
