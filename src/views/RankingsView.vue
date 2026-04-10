<script setup lang="ts">
import * as echarts from 'echarts'
import { onMounted, onUnmounted, ref } from 'vue'
import AppLayout from '@/components/layout/AppLayout.vue'
import UiGlassPanel from '@/components/ui/UiGlassPanel.vue'

const lineHost = ref<HTMLElement | null>(null)
const pieHost = ref<HTMLElement | null>(null)
const lineFailed = ref(false)
const pieFailed = ref(false)

let lineChart: echarts.ECharts | null = null
let pieChart: echarts.ECharts | null = null
let ro: ResizeObserver | null = null

onMounted(() => {
  try {
    const le = lineHost.value
    const pe = pieHost.value
    if (!le || !pe) return
    lineChart = echarts.init(le)
    pieChart = echarts.init(pe)
    lineChart.setOption({
      title: {
        text: '全球最高分趋势 (24H)',
        textStyle: { color: '#00f3ff', fontFamily: 'Orbitron' },
      },
      xAxis: {
        type: 'category',
        data: ['00:00', '04:00', '08:00', '12:00', '16:00', '20:00'],
        axisLabel: { color: '#666' },
      },
      yAxis: {
        type: 'value',
        axisLabel: { color: '#666' },
        splitLine: { lineStyle: { color: 'rgba(255,255,255,0.05)' } },
      },
      series: [
        {
          data: [12000, 15000, 14000, 22000, 19000, 24590],
          type: 'line',
          smooth: true,
          itemStyle: { color: '#00f3ff' },
        },
      ],
    })
    pieChart.setOption({
      title: {
        text: '玩家区域分布',
        textStyle: { color: '#ff00ff', fontFamily: 'Orbitron' },
        left: 'center',
      },
      series: [
        {
          type: 'pie',
          radius: '50%',
          data: [
            { value: 40, name: '亚洲区', itemStyle: { color: '#00f3ff' } },
            { value: 25, name: '欧洲区', itemStyle: { color: '#ff00ff' } },
            { value: 20, name: '北美区', itemStyle: { color: '#bc13fe' } },
            { value: 15, name: '其他', itemStyle: { color: '#333' } },
          ],
          label: { color: '#aaa' },
        },
      ],
    })
    ro = new ResizeObserver(() => {
      lineChart?.resize()
      pieChart?.resize()
    })
    ro.observe(le)
    ro.observe(pe)
  } catch {
    lineFailed.value = true
    pieFailed.value = true
    lineChart?.dispose()
    pieChart?.dispose()
    lineChart = null
    pieChart = null
  }
})

onUnmounted(() => {
  ro?.disconnect()
  lineChart?.dispose()
  pieChart?.dispose()
})
</script>

<template>
  <AppLayout backdrop="portal">
    <main class="container mx-auto px-6 pb-20 pt-28">
      <div class="mb-16 text-center">
        <h1 class="font-orbitron text-4xl font-black italic uppercase text-ns-cyan md:text-5xl">World Records</h1>
        <p class="mt-4 tracking-[0.3em] text-gray-500">实时神经连接排行榜 - 2026.03.31</p>
        <p
          class="font-orbitron mt-4 inline-block rounded-lg border border-amber-500/30 px-4 py-2 text-xs uppercase tracking-widest text-amber-500/90"
        >
          演示数据 · 非实时 API · 无后端同步
        </p>
      </div>

      <div class="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <div class="space-y-4 lg:col-span-1">
          <UiGlassPanel class="border-l-4 border-ns-cyan p-6 !rounded-xl">
            <h3 class="font-orbitron mb-6 flex justify-between text-lg">
              TOP_SYNAPSES <span class="text-[10px] text-gray-500">MOCK</span>
            </h3>
            <div class="space-y-4">
              <div
                v-for="row in [
                  { n: '01', c: 'text-yellow-500', name: 'Cyber_Ghost', s: '24,590' },
                  { n: '02', c: 'text-gray-400', name: 'Neon_Reaper', s: '21,200' },
                  { n: '03', c: 'text-orange-500', name: 'Zero_Day', s: '18,440' },
                  { n: '04', c: 'text-gray-600', name: 'Bit_Cruncher', s: '15,100', dim: true },
                ]"
                :key="row.n"
                class="flex items-center justify-between border border-white/5 bg-white/5 p-3"
                :class="row.dim ? 'opacity-60' : ''"
              >
                <div class="flex items-center gap-4">
                  <span class="font-bold" :class="row.c">{{ row.n }}</span>
                  <span>{{ row.name }}</span>
                </div>
                <span class="font-orbitron text-ns-cyan">{{ row.s }}</span>
              </div>
            </div>
          </UiGlassPanel>
        </div>

        <div class="space-y-8 lg:col-span-2">
          <UiGlassPanel class="h-[400px] p-4 !rounded-xl">
            <div v-if="lineFailed" class="flex h-full items-center justify-center p-6 text-center text-sm text-gray-500">
              图表加载失败
            </div>
            <div v-show="!lineFailed" ref="lineHost" class="h-full min-h-[320px] w-full" />
          </UiGlassPanel>
          <div class="grid grid-cols-1 gap-8 md:grid-cols-2">
            <UiGlassPanel class="h-[300px] p-4 !rounded-xl">
              <div v-if="pieFailed" class="flex h-full items-center justify-center text-sm text-gray-500">
                图表加载失败
              </div>
              <div v-show="!pieFailed" ref="pieHost" class="h-full min-h-[240px] w-full" />
            </UiGlassPanel>
            <UiGlassPanel class="flex h-[300px] flex-col justify-center p-8 text-center !rounded-xl">
              <h4 class="font-orbitron mb-4 text-xs uppercase text-gray-500">Your Best Sync</h4>
              <p class="font-orbitron text-5xl font-bold text-pink-500 md:text-6xl">8,420</p>
              <p class="mt-4 text-xs uppercase tracking-widest text-gray-400">Global Rank: #1,245</p>
            </UiGlassPanel>
          </div>
        </div>
      </div>
    </main>
  </AppLayout>
</template>
