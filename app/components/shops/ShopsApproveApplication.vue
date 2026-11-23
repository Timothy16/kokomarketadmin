<script setup lang="ts">
/**
 * "Approve Demo Kitchen?": asks before the approval is sent.
 * The page sends it; on an error the modal stays open and shows `apiError`.
 */
defineProps<{ shopName: string, pending?: boolean, apiError?: string }>()
defineEmits<{ confirm: [] }>()
const open = defineModel<boolean>('open', { default: false })
</script>

<template>
  <BaseModal
    v-model:open="open"
    :title="`Approve ${shopName}?`"
    description="All required documents look good. The Shop gets its set-up checklist and can go live once it's done."
  >
    <p
      v-if="apiError"
      class="text-caption text-danger"
      role="alert"
    >
      {{ apiError }}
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
        @click="$emit('confirm')"
      >
        Approve store
      </BaseButton>
    </template>
  </BaseModal>
</template>
