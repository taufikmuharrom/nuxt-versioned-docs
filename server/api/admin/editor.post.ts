// Opens the Nuxt Studio editor for the signed-in writer.
// Studio's own login is replaced by Better Auth ("custom auth" in Studio):
// only a valid Better Auth session can start a Studio session.
export default defineEventHandler(async (event) => {
  const { user } = await requireWriter(event)

  if (!process.env.NUXT_STUDIO_GIT_GITHUB_TOKEN) {
    throw createError({
      statusCode: 503,
      statusMessage: 'Editor not configured',
      message: 'Set NUXT_STUDIO_GIT_GITHUB_TOKEN so the editor can save changes to GitHub.',
    })
  }

  await setStudioUserSession(event, {
    name: user.name,
    email: user.email,
    providerId: 'better-auth',
  })

  return { ok: true }
})
