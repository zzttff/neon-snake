import { onMounted, onUnmounted, ref, type Ref } from 'vue'

export function usePrefersReducedMotion(): Ref<boolean> {
  const prefersReduced = ref(false)
  let mq: MediaQueryList | null = null

  const update = () => {
    prefersReduced.value = mq?.matches ?? false
  }

  onMounted(() => {
    mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    update()
    mq.addEventListener('change', update)
  })

  onUnmounted(() => {
    mq?.removeEventListener('change', update)
  })

  return prefersReduced
}
