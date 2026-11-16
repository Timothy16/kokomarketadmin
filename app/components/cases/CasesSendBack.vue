<script setup lang="ts">
/** Send a refund back to Needs a decision with a note for whoever decided it. */
const props = defineProps<{ caseId: string }>()
const open = defineModel<boolean>('open', { default: false })

const { sendBack } = useProblemCases()
const { show: toast } = useToast()
const note = ref('')
const error = ref('')
const pending = ref(false)

watch(open, (value) => {
  if (!value) return
  note.value = ''
  error.value = ''
}, { immediate: true })

async function send() {
  if (!note.value.trim()) {
    error.value = 'Add a note so they know what to change.'
    return
  }
  pending.value = true
  try {
    await sendBack(props.caseId, note.value)
    open.value = false
    toast(`${props.caseId} sent back to Needs a decision.`)
  }
  finally {
    pending.value = false
  }
}
</script>

<template>
  <BaseModal
    v-model:open="open"
    :title="`Send ${caseId} back?`"
    description="It goes back to Needs a decision with your note."
  >
    <label
      for="send-back-note"
      class="mb-2.5 block text-[15px] font-semibold leading-[normal] text-ink"
    >Note</label>
    <textarea
      id="send-back-note"
      v-model="note"
      rows="3"
      maxlength="400"
      class="block w-full resize-none rounded-input border bg-surface px-[14px] py-3 text-base leading-[1.45] text-ink outline-none transition-[border-color,box-shadow] placeholder:text-placeholder focus:border-g-500 focus:shadow-focus sm:text-[15.5px]"
      :class="error ? 'border-danger-solid' : 'border-field'"
      placeholder="What should change?"
      :aria-invalid="error ? 'true' : undefined"
      :aria-describedby="error ? 'send-back-error' : undefined"
    />
    <p
      v-if="error"
      id="send-back-error"
      class="mt-1.5 text-caption text-danger"
    >
      {{ error }}
    </p>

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
        @click="send"
      >
        Send back
      </BaseButton>
    </template>
  </BaseModal>
</template>
