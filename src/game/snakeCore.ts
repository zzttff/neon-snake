/**
 * NEON-SNAKE 共享规则（单源）：game / terminal / experience 须使用本模块。
 * 每食物 +10；score >0 且 score % 50 === 0 升级；tick = max(50, 150 - level*10)，再乘速度滑杆系数。
 */
export const STORAGE_KEY = 'neonSnakeHighScore'

export const RULES = {
  tileCount: 30,
  cellSize: 20,
  scorePerFood: 10,
  levelUpScoreStep: 50,
  baseTick: 150,
  tickPerLevel: 10,
  minTick: 50,
  speedSliderDefault: 3,
} as const

export type WallMode = 'die' | 'wrap'

export interface HudPayload {
  score: number
  level: number
  highScore: number
}

export interface GameOverPayload {
  score: number
  highScore: number
}

export interface CreateGameOptions {
  canvas: HTMLCanvasElement
  ctx: CanvasRenderingContext2D
  wallModeGetter?: () => WallMode
  speedSliderGetter?: () => number
  onDraw: (api: GameApi) => void
  onHud: (h: HudPayload) => void
  onGameOver: (o: GameOverPayload) => void
  onStarted?: () => void
  spaceToStart?: boolean
  pauseWithSpace?: boolean
}

export interface GameApi {
  start: () => void
  stopLoop: () => void
  togglePause: () => void
  handleKey: (e: KeyboardEvent) => void
  reloadHighFromStorage: () => void
  getSnake: () => { x: number; y: number }[]
  getFood: () => { x: number; y: number }
  getDx: () => number
  getDy: () => number
  isActive: () => boolean
  isPaused: () => boolean
  getScore: () => number
  getLevel: () => number
  getHighScore: () => number
  getTileCount: () => number
  getCellSize: () => number
  getCanvas: () => HTMLCanvasElement
  getCtx: () => CanvasRenderingContext2D
  setInactive: () => void
  rescheduleIfRunning: () => void
}

export function loadHighScore(): number {
  try {
    return parseInt(localStorage.getItem(STORAGE_KEY) || '0', 10) || 0
  } catch {
    return 0
  }
}

export function saveHighScore(v: number): void {
  try {
    localStorage.setItem(STORAGE_KEY, String(v))
  } catch {
    /* ignore */
  }
}

export function baseTickMs(level: number): number {
  return Math.max(RULES.minTick, RULES.baseTick - level * RULES.tickPerLevel)
}

/** slider 1–5，3 为基准；数值越大越快（间隔越短） */
export function effectiveTickMs(level: number, slider: number | null | undefined): number {
  const s =
    slider == null ? RULES.speedSliderDefault : Math.min(5, Math.max(1, Number(slider)))
  const mult = 1 - (s - RULES.speedSliderDefault) * 0.1
  return Math.max(35, Math.round(baseTickMs(level) * mult))
}

