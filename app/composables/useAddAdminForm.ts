import type { Country } from '~/types/domain'
import type { AdminRole, ModuleId } from '~/composables/useAdmins'
import type { LoginDetails } from '~/composables/useAdminManagement'

interface AddAdminFields {
  firstName: string
  lastName: string
  email: string
  phone: string
  country: Country
  role: Exclude<AdminRole, 'super-admin'>
  /** Team admin ticks. Kept when switching to Operations Manager and back. */
  modules: ModuleId[]
}

type FieldName = 'firstName' | 'lastName' | 'email' | 'phone' | 'modules'
type FieldErrors = Partial<Record<FieldName, string>>

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PHONE_RE: Record<Country, RegExp> = {
  Kenya: /^[17]\d{8}$/, // 712 345 678 / 110 345 678
  Nigeria: /^[789][01]\d{8}$/, // 803 123 4567
}

/** Digits only, without a leading 0: "0711 204 889" → "711204889". */
const localDigits = (phone: string) => phone.replace(/\D/g, '').replace(/^0/, '')

/**
 * Add admin form: fields, live username, validation and create.
 * Validates on submit, then live while the admin fixes the errors.
 */
export function useAddAdminForm() {
  const { admins, create } = useAdmins()

  const values = reactive<AddAdminFields>({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    country: 'Kenya',
    role: 'team-admin',
    modules: [],
  })
  const errors = reactive<FieldErrors>({})
  const submitted = ref(false)
  const pending = ref(false)

  // TODO: connect API — the server confirms the username is free.
  const username = computed(() => makeUsername(values.firstName, values.lastName))
  const managerSelected = computed(() => values.role === 'operations-manager')
  const selectedLabel = computed(() =>
    managerSelected.value ? 'All modules' : `${values.modules.length} selected`,
  )

  function toggleModule(id: ModuleId, on: boolean) {
    values.modules = on ? [...values.modules, id] : values.modules.filter(value => value !== id)
  }

  function validateField(name: FieldName): string {
    switch (name) {
      case 'firstName': return values.firstName.trim() ? '' : 'Enter a first name.'
      case 'lastName': return values.lastName.trim() ? '' : 'Enter a last name.'
      case 'email': {
        const email = values.email.trim().toLowerCase()
        if (!email) return 'Enter a work email.'
        if (!EMAIL_RE.test(email)) return 'Enter a valid email address.'
        return admins.value.some(admin => admin.email === email) ? 'An admin with this email already exists.' : ''
      }
      case 'phone': {
        const digits = localDigits(values.phone)
        if (!digits) return 'Enter a phone number.'
        return PHONE_RE[values.country].test(digits) ? '' : `Enter a valid ${values.country === 'Kenya' ? 'Kenyan' : 'Nigerian'} phone number.`
      }
      case 'modules':
        return managerSelected.value || values.modules.length ? '' : 'Tick at least 1 module.'
    }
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

  const loginOpen = ref(false)
  const login = ref<LoginDetails | null>(null)

  async function submit(): Promise<{ ok: boolean, firstInvalid?: FieldName }> {
    if (pending.value) return { ok: false }
    submitted.value = true

    const fields: FieldName[] = ['firstName', 'lastName', 'email', 'phone', 'modules']
    const invalid = fields.filter(name => !validate(name))
    if (invalid.length) return { ok: false, firstInvalid: invalid[0] }

    pending.value = true
    try {
      login.value = await create({
        firstName: values.firstName,
        lastName: values.lastName,
        email: values.email,
        phone: localDigits(values.phone),
        country: values.country,
        role: values.role,
        modules: [...values.modules],
      })
      loginOpen.value = true
      return { ok: true }
    }
    finally {
      pending.value = false
    }
  }

  return { values, errors, pending, username, managerSelected, selectedLabel, toggleModule, onBlur, submit, loginOpen, login }
}
