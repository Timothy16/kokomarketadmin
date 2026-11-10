// Pages for signed-in admins. A first log in must set a password before anything else.
export default defineNuxtRouteMiddleware(() => {
  const { user } = useAdminSession()
  if (!user.value) return navigateTo('/login')
  if (user.value.mustSetPassword) return navigateTo('/set-password')
})
