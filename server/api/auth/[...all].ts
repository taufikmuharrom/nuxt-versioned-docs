// Better Auth endpoints: /api/auth/*
export default defineEventHandler(async (event) => {
  const auth = await useAuth()
  return auth.handler(toWebRequest(event))
})
