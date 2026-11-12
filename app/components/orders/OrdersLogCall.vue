<script setup lang="ts">
import type { CallOutcome, LiveOrder, OrderDetails } from '~/composables/useLiveOrders'

/** "Log a call · KM-20490": who was called, outcome, note, reminder. Saved to Calls and notes. */
const props = defineProps<{ order: LiveOrder, details: OrderDetails }>()
const open = defineModel<boolean>('open', { default: false })

const { logCall } = useLiveOrders()
const { me } = useAdmins()
const { show: toast } = useToast()

const shopShort = computed(() => props.details.shop.name.split(' ')[0])
const customerName = computed(() => props.details.customer.name.split(' · ')[0] ?? props.order.customer)
const people = computed(() => [
  ...props.details.shop.staff.slice(0, 2).map(person => ({
    value: `shop-${person.name}`,
    label: `Shop · ${person.name}`,
    sentence: `Called ${person.name} (${person.role}) at ${shopShort.value}.`,
  })),
  { value: 'customer', label: `Customer · ${customerName.value.split(' ')[0]}`, sentence: `Called the customer, ${customerName.value}.` },
])

const REMINDERS = [
  { value: 'none', label: 'No reminder' },
  { value: '10', label: 'In 10 min' },
  { value: '20', label: 'In 20 min' },
] as const

const called = ref('')
const outcome = ref<CallOutcome | ''>('')
const note = ref('')
const remind = ref<'none' | '10' | '20' | ''>('none')
const error = ref('')
const pending = ref(false)

watch(open, (value) => {
  if (!value) return
  called.value = people.value[0]?.value ?? ''
  outcome.value = ''
  note.value = ''
  remind.value = 'none'
  error.value = ''
})

async function save() {
  if (!outcome.value) {
    error.value = 'Choose what happened on the call.'
    return
  }
  const person = people.value.find(option => option.value === called.value)
  const result = CALL_OUTCOMES.find(option => option.value === outcome.value)!
  pending.value = true
  try {
    await logCall(props.order.id, {
      admin: me.value.username,
      time: new Date().toLocaleTimeString('en-US', { timeZone: 'Africa/Nairobi', hour: 'numeric', minute: '2-digit' }),
      outcome: outcome.value,
      text: `${person?.sentence ?? 'Called.'} ${note.value.trim() || `${result.tag}.`}`,
    })
    // TODO: connect API. Reminders are saved with the call once notifications exist.
    open.value = false
    toast(`Call logged on ${props.order.id}.`)
  }
  finally {
    pending.value = false
  }
}
</script>

<template>
  <BaseModal
    v-model:open="open"
    :title="`Log a call · ${order.id}`"
    wide
  >
    <div class="flex flex-col gap-5">
      <fieldset>
        <legend class="mb-2.5 text-[15px] font-semibold leading-[normal] text-ink">
          Called
        </legend>
        <div class="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          <BaseRadioCard
            v-for="person in people"
            :key="person.value"
            v-model="called"
            name="call-person"
            :value="person.value"
            :label="person.label"
          />
        </div>
      </fieldset>

      <fieldset :aria-describedby="error ? 'call-outcome-error' : undefined">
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
          v-if="error"
          id="call-outcome-error"
          class="mt-1.5 text-caption text-danger"
          role="alert"
        >
          {{ error }}
        </p>
      </fieldset>

      <div>
        <label
          for="call-note"
          class="mb-2.5 block text-[15px] font-semibold leading-[normal] text-ink"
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

      <fieldset>
        <legend class="mb-2.5 text-[15px] font-semibold leading-[normal] text-ink">
          Remind me to check again
        </legend>
        <div class="grid grid-cols-3 gap-2.5">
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
