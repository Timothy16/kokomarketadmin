/** Koko Market API address from NUXT_API_BASE, without a trailing slash. Fails clearly when it isn't set. */
export function kokoApiBase() {
  const { apiBase } = useRuntimeConfig()
  if (!apiBase) throw createError({ statusCode: 500, statusMessage: 'NUXT_API_BASE is not set' })
  return apiBase.replace(/\/$/, '')
}
