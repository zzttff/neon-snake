<script setup lang="ts">
import { Icon } from '@iconify/vue'
import { RouterLink } from 'vue-router'
import { onMounted, onUnmounted, ref } from 'vue'
import * as echarts from 'echarts'
import AppLayout from '@/components/layout/AppLayout.vue'
import { useSnakeGame } from '@/composables/useSnakeGame'
import type { GameApi } from '@/game/snakeCore'

const canvasRef = ref<HTMLCanvasElement | null>(null)
const score = ref(0)
const level = ref(1)
const highScore = ref(0)
const overlayVisible = ref(true)
const gameOver = ref(false)
const finalScore = ref(0)
const snakeColor = ref('#00f3ff')

const scoreChartHost = ref<HTMLElement | null>(null)
const activityChartHost = ref<HTMLElement | null>(null)
let scoreChart: echarts.ECharts | null = null
let activityChart: echarts.ECharts | null = null
let chartRo: ResizeObserver | null = null

function drawFull(api: GameApi) {
  const canvas = api.getCanvas()
  const ctx = api.getCtx()
  const gridSize = api.getCellSize()
  const snake = api.getSnake()
  const food = api.getFood()
  ctx.fillStyle = 'rgba(0, 0, 0, 0.4)'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  if (!api.isActive()) return
  snake.forEach((part, index) => {
    const alpha = 1 - (index / snake.length) * 0.7
    ctx.fillStyle = snakeColor.value
    ctx.globalAlpha = alpha
    ctx.shadowBlur = index === 0 ? 15 : 2
    ctx.shadowColor = snakeColor.value
    const margin = index === 0 ? 1 : 2
    ctx.fillRect(
      part.x * gridSize + margin,
      part.y * gridSize + margin,
      gridSize - margin * 2,
      gridSize - margin * 2,
    )
  })
  const pulse = 5 + Math.sin(Date.now() * 0.01) * 5
  ctx.globalAlpha = 1
  ctx.fillStyle = '#ff00ff'
  ctx.shadowBlur = pulse
  ctx.shadowColor = '#ff00ff'
  ctx.beginPath()
  ctx.arc(food.x * gridSize + gridSize / 2, food.y * gridSize + gridSize / 2, gridSize / 3, 0, Math.PI * 2)
  ctx.fill()
}

const { api, ready } = useSnakeGame(canvasRef, {
  wallModeGetter: () => 'die',
  onDraw: drawFull,
  onHud(h) {
    score.value = h.score
    level.value = h.level
    highScore.value = h.highScore
  },
  onGameOver(o) {
    finalScore.value = o.score
    overlayVisible.value = true
    gameOver.value = true
  },
  onStarted() {
    overlayVisible.value = false
    gameOver.value = false
  },
  spaceToStart: true,
  pauseWithSpace: false,
})

function startGame() {
  api.value?.start()
}

function changeSnakeColor(color: string) {
  snakeColor.value = color
  if (api.value) drawFull(api.value)
}

onMounted(() => {
  try {
    const s = scoreChartHost.value
    const a = activityChartHost.value
    if (s && a && echarts) {
      scoreChart = echarts.init(s)
      activityChart = echarts.init(a)
      scoreChart.setOption({
        title: { text: '全球实时高分趋势', textStyle: { color: '#00f3ff', fontFamily: 'Orbitron' } },
        backgroundColor: 'transparent',
        tooltip: { trigger: 'axis' },
        xAxis: {
          type: 'category',
          data: ['08:00', '10:00', '12:00', '14:00', '16:00', '18:00', '20:00'],
          axisLabel: { color: '#666' },
        },
        yAxis: {
          type: 'value',
          axisLabel: { color: '#666' },
          splitLine: { lineStyle: { color: 'rgba(255,255,255,0.05)' } },
        },
        series: [
          {
            data: [12000, 15400, 13200, 19800, 17500, 24590, 22100],
            type: 'line',
            smooth: true,
            lineStyle: { color: '#00f3ff', width: 4 },
            areaStyle: {
              color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                { offset: 0, color: 'rgba(0,243,255,0.3)' },
                { offset: 1, color: 'transparent' },
              ]),
            },
          },
        ],
      })
      activityChart.setOption({
        title: { text: '神经突触区域活跃度', textStyle: { color: '#ff00ff', fontFamily: 'Orbitron' } },
        tooltip: { trigger: 'item' },
        series: [
          {
            name: 'Activity',
            type: 'pie',
            radius: ['40%', '70%'],
            data: [
              { value: 1048, name: 'Asia_Sector', itemStyle: { color: '#00f3ff' } },
              { value: 735, name: 'Euro_Node', itemStyle: { color: '#ff00ff' } },
              { value: 580, name: 'Ameri_Link', itemStyle: { color: '#bc13fe' } },
              { value: 484, name: 'Oceania_Grid', itemStyle: { color: '#39ff14' } },
            ],
            label: { color: '#aaa' },
          },
        ],
      })
      chartRo = new ResizeObserver(() => {
        scoreChart?.resize()
        activityChart?.resize()
      })
      chartRo.observe(s)
      chartRo.observe(a)
    }
  } catch {
    /* charts optional */
  }
})

