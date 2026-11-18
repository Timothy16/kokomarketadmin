<script setup lang="ts">
/** "Deactivate Brian?" with the reason sent to the API (PATCH …/status). */
const props = defineProps<{
  firstName: string
  pending: boolean
  /** From the API, e.g. no permission. */
  apiError?: string
}>()
const emit = defineEmits<{ confirm: [reason: string] }>()

const open = defineModel<boolean>('open', { default: false })

const reason = ref('')
const error = ref('')

// A fresh, empty field each time it opens.
watch(open, (value) => {
  if (!value) return
  reason.value = ''
  error.value = ''
}, { immediate: true })

watch(reason, () => {
  if (error.value && reason.value.trim()) error.value = ''
})

const field = ref<HTMLTextAreaElement | null>(null)

function confirm() {
  if (props.pending) return
  const text = reason.value.trim()
  if (!text) {
    error.value = `Say why you're deactivating ${props.firstName}.`
    field.value?.focus()
    return
  }
  emit('confirm', text)
}
</script>

<template>
  <BaseModal
    v-model:open="open"
    :title="`Deactivate ${firstName}?`"
    :description="`${firstName} won't be able to log in. You can reactivate ${firstName} at any time from Admin management.`"
    :dismissible="!pending"
  >
    <div>
      <label
        for="deactivate-reason"
        class="mb-[7px] block text-label leading-[normal] text-ink"
      >Reason</label>
      <textarea
        id="deactivate-reason"
        ref="field"
        v-model="reason"
        rows="3"
        maxlength="500"
        class="block w-full resize-none rounded-input border bg-surface px-[14px] py-3 text-base leading-[1.45] text-ink outline-none transition-[border-color,box-shadow] placeholder:text-placeholder focus:border-g-500 focus:shadow-focus sm:text-[15.5px]"
        :class="error ? 'border-danger-solid' : 'border-field'"
        placeholder="e.g. Left the team"
        :aria-invalid="error ? 'true' : undefined"
        :aria-describedby="error ? 'deactivate-reason-error' : undefined"
        @keydown.enter.ctrl.prevent="confirm"
      />
      <p
        v-if="error"
        id="deactivate-reason-error"
        class="mt-1.5 text-caption text-danger"
        role="alert"
      >
        {{ error }}
      </p>
      <p
        v-else-if="apiError"
        class="mt-3 text-caption text-danger"
        role="alert"
      >
        {{ apiError }}
      </p>
    </div>

    <template #footer>
      <BaseButton
        variant="secondary"
        class="flex-1"
        :disabled="pending"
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
        {{ pending ? 'Deactivating…' : 'Deactivate' }}
      </BaseButton>
    </template>
  </BaseModal>
</template>
