<script setup lang="ts">
import { Icon } from '@iconify/vue'
import { RouterLink } from 'vue-router'
import { ref } from 'vue'
import AppLayout from '@/components/layout/AppLayout.vue'
import UiGlassPanel from '@/components/ui/UiGlassPanel.vue'
import { useSnakeGame } from '@/composables/useSnakeGame'
import { RULES, type GameApi } from '@/game/snakeCore'

const canvasRef = ref<HTMLCanvasElement | null>(null)
const score = ref(0)
const level = ref(1)
const highScore = ref(0)
const overlayVisible = ref(true)
const msg = ref('Neural Link Ready')
const snakeColor = ref('#00f3ff')

function drawGame(api: GameApi) {
  const canvas = api.getCanvas()
  const ctx = api.getCtx()
  const cell = RULES.cellSize
  const snake = api.getSnake()
  const food = api.getFood()
  ctx.fillStyle = '#000'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  if (!api.isActive()) return
  snake.forEach((s, i) => {
    ctx.fillStyle = snakeColor.value
    ctx.globalAlpha = 1 - (i / snake.length) * 0.6
    ctx.shadowBlur = i === 0 ? 15 : 2
    ctx.shadowColor = snakeColor.value
    ctx.fillRect(s.x * cell + 1, s.y * cell + 1, cell - 2, cell - 2)
  })
  ctx.globalAlpha = 1
  ctx.fillStyle = '#ff00ff'
  ctx.shadowBlur = 10
  ctx.beginPath()
  ctx.arc(food.x * cell + cell / 2, food.y * cell + cell / 2, 6, 0, Math.PI * 2)
  ctx.fill()
}

const { api, ready } = useSnakeGame(canvasRef, {
  wallModeGetter: () => 'die',
  onDraw: drawGame,
  onHud(h) {
    score.value = h.score
    level.value = h.level
    highScore.value = h.highScore
  },
  onGameOver() {
    msg.value = 'Connection Lost'
    overlayVisible.value = true
  },
  onStarted() {
    overlayVisible.value = false
  },
  spaceToStart: false,
  pauseWithSpace: false,
})

function startGame() {
  api.value?.start()
}

function changeSnakeColor(c: string) {
  snakeColor.value = c
  if (api.value) drawGame(api.value)
}

</script>

<template>
  <AppLayout backdrop="portal">
    <div class="flex h-[calc(100vh-5rem)] flex-col overflow-hidden">
      <header
        class="flex h-16 shrink-0 items-center justify-between border-b border-white/10 bg-black px-4 md:px-8"
      >
        <RouterLink
          to="/"
          class="flex items-center gap-2 font-orbitron text-sm text-ns-cyan transition-colors hover:text-white focus-visible:outline-offset-4"
        >
          <Icon icon="mdi:arrow-left" class="text-xl" aria-hidden="true" />
          BACK_TO_HOME
        </RouterLink>
        <div class="flex gap-6 font-orbitron md:gap-12">
          <div class="text-center">
            <p class="text-[10px] text-gray-500">SCORE</p>
            <p class="text-ns-cyan">{{ String(score).padStart(4, '0') }}</p>
          </div>
          <div class="text-center">
            <p class="text-[10px] text-gray-500">LEVEL</p>
            <p class="text-pink-500">{{ String(level).padStart(2, '0') }}</p>
          </div>
          <div class="text-center">
            <p class="text-[10px] text-gray-500">HIGH_SCORE</p>
            <p class="text-white">{{ String(highScore).padStart(4, '0') }}</p>
          </div>
        </div>
        <div class="hidden text-xs text-gray-500 sm:block">
          SYNC_STATUS: <span class="text-green-500">STABLE</span>
        </div>
      </header>
      <main
        class="relative flex flex-1 items-center justify-center bg-[radial-gradient(circle_at_50%_50%,#0a0a1a_0%,#020205_100%)]"
      >
        <div class="absolute left-4 top-8 hidden w-56 space-y-4 lg:left-8 lg:block">
          <UiGlassPanel class="border-l-2 border-ns-cyan p-4 !rounded-lg bg-black/80">
            <h3 class="font-orbitron mb-3 text-xs text-ns-cyan">CURRENT_MISSIONS</h3>
            <div class="space-y-3 text-[10px]">
              <div>
                <p class="mb-1">EAT 50 DATA BITS [22/50]</p>
                <div class="h-1 bg-gray-800">
                  <div class="h-full w-[44%] bg-ns-cyan" />
                </div>
              </div>
              <div class="opacity-50">
                <p class="mb-1">SURVIVE 300 SEC [105/300]</p>
                <div class="h-1 bg-gray-800">
                  <div class="h-full w-[35%] bg-pink-500" />
                </div>
              </div>
            </div>
          </UiGlassPanel>
        </div>
        <div class="absolute right-4 top-8 hidden w-56 space-y-4 lg:right-8 lg:block">
          <UiGlassPanel class="border-r-2 border-pink-500 p-4 !rounded-lg bg-black/80">
            <h3 class="font-orbitron mb-3 text-xs text-pink-500">SKIN_LAB</h3>
            <div class="grid grid-cols-2 gap-2">
              <button
                type="button"
                class="h-8 border border-ns-cyan/50 bg-cyan-900/20 text-[10px] font-bold transition-all hover:bg-ns-cyan hover:text-black"
                @click="changeSnakeColor('#00f3ff')"
              >
                CYBER_CYAN
              </button>
              <button
                type="button"
                class="h-8 border border-pink-500/50 bg-pink-900/20 text-[10px] font-bold transition-all hover:bg-pink-500 hover:text-black"
                @click="changeSnakeColor('#ff00ff')"
              >
                NEON_PINK
              </button>
              <button
                type="button"
                class="h-8 border border-green-500/50 bg-green-900/20 text-[10px] font-bold transition-all hover:bg-green-500 hover:text-black"
                @click="changeSnakeColor('#39ff14')"
              >
                TOXIC_LIME
              </button>
              <button
                type="button"
                class="h-8 border border-orange-500/50 bg-orange-900/20 text-[10px] font-bold transition-all hover:bg-orange-500 hover:text-black"
                @click="changeSnakeColor('#ffae00')"
              >
                AMBER_GRID
              </button>
            </div>
          </UiGlassPanel>
        </div>
        <div class="relative p-2">
          <canvas
            ref="canvasRef"
            width="600"
            height="600"
            class="block border border-ns-cyan bg-black shadow-[0_0_15px_rgba(0,243,255,0.35)] max-h-[min(70vh,600px)] max-w-full w-auto h-auto object-contain"
          />
          <div
            v-show="overlayVisible"
            class="absolute inset-2 flex flex-col items-center justify-center bg-black/90"
          >
            <h2 class="font-orbitron mb-8 text-2xl uppercase tracking-widest text-ns-cyan md:text-4xl">
              {{ msg }}
            </h2>
            <button
              type="button"
              class="bg-ns-cyan px-8 py-4 font-orbitron text-lg font-black text-black transition-all hover:bg-white disabled:opacity-50 md:px-12"
              :disabled="!ready"
              @click="startGame"
            >
              INITIALIZE_GAME
            </button>
          </div>
        </div>
      </main>
    </div>
  </AppLayout>
</template>