onUnmounted(() => {
  chartRo?.disconnect()
  scoreChart?.dispose()
  activityChart?.dispose()
})
</script>

<template>
  <AppLayout backdrop="portal" hide-nav>
    <div
      class="cyber-full-bg min-h-screen text-[#e0e0e0]"
    >
      <div class="scan-line-full pointer-events-none fixed left-0 top-0 z-[100] h-1 w-full opacity-30" aria-hidden="true" />

      <nav
        class="fixed top-0 z-50 flex h-20 w-full items-center justify-between border-b border-white/5 bg-black/80 px-6 backdrop-blur-md md:px-12"
      >
        <div class="flex items-center gap-4">
          <div class="flex h-12 w-12 rotate-45 items-center justify-center border-2 border-ns-cyan">
            <Icon icon="mdi:snake" class="-rotate-45 text-3xl text-ns-cyan" />
          </div>
          <div class="ml-2">
            <h1 class="font-orbitron text-xl font-black tracking-tighter text-ns-cyan md:text-2xl">
              NEON-SNAKE <span class="text-pink-500">2026</span>
            </h1>
            <p class="text-[10px] uppercase tracking-widest text-gray-500">Neural Network Virtualization</p>
          </div>
        </div>
        <div class="hidden items-center gap-8 font-orbitron text-xs uppercase tracking-widest text-gray-400 md:flex">
          <a class="transition-colors hover:text-ns-cyan" href="#hero">Home</a>
          <a class="transition-colors hover:text-ns-cyan" href="#terminal">Terminal</a>
          <a class="transition-colors hover:text-ns-cyan" href="#stats">Realtime Stats</a>
          <a class="transition-colors hover:text-ns-cyan" href="#lore">Lore</a>
          <a class="transition-colors hover:text-ns-cyan" href="#faq">Help</a>
        </div>
        <div class="flex items-center gap-3">
          <RouterLink class="font-orbitron text-xs text-gray-500 hover:text-ns-cyan" to="/">PORTAL</RouterLink>
          <RouterLink class="font-orbitron text-xs text-gray-500 hover:text-ns-cyan" to="/play">GAME</RouterLink>
        </div>
      </nav>

      <section id="hero" class="flex min-h-screen flex-col items-center justify-center px-4 pb-24 pt-32 text-center">
        <div class="relative">
          <h2
            class="font-orbitron text-6xl font-black text-transparent bg-clip-text bg-gradient-to-b from-white to-gray-700 md:text-8xl"
          >
            SYNERGY
          </h2>
          <div
            class="absolute -right-8 -top-4 skew-x-[-15deg] bg-pink-600 px-3 py-1 text-xs font-bold text-white md:-right-12 md:-top-6"
          >
            MARCH 31, 2026
          </div>
        </div>
        <p class="mt-8 max-w-2xl text-base font-light leading-relaxed tracking-widest text-gray-400 md:text-lg">
          欢迎来到下一代神经元同步实验。连接你的意识，操纵光束在数据流中穿梭。这不只是游戏，这是人类进化史上的代码奇迹。
        </p>
        <div class="mt-10 flex flex-wrap justify-center gap-4">
          <a
            href="#terminal"
            class="btn-cyber px-10 py-3 font-orbitron text-lg md:px-12 md:py-4 md:text-xl"
          >
            INITIALIZE_GAME
          </a>
          <button
            type="button"
            class="border-2 border-white/20 px-10 py-3 font-orbitron tracking-widest transition-all hover:border-white md:px-12 md:py-4"
          >
            VIEW_TRAILER
          </button>
        </div>
      </section>

      <section class="border-y border-white/5 bg-black/50 py-16">
        <div class="container mx-auto grid grid-cols-2 gap-8 px-6 md:grid-cols-4 md:gap-12">
          <div class="text-center">
            <p class="font-orbitron text-3xl font-bold text-ns-cyan md:text-4xl">4.2M+</p>
            <p class="mt-2 text-xs uppercase tracking-widest text-gray-500">在线连接者</p>
          </div>
          <div class="text-center">
            <p class="font-orbitron text-3xl font-bold text-pink-500 md:text-4xl">128 PB</p>
            <p class="mt-2 text-xs uppercase tracking-widest text-gray-500">已吞噬数据量</p>
          </div>
          <div class="text-center">
            <p class="font-orbitron text-3xl font-bold text-green-400 md:text-4xl">99.9%</p>
            <p class="mt-2 text-xs uppercase tracking-widest text-gray-500">系统同步率</p>
          </div>
          <div class="text-center">
            <p class="font-orbitron text-3xl font-bold text-ns-purple md:text-4xl">0.03ms</p>
            <p class="mt-2 text-xs uppercase tracking-widest text-gray-500">平均响应延迟</p>
          </div>
        </div>
      </section>

      <section id="terminal" class="container mx-auto px-4 py-20">
        <div class="flex flex-col items-start gap-8 lg:flex-row">
          <div class="w-full space-y-6 lg:w-1/4">
            <div
              class="rounded-sm border border-ns-cyan/20 bg-[rgba(10,10,15,0.7)] p-6 shadow-[0_0_20px_rgba(0,0,0,0.5)] backdrop-blur-md border-l-4 border-l-ns-cyan"
            >
              <h3 class="font-orbitron mb-6 flex items-center gap-2 text-lg">
                <Icon icon="mdi:target-variant" class="text-2xl text-ns-cyan" />
                每日神经链路挑战
              </h3>
              <div class="space-y-6 text-xs">
                <div>
                  <div class="mb-2 flex justify-between text-gray-400">
                    <span>数据分包注入 (50份)</span>
                    <span class="text-ns-cyan">22 / 50</span>
                  </div>
                  <div class="h-1 w-full overflow-hidden bg-gray-800">
                    <div class="h-full w-[44%] bg-ns-cyan shadow-[0_0_10px_#00f3ff]" />
                  </div>
                </div>
                <div>
                  <div class="mb-2 flex justify-between text-gray-400">
                    <span>深层同步维持 (300秒)</span>
                    <span class="text-pink-500">105 / 300</span>
                  </div>
                  <div class="h-1 w-full overflow-hidden bg-gray-800">
                    <div class="h-full w-[35%] bg-pink-500 shadow-[0_0_10px_#ff00ff]" />
                  </div>
                </div>
              </div>
            </div>
            <div
              class="rounded-sm border border-ns-cyan/20 bg-[rgba(10,10,15,0.7)] p-6 backdrop-blur-md"
            >
              <h3 class="font-orbitron mb-4 flex items-center gap-2 text-lg">
                <Icon icon="mdi:palette" class="text-2xl text-ns-purple" />
                SKIN_LAB 实验室
              </h3>
              <div class="grid grid-cols-2 gap-2">
                <button
                  v-for="s in [
                    ['#00f3ff', 'CYBER_CYAN'],
                    ['#ff00ff', 'LUST_PINK'],
                    ['#39ff14', 'TOXIC_LIME'],
                    ['#bc13fe', 'SYNTH_PURPLE'],
                  ]"
                  :key="s[1]"
                  type="button"
                  class="border p-3 text-[10px] font-bold tracking-tighter transition-all"
                  :class="
                    s[0] === '#00f3ff'
                      ? 'border-cyan-500/30 bg-cyan-900/20 text-cyan-400 hover:border-cyan-400'
                      : s[0] === '#ff00ff'
                        ? 'border-pink-500/30 bg-pink-900/20 text-pink-400 hover:border-pink-400'
                        : s[0] === '#39ff14'
                          ? 'border-green-500/30 bg-green-900/20 text-green-400 hover:border-green-400'
                          : 'border-purple-500/30 bg-purple-900/20 text-purple-400 hover:border-purple-400'
                  "
                  @click="changeSnakeColor(s[0])"
                >
                  {{ s[1] }}
                </button>
              </div>
            </div>
          </div>

          <div class="flex w-full flex-col items-center lg:w-1/2">
            <div
              class="flex w-full max-w-[600px] items-center justify-between rounded-t-lg border border-b-0 border-ns-cyan/30 bg-black/80 p-4 px-6 md:px-10"
            >
              <div class="flex gap-8 md:gap-12">
                <div class="text-center">
                  <p class="text-[10px] font-bold uppercase text-gray-500">Current Score</p>
                  <p class="font-orbitron text-2xl text-ns-cyan md:text-3xl">{{ String(score).padStart(4, '0') }}</p>
                </div>
                <div class="text-center">
                  <p class="text-[10px] font-bold uppercase text-gray-500">Neural Lv</p>
                  <p class="font-orbitron text-2xl text-pink-500 md:text-3xl">{{ String(level).padStart(2, '0') }}</p>
                </div>
              </div>
              <div class="text-right">
                <p class="text-[10px] font-bold uppercase text-gray-500">Personal Record</p>
                <p class="font-orbitron text-2xl text-white/80 md:text-3xl">
                  {{ String(highScore).padStart(4, '0') }}
                </p>
              </div>
            </div>
            <div
              class="relative w-full max-w-[600px] border-x border-b border-ns-cyan/30 shadow-[0_20px_50px_rgba(0,0,0,0.8)]"
            >
              <canvas
                ref="canvasRef"
                width="600"
                height="600"
                class="h-auto w-full max-h-[min(70vh,600px)] cursor-crosshair bg-black object-contain"
              />
              <div
                v-show="overlayVisible"
                class="absolute inset-0 z-10 flex flex-col items-center justify-center bg-black/90"
              >
                <div v-if="!gameOver" class="text-center">
                  <h2 class="font-orbitron mb-2 text-3xl text-ns-cyan md:text-4xl">SYSTEM READY</h2>
                  <p class="mb-8 uppercase tracking-[0.4em] text-gray-500">Initialize Connection Protocol</p>
                  <button
                    type="button"
                    class="btn-cyber px-10 py-4 text-lg font-orbitron disabled:opacity-50 md:text-xl"
                    :disabled="!ready"
                    @click="startGame"
                  >
                    EXECUTE_RUN
                  </button>
                </div>
                <div v-else class="text-center">
                  <h2 class="font-orbitron mb-2 text-4xl font-bold italic text-red-600">SESSION TERMINATED</h2>
                  <p class="mb-10 text-gray-400">
                    Neural Stability Lost. Score: <span class="text-white">{{ finalScore }}</span>
                  </p>
                  <button type="button" class="btn-cyber px-10 py-4 text-xl font-orbitron" @click="startGame">
                    RETRY_SYNC
                  </button>
                </div>
              </div>
            </div>
            <div
              class="mt-6 flex flex-col gap-2 text-[10px] font-bold uppercase tracking-widest text-gray-600 md:flex-row md:gap-12"
            >
              <span class="flex items-center gap-2">
                <Icon icon="mdi:keyboard" /> WASD / 方向键 控制移动
              </span>
              <span class="flex items-center gap-2">
                <Icon icon="mdi:keyboard-space" /> 空格键开始本局
              </span>
            </div>
          </div>

          <div class="w-full space-y-6 lg:w-1/4">
            <div
              class="rounded-sm border border-ns-cyan/20 bg-[rgba(10,10,15,0.7)] p-6 backdrop-blur-md border-r-4 border-r-yellow-500"
            >
              <h3 class="font-orbitron mb-6 flex items-center gap-2 text-lg">
                <Icon icon="mdi:signal" class="text-2xl text-yellow-400" />
                全球神经网络排行榜
              </h3>
              <div class="space-y-4 text-xs">
                <div
                  v-for="row in [
                    ['01', 'Aura_Neon', '24,590', 'text-yellow-500'],
                    ['02', 'Null_Ptr', '19,200', 'text-gray-400'],
                    ['03', 'Glitch_God', '15,400', 'text-orange-500'],
                    ['04', 'Ghost_In_Shell', '12,100', 'text-gray-500'],
                  ]"
                  :key="row[0]"
                  class="flex items-center justify-between border border-white/5 bg-white/5 p-3 transition-colors hover:bg-ns-cyan/10"
                  :class="row[0] === '04' ? 'opacity-50' : ''"
                >
                  <div class="flex items-center gap-3">
                    <span class="font-orbitron" :class="row[3]">{{ row[0] }}</span>
                    <span class="font-bold uppercase tracking-widest">{{ row[1] }}</span>
                  </div>
                  <span class="font-orbitron text-ns-cyan">{{ row[2] }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="stats" class="border-y border-white/5 bg-black/60 py-20">
        <div class="container mx-auto px-4">
          <div class="mb-12 text-center">
            <h2 class="font-orbitron text-2xl font-black italic uppercase text-ns-cyan md:text-3xl">
              Neural Activity Analysis
            </h2>
            <div class="mx-auto mt-4 h-1 w-24 bg-ns-cyan" />
            <p class="mt-4 text-sm uppercase tracking-widest text-gray-500">实时全球数据流稳定性监测</p>
          </div>
          <div class="grid grid-cols-1 gap-8 lg:grid-cols-2">
            <div
              ref="scoreChartHost"
              class="h-[400px] rounded-xl border border-ns-cyan/20 bg-[rgba(10,10,15,0.7)] p-4 backdrop-blur-md"
            />
            <div
              ref="activityChartHost"
              class="h-[400px] rounded-xl border border-ns-cyan/20 bg-[rgba(10,10,15,0.7)] p-4 backdrop-blur-md"
            />
          </div>
        </div>
      </section>

      <section id="lore" class="container mx-auto px-4 py-20">
        <div class="mx-auto max-w-4xl">
          <h2 class="font-orbitron mb-12 text-center text-3xl font-black tracking-tighter md:text-4xl">
            PROJECT: <span class="text-ns-cyan">EVOLUTION</span>
          </h2>
          <div class="relative space-y-16 md:space-y-24">
            <div
              class="absolute inset-y-0 left-1/2 hidden w-0.5 -translate-x-px bg-gradient-to-b from-transparent via-ns-cyan to-transparent md:block"
            />
            <div class="relative flex flex-col items-center gap-4 md:flex-row md:justify-between">
              <div class="w-full text-center md:w-[45%] md:text-right md:pr-8">
                <p class="font-orbitron text-xl font-bold text-pink-500">1976</p>
                <h4 class="mt-2 text-xl font-black text-white">比特时代的诞生</h4>
                <p class="mt-4 text-sm leading-relaxed text-gray-500">
                  最原始的 Blockade 协议，定义了「吞噬与增长」的基础逻辑。
                </p>
              </div>
              <div
                class="z-10 hidden h-4 w-4 shrink-0 rounded-full border-4 border-black bg-ns-cyan shadow-[0_0_15px_#00f3ff] md:block"
              />
              <div class="hidden w-[45%] md:block" />
            </div>
            <div class="relative flex flex-col items-center gap-4 md:flex-row md:justify-between">
              <div class="hidden w-[45%] md:block" />
              <div
                class="z-10 hidden h-4 w-4 shrink-0 rounded-full border-4 border-black bg-ns-cyan shadow-[0_0_15px_#00f3ff] md:block"
              />
              <div class="w-full pl-0 text-center md:w-[45%] md:pl-8 md:text-left">
                <p class="font-orbitron text-xl font-bold text-ns-cyan">1998</p>
                <h4 class="mt-2 text-xl font-black text-white">贪吃蛇移动革命</h4>
                <p class="mt-4 text-sm leading-relaxed text-gray-500">Snake II 在全球范围内普及。</p>
              </div>
            </div>
            <div class="relative flex flex-col items-center gap-4 md:flex-row md:justify-between">
              <div class="w-full text-center md:w-[45%] md:text-right md:pr-8">
                <p class="font-orbitron text-xl font-bold text-ns-purple">2026</p>
                <h4 class="mt-2 text-xl font-black text-white">神经同步：NEON-SNAKE</h4>
                <p class="mt-4 text-sm leading-relaxed text-gray-500">2026年3月31日，同步率达到历史最高峰值。</p>
              </div>
              <div
                class="z-10 hidden h-4 w-4 shrink-0 rounded-full border-4 border-black bg-pink-500 shadow-[0_0_15px_#ff00ff] md:block"
              />
              <div class="hidden w-[45%] md:block" />
            </div>
          </div>
        </div>
      </section>

      <section id="faq" class="bg-cyan-900/5 py-20">
        <div class="container mx-auto max-w-3xl px-4">
          <h2 class="font-orbitron mb-10 text-center text-2xl font-bold md:text-3xl">
            SYSTEM_LOG: <span class="text-ns-cyan">FAQ</span>
          </h2>
          <div class="space-y-4">
            <details
              v-for="(item, i) in [
                { q: '为什么我的同步率（得分）突然下降？', a: '这通常是由于神经链路的不稳定或区域性服务器波动引起的。请检查你的虚拟接入套件是否已更新至 2026.3 版本。' },
                { q: '如何获得更多的个性化皮肤？', a: '你可以在全球排行榜中获得前 100 名的成就，或是在「神经链路挑战」中累积 1000 个数据点来解锁实验室权限。' },
                { q: '我可以离线运行 NEON-SNAKE 吗？', a: '由于神经同步协议需要实时校准，我们建议在 10G 网络环境下进行连接。' },
              ]"
              :key="i"
              class="group cursor-pointer rounded-lg border border-ns-cyan/20 bg-[rgba(10,10,15,0.7)] p-6 backdrop-blur-md"
            >
              <summary
                class="flex list-none items-center justify-between text-sm font-bold uppercase tracking-widest text-white marker:content-none [&::-webkit-details-marker]:hidden"
              >
                {{ item.q }}
                <Icon icon="mdi:chevron-down" class="transition-transform group-open:rotate-180" />
              </summary>
              <p class="mt-4 text-sm leading-relaxed text-gray-500">{{ item.a }}</p>
            </details>
          </div>
        </div>
      </section>

      <footer class="border-t border-white/5 bg-black py-16">
        <div class="container mx-auto px-4 text-center text-[10px] uppercase tracking-widest text-gray-600">
          <p>© 2026 NEURAL DYNAMICS INC. ALL CODES ENCRYPTED.</p>
          <RouterLink class="mt-4 inline-block text-ns-cyan hover:underline" to="/">返回门户</RouterLink>
        </div>
      </footer>
    </div>
  </AppLayout>
