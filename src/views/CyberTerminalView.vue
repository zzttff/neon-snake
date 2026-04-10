<script setup lang="ts">
import { Icon } from '@iconify/vue'
import { RouterLink } from 'vue-router'
import { onMounted, onUnmounted, ref } from 'vue'
import AppLayout from '@/components/layout/AppLayout.vue'
import UiGlassPanel from '@/components/ui/UiGlassPanel.vue'
import { useSnakeGame } from '@/composables/useSnakeGame'
import type { GameApi } from '@/game/snakeCore'

const canvasRef = ref<HTMLCanvasElement | null>(null)
const score = ref(0)
const level = ref(1)
const highScore = ref(0)
const overlayVisible = ref(true)
const phase = ref<'start' | 'gameover'>('start')
const finalScore = ref(0)
const snakeColor = ref('#00f3ff')
const speedSlider = ref(3)
const collisionDie = ref(true)
const currentTime = ref('')
const settingsOpen = ref(false)
const helpOpen = ref(false)
const selectedSkin = ref<string | null>('#00f3ff')

let tickTimer: ReturnType<typeof setInterval> | null = null

function drawCyber(api: GameApi) {
  const canvas = api.getCanvas()
  const ctx = api.getCtx()
  const gridSize = api.getCellSize()
  const tileCount = api.getTileCount()
  const snake = api.getSnake()
  const food = api.getFood()
  const dx = api.getDx()
  const dy = api.getDy()
  ctx.fillStyle = 'rgba(5, 5, 5, 0.4)'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.strokeStyle = 'rgba(0, 243, 255, 0.05)'
  ctx.lineWidth = 1
  for (let i = 0; i < tileCount; i++) {
    ctx.beginPath()
    ctx.moveTo(i * gridSize, 0)
    ctx.lineTo(i * gridSize, canvas.height)
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(0, i * gridSize)
    ctx.lineTo(canvas.width, i * gridSize)
    ctx.stroke()
  }
  snake.forEach((part, index) => {
    const alpha = 1 - (index / snake.length) * 0.6
    ctx.shadowBlur = index === 0 ? 15 : 5
    ctx.shadowColor = snakeColor.value
    ctx.fillStyle = snakeColor.value
    ctx.globalAlpha = alpha
    if (index === 0) {
      ctx.fillRect(part.x * gridSize + 1, part.y * gridSize + 1, gridSize - 2, gridSize - 2)
      ctx.fillStyle = '#fff'
      ctx.shadowBlur = 0
      const eyeSize = 2
      if (dx === 1) {
        ctx.fillRect(part.x * gridSize + 14, part.y * gridSize + 4, eyeSize, eyeSize)
        ctx.fillRect(part.x * gridSize + 14, part.y * gridSize + 12, eyeSize, eyeSize)
      } else if (dx === -1) {
        ctx.fillRect(part.x * gridSize + 4, part.y * gridSize + 4, eyeSize, eyeSize)
        ctx.fillRect(part.x * gridSize + 4, part.y * gridSize + 12, eyeSize, eyeSize)
      } else if (dy === -1) {
        ctx.fillRect(part.x * gridSize + 4, part.y * gridSize + 4, eyeSize, eyeSize)
        ctx.fillRect(part.x * gridSize + 12, part.y * gridSize + 4, eyeSize, eyeSize)
      } else {
        ctx.fillRect(part.x * gridSize + 4, part.y * gridSize + 14, eyeSize, eyeSize)
        ctx.fillRect(part.x * gridSize + 12, part.y * gridSize + 14, eyeSize, eyeSize)
      }
    } else {
      ctx.fillRect(part.x * gridSize + 2, part.y * gridSize + 2, gridSize - 4, gridSize - 4)
    }
  })
  const time = Date.now() * 0.005
  const pulse = Math.sin(time) * 5 + 10
  ctx.globalAlpha = 1
  ctx.shadowBlur = pulse
  ctx.shadowColor = '#ff00ff'
  ctx.fillStyle = '#ff00ff'
  ctx.beginPath()
  ctx.arc(food.x * gridSize + gridSize / 2, food.y * gridSize + gridSize / 2, gridSize / 3, 0, Math.PI * 2)
  ctx.fill()
  ctx.strokeStyle = '#fff'
  ctx.lineWidth = 1
  ctx.stroke()
}

