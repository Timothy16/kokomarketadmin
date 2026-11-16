<script setup lang="ts">
/**
 * Assign a rider to an order: where to collect, why it needs a new rider, who can take it.
 * Riders who can't (two rides queued, off shift) are greyed out. Opens while `order` is set.
 */
const props = defineProps<{ order: string | null }>()
const emit = defineEmits<{ close: [] }>()

const { jobFor, riderById, assign } = useRiders()
const { show: toast } = useToast()

// Keep the last job on screen while the modal fades out.
const shown = ref<string | null>(null)
const picked = ref('')
const pending = ref(false)
watch(() => props.order, (order) => {
  if (!order) return
  shown.value = order
  picked.value = jobFor(order)?.candidates.find(candidate => !candidate.disabled)?.riderId ?? ''
}, { immediate: true })

const job = computed(() => (shown.value ? jobFor(shown.value) : undefined))
const open = computed({
  get: () => props.order !== null,
  set: (value) => {
    if (!value) emit('close')
  },
})
const firstName = computed(() => riderById(picked.value)?.name.split(' ')[0] ?? '')

async function send() {
  if (!job.value || !picked.value) return
  pending.value = true
  const { order } = job.value
  try {
    await assign(order, picked.value)
    toast(`${order} sent to ${firstName.value}. They have 30 seconds to accept in the app.`)
    emit('close')
  }
  finally {
    pending.value = false
  }
}
</script>

<template>
  <BaseModal
    v-model:open="open"
    :title="job ? `Assign a rider · ${job.order}` : 'Assign a rider'"
    wide
  >
    <template v-if="job">
      <div class="flex items-center justify-between gap-3 rounded-card bg-table-head px-4 py-3 leading-[normal]">
        <div class="min-w-0">
          <p class="text-sm text-soft">
            Collect from
          </p>
          <p class="mt-1 text-base font-bold text-ink">
            {{ job.shop }}
          </p>
          <p class="mt-1 text-sm text-soft">
            {{ job.line }}
          </p>
        </div>
        <div class="shrink-0 text-right">
          <p class="text-sm text-soft">
            Food ready
          </p>
          <p class="mt-1 text-lg font-extrabold text-ink">
            {{ job.readyAt }}
          </p>
        </div>
      </div>

      <p
        v-if="job.warning"
        class="mt-3 flex items-start gap-2.5 rounded-card bg-warning-bg px-4 py-3 text-[15px] leading-[1.45] text-warning"
      >
        <IconAlertTriangle
          :size="18"
          class="mt-0.5 shrink-0"
        />
        <span>{{ job.warning }}</span>
      </p>

      <fieldset class="mt-3">
        <legend class="sr-only">
          Rider
        </legend>
        <div class="flex flex-col gap-2.5">
          <label
            v-for="candidate in job.candidates"
            :key="candidate.riderId"
            class="flex items-center gap-3 rounded-card border px-3.5 py-3 transition-colors has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-g-500/25 sm:px-4"
            :class="[
              picked === candidate.riderId ? 'border-[1.5px] border-g-500 bg-g-25' : 'border-line bg-surface',
              candidate.disabled ? 'cursor-not-allowed' : 'cursor-pointer hover:bg-g-25',
            ]"
          >
            <input
              v-model="picked"
              type="radio"
              name="assign-rider"
              :value="candidate.riderId"
              :disabled="candidate.disabled"
              class="size-5 shrink-0 cursor-pointer appearance-none rounded-full border-[1.5px] border-field bg-surface transition-[border-width,border-color] checked:border-[6px] checked:border-g-500 focus-visible:outline-none disabled:cursor-not-allowed disabled:border-line"
            >
            <RidersAvatar
              :initials="riderById(candidate.riderId)?.initials ?? ''"
              :muted="candidate.disabled"
            />
            <span
              class="min-w-0 flex-1 leading-[normal]"
              :class="candidate.disabled ? 'text-faint' : ''"
            >
              <span
                class="block text-base font-bold"
                :class="candidate.disabled ? 'text-faint' : 'text-ink'"
              >{{ riderById(candidate.riderId)?.name }}</span>
              <span
                class="mt-1 block text-sm leading-[1.35]"
                :class="candidate.disabled ? 'text-faint' : 'text-soft'"
              >{{ candidate.line }}</span>
            </span>
            <BaseTag
              :tone="candidate.tag.tone"
              class="hidden sm:inline-flex"
              :class="candidate.disabled ? 'opacity-60' : ''"
            >
              {{ candidate.tag.label }}
            </BaseTag>
          </label>
        </div>
      </fieldset>

      <p class="mt-3 flex items-start gap-2.5 rounded-card bg-warning-bg px-4 py-3 text-[15px] leading-[1.45] text-ink">
        <IconCall
          :size="17"
          class="mt-0.5 shrink-0 text-warning"
        />
        <span>No one can make {{ job.readyAt.replace(' PM', '') }}? <strong class="font-bold">Call the shop</strong> and ask them to hold the food, or cancel and refund from Live orders.</span>
      </p>
    </template>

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
        :disabled="!picked"
        @click="send"
      >
        <span><span class="sm:hidden">Send to</span><span class="hidden sm:inline">Send ride to</span> {{ firstName }}</span>
      </BaseButton>
    </template>
  </BaseModal>
</template>
