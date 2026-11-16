// When the Supabase session ends (signed out in another tab, refresh token expired), go back to log in.
export default defineNuxtPlugin(() => {
  const session = useSupabaseSession()
  const route = useRoute()
  watch(session, (value, old) => {
    if (old && !value && route.meta.layout !== 'auth') navigateTo('/login')
  })
})
