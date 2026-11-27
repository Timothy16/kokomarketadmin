<script setup lang="ts">
import { VueDraggable } from 'vue-draggable-plus'
import type { MarketCategoryStatus } from '#shared/types/admin-api'
import type { MarketCategoryRow } from '~/composables/useMarketCategories'

/**
 * Categories on Koko Market home, in home order. Going Live asks first (people who tapped Notify me get a push);
 * Coming soon ↔ Hidden changes straight away. Reorder: drag the grip (desktop, vue-draggable-plus) or Move up / Move down.
 * Actions the admin has no permission for are hidden (the status switch is locked instead).
 */
const { categories, order, pending, error, refresh, allowed, create, rename, setStatus, move } = useMarketCategories()
const { show: toast } = useToast()

const loading = computed(() => pending.value && !categories.value.length && !error.value)
const SKELETON_ROWS = 6

// ——— Status ———
const busyId = ref('')
const confirmOpen = ref(false)
const pendingLive = ref<MarketCategoryRow | null>(null)
const goingLive = ref(false)
const liveError = ref('')

async function choose(item: MarketCategoryRow, status: MarketCategoryStatus) {
  if (status === 'LIVE') {
    pendingLive.value = item
    liveError.value = ''
    confirmOpen.value = true
    return
  }
  busyId.value = item.id
  const result = await setStatus(item.id, status)
  busyId.value = ''
  toast(result.ok ? `${item.name} is now ${CATEGORY_STATUS_LABELS[status]}.` : result.message)
}

async function goLive() {
  const item = pendingLive.value
  if (!item) return
  goingLive.value = true
  const result = await setStatus(item.id, 'LIVE')
  goingLive.value = false
  if (!result.ok) {
    liveError.value = result.message
    return
  }
  confirmOpen.value = false
  toast(`${item.name} is live.`)
}

// ——— Add and rename ———
const formOpen = ref(false)
const editing = ref<MarketCategoryRow | null>(null)
const saving = ref(false)
const formError = ref('')

function openForm(item: MarketCategoryRow | null) {
  editing.value = item
  formError.value = ''
  formOpen.value = true
}

async function save(name: string) {
  const item = editing.value
  saving.value = true
  const result = item ? await rename(item.id, name) : await create(name)
  saving.value = false
  if (!result.ok) {
    formError.value = result.message
    return
  }
  formOpen.value = false
  toast(item ? `${item.name} is now called ${name}.` : `${name} added. It stays Hidden until you change its status.`)
}

// ——— Order ———
const moving = ref(false)
const moveMessage = ref('')

async function moveTo(item: MarketCategoryRow, to: number, focusDirection?: 'up' | 'down') {
  if (moving.value) return
  moving.value = true
  const result = await move(item.id, to)
  moving.value = false
  if (!result.ok) return toast(result.message)
  moveMessage.value = `${item.name} moved to position ${to + 1} of ${categories.value.length}.`
  if (!focusDirection) return
  // The row moved in the page, so put focus back on its button (or the other one at the top / bottom).
  await nextTick()
  // The table and the cards both have the buttons; only one of them is on screen.
  const visible = (direction: string) => [...document.querySelectorAll<HTMLButtonElement>(`[data-move="${direction}-${item.id}"]`)]
    .find(button => !button.disabled && button.getClientRects().length > 0)
  ;(visible(focusDirection) ?? visible(focusDirection === 'up' ? 'down' : 'up'))?.focus()
}

const moveUp = (item: MarketCategoryRow, index: number) => moveTo(item, index - 1, 'up')
const moveDown = (item: MarketCategoryRow, index: number) => moveTo(item, index + 1, 'down')

/** After a drag the list is already in its new order; this saves it. */
function onDragged(event: { newIndex?: number }) {
  const to = event.newIndex ?? -1
  const item = categories.value[to]
  if (item) moveTo(item, to)
}

