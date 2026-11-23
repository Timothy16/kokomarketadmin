<script setup lang="ts">
/**
 * "Reject Demo Kitchen?": a required reason (sent with the decision).
 * The page sends it; on an error the modal stays open and shows `apiError`.
 */
const props = defineProps<{ shopName: string, pending?: boolean, apiError?: string }>()
const emit = defineEmits<{ confirm: [reason: string] }>()
const open = defineModel<boolean>('open', { default: false })

const reason = ref('')
const error = ref('')

watch(open, (value) => {
  if (!value) return
  reason.value = ''
  error.value = ''
})

function confirm() {
  if (!reason.value.trim()) {
    error.value = `Write why, so ${props.shopName} knows.`
    return
  }
  error.value = ''
  emit('confirm', reason.value.trim())
}
</script>

<template>
  <BaseModal
    v-model:open="open"
    :title="`Reject ${shopName}?`"
    description="The application is closed and the Shop can't go live with it."
  >
    <div>
      <label
        for="reject-application-reason"
        class="mb-2.5 block text-[15px] font-semibold leading-[normal] text-ink"
      >Reason</label>
      <textarea
        id="reject-application-reason"
        v-model="reason"
        rows="3"
        maxlength="500"
        :aria-invalid="error ? 'true' : undefined"
        :aria-describedby="error ? 'reject-application-error' : undefined"
        placeholder="e.g. The submitted registration is invalid."
        class="block w-full resize-none rounded-input border bg-surface px-[14px] py-3 text-base leading-[1.45] text-ink outline-none transition-[border-color,box-shadow] placeholder:text-placeholder focus:border-g-500 focus:shadow-focus sm:text-[15.5px]"
        :class="error ? 'border-danger-solid' : 'border-field'"
      />
      <p
        v-if="error"
        id="reject-application-error"
        class="mt-1.5 text-caption text-danger"
        role="alert"
      >
        {{ error }}
      </p>
      <p
        v-if="apiError"
        class="mt-3 text-caption text-danger"
        role="alert"
      >
        {{ apiError }}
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
        @click="confirm"
      >
        Reject application
      </BaseButton>
    </template>
  </BaseModal>
</template>
