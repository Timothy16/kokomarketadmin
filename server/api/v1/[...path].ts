import { getToken } from '#auth'

/**
 * Every Koko Market API call from the app: /api/v1/** → {NUXT_API_BASE}/api/v1/**.
 * Adds the admin's access token from the NextAuth cookie, so the browser never holds it and the API
 * needs no CORS. An expired token returns 401; useApi() then refreshes the session and tries again.
 */
export default defineEventHandler(async (event) => {
  const { apiBase, authSecret } = useRuntimeConfig(event)
  const token = await getToken({ event, secret: authSecret })

  if (!token?.accessToken || token.error || !token.expiresAt || token.expiresAt * 1000 <= Date.now()) {
    throw createError({ statusCode: 401, statusMessage: 'Session expired' })
  }

  // Our session cookie stays here; the API only gets the Bearer token.
  delete event.node.req.headers.cookie
  return proxyRequest(event, `${apiBase.replace(/\/$/, '')}${event.path}`, {
    headers: { Authorization: `Bearer ${token.accessToken}` },
  })
})