export function createGame(opts: CreateGameOptions): GameApi {
  const canvas = opts.canvas
  const ctx = opts.ctx
  const wallModeGetter = opts.wallModeGetter || (() => 'die' as WallMode)
  const speedSliderGetter = opts.speedSliderGetter || (() => RULES.speedSliderDefault)
  const onDraw = opts.onDraw
  const onHud = opts.onHud
  const onGameOver = opts.onGameOver
  const onStarted = opts.onStarted || (() => {})
  const spaceToStart = !!opts.spaceToStart
  const pauseWithSpace = !!opts.pauseWithSpace

  let snake: { x: number; y: number }[]
  let food: { x: number; y: number }
  let dx = 0
  let dy = 0
  let nextDx = 0
  let nextDy = -1
  let score = 0
  let level = 1
  let highScore = loadHighScore()
  let active = false
  let paused = false
  let timer: ReturnType<typeof setInterval> | null = null

  function spawnFood() {
    const t = RULES.tileCount
    let tries = 0
    do {
      food = { x: Math.floor(Math.random() * t), y: Math.floor(Math.random() * t) }
      tries++
    } while (tries < 500 && snake.some((p) => p.x === food.x && p.y === food.y))
  }

  function scheduleLoop() {
    if (timer) {
      clearInterval(timer)
      timer = null
    }
    if (!active || paused) return
    const ms = effectiveTickMs(level, speedSliderGetter())
    timer = setInterval(() => {
      step()
      onDraw(api)
    }, ms)
  }

  function die() {
    active = false
    paused = false
    if (timer) {
      clearInterval(timer)
      timer = null
    }
    if (score > highScore) {
      highScore = score
      saveHighScore(highScore)
    }
    onHud({ score, level, highScore })
    onGameOver({ score, highScore })
  }

  function step() {
    dx = nextDx
    dy = nextDy
    const head = { x: snake[0].x + dx, y: snake[0].y + dy }
    const wm = wallModeGetter()
    if (wm === 'wrap') {
      if (head.x < 0) head.x = RULES.tileCount - 1
      if (head.x >= RULES.tileCount) head.x = 0
      if (head.y < 0) head.y = RULES.tileCount - 1
      if (head.y >= RULES.tileCount) head.y = 0
    } else {
      if (head.x < 0 || head.x >= RULES.tileCount || head.y < 0 || head.y >= RULES.tileCount) {
        die()
        return
      }
    }
    for (let i = 0; i < snake.length; i++) {
      if (snake[i].x === head.x && snake[i].y === head.y) {
        die()
        return
      }
    }
    snake.unshift(head)
    if (head.x === food.x && head.y === food.y) {
      score += RULES.scorePerFood
      if (score > highScore) {
        highScore = score
        saveHighScore(highScore)
      }
      if (score > 0 && score % RULES.levelUpScoreStep === 0) {
        level++
        if (timer) {
          clearInterval(timer)
          timer = null
        }
        scheduleLoop()
      }
      spawnFood()
    } else {
      snake.pop()
    }
    onHud({ score, level, highScore })
  }

  snake = [{ x: 10, y: 10 }]
  food = { x: 15, y: 15 }
  active = false
  paused = false

  const api: GameApi = {
    start() {
      snake = [
        { x: 10, y: 10 },
        { x: 10, y: 11 },
        { x: 10, y: 12 },
      ]
      score = 0
      level = 1
      dx = 0
      dy = 0
      nextDx = 0
      nextDy = -1
      active = true
      paused = false
      spawnFood()
      onHud({ score: 0, level: 1, highScore })
      onStarted()
      scheduleLoop()
      onDraw(api)
    },
    stopLoop() {
      if (timer) {
        clearInterval(timer)
        timer = null
      }
    },
    togglePause() {
      if (!active) return
      paused = !paused
      if (paused) {
        if (timer) {
          clearInterval(timer)
          timer = null
        }
      } else {
        scheduleLoop()
      }
    },
    handleKey(e: KeyboardEvent) {
      if (e.code === 'Space') {
        if (spaceToStart && !active) {
          api.start()
          e.preventDefault()
          return
        }
        if (pauseWithSpace && active) {
          api.togglePause()
          e.preventDefault()
          return
        }
        return
      }
      if (!active || paused) return
      const key = e.key.toLowerCase()
      if ((key === 'w' || e.key === 'ArrowUp') && dy === 0) {
        nextDx = 0
        nextDy = -1
        e.preventDefault()
      }
      if ((key === 's' || e.key === 'ArrowDown') && dy === 0) {
        nextDx = 0
        nextDy = 1
        e.preventDefault()
      }
      if ((key === 'a' || e.key === 'ArrowLeft') && dx === 0) {
        nextDx = -1
        nextDy = 0
        e.preventDefault()
      }
      if ((key === 'd' || e.key === 'ArrowRight') && dx === 0) {
        nextDx = 1
        nextDy = 0
        e.preventDefault()
      }
    },
    reloadHighFromStorage() {
      highScore = loadHighScore()
      onHud({ score, level, highScore })
    },
    getSnake: () => snake,
    getFood: () => food,
    getDx: () => dx,
    getDy: () => dy,
    isActive: () => active,
    isPaused: () => paused,
    getScore: () => score,
    getLevel: () => level,
    getHighScore: () => highScore,
    getTileCount: () => RULES.tileCount,
    getCellSize: () => RULES.cellSize,
    getCanvas: () => canvas,
    getCtx: () => ctx,
    setInactive() {
      active = false
      paused = false
      api.stopLoop()
    },
    rescheduleIfRunning() {
      if (!active || paused) return
      if (timer) {
        clearInterval(timer)
        timer = null
      }
      scheduleLoop()
    },
  }

  return api
}
