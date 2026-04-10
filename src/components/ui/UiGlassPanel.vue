<script setup lang="ts">
defineProps<{
  as?: string
}>()
</script>

<template>
  <component
    :is="as || 'div'"
    class="rounded-2xl border border-white/10 bg-[var(--ns-glass-bg)] shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-[10px]"
  >
    <slot />
  </component>
</template>
