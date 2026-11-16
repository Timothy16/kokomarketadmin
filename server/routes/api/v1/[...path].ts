/**
 * Forwards /api/v1/** to the Koko Market API (NUXT_API_BASE).
 * The browser calls the API through this app, so it works without CORS headers on the API.
 */
export default defineEventHandler((event) => {
  const { apiBase } = useRuntimeConfig(event)
  return proxyRequest(event, `${apiBase.replace(/\/$/, '')}${event.path}`)
})