const arrowButton = 'grid place-items-center rounded-sm text-soft hover:bg-chip hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500 disabled:pointer-events-none disabled:opacity-30'
const editLink = '-my-2 rounded-sm px-1 py-2.5 text-[15px] font-bold text-g-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500 sm:my-0 sm:py-0.5'
</script>

<template>
  <div>
    <div class="flex flex-wrap items-center justify-between gap-3">
      <h2 class="flex flex-wrap items-baseline gap-x-2 leading-[normal]">
        <span class="text-[22px] font-extrabold tracking-[-0.03em] text-ink">Categories</span>
        <span class="text-[15px] text-soft">Order here = order on Koko Market home</span>
      </h2>
      <BaseButton
        v-if="allowed.create"
        size="md"
        class="px-5 text-[15px]"
        @click="openForm(null)"
      >
        <IconPlus />
        Add category
      </BaseButton>
    </div>

    <div
      v-if="error && !categories.length"
      class="mt-4 flex flex-col items-center gap-4 rounded-card border border-line bg-surface px-5 py-10 text-center"
      role="alert"
    >
      <p class="text-body text-soft">
        {{ apiErrorMessage(error) }}
      </p>
      <BaseButton
        variant="secondary"
        size="md"
        :loading="pending"
        @click="refresh()"
      >
        Try again
      </BaseButton>
    </div>

    <div
      v-else-if="!loading && !categories.length"
      class="mt-4 rounded-card border border-line bg-surface px-5 py-10 text-center"
      role="status"
    >
      <p class="text-[17px] font-bold text-ink">
        No categories yet
      </p>
      <p
        v-if="allowed.create"
        class="mt-1.5 text-[15px] text-soft"
      >
        Add one, then make it Coming soon or Live to show it on Koko Market home.
      </p>
    </div>

    <template v-else>
      <!-- Desktop (xl): table -->
      <div class="mt-4 hidden overflow-hidden rounded-card border border-line bg-surface xl:block">
        <table class="w-full table-fixed text-left">
          <caption class="sr-only">
            Categories, in the order they show on Koko Market home
          </caption>
          <colgroup>
            <col class="w-[84px]">
            <col class="w-[60px]">
            <col>
            <col class="w-[104px]">
            <col class="w-[300px]">
            <col class="w-[96px]">
            <col class="w-[120px]">
            <col class="w-[64px]">
          </colgroup>
          <thead class="bg-table-head">
            <tr class="h-[58px] border-b border-line text-xs uppercase tracking-[0.03em] text-soft">
              <th scope="col">
                <span class="sr-only">Order</span>
              </th>
              <th scope="col">
                <span class="sr-only">Icon</span>
              </th>
              <th
                scope="col"
                class="font-bold"
              >
                Category
              </th>
              <th
                scope="col"
                class="font-bold"
              >
                Visible
              </th>
              <th
                scope="col"
                class="font-bold"
              >
                Status
              </th>
              <th
                scope="col"
                class="font-bold"
              >
                Notify me
              </th>
              <th
                scope="col"
                class="font-bold"
              >
                Live since
              </th>
              <th scope="col">
                <span class="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody v-if="loading">
            <tr
              v-for="row in SKELETON_ROWS"
              :key="row"
              class="h-[70px] border-b border-line last:border-0"
            >
              <td class="pl-5">
                <BaseSkeleton class="h-4 w-3" />
              </td>
              <td>
                <BaseSkeleton
                  circle
                  class="size-11"
                />
              </td>
              <td class="pr-3">
                <BaseSkeleton class="h-4 w-2/3" />
                <BaseSkeleton class="mt-2 h-3 w-1/3" />
              </td>
              <td class="pr-3">
                <BaseSkeleton class="h-4 w-16" />
              </td>
              <td class="pr-3">
                <BaseSkeleton class="h-11 w-full max-w-[288px] rounded-input" />
              </td>
              <td class="pr-3">
                <BaseSkeleton class="h-4 w-6" />
              </td>
              <td class="pr-3">
                <BaseSkeleton class="h-4 w-20" />
              </td>
              <td class="pr-5">
                <BaseSkeleton class="ml-auto h-4 w-8" />
              </td>
            </tr>
          </tbody>
          <VueDraggable
            v-else
            v-model="order"
            tag="tbody"
            handle="[data-drag-handle]"
            ghost-class="opacity-40"
            :animation="150"
            :disabled="!allowed.order || moving"
            @update="onDragged"
          >
            <tr
              v-for="(item, index) in categories"
              :key="item.id"
              class="group h-[70px] border-b border-line bg-surface last:border-0"
            >
              <td class="pl-3">
                <div
                  v-if="allowed.order"
                  class="flex items-center gap-1"
                >
                  <span
                    class="grid size-8 cursor-grab place-items-center rounded-sm text-faint hover:text-soft active:cursor-grabbing"
                    :title="`Drag to move ${item.name}`"
                    aria-hidden="true"
                    data-drag-handle
                  >
                    <IconGrip />
                  </span>
                  <span class="flex flex-col opacity-0 transition-opacity group-focus-within:opacity-100 group-hover:opacity-100">
                    <button
                      type="button"
                      :class="[arrowButton, 'h-6 w-7']"
                      :data-move="`up-${item.id}`"
                      :disabled="index === 0 || moving"
                      :aria-label="`Move ${item.name} up`"
                      @click="moveUp(item, index)"
                    >
                      <IconArrowUp :size="14" />
                    </button>
                    <button
                      type="button"
                      :class="[arrowButton, 'h-6 w-7']"
                      :data-move="`down-${item.id}`"
                      :disabled="index === categories.length - 1 || moving"
                      :aria-label="`Move ${item.name} down`"
                      @click="moveDown(item, index)"
                    >
                      <IconArrowUp
                        :size="14"
                        class="rotate-180"
                      />
                    </button>
                  </span>
                </div>
              </td>
              <td>
                <MarketCategoryIcon
                  :icon="item.icon"
                  :live="item.status === 'LIVE'"
                />
              </td>
              <td class="pr-3 leading-[normal]">
                <p
                  class="break-words text-base font-bold"
                  :class="item.status === 'HIDDEN' ? 'text-faint' : 'text-ink'"
                >
                  {{ item.name }}
                </p>
                <p class="mt-1 truncate text-sm text-soft">
                  {{ item.shopsLine }}
                </p>
              </td>
              <td class="pr-3 text-[15px] text-soft">
                {{ item.visible ? 'In the app' : 'Not shown' }}
              </td>
              <td class="pr-3">
                <MarketStatusSwitch
                  :status="item.status"
                  :name="item.name"
                  :locked="!allowed.status"
                  :busy="busyId === item.id"
                  @choose="choose(item, $event)"
                />
              </td>
              <td class="pr-3 text-[15px] text-faint">
                <span aria-hidden="true">—</span><span class="sr-only">Coming soon</span>
              </td>
              <td class="pr-3 text-[15px] text-soft">
                {{ item.liveSinceLabel }}
              </td>
              <td class="pr-5 text-right">
                <button
                  v-if="allowed.rename"
                  type="button"
                  :class="editLink"
                  :aria-label="`Rename ${item.name}`"
                  @click="openForm(item)"
                >
                  Edit
                </button>
              </td>
            </tr>
          </VueDraggable>
        </table>
      </div>

      <!-- Phones and tablets: cards -->
      <ul
        v-if="loading"
        class="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2 xl:hidden"
      >
        <li
          v-for="row in SKELETON_ROWS / 2"
          :key="row"
          class="rounded-card border border-line bg-surface p-4"
        >
          <div class="flex items-center gap-3">
            <BaseSkeleton
              circle
              class="size-11 shrink-0"
            />
            <div class="flex-1">
              <BaseSkeleton class="h-4 w-2/3" />
              <BaseSkeleton class="mt-2 h-3 w-1/3" />
            </div>
          </div>
          <BaseSkeleton class="mt-3 h-11 w-full rounded-input sm:max-w-[288px]" />
          <BaseSkeleton class="mt-3 h-3.5 w-1/3" />
        </li>
      </ul>
      <ul
        v-else
        class="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2 xl:hidden"
      >
        <li
          v-for="(item, index) in categories"
          :key="item.id"
          class="rounded-card border border-line bg-surface p-4"
        >
          <div class="flex items-center gap-3">
            <MarketCategoryIcon
              :icon="item.icon"
              :live="item.status === 'LIVE'"
            />
            <div class="min-w-0 flex-1 leading-[normal]">
              <h3
                class="break-words text-base font-bold"
                :class="item.status === 'HIDDEN' ? 'text-faint' : 'text-ink'"
              >
                {{ item.name }}
              </h3>
              <p class="mt-1 text-sm text-soft">
                {{ item.shopsLine }}
              </p>
            </div>
            <button
              v-if="allowed.rename"
              type="button"
              :class="editLink"
              :aria-label="`Rename ${item.name}`"
              @click="openForm(item)"
            >
              Edit
            </button>
          </div>
          <MarketStatusSwitch
            class="mt-3"
            :status="item.status"
            :name="item.name"
            :locked="!allowed.status"
            :busy="busyId === item.id"
            @choose="choose(item, $event)"
          />
          <div class="mt-3 flex items-center justify-between gap-3 text-sm text-soft">
            <span>
              {{ item.visible ? 'In the app' : 'Not shown' }}<template v-if="item.liveSinceLabel">
                · {{ item.liveSinceLabel }}
              </template>
            </span>
            <span
              v-if="allowed.order"
              class="-my-1 flex gap-1.5"
            >
              <button
                type="button"
                :class="[arrowButton, 'size-[34px] border border-line']"
                :data-move="`up-${item.id}`"
                :disabled="index === 0 || moving"
                :aria-label="`Move ${item.name} up`"
                @click="moveUp(item, index)"
              >
                <IconArrowUp :size="16" />
              </button>
              <button
                type="button"
                :class="[arrowButton, 'size-[34px] border border-line']"
                :data-move="`down-${item.id}`"
                :disabled="index === categories.length - 1 || moving"
                :aria-label="`Move ${item.name} down`"
                @click="moveDown(item, index)"
              >
                <IconArrowUp
                  :size="16"
                  class="rotate-180"
                />
              </button>
            </span>
          </div>
        </li>
      </ul>
    </template>

    <p class="mt-4 flex flex-wrap items-center gap-2 text-sm leading-[1.45] text-soft">
      Orders this week and Notify me counts:
      <BaseTag tone="warning">
        Coming soon
      </BaseTag>
    </p>
    <p class="mt-2.5 flex items-start gap-2.5 text-[15px] leading-[1.45] text-soft">
      <IconBell
        :size="16"
        class="mt-0.5 shrink-0"
      />
      When a category goes Live, everyone who tapped Notify me gets a push notification. Changing a status needs no approval.
    </p>

    <p
      v-if="loading"
      class="sr-only"
      role="status"
    >
      Loading categories…
    </p>
    <p
      class="sr-only"
      aria-live="polite"
    >
      {{ moveMessage }}
    </p>

    <BaseModal
      v-model:open="confirmOpen"
      :title="`Make ${pendingLive?.name ?? ''} live?`"
      description="It shows on Koko Market home straight away, and people who tapped Notify me get a push notification."
    >
      <p
        v-if="liveError"
        class="text-caption text-danger"
        role="alert"
      >
        {{ liveError }}
      </p>
      <template #footer>
        <BaseButton
          variant="secondary"
          class="flex-1"
          @click="confirmOpen = false"
        >
          Cancel
        </BaseButton>
        <BaseButton
          class="flex-1"
          :loading="goingLive"
          @click="goLive"
        >
          Go live
        </BaseButton>
      </template>
    </BaseModal>

    <MarketCategoryForm
      v-model:open="formOpen"
      :name="editing?.name"
      :pending="saving"
      :api-error="formError"
      @save="save"
    />
  </div>
</template>
