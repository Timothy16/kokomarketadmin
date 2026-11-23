<script setup lang="ts">
/**
 * "Reject Location permit?": reason + message to the Shop (sent as the API's replacement reason).
 * The page sends it and closes the modal; on an error it stays open and shows `apiError`.
 */
defineProps<{ docName: string, shopName: string, pending?: boolean, apiError?: string }>()
const emit = defineEmits<{ confirm: [message: string] }>()
const open = defineModel<boolean>('open', { default: false })

const REASONS = [
  { value: 'blurry', label: 'Blurry, can\'t read it', message: 'The photo is blurry and the details can\'t be read. Please upload a clear copy.' },
  { value: 'name', label: 'Name doesn\'t match', message: 'The name on this document doesn\'t match your business or owner name. Please upload the right one.' },
  { value: 'expired', label: 'Expired', message: 'This document has expired. Please upload a valid copy.' },
  { value: 'wrong', label: 'Wrong document', message: 'This isn\'t the document we asked for. Please upload the right one.' },
] as const
type Reason = typeof REASONS[number]['value']

const reason = ref<Reason | ''>('blurry')
const message = ref('')
const error = ref('')

watch(open, (value) => {
  if (!value) return
  reason.value = 'blurry'
  message.value = REASONS[0].message
  error.value = ''
})
// Picking a reason fills in a matching message (the admin can still edit it).
watch(reason, (value) => {
  const option = REASONS.find(item => item.value === value)
  if (option && open.value) message.value = option.message
})

function confirm() {
  if (!message.value.trim()) {
    error.value = 'Write a message so the Shop knows what to fix.'
    return
  }
  error.value = ''
  emit('confirm', message.value.trim())
}
</script>

<template>
  <BaseModal
    v-model:open="open"
    :title="`Reject ${docName}?`"
    :description="`${shopName} will be asked to upload it again.`"
    wide
  >
    <div class="flex flex-col gap-5">
      <fieldset>
        <legend class="mb-2.5 text-[15px] font-semibold leading-[normal] text-ink">
          Reason
        </legend>
        <div class="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <BaseRadioCard
            v-for="option in REASONS"
            :key="option.value"
            v-model="reason"
            name="reject-doc-reason"
            :value="option.value"
            :label="option.label"
            dot
          />
        </div>
      </fieldset>
      <div>
        <label
          for="reject-doc-message"
          class="mb-2.5 block text-[15px] font-semibold leading-[normal] text-ink"
        >Message to the Shop</label>
        <textarea
          id="reject-doc-message"
          v-model="message"
          rows="3"
          maxlength="400"
          :aria-invalid="error ? 'true' : undefined"
          aria-describedby="reject-doc-hint"
          class="block w-full resize-none rounded-input border bg-surface px-[14px] py-3 text-base leading-[1.45] text-ink outline-none transition-[border-color,box-shadow] focus:border-g-500 focus:shadow-focus sm:text-[15.5px]"
          :class="error ? 'border-danger-solid' : 'border-field'"
        />
        <p
          v-if="error"
          class="mt-1.5 text-caption text-danger"
          role="alert"
        >
          {{ error }}
        </p>
        <p
          id="reject-doc-hint"
          class="mt-3 flex items-center gap-2 text-sm leading-[normal] text-soft"
        >
          <IconBell
            :size="15"
            class="shrink-0"
          />
          Sent by SMS and email. Shows on their application page.
        </p>
        <p
          v-if="apiError"
          class="mt-3 text-caption text-danger"
          role="alert"
        >
          {{ apiError }}
        </p>
      </div>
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
        @click="confirm"
      >
        Reject and tell Shop
      </BaseButton>
    </template>
  </BaseModal>
</template>
