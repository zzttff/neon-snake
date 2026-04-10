import { createRouter, createWebHistory } from 'vue-router'

const base = import.meta.env.BASE_URL

export const router = createRouter({
  history: createWebHistory(base),
  routes: [
    { path: '/', name: 'home', component: () => import('@/views/HomeView.vue') },
    { path: '/play', name: 'play', component: () => import('@/views/PlayView.vue') },
    { path: '/terminal', name: 'terminal', component: () => import('@/views/CyberTerminalView.vue') },
    { path: '/experience', name: 'experience', component: () => import('@/views/CyberFullView.vue') },
    { path: '/rankings', name: 'rankings', component: () => import('@/views/RankingsView.vue') },
    { path: '/lore', name: 'lore', component: () => import('@/views/LoreView.vue') },
    { path: '/:pathMatch(.*)*', name: 'not-found', redirect: '/' },
  ],
})
