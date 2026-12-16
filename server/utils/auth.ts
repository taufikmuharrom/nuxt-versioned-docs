import { betterAuth } from 'better-auth'
import type { BetterAuthOptions } from 'better-auth'
import type { H3Event } from 'h3'

// Better Auth for the /admin area (technical writers).
// Database:
//   - DATABASE_URL or NETLIFY_DATABASE_URL set → Postgres (e.g. Netlify DB)
//   - otherwise → local SQLite file in .data/ (development only)
// Sign-up is disabled: writers are created by an admin (see server/plugins/auth-setup.ts).

let authPromise: Promise<ReturnType<typeof betterAuth>> | undefined

export function databaseUrl() {
  return process.env.DATABASE_URL || process.env.NETLIFY_DATABASE_URL
}

async function createDatabase(): Promise<BetterAuthOptions['database']> {
  const url = databaseUrl()
  if (url) {
    const { Pool } = await import('pg')
    return new Pool({ connectionString: url })
  }
  const { mkdirSync } = await import('node:fs')
  const { default: Database } = await import('better-sqlite3')
  mkdirSync('.data', { recursive: true })
  return new Database('.data/auth.sqlite')
}

export function useAuth() {
  authPromise ||= createDatabase().then(database => betterAuth({
    secret: process.env.BETTER_AUTH_SECRET,
    // Netlify sets URL to the site's main address.
    baseURL: process.env.BETTER_AUTH_URL || process.env.URL || 'http://localhost:3000',
    database,
    emailAndPassword: {
      enabled: true,
      disableSignUp: true,
      minPasswordLength: 10,
    },
  }))
  return authPromise
}

export async function requireWriter(event: H3Event) {
  const auth = await useAuth()
  const session = await auth.api.getSession({ headers: event.headers })
  if (!session) {
    throw createError({ statusCode: 401, statusMessage: 'Not signed in' })
  }
  return session
}
