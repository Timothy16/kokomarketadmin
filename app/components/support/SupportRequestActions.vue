<script setup lang="ts">
/**
 * Assign to me · Make a problem case · Mark resolved, for the request in the URL.
 * In the top bar on desktop; a sticky bar at the bottom on phones and tablets (`bar`).
 */
withDefaults(defineProps<{ bar?: boolean }>(), { bar: false })

const route = useRoute()
const { requestById, assignToMe, resolve } = useSupport()
const { me } = useAdmins()
const { show: toast } = useToast()

const request = computed(() => requestById(String(route.params.id)))
const mine = computed(() => request.value?.status === 'assigned' && request.value.assignee === me.value.firstName)
const resolved = computed(() => request.value?.status === 'resolved')
const busy = ref<'assign' | 'resolve' | null>(null)

async function assign() {
  if (!request.value) return
  busy.value = 'assign'
  try {
    await assignToMe(request.value.id)
    toast(`${request.value.id} is assigned to you.`)
  }
  finally {
    busy.value = null
  }
}

async function markResolved() {
  if (!request.value) return
  busy.value = 'resolve'
  try {
    await resolve(request.value.id)
    toast(`${request.value.id} marked resolved.`)
    await navigateTo('/customer-support')
  }
  finally {
    busy.value = null
  }
}
</script>

<template>
  <div
    v-if="request"
    class="flex items-center gap-2 sm:gap-2.5"
    :class="bar ? 'w-full' : ''"
  >
    <BaseButton
      variant="secondary"
      :size="bar ? 'sm' : 'md'"
      class="whitespace-nowrap"
      :class="bar ? 'h-11 min-w-0 flex-1' : 'xl:h-[46px] xl:px-5 xl:text-base'"
      :loading="busy === 'assign'"
      :disabled="mine || resolved"
      @click="assign"
    >
      {{ mine ? 'Assigned to you' : 'Assign to me' }}
    </BaseButton>
    <!-- TODO: connect API. Problem cases aren't built yet; display only. -->
    <BaseButton
      variant="secondary"
      :size="bar ? 'sm' : 'md'"
      class="whitespace-nowrap"
      :class="bar ? 'h-11 min-w-0 flex-1' : 'xl:h-[46px] xl:px-5 xl:text-base'"
      :aria-label="bar ? 'Make a problem case' : undefined"
    >
      <IconArrowUp
        :size="18"
        :class="bar ? 'hidden sm:block' : ''"
      />
      <span :class="bar ? 'hidden sm:inline' : ''">Make a problem case</span>
      <span
        v-if="bar"
        class="sm:hidden"
        aria-hidden="true"
      >Problem case</span>
    </BaseButton>
    <BaseButton
      :size="bar ? 'sm' : 'md'"
      class="whitespace-nowrap"
      :class="bar ? 'h-11 min-w-0 flex-1' : 'xl:h-[46px] xl:px-5 xl:text-base'"
      :loading="busy === 'resolve'"
      :disabled="resolved"
      @click="markResolved"
    >
      <IconCheck
        :size="18"
        :class="bar ? 'hidden sm:block' : ''"
      />
      {{ resolved ? 'Resolved' : 'Mark resolved' }}
    </BaseButton>
  </div>
</template>
