<script setup lang="ts">
import type { AdminRole } from '~/composables/useAdmins'
import type { AdminAccount, ModuleInfo } from '~/composables/useAdminUsers'

/**
 * An admin's access. Role (saved with Save changes), deactivate and reactivate are connected.
 * TODO: connect API. Modules, reset password and resend invite have no endpoints yet ("Coming soon").
 */
const props = defineProps<{
  admin: AdminAccount | null
  /** The modules a Team admin can get (permission bundles). */
  modules: readonly ModuleInfo[]
  /** False for the signed-in admin and the Super admin: role and status stay as they are. */
  canChange: boolean
  /** The role picked here and not saved yet changes Save changes from off to on. */
  roleChanged: boolean
  saving: boolean
}>()

const emit = defineEmits<{
  save: []
  toggleRole: []
  deactivate: []
  reactivate: []
}>()

const open = defineModel<boolean>('open', { default: false })
/** The role shown here: the admin's, or the one picked and not saved yet. */
const role = defineModel<AdminRole>('role', { required: true })

const manager = computed(() => isManager(role.value))
const isOn = (key: string) => manager.value || !!props.admin?.modules.includes(key)

/** "a", "a and b", "a, b and c" */
function joinNames(names: string[]) {
  if (names.length < 2) return names[0] ?? ''
  return `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`
}

/** "Judit can see live orders, customer support and payments." */
const accessNote = computed(() => {
  const admin = props.admin
  if (!admin) return ''
  const name = admin.firstName
  if (admin.status === 'deactivated') return `${name} is deactivated and can't log in.`
  if (admin.status === 'invite-expired') return `${name}'s invite expired before they set a password.`
  const waiting = admin.status === 'invite-sent' ? ` ${name} hasn't set a password yet.` : ''
  if (manager.value) return `${name} can see every module, plus Approvals and Marketplace settings.${waiting}`
  const names = admin.modules.map(key => moduleInfo(key).shortName)
  if (!names.length) return `${name} can't see any modules yet.${waiting}`
  const refunds = admin.modules.includes('payments') ? ` Refunds over ${formatKsh(10_000)} go to Approvals.` : ''
  return `${name} can see ${joinNames(names)}.${refunds}${waiting}`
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
            <span class="min-w-0 truncate">{{ admin.email }}</span>
            <span aria-hidden="true">·</span>
            <AdminsRoleTag :role="role" />
          </p>
        </div>
      </div>
    </template>

    <template v-if="admin">
      <section aria-labelledby="edit-modules-label">
        <div class="flex items-center justify-between gap-3">
          <h3
            id="edit-modules-label"
            class="text-overline uppercase leading-[normal] text-faint"
          >
            Modules
          </h3>
          <BaseTag tone="warning">
            Coming soon
          </BaseTag>
        </div>
        <ul class="mt-3">
          <li
            v-for="module in modules"
            :key="module.key"
            class="flex items-center gap-3 border-b border-line py-2.5"
          >
            <span
              class="grid size-[34px] shrink-0 place-items-center rounded-sm"
              :class="isOn(module.key) ? 'bg-g-50 text-g-700' : 'bg-chip text-soft'"
              aria-hidden="true"
            >
              <AdminNavIcon
                :name="module.icon"
                :size="17"
              />
            </span>
            <label
              :for="`edit-${module.key}`"
              class="flex-1 cursor-default text-base font-semibold leading-[normal] text-ink"
            >
              {{ module.label }}
            </label>
            <BaseSwitch
              :id="`edit-${module.key}`"
              :model-value="isOn(module.key)"
              disabled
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
        <div class="flex items-center justify-between gap-3">
          <h3
            id="edit-account-label"
            class="text-overline uppercase leading-[normal] text-faint"
          >
            Account
          </h3>
        </div>
        <div class="mt-3 flex flex-col gap-2.5">
          <BaseButton
            v-if="admin.status === 'deactivated'"
            variant="light"
            size="md"
            block
            :disabled="!canChange"
            :loading="saving"
            @click="emit('reactivate')"
          >
            <IconCheck :size="16" />
            Reactivate {{ admin.firstName }}
          </BaseButton>
          <template v-else>
            <div
              class="grid grid-cols-1 gap-2.5"
              :class="{ 'sm:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)]': canChange }"
            >
              <!-- TODO: connect API (no endpoint yet). -->
              <div class="relative grid">
                <BaseButton
                  variant="secondary"
                  size="md"
                  disabled
                >
                  <IconKey
                    v-if="admin.status === 'active'"
                    :size="16"
                  />
                  <IconRefresh
                    v-else
                    :size="16"
                  />
                  {{ admin.status === 'active' ? 'Reset password' : 'Resend invite' }}
                </BaseButton>
                <BaseTag
                  tone="warning"
                  class="absolute -top-2.5 right-2"
                >
                  Coming soon
                </BaseTag>
              </div>
              <BaseButton
                v-if="canChange"
                variant="secondary"
                size="md"
                :disabled="saving"
                @click="emit('toggleRole')"
              >
                <IconSliders :size="16" />
                {{ manager ? 'Make Team admin' : 'Make Operations Manager' }}
              </BaseButton>
            </div>
            <BaseButton
              v-if="canChange"
              variant="destructive-light"
              size="md"
              block
              :disabled="saving"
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
        Close
      </BaseButton>
      <BaseButton
        class="flex-1"
        :loading="saving && roleChanged"
        :disabled="!roleChanged || !canChange"
        @click="emit('save')"
      >
        {{ saving && roleChanged ? 'Saving…' : 'Save changes' }}
      </BaseButton>
    </template>
  </BaseDrawer>
</template>
