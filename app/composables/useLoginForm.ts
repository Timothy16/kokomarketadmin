export interface LoginFields {
  username: string
  password: string
}

type FieldName = keyof LoginFields
type FieldErrors = Partial<Record<FieldName, string>>

const WRONG_DETAILS = 'Wrong username or password.'

function validateField(name: FieldName, values: LoginFields): string {
  if (name === 'username') return values.username.trim() ? '' : 'Enter your username.'
  return values.password ? '' : 'Enter your password.'
}

/**
 * Admin login form: state, validation and submission.
 * Validates on submit, then on blur and while typing once the user has tried to submit.
 */
export function useLoginForm() {
  const { logIn } = useAdminSession()

  const values = reactive<LoginFields>({ username: '', password: '' })
  const errors = reactive<FieldErrors>({})
  const submitted = ref(false)
  const pending = ref(false)

  function validate(name: FieldName) {
    const message = validateField(name, values)
    errors[name] = message || undefined
    return !message
  }

  function onBlur(name: FieldName) {
    if (submitted.value) validate(name)
  }

  // Clear errors (including "Wrong username or password.") as soon as the user edits.
  watch(values, () => {
    if (!submitted.value) return
    for (const name of Object.keys(errors) as FieldName[]) {
      if (errors[name]) validate(name)
    }
  })

  async function submit(): Promise<{ ok: boolean, firstInvalid?: FieldName }> {
    if (pending.value) return { ok: false }
    submitted.value = true

    const invalid = (['username', 'password'] as const).filter(name => !validate(name))
    if (invalid.length) return { ok: false, firstInvalid: invalid[0] }

    pending.value = true
    try {
      const user = await logIn(values.username, values.password)
      if (!user) {
        errors.password = WRONG_DETAILS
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
