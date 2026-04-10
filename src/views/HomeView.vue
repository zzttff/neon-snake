<script setup lang="ts">
import { Icon } from '@iconify/vue'
import { RouterLink } from 'vue-router'
import { onMounted, ref } from 'vue'
import AppLayout from '@/components/layout/AppLayout.vue'
import UiGlassPanel from '@/components/ui/UiGlassPanel.vue'

const featureGrid = ref<HTMLElement | null>(null)

onMounted(() => {
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('ns-reveal-visible')
          io.unobserve(e.target)
        }
      })
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' },
  )
  featureGrid.value?.querySelectorAll('.ns-reveal').forEach((el) => io.observe(el))
})
</script>

<template>
  <AppLayout backdrop="portal">
    <section
      class="flex min-h-screen flex-col items-center justify-center bg-[radial-gradient(circle_at_50%_50%,rgba(0,243,255,0.12)_0%,transparent_65%)] px-4 pb-24 pt-28 text-center"
    >
      <h1
        class="font-orbitron text-6xl font-black text-transparent bg-clip-text bg-gradient-to-b from-white to-gray-600 md:text-8xl lg:text-9xl"
      >
        SYNAPSE
      </h1>
      <p class="mb-12 max-w-2xl text-lg uppercase leading-relaxed tracking-widest text-gray-400 md:text-xl">
        下一代神经元同步游戏实验。2026年3月31日，正式进入无限进化模式。
      </p>
      <div class="flex flex-wrap justify-center gap-4 md:gap-6">
        <RouterLink
          to="/play"
          class="bg-pink-600 px-8 py-4 font-orbitron text-lg font-black transition-transform hover:scale-105 md:px-12 md:text-xl"
        >
          PLAY_SNAKE.EXE
        </RouterLink>
        <RouterLink
          to="/lore"
          class="border-2 border-white/20 px-8 py-4 font-orbitron text-lg transition-all hover:border-ns-cyan hover:bg-ns-cyan/10 md:px-12 md:text-xl"
        >
          TECHNICAL_SPECS
        </RouterLink>
      </div>
    </section>

    <section
      ref="featureGrid"
      class="container mx-auto grid grid-cols-1 gap-8 px-6 py-24 md:grid-cols-3 md:gap-12"
    >
      <UiGlassPanel class="ns-reveal p-10 transition-all duration-700 hover:border-ns-cyan">
        <Icon icon="mdi:brain" class="mb-6 text-5xl text-ns-cyan" />
        <h3 class="font-orbitron mb-4 text-xl">Neural Interface</h3>
        <p class="leading-relaxed text-gray-500">
          通过 10G 神经链路协议，实现 0.01ms 的零延迟操作反馈。
        </p>
      </UiGlassPanel>
      <UiGlassPanel class="ns-reveal p-10 transition-all duration-700 hover:border-pink-500">
        <Icon icon="mdi:palette-swatch" class="mb-6 text-5xl text-pink-500" />
        <h3 class="font-orbitron mb-4 text-xl">Cyber Skins</h3>
        <p class="leading-relaxed text-gray-500">
          内置 50+ 款赛博发光皮肤，从电光蓝到多维幻影，定义你的存在。
        </p>
      </UiGlassPanel>
      <UiGlassPanel class="ns-reveal p-10 transition-all duration-700 hover:border-yellow-400">
        <Icon icon="mdi:trophy-variant" class="mb-6 text-5xl text-yellow-400" />
        <h3 class="font-orbitron mb-4 text-xl">Global Ranking</h3>
        <p class="leading-relaxed text-gray-500">
          实时全球联网排名，与全世界顶尖「神经骇客」一决高下。
        </p>
      </UiGlassPanel>
    </section>

    <section class="border-y border-white/5 bg-black/60 py-24">
      <div class="container mx-auto flex flex-wrap justify-center gap-12 px-6 md:justify-between">
        <div class="text-center">
          <p class="font-orbitron text-4xl font-bold text-ns-cyan md:text-5xl">4.2M</p>
          <p class="mt-2 text-xs uppercase tracking-widest text-gray-500">Connected Users</p>
        </div>
        <div class="text-center">
          <p class="font-orbitron text-4xl font-bold text-pink-500 md:text-5xl">128TB</p>
          <p class="mt-2 text-xs uppercase tracking-widest text-gray-500">Data Consumed</p>
        </div>
        <div class="text-center">
          <p class="font-orbitron text-4xl font-bold text-green-400 md:text-5xl">99.9%</p>
          <p class="mt-2 text-xs uppercase tracking-widest text-gray-500">Sync Stability</p>
        </div>
        <div class="text-center">
          <p class="font-orbitron text-4xl font-bold text-yellow-400 md:text-5xl">#01</p>
          <p class="mt-2 text-xs uppercase tracking-widest text-gray-500">Web Game 2026</p>
        </div>
      </div>
    </section>

    <section class="py-32 text-center opacity-40">
      <p class="font-orbitron mb-10 text-xs tracking-[0.5em] text-gray-400">OFFICIAL_PARTNERS</p>
      <div class="flex flex-wrap items-center justify-center gap-12 md:gap-16">
        <Icon icon="simple-icons:nvidia" class="text-6xl" />
        <Icon icon="simple-icons:intel" class="text-6xl" />
        <Icon icon="simple-icons:unrealengine" class="text-6xl" />
        <Icon icon="simple-icons:tesla" class="text-6xl" />
      </div>
    </section>

    <footer class="border-t border-white/5 py-16 text-center">
      <p class="font-orbitron text-xs tracking-[0.3em] text-gray-600 uppercase">
        © 2026 NEURAL DYNAMICS. ALL CODES ENCRYPTED.
      </p>
      <p class="mt-6 font-orbitron text-[10px] uppercase tracking-widest text-gray-500">
        <RouterLink class="transition-colors hover:text-ns-cyan" to="/terminal">赛博终端</RouterLink>
        <span class="mx-2 opacity-40">·</span>
        <RouterLink class="transition-colors hover:text-ns-cyan" to="/experience">单页完整版</RouterLink>
      </p>
    </footer>
  </AppLayout>
</template>

<style scoped>
.ns-reveal {
  opacity: 0;
  transform: translateY(20px);
}
.ns-reveal-visible {
  opacity: 1;
  transform: translateY(0);
}
</style>
