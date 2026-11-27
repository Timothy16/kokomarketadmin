<script setup lang="ts">
/**
 * Add a category (just a name; it starts Hidden) or rename one.
 * The parent sends it; on an error the modal stays open and shows `apiError`.
 */
const props = defineProps<{
  /** The current name when renaming; empty when adding. */
  name?: string
  pending?: boolean
  apiError?: string
}>()
const emit = defineEmits<{ save: [name: string] }>()
const open = defineModel<boolean>('open', { default: false })

const value = ref('')
const error = ref('')
const renaming = computed(() => !!props.name)

watch(open, (isOpen) => {
  if (!isOpen) return
  value.value = props.name ?? ''
  error.value = ''
})

function save() {
  const name = value.value.trim().replace(/\s+/g, ' ')
  if (!name) {
    error.value = 'Write the category name.'
    return
  }
  error.value = ''
  if (name === props.name) {
    open.value = false
    return
  }
  emit('save', name)
}
</script>

<template>
  <BaseModal
    v-model:open="open"
    :title="renaming ? 'Rename category' : 'Add a category'"
    :description="renaming
      ? 'Customers see the new name on Koko Market home straight away.'
      : 'It starts Hidden, so you can set it up before customers see it.'"
  >
    <div
      role="group"
      @keydown.enter.prevent="save"
    >
      <BaseInput
        id="category-name"
        v-model="value"
        label="Name"
        placeholder="e.g. Groceries & Minimart"
        maxlength="80"
        autocomplete="off"
        :error="error"
      />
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
        class="flex-1"
        :loading="pending"
        @click="save"
      >
        {{ renaming ? 'Save name' : 'Add category' }}
      </BaseButton>
    </template>
  </BaseModal>
</template>
