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

/**
 * First log in: the admin replaces the one-time password.
 * Save works only when all 4 rules are met and both fields match.
 */
export function useSetPasswordForm() {
  const { setPassword } = useAdminSession()

  const values = reactive<SetPasswordFields>({ password: '', confirm: '' })
  const errors = reactive<FieldErrors>({})
  const submitted = ref(false)
  const pending = ref(false)

  const rules = computed(() => checkAdminPassword(values.password))
  const allRulesMet = computed(() => rules.value.every(rule => rule.met))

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
    if (pending.value) return { ok: false }
    submitted.value = true

    const invalid = (['password', 'confirm'] as const).filter(name => !validate(name))
    if (invalid.length) return { ok: false, firstInvalid: invalid[0] }

    pending.value = true
    try {
      await setPassword(values.password)
      // TODO: go to the dashboard once it is designed.
      await navigateTo('/')
      return { ok: true }
    }
    finally {
      pending.value = false
    }
  }

  return { values, errors, rules, pending, onBlur, submit }
}
