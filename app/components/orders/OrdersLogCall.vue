<script setup lang="ts">
import type { CallContact, CallOutcome, LiveOrderCallLogBody } from '#shared/types/admin-api'

/**
 * "Log a call · KM-12": who was called, what happened, a note, and a reminder to check again.
 * `save` sends it (the API on Live orders) and returns an error message to show, or ok.
 */
const props = defineProps<{
  code: string
  contacts: readonly { value: CallContact, label: string }[]
  save: (body: LiveOrderCallLogBody) => Promise<{ ok: true } | { ok: false, message: string }>
}>()
const open = defineModel<boolean>('open', { default: false })

const { show: toast } = useToast()

const REMINDERS = [
  { value: 'none', label: 'No reminder' },
  { value: '10', label: 'In 10 min' },
  { value: '20', label: 'In 20 min' },
] as const
const NOTE_MAX = 500

const contact = ref<CallContact | ''>('')
const outcome = ref<CallOutcome | ''>('')
const note = ref('')
const remind = ref<(typeof REMINDERS)[number]['value']>('none')
const outcomeError = ref('')
const saveError = ref('')
const pending = ref(false)

watch(open, (value) => {
  if (!value) return
  contact.value = props.contacts[0]?.value ?? ''
  outcome.value = ''
  note.value = ''
  remind.value = 'none'
  outcomeError.value = ''
  saveError.value = ''
})
watch(outcome, () => {
  outcomeError.value = ''
})

async function submit() {
  if (pending.value) return
  if (!outcome.value) {
    outcomeError.value = 'Choose what happened on the call.'
    return
  }
  if (!contact.value) return
  saveError.value = ''
  pending.value = true
  const text = note.value.trim()
  try {
    const result = await props.save({
      contact: contact.value,
      outcome: outcome.value,
      ...(text ? { note: text } : {}),
      ...(remind.value === 'none' ? {} : { remindInMinutes: remind.value === '10' ? 10 : 20 }),
    })
    if (!result.ok) {
      saveError.value = result.message
      return
    }
    open.value = false
    toast(remind.value === 'none' ? `Call logged on ${props.code}.` : `Call logged on ${props.code}. We'll remind you in ${remind.value} min.`)
  }
  finally {
    pending.value = false
  }
}
</script>

<template>
  <BaseModal
    v-model:open="open"
    :title="`Log a call · ${code}`"
    wide
  >
    <div class="flex flex-col gap-5">
      <fieldset>
        <legend class="mb-2.5 text-[15px] font-semibold leading-[normal] text-ink">
          Called
        </legend>
        <div
          class="grid grid-cols-1 gap-2.5"
          :class="contacts.length > 2 ? 'sm:grid-cols-3' : 'sm:grid-cols-2'"
        >
          <BaseRadioCard
            v-for="person in contacts"
            :key="person.value"
            v-model="contact"
            name="call-contact"
            :value="person.value"
            :label="person.label"
          />
        </div>
      </fieldset>

      <fieldset :aria-describedby="outcomeError ? 'call-outcome-error' : undefined">
        <legend class="mb-2.5 text-[15px] font-semibold leading-[normal] text-ink">
          Outcome
        </legend>
        <div class="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <BaseRadioCard
            v-for="option in CALL_OUTCOMES"
            :key="option.value"
            v-model="outcome"
            name="call-outcome"
            :value="option.value"
            :label="option.label"
            dot
          />
        </div>
        <p
          v-if="outcomeError"
          id="call-outcome-error"
          class="mt-1.5 text-caption text-danger"
          role="alert"
        >
          {{ outcomeError }}
        </p>
      </fieldset>

      <div>
        <label
          for="call-note"
          class="mb-2.5 block text-[15px] font-semibold leading-[normal] text-ink"
        >Note <span class="font-normal text-soft">(optional)</span></label>
        <textarea
          id="call-note"
          v-model="note"
          rows="3"
          :maxlength="NOTE_MAX"
          class="block w-full resize-none rounded-input border border-field bg-surface px-[14px] py-3 text-base leading-[1.45] text-ink outline-none transition-[border-color,box-shadow] placeholder:text-placeholder focus:border-g-500 focus:shadow-focus sm:text-[15.5px]"
          placeholder="What did they say?"
        />
      </div>

      <fieldset>
        <legend class="mb-2.5 text-[15px] font-semibold leading-[normal] text-ink">
          Remind me to check again
        </legend>
        <div class="grid grid-cols-1 gap-2.5 min-[420px]:grid-cols-3">
          <BaseRadioCard
            v-for="option in REMINDERS"
            :key="option.value"
            v-model="remind"
            name="call-remind"
            :value="option.value"
            :label="option.label"
          />
        </div>
      </fieldset>

      <p
        v-if="saveError"
        class="rounded-card bg-danger-bg px-4 py-3 text-[15px] leading-[1.4] text-danger"
        role="alert"
      >
        {{ saveError }}
      </p>
    </div>

    <template #footer>
      <BaseButton
        variant="secondary"
        class="flex-1 sm:max-w-[200px]"
        :disabled="pending"
        @click="open = false"
      >
        Cancel
      </BaseButton>
      <BaseButton
        class="flex-1"
        :loading="pending"
        @click="submit"
      >
        Save call
      </BaseButton>
    </template>
  </BaseModal>
</template>
