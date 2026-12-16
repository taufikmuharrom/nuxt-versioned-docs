import { createAuthClient } from 'better-auth/vue'

// Client for the Better Auth endpoints at /api/auth (same origin).
export const authClient = createAuthClient()
