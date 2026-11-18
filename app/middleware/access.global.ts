/**
 * Runs on every page, next to the auth module's own check (which sends signed-out admins to /login):
 * - a session whose refresh failed goes to /login ("Your session ended")
 * - a signed-in admin opening /login goes to the dashboard
 * - a page from a module the admin doesn't have goes to the dashboard
 */
export default defineNuxtRouteMiddleware((to) => {
  const { status, data } = useAuth()
  const { can, hasModule } = useAdminSession()
  const signedIn = status.value === 'authenticated'
  const expired = signedIn && (!!data.value?.error || !data.value?.admin)

  if (to.path === '/login') {
    return signedIn && !expired ? navigateTo('/') : undefined
  }
  if (to.meta.auth === false || !signedIn) return
  if (expired) return navigateTo({ path: '/login', query: { reason: 'expired' } })

  const access = navAccessFor(to.path)
  if (access && !canAccess(access, { can, hasModule })) {
    if (import.meta.client) useToast().show('You don\'t have access to that page.')
    return navigateTo('/')
  }
})
