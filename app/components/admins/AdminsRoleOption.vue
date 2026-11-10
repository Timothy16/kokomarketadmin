<script setup lang="ts" generic="T extends string">
/** Radio card: "Operations Manager" / "Team admin". Selected = green border on g-25. */
const props = defineProps<{ name: string, value: T, title: string, description: string }>()
const model = defineModel<T>({ required: true })

const id = computed(() => `${props.name}-${props.value}`)
const selected = computed(() => model.value === props.value)
</script>

<template>
  <label
    :for="id"
    class="flex cursor-pointer items-start gap-3 rounded-btn border-[1.5px] px-4 py-3.5 transition-colors has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-g-500/25"
    :class="selected ? 'border-g-500 bg-g-25' : 'border-line bg-surface hover:border-field'"
  >
    <input
      :id="id"
      v-model="model"
      type="radio"
      :name="name"
      :value="value"
      :aria-describedby="`${id}-description`"
      class="mt-0.5 size-5 shrink-0 cursor-pointer appearance-none rounded-full border-[1.5px] border-field bg-surface transition-[border-width,border-color] checked:border-[6px] checked:border-g-500 focus-visible:outline-none"
    >
    <span class="min-w-0">
      <span class="block text-base font-bold leading-[normal] text-ink">{{ title }}</span>
      <span
        :id="`${id}-description`"
        class="mt-1 block text-sm leading-[1.4] text-soft"
      >{{ description }}</span>
    </span>
  </label>
</template>
