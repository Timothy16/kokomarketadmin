import type { LogInError } from '#shared/types/admin-api'

export interface LoginFields {
  email: string
  password: string
}

type FieldName = keyof LoginFields
type FieldErrors = Partial<Record<FieldName, string>>

const LOG_IN_ERRORS: Record<LogInError, string> = {
  'wrong-details': 'Wrong email or password.',
  'not-admin': 'This account can\'t use the admin dashboard.',
  'unavailable': 'We couldn\'t reach Koko Market. Try again in a minute.',
  'expired': 'Your session ended. Log in again.',
}

/**
 * Where to go after log in: the page the admin tried to open (this site only), else `home`
 * (their start page). A page they can't open is sent on to their start page by the access middleware.
 */
function afterLogIn(callbackUrl: unknown, home: string) {
  if (typeof callbackUrl !== 'string') return home
  try {
    const base = import.meta.client ? location.origin : 'http://local'
    const url = new URL(callbackUrl, base)
    const path = `${url.pathname}${url.search}`
    return url.origin === base && !path.startsWith('/login') && path !== '/' ? path : home
  }
  catch {
    return home
  }
}

function validateField(name: FieldName, values: LoginFields): string {
  if (name === 'email') {
    const email = values.email.trim()
    if (!email) return 'Enter your email.'
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? '' : 'Enter a valid email, e.g. name@kokosend.com.'
  }
  return values.password ? '' : 'Enter your password.'
}

/**
 * Admin login form: state, validation and submission (email + password through server/api/auth).
 * Validates on submit, then on blur and while typing once the user has tried to submit.
 */
export function useLoginForm() {
  const { logIn } = useAdminSession()
  const home = useHomePath()
  const route = useRoute()

  const values = reactive<LoginFields>({ email: '', password: '' })
  const errors = reactive<FieldErrors>({})
  const submitted = ref(false)
  const pending = ref(false)

  // Sent back here because the session ended (refresh failed, or away for over an hour).
  if (route.query.reason === 'expired') errors.password = LOG_IN_ERRORS.expired

  function validate(name: FieldName) {
    const message = validateField(name, values)
    errors[name] = message || undefined
    return !message
  }

  function onBlur(name: FieldName) {
    if (submitted.value) validate(name)
  }

  // Clear errors (including "Wrong email or password.") as soon as the user edits.
  watch(values, () => {
    if (errors.password && !submitted.value) errors.password = undefined
    if (!submitted.value) return
    for (const name of Object.keys(errors) as FieldName[]) {
      if (errors[name]) validate(name)
    }
  })

  async function submit(): Promise<{ ok: boolean, firstInvalid?: FieldName }> {
    if (pending.value) return { ok: false }
    submitted.value = true

    const invalid = (['email', 'password'] as const).filter(name => !validate(name))
    if (invalid.length) return { ok: false, firstInvalid: invalid[0] }

    pending.value = true
    try {
      const { user, error } = await logIn(values.email, values.password)
      if (!user) {
        errors.password = LOG_IN_ERRORS[error ?? 'unavailable']
        return { ok: false, firstInvalid: 'password' }
      }
      await navigateTo(afterLogIn(route.query.callbackUrl, home.value))
      return { ok: true }
    }
    finally {
      pending.value = false
    }
  }

  return { values, errors, pending, onBlur, submit }
}
