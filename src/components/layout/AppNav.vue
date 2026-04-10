<script setup lang="ts">
import { Icon } from '@iconify/vue'
import { RouterLink, useRoute } from 'vue-router'

const route = useRoute()

const links = [
  { to: '/', label: 'Home' },
  { to: '/play', label: 'Play Now' },
  { to: '/rankings', label: 'Leaderboard' },
  { to: '/lore', label: 'About' },
]

function isActive(path: string) {
  if (path === '/') return route.path === '/'
  return route.path === path || route.path.startsWith(path + '/')
}
</script>

<template>
  <nav
    class="fixed top-0 z-50 flex h-20 w-full items-center justify-between border-b border-white/5 bg-black/70 px-6 backdrop-blur-md md:px-12"
  >
    <RouterLink to="/" class="flex items-center gap-3 focus-visible:outline-offset-4">
      <Icon icon="mdi:snake" class="text-3xl text-ns-cyan" aria-hidden="true" />
      <span class="font-orbitron text-xl font-black tracking-tighter md:text-2xl">
        NEON-SNAKE <span class="text-pink-500">2026</span>
      </span>
    </RouterLink>
    <div class="hidden items-center gap-8 font-orbitron text-xs uppercase tracking-widest md:flex md:gap-10 md:text-sm">
      <RouterLink
        v-for="l in links"
        :key="l.to"
        :to="l.to"
        class="transition-colors hover:text-ns-cyan"
        :class="isActive(l.to) ? 'text-ns-cyan' : 'text-gray-300'"
      >
        {{ l.label }}
      </RouterLink>
    </div>
    <RouterLink
      to="/play"
      class="font-orbitron text-xs font-bold skew-x-[-15deg] bg-ns-cyan px-4 py-2 text-black transition-all hover:bg-white md:px-6"
    >
      INITIALIZE
    </RouterLink>
  </nav>
</template>
