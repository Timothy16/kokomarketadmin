// Every page except log in / set password needs a Supabase session and an admin profile from the API.
export default defineNuxtRouteMiddleware(async (to) => {
  const session = useSupabaseSession()
  const { user, loadProfile } = useAdminSession()

  if (to.meta.layout === 'auth') {
    // Already signed in: skip the login screen.
    if (to.path !== '/login' || !session.value) return
    if (!user.value && await loadProfile()) return
    return navigateTo('/')
  }

  if (!session.value) return navigateTo('/login')

  if (!user.value) {
    const error = await loadProfile()
    if (error === 'not-admin') {
      // The token is not accepted (expired or not an admin account): end the session.
      await useSupabaseClient().auth.signOut()
      session.value = null
      return navigateTo('/login')
    }
    if (error) return navigateTo({ path: '/login', query: { reason: 'unavailable' } })
  }

  if (user.value?.mustSetPassword) return navigateTo('/set-password')
})
