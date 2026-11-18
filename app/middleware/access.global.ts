/**
 * Runs on every page, next to the auth module's own check (which sends signed-out admins to /login):
 * - a session whose refresh failed goes to /login ("Your session ended")
 * - a signed-in admin opening /login goes to their start page (Overview for managers,
 *   else their first module; see homePathFor)
 * - a page the admin can't open (a module they don't have, or Overview for a Team admin)
 *   goes to their start page
 */
export default defineNuxtRouteMiddleware((to) => {
  const { status, data } = useAuth()
  const { can, hasModule, isManager } = useAdminSession()
  const admin = { can, hasModule, isManager: isManager.value }
  const signedIn = status.value === 'authenticated'
  const expired = signedIn && (!!data.value?.error || !data.value?.admin)

  if (to.path === '/login') {
    return signedIn && !expired ? navigateTo(homePathFor(admin)) : undefined
  }
  if (to.meta.auth === false || !signedIn) return
  if (expired) return navigateTo({ path: '/login', query: { reason: 'expired' } })

  const home = homePathFor(admin)
  if (to.path === NO_ACCESS_PATH) return home === NO_ACCESS_PATH ? undefined : navigateTo(home)

  const access = navAccessFor(to.path)
  if (access && !canAccess(access, admin)) {
    // Opening / (the start page for managers) is normal for a Team admin: no message.
    if (import.meta.client && to.path !== '/') useToast().show('You don\'t have access to that page.')
    return navigateTo(home)
  }
})
