<script setup lang="ts">
import type { Admin, AdminRole, ModuleId } from '~/composables/useAdmins'

const props = defineProps<{
  admin: Admin | null
  /** The signed-in admin can't change their own role or deactivate themselves. */
  isSelf: boolean
  saving: boolean
}>()

const emit = defineEmits<{
  save: []
  toggleRole: []
  reset: []
  deactivate: []
  reactivate: []
}>()

const open = defineModel<boolean>('open', { default: false })
const role = defineModel<AdminRole>('role', { required: true })
const modules = defineModel<ModuleId[]>('modules', { required: true })

const deactivated = computed(() => props.admin?.status === 'deactivated')
const manager = computed(() => isManager(role.value))
const locked = computed(() => manager.value || deactivated.value)

function isOn(id: ModuleId) {
  return manager.value || modules.value.includes(id)
}

function setModule(id: ModuleId, on: boolean) {
  modules.value = on ? [...modules.value, id] : modules.value.filter(value => value !== id)
}

/** "a", "a and b", "a, b and c" */
function joinNames(names: string[]) {
  if (names.length < 2) return names[0] ?? ''
  return `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`
}

/** "Brian can see payments and problem cases. Refunds over KSh 10,000 go to Approvals." */
const accessNote = computed(() => {
  const name = props.admin?.firstName ?? ''
  if (deactivated.value) return `${name} is deactivated and can't log in.`
  if (manager.value) return `${name} can see every module, plus Admin management and Approvals.`
  // In the order they were given: "payments and problem cases".
  const names = modules.value.map(id => ADMIN_MODULES.find(module => module.id === id)?.shortName ?? '').filter(Boolean)
  if (!names.length) return `${name} can't see any modules yet.`
  const refunds = modules.value.includes('payments') ? ` Refunds over ${formatKsh(10_000)} go to Approvals.` : ''
  return `${name} can see ${joinNames(names)}.${refunds}`
})
</script>

<template>
  <BaseDrawer v-model:open="open">
    <template #header="{ titleId }">
      <div
        v-if="admin"
        class="flex items-center gap-3.5"
      >
        <AdminAvatar
          :name="admin.firstName"
          :src="admin.avatar"
          :tone="admin.tone"
          size="lg"
        />
        <div class="min-w-0">
          <h2
            :id="titleId"
            class="truncate text-page-title leading-[1.2] text-ink"
          >
            {{ fullName(admin) }}
          </h2>
          <p class="mt-1 flex flex-wrap items-center gap-1.5 text-sm leading-[normal] text-soft">
            {{ admin.username }}
            <span aria-hidden="true">·</span>
            <AdminsRoleTag :role="role" />
          </p>
        </div>
      </div>
    </template>

    <template v-if="admin">
      <section aria-labelledby="edit-modules-label">
        <h3
          id="edit-modules-label"
          class="text-overline uppercase leading-[normal] text-faint"
        >
          Modules
        </h3>
        <ul class="mt-3">
          <li
            v-for="module in TEAM_MODULES"
            :key="module.id"
            class="flex items-center gap-3 border-b border-line py-2.5"
          >
            <span
              class="grid size-[34px] shrink-0 place-items-center rounded-sm"
              :class="isOn(module.id) ? 'bg-g-50 text-g-700' : 'bg-chip text-soft'"
              aria-hidden="true"
            >
              <AdminNavIcon
                :name="module.id"
                :size="17"
              />
            </span>
            <label
              :for="`edit-${module.id}`"
              class="flex-1 text-base font-semibold leading-[normal] text-ink"
              :class="locked ? 'cursor-default' : 'cursor-pointer'"
            >
              {{ module.label }}
            </label>
            <BaseSwitch
              :id="`edit-${module.id}`"
              :model-value="isOn(module.id)"
              :disabled="locked"
              @update:model-value="setModule(module.id, $event)"
            />
          </li>
        </ul>

        <AdminsNote class="mt-3">
          {{ accessNote }}
        </AdminsNote>
      </section>

      <section
        class="mt-7"
        aria-labelledby="edit-account-label"
      >
        <h3
          id="edit-account-label"
          class="text-overline uppercase leading-[normal] text-faint"
        >
          Account
        </h3>
        <div class="mt-3 flex flex-col gap-2.5">
          <BaseButton
            v-if="deactivated"
            variant="light"
            size="md"
            block
            :loading="saving"
            @click="emit('reactivate')"
          >
            <IconCheck :size="16" />
            Reactivate {{ admin.firstName }}
          </BaseButton>
          <template v-else>
            <div
              class="grid grid-cols-1 gap-2.5"
              :class="{ 'sm:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)]': !isSelf }"
            >
              <BaseButton
                variant="secondary"
                size="md"
                @click="emit('reset')"
              >
                <IconKey :size="16" />
                Reset password
              </BaseButton>
              <BaseButton
                v-if="!isSelf"
                variant="secondary"
                size="md"
                @click="emit('toggleRole')"
              >
                <IconSliders :size="16" />
                {{ manager ? 'Make Team admin' : 'Make Operations Manager' }}
              </BaseButton>
            </div>
            <BaseButton
              v-if="!isSelf"
              variant="destructive-light"
              size="md"
              block
              @click="emit('deactivate')"
            >
              <IconBan :size="16" />
              Deactivate {{ admin.firstName }}
            </BaseButton>
          </template>
        </div>
      </section>
    </template>

    <template #footer>
      <BaseButton
        variant="secondary"
        class="w-[150px] shrink-0"
        @click="open = false"
      >
        Cancel
      </BaseButton>
      <BaseButton
        class="flex-1"
        :loading="saving && !deactivated"
        :disabled="deactivated"
        @click="emit('save')"
      >
        {{ saving && !deactivated ? 'Saving…' : 'Save changes' }}
      </BaseButton>
    </template>
  </BaseDrawer>
</template>