</template>

<style scoped>
.cyber-full-bg {
  background-color: var(--ns-bg-deep);
  background-image:
    radial-gradient(circle at 50% 50%, rgba(188, 19, 254, 0.05) 0%, transparent 70%),
    linear-gradient(rgba(0, 243, 255, 0.03) 1px, transparent 1px),
    linear-gradient(90deg, rgba(0, 243, 255, 0.03) 1px, transparent 1px);
  background-size: 100% 100%, 40px 40px, 40px 40px;
}

.scan-line-full {
  background: rgba(0, 243, 255, 0.1);
  animation: scanning-full 6s linear infinite;
}

@media (prefers-reduced-motion: reduce) {
  .scan-line-full {
    animation: none;
    opacity: 0;
  }
}

@keyframes scanning-full {
  0% {
    transform: translateY(-100vh);
  }
  100% {
    transform: translateY(100vh);
  }
}

.btn-cyber {
  position: relative;
  overflow: hidden;
  background: var(--ns-neon-cyan);
  color: #000;
  font-weight: bold;
  transition: all 0.3s;
  clip-path: polygon(10% 0, 100% 0, 100% 70%, 90% 100%, 0 100%, 0 30%);
}

.btn-cyber:hover {
  background: #fff;
  box-shadow: 0 0 20px #fff;
  transform: scale(1.05);
}
</style>