const { api, ready } = useSnakeGame(canvasRef, {
  wallModeGetter: () => (collisionDie.value ? 'die' : 'wrap'),
  speedSliderGetter: () => speedSlider.value,
  onDraw: drawCyber,
  onHud(h) {
    score.value = h.score
    level.value = h.level
    highScore.value = h.highScore
  },
  onGameOver(o) {
    finalScore.value = o.score
    overlayVisible.value = true
    phase.value = 'gameover'
    const canvas = api.value?.getCanvas()
    if (canvas) {
      canvas.style.transform = 'translate(5px, 5px)'
      setTimeout(() => {
        canvas.style.transform = 'translate(-5px, -5px)'
      }, 50)
      setTimeout(() => {
        canvas.style.transform = 'translate(0, 0)'
      }, 100)
    }
  },
  onStarted() {
    overlayVisible.value = false
    phase.value = 'start'
  },
  spaceToStart: true,
  pauseWithSpace: true,
})

function startGame() {
  api.value?.start()
}

function changeSkin(color: string) {
  selectedSkin.value = color
  snakeColor.value = color
  if (api.value) drawCyber(api.value)
}

function onSpeedInput() {
  api.value?.rescheduleIfRunning()
}

function onKeyExtra(e: KeyboardEvent) {
  const key = e.key.toLowerCase()
  if (key === 'r') {
    snakeColor.value = '#00f3ff'
    selectedSkin.value = '#00f3ff'
    if (api.value) drawCyber(api.value)
  }
}

