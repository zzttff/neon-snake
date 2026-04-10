<script setup lang="ts">
defineProps<{
  variant?: 'cyan' | 'pink' | 'outline'
}>()
</script>

<template>
  <button
    type="button"
    class="font-orbitron font-bold transition-all duration-ns focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ns-cyan"
    :class="[
      variant === 'outline' || !variant
        ? 'border-2 border-white/20 px-8 py-3 hover:border-white hover:bg-white/10'
        : '',
      variant === 'cyan'
        ? 'skew-x-[-12deg] bg-ns-cyan px-8 py-3 text-black hover:bg-white hover:shadow-neon-cyan'
        : '',
      variant === 'pink'
        ? 'bg-pink-600 px-8 py-3 hover:scale-105 hover:bg-pink-500'
        : '',
    ]"
  >
    <slot />
  </button>
</template>
