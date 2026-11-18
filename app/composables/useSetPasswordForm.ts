import type { AdminProfile } from '#shared/types/admin-api'

export interface PasswordRule {
  id: 'length' | 'number' | 'capital' | 'symbol'
  label: string
  met: boolean
}

/** Admin password rules, in the order the design shows them (2 columns: left, right, left, right). */
export function checkAdminPassword(password: string): PasswordRule[] {
  return [
    { id: 'length', label: 'At least 10 characters', met: password.length >= 10 },
    { id: 'number', label: 'A number', met: /\d/.test(password) },
    { id: 'capital', label: 'A capital letter', met: /[A-Z]/.test(password) },
    { id: 'symbol', label: 'A symbol (!, #, @)', met: /[^A-Za-z0-9\s]/.test(password) },
  ]
}

interface SetPasswordFields {
  password: string
  confirm: string
}

type FieldName = keyof SetPasswordFields
type FieldErrors = Partial<Record<FieldName, string>>

/** `checking`: before the browser has read the link. `expired`: no token, used, or older than 1 hour. */
export type InviteLinkState = 'checking' | 'ready' | 'expired'

/** The email inside the invite token, to greet the person. Display only; the API checks the token. */
function emailFromToken(token: string) {
  try {
    const payload = token.split('.')[1]!.replace(/-/g, '+').replace(/_/g, '/')
    const email = (JSON.parse(atob(payload)) as { email?: unknown }).email
    return typeof email === 'string' ? email : ''
  }
  catch {
    return ''
  }
}

/**
 * Set password from the invite email. The link looks like
 * /set-password#access_token=…&expires_at=…&type=invite (or #error=… when it no longer works).
 * Save works only when all 4 rules are met and both fields match; then the admin is logged in.
 */
export function useSetPasswordForm() {
  const { logIn } = useAdminSession()
  const home = useHomePath()

  const values = reactive<SetPasswordFields>({ password: '', confirm: '' })
  const errors = reactive<FieldErrors>({})
  const submitted = ref(false)
  const pending = ref(false)
  const link = ref<InviteLinkState>('checking')
  const email = ref('')
  let token = ''

  const rules = computed(() => checkAdminPassword(values.password))
  const allRulesMet = computed(() => rules.value.every(rule => rule.met))

  onMounted(() => {
    const hash = new URLSearchParams(location.hash.slice(1))
    // The token stays in memory only: take it out of the address bar and browser history.
    if (location.hash) history.replaceState(history.state, '', location.pathname + location.search)
    token = hash.get('access_token') ?? ''
    const expiresAt = Number(hash.get('expires_at'))
    const expired = !token || hash.has('error') || (expiresAt > 0 && expiresAt * 1000 <= Date.now())
    email.value = token ? emailFromToken(token) : ''
    link.value = expired ? 'expired' : 'ready'
  })

  function validateField(name: FieldName): string {
    if (name === 'password') {
      if (!values.password) return 'Enter a new password.'
      return allRulesMet.value ? '' : 'Your password needs all 4 items below.'
    }
    if (!values.confirm) return 'Type your new password again.'
    return values.confirm === values.password ? '' : 'Passwords don\'t match.'
  }

  function validate(name: FieldName) {
    const message = validateField(name)
    errors[name] = message || undefined
    return !message
  }

  function onBlur(name: FieldName) {
    if (submitted.value) validate(name)
  }

  watch(values, () => {
    if (!submitted.value) return
    for (const name of Object.keys(errors) as FieldName[]) {
      if (errors[name]) validate(name)
    }
  })

  async function submit(): Promise<{ ok: boolean, firstInvalid?: FieldName }> {
    if (pending.value || link.value !== 'ready') return { ok: false }
    submitted.value = true

    const invalid = (['password', 'confirm'] as const).filter(name => !validate(name))
    if (invalid.length) return { ok: false, firstInvalid: invalid[0] }

    pending.value = true
    try {
      let admin: AdminProfile
      try {
        admin = await $fetch<AdminProfile>('/api/admin/invitation-acceptances', {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
          body: { password: values.password },
        })
      }
      catch (error) {
        const status = (error as { statusCode?: number })?.statusCode
        if (status === 401 || status === 403 || status === 404 || status === 409) {
          link.value = 'expired'
          return { ok: false }
        }
        errors.password = status === 400 || status === 422
          ? 'Koko Market didn\'t accept this password. Try a different one.'
          : 'We couldn\'t reach Koko Market. Try again in a minute.'
        return { ok: false, firstInvalid: 'password' }
      }

      // The password is saved: log in with it, then open their start page (only their modules show).
      const { user } = await logIn(admin.email, values.password)
      await navigateTo(user ? home.value : '/login')
      return { ok: true }
    }
    finally {
      pending.value = false
    }
  }

  return { values, errors, rules, pending, link, email, onBlur, submit }
}
