<script setup lang="ts">
import type { LoginDetails } from '~/composables/useAdminManagement'

/**
 * "Kevin's login is ready": the one-time password, shown once. It stays open until Done,
 * so an Esc or a stray click can't lose the password.
 */
const props = defineProps<{ login: LoginDetails | null }>()
const emit = defineEmits<{ done: [] }>()
const open = defineModel<boolean>('open', { default: false })

const name = computed(() => props.login?.admin.firstName ?? '')
const access = computed(() => (props.login ? accessLabel(props.login.admin.role, props.login.admin.modules) : ''))

type CopyKey = 'username' | 'password' | 'both'
const copied = ref<CopyKey | null>(null)
const announcement = ref('')
let timer: ReturnType<typeof setTimeout> | undefined

async function copy(key: CopyKey) {
  if (!props.login) return
  const { admin, password } = props.login
  const text = key === 'username'
    ? admin.username
    : key === 'password' ? password : `Username: ${admin.username}\nTemporary password: ${password}`
  try {
    await navigator.clipboard.writeText(text)
    copied.value = key
    announcement.value = key === 'both' ? 'Username and password copied' : `${key === 'username' ? 'Username' : 'Password'} copied`
  }
  catch {
    announcement.value = 'Could not copy. Select the text and copy it instead.'
  }
  clearTimeout(timer)
  timer = setTimeout(() => (copied.value = null), 2000)
}

function done() {
  open.value = false
  emit('done')
}

onBeforeUnmount(() => clearTimeout(timer))
</script>

<template>
  <BaseModal
    v-model:open="open"
    :title="`${name}'s login is ready`"
    :description="`Send these to ${name} privately, e.g. in person or on WhatsApp. Don't email the password and username together.`"
    hide-close
    :dismissible="false"
  >
    <template #icon>
      <span
        class="grid size-24 place-items-center rounded-full bg-g-25"
        aria-hidden="true"
      >
        <span class="grid size-[76px] place-items-center rounded-full bg-g-50 text-g-700">
          <IconKey :size="30" />
        </span>
      </span>
    </template>

    <template v-if="login">
      <dl class="rounded-card border border-line px-[17px]">
        <div class="border-b border-line py-4">
          <dt class="text-label font-normal leading-[normal] text-soft">
            Name and access
          </dt>
          <dd class="mt-1 text-[15px] font-bold leading-[normal] text-ink">
            {{ fullName(login.admin) }} · {{ access }}
          </dd>
        </div>
        <div class="flex items-center gap-3 border-b border-line py-3.5">
          <div class="min-w-0 flex-1">
            <dt class="text-label font-normal leading-[normal] text-soft">
              Username
            </dt>
            <dd class="mt-1 break-all text-[17px] font-bold leading-[normal] text-ink">
              {{ login.admin.username }}
            </dd>
          </div>
          <BaseButton
            variant="light"
            size="sm"
            class="shrink-0"
            aria-label="Copy username"
            @click="copy('username')"
          >
            <IconCheck
              v-if="copied === 'username'"
              :size="16"
            />
            <IconCopy v-else />
            {{ copied === 'username' ? 'Copied' : 'Copy' }}
          </BaseButton>
        </div>
        <div class="flex items-center gap-3 py-3.5">
          <div class="min-w-0 flex-1">
            <dt class="text-label font-normal leading-[normal] text-soft">
              Temporary password
            </dt>
            <dd class="mt-1 break-all text-[17px] font-bold leading-[normal] tracking-[0.02em] text-ink">
              {{ login.password }}
            </dd>
          </div>
          <BaseButton
            variant="light"
            size="sm"
            class="shrink-0"
            aria-label="Copy temporary password"
            @click="copy('password')"
          >
            <IconCheck
              v-if="copied === 'password'"
              :size="16"
            />
            <IconCopy v-else />
            {{ copied === 'password' ? 'Copied' : 'Copy' }}
          </BaseButton>
        </div>
      </dl>

      <p class="mt-4 flex items-start gap-2.5 rounded-input bg-danger-bg px-4 py-3 text-table leading-[1.45] text-danger">
        <IconEyeOff
          :size="18"
          class="mt-px shrink-0 text-danger-solid"
        />
        You won't see this password again. If it's lost, reset it from {{ name }}'s profile.
      </p>

      <p
        class="sr-only"
        aria-live="polite"
      >
        {{ announcement }}
      </p>
    </template>

    <template #footer>
      <BaseButton
        variant="secondary"
        class="flex-1"
        @click="copy('both')"
      >
        <IconCheck
          v-if="copied === 'both'"
          :size="18"
        />
        <IconCopy
          v-else
          :size="18"
        />
        {{ copied === 'both' ? 'Copied' : 'Copy both' }}
      </BaseButton>
      <BaseButton
        class="flex-1"
        @click="done"
      >
        Done
      </BaseButton>
    </template>
  </BaseModal>
</template>
