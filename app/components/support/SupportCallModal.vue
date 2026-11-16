<script setup lang="ts">
import type { CallNext, CallTopic, SupportCustomer } from '~/composables/useSupport'

/**
 * Log a call: direction, which order, what it was about, a note and the next step.
 * Saving updates the request: solved → resolved, otherwise it goes to Payments / Problem cases.
 */
const props = defineProps<{ customer: SupportCustomer, about: readonly string[], requestId?: string | null }>()
const open = defineModel<boolean>('open', { default: false })

const { saveCall } = useSupport()
const { show: toast } = useToast()

const DIRECTIONS = [
  { value: 'in', label: 'They called us' },
  { value: 'out', label: 'We called them' },
] as const

const direction = ref<'in' | 'out'>('in')
const aboutValue = ref('')
const topic = ref<CallTopic | ''>('')
const note = ref('')
const next = ref<CallNext | ''>('')
const errors = reactive<{ topic?: string, next?: string }>({})
const pending = ref(false)

watch(open, (value) => {
  if (!value) return
  direction.value = 'in'
  aboutValue.value = props.about[0] ?? ''
  topic.value = ''
  note.value = ''
  next.value = ''
  errors.topic = undefined
  errors.next = undefined
}, { immediate: true })

async function save() {
  errors.topic = topic.value ? undefined : 'Choose what the call was about.'
  errors.next = next.value ? undefined : 'Choose the next step.'
  if (errors.topic || errors.next) return
  pending.value = true
  try {
    await saveCall(props.requestId ?? null, next.value as CallNext)
    open.value = false
    const after = { solved: 'Marked resolved.', payments: 'Sent to Payments.', problem: 'Sent to Problem cases.' }[next.value as CallNext]
    toast(`Call with ${props.customer.name.split(' ')[0]} saved. ${after}`)
  }
  finally {
    pending.value = false
  }
}

const legend = 'mb-2.5 text-[15px] font-semibold leading-[normal] text-ink'
</script>

<template>
  <BaseModal
    v-model:open="open"
    title="Log a call"
    :description="`${customer.name} · ${customer.phone}`"
    wide
  >
    <div class="flex flex-col gap-5">
      <div
        class="grid grid-cols-2 gap-1 rounded-input bg-chip p-1"
        role="group"
        aria-label="Who called"
      >
        <button
          v-for="option in DIRECTIONS"
          :key="option.value"
          type="button"
          class="h-10 rounded-sm text-[15px] leading-[normal] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-g-500"
          :class="direction === option.value ? 'bg-surface font-bold text-g-700 shadow-sm' : 'font-medium text-soft hover:text-ink'"
          :aria-pressed="direction === option.value"
          @click="direction = option.value"
        >
          {{ option.label }}
        </button>
      </div>

      <BaseSelect
        id="call-about"
        v-model="aboutValue"
        label="About"
        :options="about"
      />

      <fieldset :aria-describedby="errors.topic ? 'call-topic-error' : undefined">
        <legend :class="legend">
          What it was about
        </legend>
        <div class="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <BaseRadioCard
            v-for="option in CALL_TOPICS"
            :key="option.value"
            v-model="topic"
            name="call-topic"
            :value="option.value"
            :label="option.label"
            dot
          />
        </div>
        <p
          v-if="errors.topic"
          id="call-topic-error"
          class="mt-1.5 text-caption text-danger"
          role="alert"
        >
          {{ errors.topic }}
        </p>
      </fieldset>

      <div>
        <label
          for="call-note"
          :class="[legend, 'block']"
        >Note</label>
        <textarea
          id="call-note"
          v-model="note"
          rows="3"
          maxlength="400"
          class="block w-full resize-none rounded-input border border-field bg-surface px-[14px] py-3 text-base leading-[1.45] text-ink outline-none transition-[border-color,box-shadow] placeholder:text-placeholder focus:border-g-500 focus:shadow-focus sm:text-[15.5px]"
          placeholder="What did they say?"
        />
      </div>

      <fieldset :aria-describedby="errors.next ? 'call-next-error' : undefined">
        <legend :class="legend">
          Next step
        </legend>
        <div class="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          <BaseRadioCard
            v-for="option in CALL_NEXT"
            :key="option.value"
            v-model="next"
            name="call-next"
            :value="option.value"
            :label="option.label"
          />
        </div>
        <p
          v-if="errors.next"
          id="call-next-error"
          class="mt-1.5 text-caption text-danger"
          role="alert"
        >
          {{ errors.next }}
        </p>
      </fieldset>
    </div>

    <template #footer>
      <BaseButton
        variant="secondary"
        class="flex-1 sm:max-w-[200px]"
        @click="open = false"
      >
        Cancel
      </BaseButton>
      <BaseButton
        class="flex-1"
        :loading="pending"
        @click="save"
      >
        Save call
      </BaseButton>
    </template>
  </BaseModal>
</template>
