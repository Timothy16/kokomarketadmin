<script setup lang="ts">
import type { BlockDuration, BlockReason, SupportCustomer } from '~/composables/useSupport'

/** Block a customer from ordering on Koko Market. Goes to Approvals; Kokosend keeps working. */
const props = defineProps<{ customer: SupportCustomer }>()
const open = defineModel<boolean>('open', { default: false })

const { sendBlock } = useSupport()
const { show: toast } = useToast()

const reason = ref<BlockReason | ''>('')
const evidence = ref('')
const duration = ref<BlockDuration | ''>('')
const errors = reactive<{ reason?: string, evidence?: string, duration?: string }>({})
const pending = ref(false)
const firstName = computed(() => props.customer.name.split(' ')[0])

watch(open, (value) => {
  if (!value) return
  reason.value = ''
  evidence.value = ''
  duration.value = ''
  errors.reason = errors.evidence = errors.duration = undefined
}, { immediate: true })

async function send() {
  errors.reason = reason.value ? undefined : 'Choose why.'
  errors.evidence = evidence.value.trim() ? undefined : 'Add what you found.'
  errors.duration = duration.value ? undefined : 'Choose for how long.'
  if (errors.reason || errors.evidence || errors.duration) return
  pending.value = true
  try {
    await sendBlock(props.customer, reason.value as BlockReason, duration.value as BlockDuration, evidence.value)
    open.value = false
    toast(`Block for ${props.customer.name} sent for approval.`)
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
    :title="`Block ${customer.name} from Koko Market?`"
    description="They won't be able to order. Sending money, cards and the rest of Kokosend keep working."
    wide
  >
    <template #icon>
      <span class="grid size-[76px] place-items-center rounded-full bg-danger-bg/60">
        <span class="grid size-[60px] place-items-center rounded-full bg-danger-bg text-danger">
          <IconBan :size="30" />
        </span>
      </span>
    </template>

    <div class="flex flex-col gap-5">
      <fieldset :aria-describedby="errors.reason ? 'block-reason-error' : undefined">
        <legend :class="legend">
          Why
        </legend>
        <div class="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <BaseRadioCard
            v-for="option in BLOCK_REASONS"
            :key="option.value"
            v-model="reason"
            name="block-reason"
            :value="option.value"
            :label="option.label"
            dot
          />
        </div>
        <p
          v-if="errors.reason"
          id="block-reason-error"
          class="mt-1.5 text-caption text-danger"
          role="alert"
        >
          {{ errors.reason }}
        </p>
      </fieldset>

      <div>
        <label
          for="block-evidence"
          :class="[legend, 'block']"
        >Evidence</label>
        <textarea
          id="block-evidence"
          v-model="evidence"
          rows="3"
          maxlength="600"
          class="block w-full resize-none rounded-input border bg-surface px-[14px] py-3 text-base leading-[1.45] text-ink outline-none transition-[border-color,box-shadow] placeholder:text-placeholder focus:border-g-500 focus:shadow-focus sm:text-[15.5px]"
          :class="errors.evidence ? 'border-danger-solid' : 'border-field'"
          placeholder="What happened, with order numbers"
          :aria-invalid="errors.evidence ? 'true' : undefined"
          :aria-describedby="errors.evidence ? 'block-evidence-error' : undefined"
        />
        <p
          v-if="errors.evidence"
          id="block-evidence-error"
          class="mt-1.5 text-caption text-danger"
        >
          {{ errors.evidence }}
        </p>
      </div>

      <fieldset :aria-describedby="errors.duration ? 'block-duration-error' : undefined">
        <legend :class="legend">
          For how long
        </legend>
        <div class="grid grid-cols-3 gap-2.5">
          <BaseRadioCard
            v-for="option in BLOCK_DURATIONS"
            :key="option.value"
            v-model="duration"
            name="block-duration"
            :value="option.value"
            :label="option.label"
          />
        </div>
        <p
          v-if="errors.duration"
          id="block-duration-error"
          class="mt-1.5 text-caption text-danger"
          role="alert"
        >
          {{ errors.duration }}
        </p>
      </fieldset>

      <p class="flex items-start gap-2.5 text-sm leading-[1.45] text-soft">
        <IconCheckSquare
          :size="16"
          class="mt-0.5 shrink-0"
        />
        Goes to Approvals. {{ firstName }} sees "You can't order on Koko Market right now. Contact support."
      </p>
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
        variant="destructive"
        class="flex-1"
        :loading="pending"
        @click="send"
      >
        Send for approval
      </BaseButton>
    </template>
  </BaseModal>
</template>