onMounted(() => {
  tickTimer = setInterval(() => {
    const now = new Date()
    currentTime.value = now
      .toLocaleString('zh-CN', { hour12: false })
      .replace(/\//g, '-')
  }, 1000)
  window.addEventListener('keydown', onKeyExtra)
})

onUnmounted(() => {
  if (tickTimer) clearInterval(tickTimer)
  window.removeEventListener('keydown', onKeyExtra)
})

function toggleModal(which: 'settings' | 'help') {
  if (which === 'settings') settingsOpen.value = !settingsOpen.value
  else helpOpen.value = !helpOpen.value
}
</script>

<template>
  <AppLayout backdrop="terminal">
    <div class="min-h-screen text-white">
      <header
        class="z-20 flex h-16 w-full items-center justify-between border-b border-cyan-900 px-4 glass-panel-dark md:px-8"
      >
        <RouterLink
          to="/"
          class="shrink-0 font-orbitron text-xs text-ns-cyan hover:text-white focus-visible:outline-offset-4 mr-2"
        >
          ← PORTAL
        </RouterLink>
        <div class="flex items-center gap-4">
          <div
            class="flex h-10 w-10 items-center justify-center rounded border border-ns-cyan bg-black shadow-[0_0_10px_var(--ns-neon-cyan)]"
          >
            <Icon icon="mdi:snake" class="text-2xl text-ns-cyan" />
          </div>
          <div>
            <h1 class="font-orbitron text-lg font-bold tracking-widest text-ns-cyan md:text-xl">
              NEON-SNAKE <span class="align-top text-xs opacity-70">v2.0</span>
            </h1>
            <p class="text-[10px] uppercase tracking-tighter opacity-50">Neural Network Synapse Game</p>
          </div>
        </div>
        <div class="hidden items-center gap-8 font-orbitron md:flex md:gap-12">
          <div class="text-center">
            <p class="text-[10px] uppercase text-gray-400">System Time</p>
            <p class="text-sm text-ns-pink">{{ currentTime }}</p>
          </div>
          <div class="text-center">
            <p class="text-[10px] uppercase text-gray-400">Neural Status</p>
            <p class="text-sm text-green-400">ONLINE</p>
          </div>
        </div>
        <div class="flex items-center gap-2">
          <button
            type="button"
            class="rounded p-2 transition-all hover:bg-cyan-900/30"
            aria-label="设置"
            @click="toggleModal('settings')"
          >
            <Icon icon="mdi:cog" class="text-xl text-ns-cyan" />
          </button>
          <button
            type="button"
            class="rounded p-2 transition-all hover:bg-cyan-900/30"
            aria-label="帮助"
            @click="toggleModal('help')"
          >
            <Icon icon="mdi:help-circle" class="text-xl text-ns-cyan" />
          </button>
        </div>
      </header>

      <main class="container mx-auto mt-6 grid grid-cols-1 gap-6 px-4 pb-12 lg:grid-cols-12">
        <aside class="space-y-6 lg:col-span-3">
          <UiGlassPanel class="border-l-4 border-pink-600 p-4 !rounded-lg bg-[rgba(10,10,10,0.8)] border border-ns-cyan/20">
            <h2 class="font-orbitron mb-4 flex items-center gap-2 text-sm">
              <Icon icon="mdi:target" class="text-pink-500" />
              今日终端指令 (任务)
            </h2>
            <div class="space-y-4">
              <div class="rounded border border-white/5 bg-black/40 p-3">
                <div class="mb-1 flex justify-between text-xs">
                  <span>数据采集 (吞噬)</span>
                  <span class="text-pink-500">24/50</span>
                </div>
                <div class="h-1 w-full overflow-hidden rounded-full bg-gray-800">
                  <div class="h-full w-[48%] bg-pink-500 shadow-[0_0_8px_#ff00ff]" />
                </div>
              </div>
              <div class="rounded border border-white/5 bg-black/40 p-3 opacity-50">
                <div class="mb-1 flex justify-between text-xs">
                  <span>存活时间 (秒)</span>
                  <span class="text-ns-cyan">120/300</span>
                </div>
                <div class="h-1 w-full overflow-hidden rounded-full bg-gray-800">
                  <div class="h-full w-[40%] bg-ns-cyan shadow-[0_0_8px_#00f3ff]" />
                </div>
              </div>
            </div>
          </UiGlassPanel>
          <UiGlassPanel class="border-l-4 border-ns-cyan p-4 !rounded-lg bg-[rgba(10,10,10,0.8)] border border-ns-cyan/20">
            <h2 class="font-orbitron mb-4 flex items-center gap-2 text-sm">
              <Icon icon="mdi:trophy" class="text-ns-cyan" />
              系统成就
            </h2>
            <div class="grid grid-cols-4 gap-2">
              <div
                v-for="(icon, i) in ['mdi:baby-face', 'mdi:lightning-bolt', 'mdi:piggy-bank', 'mdi:shield-refresh', 'mdi:database', 'mdi:crown']"
                :key="i"
                class="flex aspect-square items-center justify-center rounded border border-ns-cyan/50 bg-cyan-900/20"
                :class="i > 2 ? 'opacity-30' : ''"
              >
                <Icon :icon="icon" class="text-ns-cyan" />
              </div>
            </div>
          </UiGlassPanel>
        </aside>

        <div class="flex flex-col items-center lg:col-span-6">
          <div
            class="flex w-full justify-between rounded-t-xl border border-b-0 border-white/10 bg-[rgba(10,10,10,0.85)] px-4 py-2 backdrop-blur-md"
          >
            <div class="flex gap-8">
              <div>
                <span class="block text-[10px] uppercase text-ns-cyan">Score</span>
                <span class="font-orbitron text-2xl text-ns-cyan">{{ String(score).padStart(4, '0') }}</span>
              </div>
              <div>
                <span class="block text-[10px] uppercase text-pink-400">Level</span>
                <span class="font-orbitron text-2xl text-ns-pink">{{ String(level).padStart(2, '0') }}</span>
              </div>
            </div>
            <div class="text-right">
              <span class="block text-[10px] uppercase text-yellow-400">High Score</span>
              <span class="font-orbitron text-2xl text-yellow-400">{{ String(highScore).padStart(4, '0') }}</span>
            </div>
          </div>
          <div class="relative w-full max-w-[600px] group">
            <canvas
              ref="canvasRef"
              width="600"
              height="600"
              class="w-full max-w-full cursor-crosshair rounded-b-xl border border-t-0 border-ns-cyan bg-black/90 shadow-[0_0_10px_var(--ns-neon-cyan)] max-h-[min(65vh,600px)] object-contain"
            />
            <div
              v-show="overlayVisible"
              class="absolute inset-0 flex flex-col items-center justify-center rounded-b-xl bg-black/80 transition-all"
            >
              <div v-if="phase === 'start'" class="text-center">
                <h3 class="font-orbitron mb-2 text-3xl text-ns-cyan md:text-4xl">READY PLAYER ONE</h3>
                <p class="mb-8 tracking-widest text-gray-400">PRESS SPACE TO INITIALIZE</p>
                <button
                  type="button"
                  class="glitch-btn skew-x-[-12deg] transform rounded bg-cyan-600 px-8 py-3 font-orbitron font-bold text-black transition-all hover:bg-cyan-500 disabled:opacity-50"
                  :disabled="!ready"
                  @click="startGame"
                >
                  START_SESSION
                </button>
              </div>
              <div v-else class="text-center">
                <h3 class="font-orbitron mb-2 text-4xl font-bold italic text-red-600 drop-shadow-lg">CONNECTION LOST</h3>
                <p class="mb-2 text-gray-400">SCORE: <span class="text-white">{{ finalScore }}</span></p>
                <p class="mb-8 text-xs uppercase tracking-widest text-red-400">Memory segmentation fault at 0x4f22...</p>
                <button
                  type="button"
                  class="rounded border-2 border-ns-cyan px-8 py-3 font-orbitron font-bold text-ns-cyan transition-all hover:bg-ns-cyan hover:text-black"
                  @click="startGame"
                >
                  REBOOT_SYSTEM
                </button>
              </div>
            </div>
          </div>
          <div class="mt-4 flex flex-wrap gap-4 text-[10px] uppercase tracking-widest text-gray-500">
            <div class="flex items-center gap-2">
              <kbd class="rounded border border-white/20 bg-white/5 px-2 py-1">SPACE</kbd> PAUSE / START
            </div>
            <div class="flex items-center gap-2">
              <kbd class="rounded border border-white/20 bg-white/5 px-2 py-1">WASD</kbd> MOVE
            </div>
            <div class="flex items-center gap-2">
              <kbd class="rounded border border-white/20 bg-white/5 px-2 py-1">R</kbd> RESET SKIN
            </div>
          </div>
        </div>

        <aside class="space-y-6 lg:col-span-3">
          <UiGlassPanel class="border-r-4 border-yellow-600 p-4 !rounded-lg bg-[rgba(10,10,10,0.8)] border border-ns-cyan/20">
            <h2 class="font-orbitron mb-4 flex items-center gap-2 text-sm">
              <Icon icon="mdi:format-list-numbered" class="text-yellow-500" />
              全球神经网络排名
            </h2>
            <div class="space-y-3 text-xs">
              <div
                v-for="(row, i) in [
                  ['1.', 'Cyber_Ghost', '24,850', 'text-yellow-500'],
                  ['2.', 'Neon_Reaper', '19,200', 'text-gray-400'],
                  ['3.', 'Zero_Day', '15,440', 'text-orange-400'],
                ]"
                :key="i"
                class="flex items-center justify-between rounded border border-white/5 bg-white/5 p-2"
              >
                <div class="flex items-center gap-2">
                  <span :class="row[3]" class="w-4 font-bold">{{ row[0] }}</span>
                  <span>{{ row[1] }}</span>
                </div>
                <span class="font-orbitron text-yellow-500">{{ row[2] }}</span>
              </div>
            </div>
          </UiGlassPanel>
          <UiGlassPanel class="p-4 !rounded-lg bg-[rgba(10,10,10,0.8)] border border-ns-cyan/20">
            <h2 class="font-orbitron mb-4 flex items-center gap-2 text-sm">
              <Icon icon="mdi:palette" class="text-ns-purple" />
              个性化换肤 (SKINS)
            </h2>
            <div class="grid grid-cols-2 gap-3">
              <button
                v-for="s in [
                  { c: '#00f3ff', l: 'Cyber Cyan' },
                  { c: '#ff00ff', l: 'Lust Pink' },
                  { c: '#39ff14', l: 'Toxic Lime' },
                  { c: '#ffae00', l: 'Amber Alert' },
                ]"
                :key="s.c"
                type="button"
                class="flex flex-col items-center gap-1 rounded border border-white/10 bg-black/20 p-2 transition-all hover:border-ns-cyan"
                :class="selectedSkin === s.c ? 'border-white ring-1 ring-white' : ''"
                @click="changeSkin(s.c)"
              >
                <div class="h-2 w-full shadow-[0_0_8px_currentColor]" :style="{ backgroundColor: s.c, color: s.c }" />
                <span class="text-[10px] uppercase">{{ s.l }}</span>
              </button>
            </div>
          </UiGlassPanel>
        </aside>
      </main>

      <footer class="py-6 text-center text-[10px] uppercase tracking-[0.3em] text-gray-600">
        © 2026 NEURAL DYNAMICS CORP. ALL RIGHTS RESERVED. // DATA ENCRYPTED WITH AES-512
      </footer>

      <!-- 设置弹窗 -->
      <div
        v-show="settingsOpen"
        class="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md"
        role="dialog"
        aria-modal="true"
        @click.self="settingsOpen = false"
      >
        <UiGlassPanel class="w-full max-w-md border-2 border-ns-cyan p-8 !rounded-2xl shadow-[0_0_30px_rgba(0,243,255,0.3)]">
          <h2 class="font-orbitron mb-6 text-2xl text-ns-cyan">SYSTEM_CONFIG</h2>
          <div class="space-y-6">
            <div>
              <label class="mb-2 block text-xs uppercase text-gray-400">Neural Speed (难易度)</label>
              <input
                v-model.number="speedSlider"
                class="h-1 w-full cursor-pointer accent-ns-cyan"
                type="range"
                min="1"
                max="5"
                @input="onSpeedInput"
              />
              <div class="mt-1 flex justify-between text-[10px] text-gray-500">
                <span>SLOW</span>
                <span>NORMAL</span>
                <span>INSANE</span>
              </div>
            </div>
            <div class="flex items-center justify-between">
              <span class="text-sm uppercase tracking-widest">Border Collision</span>
              <label class="relative inline-flex cursor-pointer items-center">
                <input v-model="collisionDie" type="checkbox" class="peer sr-only" />
                <div
                  class="peer h-6 w-11 rounded-full bg-gray-700 after:absolute after:left-[2px] after:top-[2px] after:h-5 after:w-5 after:rounded-full after:border after:border-gray-300 after:bg-white after:transition-all peer-checked:bg-pink-600 peer-checked:after:translate-x-full"
                />
              </label>
            </div>
          </div>
          <button
            type="button"
            class="mt-8 w-full rounded bg-cyan-600 py-3 font-orbitron font-bold text-black transition-all hover:bg-cyan-400"
            @click="settingsOpen = false"
          >
            APPLY_CHANGES
          </button>
        </UiGlassPanel>
      </div>

      <!-- 帮助弹窗 -->
      <div
        v-show="helpOpen"
        class="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md"
        role="dialog"
        aria-modal="true"
        @click.self="helpOpen = false"
      >
        <UiGlassPanel class="w-full max-w-lg border-2 border-pink-500 p-8 !rounded-2xl">
          <h2 class="font-orbitron mb-6 text-2xl text-ns-pink">OPERATIONAL_GUIDE</h2>
          <div class="space-y-4 text-sm leading-relaxed text-gray-300">
            <p>
              1. <span class="text-pink-400">目标:</span> 操纵神经链（蛇）在虚拟矩阵中吞噬数据包（食物），增加序列长度并提升系统同步率（得分）。
            </p>
            <p>
              2. <span class="text-pink-400">控制:</span> 使用键盘 <span class="bg-white/10 px-1 text-white">W/A/S/D</span> 或方向键改变移动方向。
            </p>
            <p>
              3. <span class="text-pink-400">限制:</span> 禁止发生自我碰撞。如果启用了“边缘碰撞”，触碰边界将导致系统崩溃。
            </p>
            <p>
              4. <span class="text-pink-400">等级:</span> 每累计 <strong>50</strong> 分（每吞食一次 +10）升一级；升级后 tick 间隔按全局规则缩短。
            </p>
          </div>
          <button
            type="button"
            class="mt-8 w-full rounded border-2 border-pink-500 py-3 font-orbitron font-bold text-pink-500 transition-all hover:bg-pink-500 hover:text-black"
            @click="helpOpen = false"
          >
            ACKNOWLEDGED
          </button>
        </UiGlassPanel>
      </div>
    </div>
  </AppLayout>
</template>

<style scoped>
.glass-panel-dark {
  background: rgba(10, 10, 10, 0.85);
  backdrop-filter: blur(10px);
  border-color: rgba(0, 243, 255, 0.15);
}
</style>
