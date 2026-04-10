<script setup lang="ts">
import { Icon } from '@iconify/vue'
import AppLayout from '@/components/layout/AppLayout.vue'
import UiGlassPanel from '@/components/ui/UiGlassPanel.vue'
</script>

<template>
  <AppLayout backdrop="portal">
    <main class="container mx-auto max-w-4xl px-6 pb-20 pt-28">
      <section class="mb-10 rounded-xl border border-yellow-500/30 p-6 glass-panel">
        <p class="font-orbitron mb-2 text-xs uppercase tracking-widest text-yellow-500/90">内容边界</p>
        <p class="text-sm leading-relaxed text-gray-400">
          <strong class="text-gray-300">虚构设定</strong>（Lore、神经协议、夸张技术指标、FAQ 叙事包装）仅供概念站氛围，不代表真实产品能力。<strong
            class="text-gray-300"
            >真实技术栈</strong
          >：本站为 Vue + Vite SPA、Tailwind、Iconify、ECharts 与 Canvas 2D 贪吃蛇；无账号与后端排行榜 API。
        </p>
      </section>

      <section class="mb-20">
        <h1 class="font-orbitron mb-10 text-4xl font-black italic text-ns-pink md:text-5xl">THE_LORE</h1>
        <UiGlassPanel class="space-y-6 p-10 text-lg leading-relaxed text-gray-400">
          <p>
            在 2026 年，现实与虚拟的边界已经模糊。NEON-SNAKE 不仅仅是一款游戏，它是一个基于全球神经链路协议（Neural-Link
            v2.0）的同步实验。
          </p>
          <p>
            每一根在屏幕上游动的光束，都代表着一个正在被处理的数据包。玩家的操作不仅是在寻求高分，更是在协助全球神经元网络进行碎片化清理。每一次吞噬，都是对赛博空间的一次净化。
          </p>
        </UiGlassPanel>
      </section>

      <section class="mb-20">
        <h2
          class="font-orbitron mb-10 border-b border-pink-500 pb-4 text-2xl font-bold uppercase tracking-widest md:text-3xl"
        >
          Tech Specs
          <span class="text-sm font-normal normal-case not-italic text-gray-500">（世界观用语，非工程验收项）</span>
        </h2>
        <div class="grid grid-cols-1 gap-6 md:grid-cols-2">
          <UiGlassPanel class="flex items-center gap-4 p-6">
            <Icon icon="mdi:lightning-bolt" class="text-4xl text-yellow-500" />
            <div>
              <h4 class="font-orbitron text-sm">Latency</h4>
              <p class="text-xs text-gray-500">0.01ms Local-Sync</p>
            </div>
          </UiGlassPanel>
          <UiGlassPanel class="flex items-center gap-4 p-6">
            <Icon icon="mdi:web" class="text-4xl text-ns-cyan" />
            <div>
              <h4 class="font-orbitron text-sm">Engine</h4>
              <p class="text-xs text-gray-500">WASM + WebGPU v2.1</p>
            </div>
          </UiGlassPanel>
          <UiGlassPanel class="flex items-center gap-4 p-6">
            <Icon icon="mdi:shield-check" class="text-4xl text-green-500" />
            <div>
              <h4 class="font-orbitron text-sm">Encryption</h4>
              <p class="text-xs text-gray-500">AES-512 Quantum-Resistant</p>
            </div>
          </UiGlassPanel>
          <UiGlassPanel class="flex items-center gap-4 p-6">
            <Icon icon="mdi:memory" class="text-4xl text-pink-500" />
            <div>
              <h4 class="font-orbitron text-sm">Memory</h4>
              <p class="text-xs text-gray-500">Distributed Cloud P2P</p>
            </div>
          </UiGlassPanel>
        </div>
      </section>

      <section>
        <h2
          class="font-orbitron mb-10 border-b border-pink-500 pb-4 text-2xl font-bold uppercase tracking-widest md:text-3xl"
        >
          FAQ
        </h2>
        <div class="space-y-4">
          <details class="group cursor-pointer rounded-xl p-6 glass-panel">
            <summary
              class="flex list-none items-center justify-between text-lg font-bold marker:content-none [&::-webkit-details-marker]:hidden"
            >
              如何提升同步等级？
              <Icon icon="mdi:plus" class="transition-transform group-open:rotate-45" />
            </summary>
            <p class="mt-4 text-gray-500">
              每收集 50 个数据包，系统将自动升级。升级后移动速度将永久提升 15%，且掉落积分倍率增加。
            </p>
          </details>
          <details class="group cursor-pointer rounded-xl p-6 glass-panel">
            <summary
              class="flex list-none items-center justify-between text-lg font-bold marker:content-none [&::-webkit-details-marker]:hidden"
            >
              支持外设接入吗？
              <Icon icon="mdi:plus" class="transition-transform group-open:rotate-45" />
            </summary>
            <p class="mt-4 text-gray-500">
              支持。您可以连接 2026 年标准版神经感应头盔或传统的 WASD 物理键盘。我们推荐使用神经接入以获得极致体验。
            </p>
          </details>
        </div>
      </section>
    </main>
    <footer class="border-t border-white/5 py-16 text-center">
      <p class="font-orbitron text-xs tracking-[0.3em] text-gray-600 uppercase">
        © 2026 NEURAL DYNAMICS. ALL CODES ENCRYPTED.
      </p>
    </footer>
  </AppLayout>
</template>
