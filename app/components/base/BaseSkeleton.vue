<script setup lang="ts">
/**
 * A grey placeholder shaped like the content that is loading. Size it with classes
 * (`<BaseSkeleton class="h-4 w-32" />`, `class="h-[22px] w-24 rounded-badge"` for a tag).
 * Hidden from screen readers: put one `role="status"` with a short sr-only "Loading …" text
 * next to a group of skeletons.
 */
const props = withDefaults(defineProps<{
  /** Round, for avatars and dots. */
  circle?: boolean
}>(), { circle: false })

const attrs = useAttrs()
// rounded-sm unless the caller passes its own rounded-* class (two would fight in the CSS).
const shape = computed(() => {
  if (props.circle) return 'rounded-full'
  return /(^|\s)rounded-/.test(String(attrs.class ?? '')) ? '' : 'rounded-sm'
})
</script>

<template>
  <span
    class="block animate-pulse bg-line motion-reduce:animate-none"
    :class="shape"
    aria-hidden="true"
  />
</template>
