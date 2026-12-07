<script setup lang="ts">
/**
 * "Accept Business registration?": asks before a document is marked Looks good.
 * The page sends it; on an error the modal stays open and shows `apiError`.
 */
defineProps<{ docName: string, shopName: string, pending?: boolean, apiError?: string }>()
defineEmits<{ confirm: [] }>()
const open = defineModel<boolean>('open', { default: false })
</script>

<template>
  <BaseModal
    v-model:open="open"
    :title="`Accept ${docName}?`"
    :description="`You checked it and it's okay. ${shopName} won't be asked for a new one.`"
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
        Looks good
      </BaseButton>
    </template>
  </BaseModal>
</template>
