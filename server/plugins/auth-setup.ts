import { getMigrations } from 'better-auth/db/migration'

// On server start:
// 1. create or update the auth tables
// 2. create the first writer from ADMIN_EMAIL / ADMIN_PASSWORD if that user does not exist yet
export default defineNitroPlugin(() => {
  if (import.meta.prerender) return

  setup().catch((error) => {
    console.error('[auth] setup failed:', error)
  })
})

async function setup() {
  const auth = await useAuth()
  const { runMigrations } = await getMigrations(auth.options)
  await runMigrations()

  const email = process.env.ADMIN_EMAIL
  const password = process.env.ADMIN_PASSWORD
  if (!email || !password) return

  const ctx = await auth.$context
  const existing = await ctx.internalAdapter.findUserByEmail(email)
  if (existing) return

  const user = await ctx.internalAdapter.createUser({
    email,
    name: process.env.ADMIN_NAME || 'Admin',
    emailVerified: true,
  })
  await ctx.internalAdapter.linkAccount({
    userId: user.id,
    providerId: 'credential',
    accountId: user.id,
    password: await ctx.password.hash(password),
  })
  console.info(`[auth] created writer ${email}`)
}
