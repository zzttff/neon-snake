import {
  onBeforeUnmount,
  onMounted,
  ref,
  shallowRef,
  type Ref,
  type ShallowRef,
} from 'vue'
import {
  createGame,
  type CreateGameOptions,
  type GameApi,
} from '@/game/snakeCore'

export type SnakeGameOptions = Omit<CreateGameOptions, 'canvas' | 'ctx'>

export function useSnakeGame(
  canvasRef: Ref<HTMLCanvasElement | null>,
  options: SnakeGameOptions,
): {
  api: ShallowRef<GameApi | null>
  ready: Ref<boolean>
} {
  const api = shallowRef<GameApi | null>(null)
  const ready = ref(false)

  function onKey(e: KeyboardEvent) {
    api.value?.handleKey(e)
  }

  onMounted(() => {
    const canvas = canvasRef.value
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    api.value = createGame({
      canvas,
      ctx,
      ...options,
    })
    api.value.reloadHighFromStorage()
    options.onDraw(api.value)
    ready.value = true
    window.addEventListener('keydown', onKey)
  })

  onBeforeUnmount(() => {
    window.removeEventListener('keydown', onKey)
    api.value?.stopLoop()
    api.value = null
    ready.value = false
  })

  return { api, ready }
}
