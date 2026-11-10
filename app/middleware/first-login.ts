// Set password is only for an admin who just logged in with a one-time password.
export default defineNuxtRouteMiddleware(() => {
  const { user } = useAdminSession()
  if (!user.value) return navigateTo('/login')
  if (!user.value.mustSetPassword) return navigateTo('/')
})
