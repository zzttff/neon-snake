import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { fileURLToPath, URL } from 'node:url'

// Use VITE_BASE or default '/' ; e.g. VITE_BASE=/snake/ for GitHub Pages project sites
export default defineConfig({
  plugins: [vue()],
  base: process.env.VITE_BASE ?? '/',
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
})
