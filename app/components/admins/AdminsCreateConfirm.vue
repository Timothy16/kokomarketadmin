<script setup lang="ts">
/** "Create this admin?" before the invite email goes out. */
const props = defineProps<{
  firstName: string
  lastName: string
  email: string
  manager: boolean
  /** API module keys ticked for a Team admin. */
  modules: readonly string[]
  pending: boolean
}>()
defineEmits<{ confirm: [] }>()

const open = defineModel<boolean>('open', { default: false })

const access = computed(() => (props.manager ? 'All modules' : sortModules(props.modules).map(key => moduleInfo(key).label).join(', ')))
</script>

<template>
  <BaseModal
    v-model:open="open"
    title="Create this admin?"
    :description="`Are you sure you want to create this admin? We'll email ${email} a link to set a password. The link works for 1 hour.`"
    :dismissible="!pending"
    :hide-close="pending"
  >
    <dl class="grid grid-cols-1 gap-3 rounded-card border border-line p-4 text-[15px] leading-[normal] sm:grid-cols-[110px_minmax(0,1fr)]">
      <dt class="text-soft">
        Name
      </dt>
      <dd class="-mt-2 font-semibold text-ink sm:mt-0">
        {{ firstName.trim() }} {{ lastName.trim() }}
      </dd>
      <dt class="text-soft">
        Role
      </dt>
      <dd class="-mt-2 font-semibold text-ink sm:mt-0">
        {{ manager ? 'Operations Manager' : 'Team admin' }}
      </dd>
      <dt class="text-soft">
        Modules
      </dt>
      <dd class="-mt-2 font-semibold text-ink sm:mt-0">
        {{ access }}
      </dd>
    </dl>

    <template #footer>
      <BaseButton
        variant="secondary"
        class="flex-1"
        :disabled="pending"
        @click="open = false"
      >
        Close
      </BaseButton>
      <BaseButton
        class="flex-1"
        :loading="pending"
        @click="$emit('confirm')"
      >
        {{ pending ? 'Creating…' : 'Create admin' }}
      </BaseButton>
    </template>
  </BaseModal>
</template>
