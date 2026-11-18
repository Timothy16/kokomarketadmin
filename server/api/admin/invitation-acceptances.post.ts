import type { AdminProfile } from '#shared/types/admin-api'

/**
 * Set password from the invite email: POST {password} with the link's token as the Bearer.
 * Separate from /api/v1 because the person has no session yet; the token comes from the link, not our cookie.
 */
export default defineEventHandler(async (event) => {
  const { apiBase } = useRuntimeConfig(event)
  const authorization = getRequestHeader(event, 'authorization')
  if (!authorization?.startsWith('Bearer ')) throw createError({ statusCode: 401, statusMessage: 'Invite link missing' })

  const body = await readBody<{ password?: unknown }>(event)
  if (typeof body?.password !== 'string' || !body.password) throw createError({ statusCode: 400, statusMessage: 'Enter a password' })

  try {
    return await $fetch<AdminProfile>(`${apiBase.replace(/\/$/, '')}/api/v1/admin/invitation-acceptances`, {
      method: 'POST',
      headers: { Authorization: authorization },
      body: { password: body.password },
    })
  }
  catch (error) {
    const response = error as { response?: { status?: number }, data?: { title?: string } }
    throw createError({ statusCode: response.response?.status ?? 502, statusMessage: response.data?.title ?? 'Koko Market is unavailable', cause: error })
  }
})
