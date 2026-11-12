<script setup lang="ts">
/** "Link an account to Kitchenette": franchises (same brand, different owner). */
defineProps<{ brand: string }>()
const open = defineModel<boolean>('open', { default: false })

const { candidates, link } = useShopAccount()
const { show: toast } = useToast()

const query = ref('')
const choice = ref('')
const error = ref('')
const pending = ref(false)

const results = computed(() => {
  const q = query.value.trim().toLowerCase()
  // Loose match on the start of the name so similar brands show too ("kitchenette" also finds "Kitchen Naija").
  return candidates.value.filter(candidate => !q || candidate.name.toLowerCase().includes(q.slice(0, 5)))
})

watch(open, (value) => {
  if (!value) return
  query.value = 'kitchenette'
  choice.value = candidates.value.find(candidate => !candidate.otherBrand && !candidate.isLinked)?.id ?? ''
  error.value = ''
})

async function confirm() {
  const candidate = candidates.value.find(item => item.id === choice.value)
  if (!candidate) {
    error.value = 'Choose an account to link.'
    return
  }
  pending.value = true
  try {
    await link(candidate)
    open.value = false
    toast(`${candidate.name} is linked.`)
  }
  finally {
    pending.value = false
  }
}
</script>

<template>
  <BaseModal
    v-model:open="open"
    :title="`Link an account to ${brand}`"
    description="For franchises: same brand, different owner."
    wide
  >
    <div class="flex flex-col gap-3">
      <div class="relative">
        <label
          for="link-search"
          class="sr-only"
        >Search accounts</label>
        <IconSearch
          :size="18"
          class="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-soft"
        />
        <input
          id="link-search"
          v-model="query"
          type="search"
          autocomplete="off"
          class="h-12 w-full rounded-input border border-field bg-surface pl-11 pr-4 text-base leading-[normal] text-ink outline-none transition-[border-color,box-shadow] placeholder:text-placeholder focus:border-[1.5px] focus:border-g-500 focus:shadow-focus sm:text-[15.5px]"
          placeholder="Search by account or owner name"
        >
      </div>

      <fieldset :aria-describedby="error ? 'link-error' : undefined">
        <legend class="sr-only">
          Account to link
        </legend>
        <div class="flex flex-col gap-2.5">
          <label
            v-for="candidate in results"
            :key="candidate.id"
            class="flex items-center gap-3.5 rounded-card border px-4 py-3 transition-colors has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-g-500/25"
            :class="candidate.otherBrand || candidate.isLinked
              ? 'cursor-not-allowed border-line opacity-60'
              : choice === candidate.id ? 'cursor-pointer border-[1.5px] border-g-500 bg-g-25' : 'cursor-pointer border-line hover:bg-g-25'"
          >
            <input
              v-model="choice"
              type="radio"
              name="link-account"
              :value="candidate.id"
              :disabled="candidate.otherBrand || candidate.isLinked"
              class="size-5 shrink-0 cursor-pointer appearance-none rounded-full border-[1.5px] border-field bg-surface transition-[border-width,border-color] checked:border-[6px] checked:border-g-500 focus-visible:outline-none disabled:cursor-not-allowed"
            >
            <ShopsLogo
              :logo="candidate.logo"
              size="lg"
            />
            <span class="min-w-0 flex-1 leading-[normal]">
              <span class="block text-base font-bold text-ink">{{ candidate.name }}</span>
              <span class="mt-1 block text-sm text-soft">{{ candidate.line }}</span>
            </span>
            <BaseTag
              v-if="!candidate.otherBrand"
              :tone="candidate.isLinked ? 'success' : 'neutral'"
            >
              {{ candidate.isLinked ? 'Linked' : 'Not linked' }}
            </BaseTag>
          </label>
          <p
            v-if="!results.length"
            class="py-3 text-center text-[15px] text-soft"
          >
            No accounts match “{{ query }}”.
          </p>
        </div>
        <p
          v-if="error"
          id="link-error"
          class="mt-1.5 text-caption text-danger"
          role="alert"
        >
          {{ error }}
        </p>
      </fieldset>

      <p class="mt-1 flex items-start gap-3 rounded-card bg-g-50 px-4 py-3.5 text-[15px] leading-[1.5] text-ink">
        <IconInfo
          :size="17"
          class="mt-0.5 shrink-0 text-g-700"
        />
        <span><strong class="font-bold">What changes:</strong> brand totals in reports include both accounts. <strong class="font-bold">What doesn't:</strong> logins, menus, payouts and commission stay separate. Customers see no difference.</span>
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
        @click="confirm"
      >
        Link accounts
      </BaseButton>
    </template>
  </BaseModal>
</template>
