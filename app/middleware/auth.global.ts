// Every page except log in / set password needs a signed-in admin who has set their own password.
export default defineNuxtRouteMiddleware((to) => {
  if (to.meta.layout === 'auth') return
  const { user } = useAdminSession()
  if (!user.value) return navigateTo('/login')
  if (user.value.mustSetPassword) return navigateTo('/set-password')
})
