<script setup lang="ts">
import CyberBackdrop from '@/components/ui/CyberBackdrop.vue'
import AppNav from '@/components/layout/AppNav.vue'

defineProps<{
  backdrop?: 'portal' | 'terminal'
  hideNav?: boolean
}>()
</script>

<template>
  <div class="relative min-h-screen">
    <CyberBackdrop :variant="backdrop ?? 'portal'" />
    <AppNav v-if="!hideNav" />
    <main :class="hideNav ? '' : 'pt-20'">
      <slot />
    </main>
  </div>
</template>
