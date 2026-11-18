import type { Country } from '~/types/domain'
import type { AdminRole } from '~/composables/useAdmins'
import type { InviteError } from '~/composables/useAdminUsers'

interface AddAdminFields {
  firstName: string
  lastName: string
  email: string
  /** TODO: connect API. The invite doesn't take a phone yet, so the field is turned off ("Coming soon"). */
  phone: string
  country: Country
  role: Exclude<AdminRole, 'super-admin'>
  /** Team admin ticks (API module keys). Kept when switching to Operations Manager and back. */
  modules: string[]
}

type FieldName = 'firstName' | 'lastName' | 'email' | 'modules'
type FieldErrors = Partial<Record<FieldName, string>>

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const INVITE_ERRORS: Record<InviteError, { field: FieldName, message: string }> = {
  'email-taken': { field: 'email', message: 'An admin with this email already exists.' },
  'invalid': { field: 'email', message: 'Koko Market didn\'t accept these details. Check the email and try again.' },
  'forbidden': { field: 'modules', message: 'You don\'t have permission to add admins.' },
  'unavailable': { field: 'modules', message: 'We couldn\'t reach Koko Market. Try again in a minute.' },
}

/**
 * Add admin: fields, validation and the invite (POST /admin/invitations).
 * The new admin gets an email with a link to set their password; it works for 1 hour.
 * Validates on submit, then live while the admin fixes the errors.
 */
export function useAddAdminForm() {
  const { list, bundles, invite } = useAdminUsers()
  const { show: toast } = useToast()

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

  const managerSelected = computed(() => values.role === 'operations-manager')
  const selectedLabel = computed(() =>
    managerSelected.value ? 'All modules' : `${values.modules.length} selected`,
  )

  function toggleModule(key: string, on: boolean) {
    values.modules = on ? [...values.modules, key] : values.modules.filter(value => value !== key)
  }

  function validateField(name: FieldName): string {
    switch (name) {
      case 'firstName': return values.firstName.trim() ? '' : 'Enter a first name.'
      case 'lastName': return values.lastName.trim() ? '' : 'Enter a last name.'
      case 'email': {
        const email = values.email.trim().toLowerCase()
        if (!email) return 'Enter a work email.'
        if (!EMAIL_RE.test(email)) return 'Enter a valid email address.'
        return list.data.value.some(admin => admin.email.toLowerCase() === email) ? 'An admin with this email already exists.' : ''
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

  /** "Are you sure you want to create this admin?" before the invite goes out. */
  const confirmOpen = ref(false)

  /** Create admin: checks the form, then asks to confirm. */
  function submit(): { ok: boolean, firstInvalid?: FieldName } {
    if (pending.value) return { ok: false }
    submitted.value = true

    const fields: FieldName[] = ['firstName', 'lastName', 'email', 'modules']
    const invalid = fields.filter(name => !validate(name))
    if (invalid.length) return { ok: false, firstInvalid: invalid[0] }

    confirmOpen.value = true
    return { ok: true }
  }

  /** Confirmed: sends the invite (POST /admin/invitations). */
  async function create(): Promise<{ ok: boolean, firstInvalid?: FieldName }> {
    if (pending.value) return { ok: false }
    pending.value = true
    try {
      const email = values.email.trim().toLowerCase()
      const result = await invite({
        email,
        firstName: values.firstName.trim(),
        lastName: values.lastName.trim(),
        roleKey: managerSelected.value ? 'operations_manager' : 'team_admin',
        // Operations Managers get every module.
        moduleKeys: managerSelected.value ? [] : [...values.modules],
      })
      if (!result.ok) {
        const { field, message } = INVITE_ERRORS[result.error]
        errors[field] = message
        confirmOpen.value = false
        return { ok: false, firstInvalid: field }
      }
      confirmOpen.value = false
      toast(`Invite sent to ${email}. The link works for 1 hour.`)
      await navigateTo('/admins')
      return { ok: true }
    }
    finally {
      pending.value = false
    }
  }

  return { values, errors, pending, modules: bundles.data, modulesPending: bundles.pending, modulesError: bundles.error, managerSelected, selectedLabel, toggleModule, onBlur, submit, confirmOpen, create }
}
