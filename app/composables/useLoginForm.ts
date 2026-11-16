import type { LogInError } from '~/composables/useAdminSession'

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
 * Admin login form: state, validation and submission (Supabase email + password, then the admin profile).
 * Validates on submit, then on blur and while typing once the user has tried to submit.
 */
export function useLoginForm() {
  const { logIn } = useAdminSession()
  const route = useRoute()

  const values = reactive<LoginFields>({ email: '', password: '' })
  const errors = reactive<FieldErrors>({})
  const submitted = ref(false)
  const pending = ref(false)

  // Sent back here because the API could not be reached.
  if (route.query.reason === 'unavailable') errors.password = LOG_IN_ERRORS.unavailable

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
      await navigateTo(user.mustSetPassword ? '/set-password' : '/')
      return { ok: true }
    }
    finally {
      pending.value = false
    }
  }

  return { values, errors, pending, onBlur, submit }
}
