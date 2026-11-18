// The server could not refresh the tokens (signed out elsewhere, or away for over an hour): log out.
export default defineNuxtPlugin(() => {
  const { data } = useAuth()
  const { logOut } = useAdminSession()
  watch(() => data.value?.error, (error) => {
    if (error === 'RefreshAccessTokenError') logOut('expired')
  })
})
