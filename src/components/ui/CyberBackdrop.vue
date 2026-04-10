<script setup lang="ts">
import { computed } from 'vue'
import { usePrefersReducedMotion } from '@/composables/usePrefersReducedMotion'

const props = withDefaults(
  defineProps<{
    /** terminal 页深色底纹 */
    variant?: 'portal' | 'terminal'
  }>(),
  { variant: 'portal' },
)

const reduced = usePrefersReducedMotion()

const gridClass = computed(() => {
  if (reduced.value) return ''
  return props.variant === 'terminal'
    ? 'bg-[linear-gradient(to_right,rgba(0,243,255,0.05)_1px,transparent_1px),linear-gradient(to_bottom,rgba(0,243,255,0.05)_1px,transparent_1px)] bg-[length:30px_30px]'
    : 'bg-[linear-gradient(rgba(0,243,255,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(0,243,255,0.05)_1px,transparent_1px)] bg-[length:50px_50px]'
})

const scanline = computed(() => !reduced.value && props.variant === 'terminal')
</script>

<template>
  <div
    class="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    :class="[
      gridClass,
      variant === 'terminal'
        ? 'bg-[#050505] bg-[linear-gradient(rgba(18,16,16,0.8)_50%,transparent_50%),linear-gradient(90deg,rgba(255,0,0,0.05),rgba(0,255,0,0.02),rgba(0,0,255,0.05))] bg-[length:100%_2px,3px_100%]'
        : 'bg-[radial-gradient(circle_at_50%_50%,rgba(0,243,255,0.08)_0%,transparent_55%)]',
    ]"
  >
    <div
      v-if="scanline"
      class="scanline-layer absolute inset-x-0 h-[100px] bg-gradient-to-b from-transparent via-ns-cyan/10 to-transparent opacity-[0.12]"
      aria-hidden="true"
    />
  </div>
</template>

<style scoped>
.scanline-layer {
  animation: scanline-move 8s linear infinite;
}

@media (prefers-reduced-motion: reduce) {
  .scanline-layer {
    animation: none;
    opacity: 0;
  }
}

@keyframes scanline-move {
  0% {
    transform: translateY(-120%);
  }
  100% {
    transform: translateY(120vh);
  }
}
</style>
