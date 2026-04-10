# 设计文档：Vue 迁移与全站科幻化

## 概述

**目的：** 将当前静态 HTML + CDN 依赖的前端，迁移为 **Vue 3 + Vite** 单页应用（SPA），在保留 `snake-core` 单源规则与现有信息架构的前提下，用**组件化设计系统**统一赛博科幻视觉、动效与可访问性降级策略。

**用户：** 玩家与访客通过浏览器完成导航、游戏、排行榜与设定阅读；维护者通过标准工程命令开发与部署。

**影响：** 构建产物由多份独立 HTML 转为 Vite 打包的静态资源；路由由文件路径变为 `vue-router`；游戏逻辑从全局 `NeonSnakeCore` IIFE 转为可导入模块 + Vue 组合式封装。

### 目标

- 单一 Vue 工程覆盖首页、游戏精简/终端/单页、排行榜、设定等视图，路由无死链。
- `createGame` 规则仅维护一处，多视图共享同一模块与 `localStorage` 键策略。
- 设计令牌与壳层组件（导航、玻璃面板、霓虹按钮、背景层）全站复用，科幻观感明显强于当前「每页复制 style」模式。
- 支持 `prefers-reduced-motion`、键盘焦点可见，图表随窗口 `resize`。

### 非目标

- 不接真实排行榜 API、用户体系或 SSR（仍为静态托管友好形态）。
- 不改变 `neon-snake-concept-game` 中已锁定的核心玩法验收（计分、升级、穿墙等）语义；本设计只保证**技术承载**一致。
- 不强制 TypeScript 首版落地（推荐 TS，允许首版 `.vue` + JSDoc 渐进迁移，见实现阶段任务）。

---

## 架构

### 现有实现简析

| 现状 | 约束 / 迁移注意 |
|------|-----------------|
| 多 HTML 入口，Tailwind/Iconify/ECharts CDN | 需改为 npm 依赖 + Vite 打包，避免生产依赖 `cdn.tailwindcss.com` |
| `assets/js/snake-core.js` 挂载 `window.NeonSnakeCore` | 改为 ES 模块导出 `createGame`、`RULES` 等，Vue 侧用 composable 绑定 canvas 生命周期 |
| 各页重复 `:root` 与 `.glass-panel` 等 | 收敛为全局 CSS 变量 + 少量 Vue 组件 |
| `rankings.html` 内联 ECharts 初始化 | 抽成 `onMounted` + `ResizeObserver`/`window.resize` 与主题配置对象 |

### 架构模式与边界

采用 **SPA + 特性文件夹**：`src/views` 对应路由页面，`src/components` 分 `ui/`（设计系统）与 `game/`（画布 HUD），`src/game/`（或 `src/lib/snake/`）承载与 Vue 无关的纯逻辑模块。

```mermaid
flowchart TB
  subgraph shell [应用壳层]
    App[App.vue]
    Router[vue-router]
    Tokens[全局 CSS 变量 + Tailwind 主题扩展]
  end
  subgraph views [视图]
    Home[HomeView]
    Play[PlayView 精简终端]
    Cyber[CyberTerminalView]
    Full[CyberFullView]
    Rank[RankingsView]
    Lore[LoreView]
  end
  subgraph core [游戏核心 - 无 UI]
    SnakeMod[snake-core 模块]
  end
  App --> Router
  Router --> Home
  Router --> Play
  Router --> Cyber
  Router --> Full
  Router --> Rank
  Router --> Lore
  Play --> SnakeMod
  Cyber --> SnakeMod
  Full --> SnakeMod
  App --> Tokens
```

**集成要点：** Canvas 仅在挂载游戏的视图中存在；`createGame` 在 `onMounted` 创建，在 `onBeforeUnmount` 调用 `stopLoop` / 清理引用，避免路由切换泄漏 `setInterval`。

### 技术栈

| 层级 | 选型 | 在本特性中的角色 | 说明 |
|------|------|------------------|------|
| 运行时 | Vue 3（组合式 API） | 视图、生命周期、响应式 HUD | 与 Vite 官方模板一致 |
| 构建 | Vite 5.x | dev server、生产打包 | `base` 可配，适配 GitHub Pages 子路径 |
| 路由 | vue-router 4 | 声明式路由、`<RouterLink>` 导航高亮 | 替代多 HTML 文件 |
| 样式 | Tailwind CSS + CSS 变量 | 工具类 + 设计令牌源 | `@tailwind` 主题映射到 `--neon-*` 等 |
| 图标 | `@iconify/vue` | 替代 `iconify-icon` 自定义元素 | 按需包体 |
| 图表 | `echarts` + 封装组件 | Rankings 折线/饼图 | 主题色读令牌；`resize` 与容器 ref |
| 状态 | 组合式函数 + 可选 Pinia | 游戏实例 ref、皮肤色等 | 首版可用 `ref` + provide/inject 或仅视图内 state |

**未选 Pinia 的默认理由：** 全局共享状态较少；若 `cyber-full` 与独立终端需共享「演示用」开关，再在实现阶段引入 Pinia 亦可。

---

## 系统流：游戏视图生命周期

```mermaid
sequenceDiagram
  participant V as Vue 组件
  participant C as createGame API
  participant Canvas as HTMLCanvasElement
  V->>Canvas: onMounted 获取 2d context
  V->>C: createGame({ canvas, ctx, callbacks... })
  Note over V,C: wallMode / speedSlider 由 ref 传入 getter
  V->>V: addEventListener keydown -> api.handleKey
  V->>V: 响应 onHud 更新 score/level UI
  V->>C: onBeforeUnmount stopLoop
```

---

## 需求追溯

| 需求 | 设计落点 |
|------|----------|
| R1 Vue 工程与构建 | Vite + Vue 模板；`package.json` scripts；`vite.config` `base` |
| R1 逻辑分层 | `src/game/snakeCore`（由现有文件迁移）；`useSnakeGame.ts` composable |
| R1 子路径部署 | `vite.config.base` + README 说明；`Router` `createWebHistory(base)` |
| R2 设计令牌 | `:root` CSS 变量 + `tailwind.config` `theme.extend.colors` 映射 |
| R2–R3 玻璃/动效 | `UiGlassPanel`、`UiNeonButton`、`CyberBackdrop`；全局 `transition` 时长变量 |
| R3 HUD | `GameHudBar`、`GameStatusPulse`（绑定 `active`/`paused`） |
| R4 信息架构 | 路由表 + README 记录 cyber / cyber-full 路径 |
| R5 a11y | `:focus-visible` 环；`usePrefersReducedMotion` 控制 backdrop 动画 |
| R5 性能 | 粒子/扫描线为 CSS 优先；可选 `requestAnimationFrame` 轻量层 |
| R6 品牌 | `AppNav` 内 Logo + 标题结构；`theme-color` 在 `index.html` |

---

## 组件与接口

### 汇总表

| 组件 / 模块 | 层级 | 意图 | 需求覆盖 |
|-------------|------|------|----------|
| `App.vue` + `AppLayout` | 壳 | 背景层、主内容槽、可选页脚 | R2,R4,R5 |
| `AppNav` | UI | 顶栏、RouterLink、当前 route 高亮、主 CTA | R2.5,R4,R6 |
| `CyberBackdrop` | UI | 网格/扫描线/渐变；尊重 `reduced-motion` | R2.4,R3,R5 |
| `UiGlassPanel` | UI | 玻璃面板槽组件 | R2.3 |
| `UiNeonButton` | UI | 主按钮 skew/发光/hover 一致 | R3.1 |
| `GameCanvasFrame` | Game | canvas + 霓虹边框 + 尺寸常量 | R1,R3 |
| `RankingsCharts` | Feature | ECharts 实例管理与主题 | R4.3 |
| `snakeCore` 模块 | Core | `createGame`、`RULES`、`STORAGE_KEY` | R1.3,R4 |
| `useSnakeGame` | Composable | 挂载/卸载、键盘、回调桥接 | R1.3 |

### `useSnakeGame`（组合式函数）契约摘要

**职责：** 在传入的 `canvasRef` 就绪时调用 `createGame`，向视图暴露 `api` ref、`snakeColor`、注册/注销键盘监听。

**约束：**

- 同一时刻每个画布一个 `createGame` 实例；路由离开时必须 `stopLoop`。
- `wallModeGetter` / `speedSliderGetter` 须为稳定函数引用或从 `ref` 读取，避免闭包陈旧（可用 `() => wallMode.value`）。

**状态：** 不持久化游戏进行中状态到路由间（切换页即视为离开游戏视图）；与现有 HTML 行为一致即可。

### `snakeCore` 模块导出（目标形态）

由 IIFE 改为 ESM，保留对外行为等价：

```typescript
export const RULES: SnakeRules;
export const STORAGE_KEY: string;
export function createGame(opts: CreateGameOptions): GameApi;
export function loadHighScore(): number;
export function saveHighScore(v: number): void;
// … 与现有 NeonSnakeCore 对齐
```

实现阶段可将现有文件**机械改写**为 `export`，减少逻辑变更风险。

---

## 路由与旧 URL 策略

| 路径 | 对应现状 | 说明 |
|------|----------|------|
| `/` | `index.html` | 门户 |
| `/play` | `game.html` | 精简游戏终端 |
| `/terminal` | `cyber.html` | 增强终端（路径名可评审，与实现一致即可） |
| `/experience` | `cyber-full.html` | 单页完整体验 |
| `/rankings` | `rankings.html` | 排行榜 + 图 |
| `/lore` | `lore.html` | 设定 |

**旧 HTML：** 迁移完成后可保留根目录静态 `*.html` 为 **meta refresh 或简短说明页** 指向 SPA（可选，降低书签失效）；或在 README 声明「仅 SPA」。具体在 `tasks` 阶段定稿。

---

## 科幻视觉设计系统（摘要）

**CSS 变量（示例名，实现时统一前缀 `--ns-` 或 `--neon-`）：**

- `--ns-bg-deep`、`--ns-neon-cyan`、`--ns-neon-pink`、`--ns-glass-bg`、`--ns-glass-border`、`--ns-glow-strong`
- `--ns-font-display`（Orbitron）、`--ns-font-body`（Rajdhani）
- `--ns-duration-hover`、`--ns-duration-enter`

**Tailwind：** `theme.extend` 中引用上述变量，便于在模板里写 `bg-ns-deep` 类名（具体前缀在实现时统一）。

**动效：** 入场使用 `IntersectionObserver` + class toggle，一次性的 `opacity/transform`；禁止大列表同时播放。

**图表：** ECharts `option` 中轴线、分割线与文字颜色读取 CSS 变量（`getComputedStyle` 或在组件内传入选题对象）。

---

## 错误处理与降级

- **ECharts 加载失败：** Rankings 视图展示文案降级区（与现需求一致方向）。
- **localStorage 不可用：** `snake-core` 已 try/catch；HUD 仍更新，高分仅内存会话级。
- **canvas 上下文失败：** 展示「终端不可用」占位面板，不抛未捕获异常。

---

## 测试策略

- **单元：** `effectiveTickMs`、`baseTickMs`、升级边界（与现有 RULES 一致）；composable 在 fake canvas 上的挂载/卸载（可用 jsdom 或轻量 mock）。
- **集成：** vue-router 导航到 `/play` 后键盘输入 mock，`createGame` 是否收到 `handleKey`。
- **E2E（可选）：** Playwright 跑通 首页 → Play → 返回 → Rankings。
- **视觉：** 人工对照关键视图截图与 `prefers-reduced-motion` 开关（浏览器开发者工具）。

---

## 迁移阶段（实现顺序建议）

```mermaid
flowchart LR
  A[脚手架 + 令牌 + AppNav] --> B[snakeCore ESM + useSnakeGame]
  B --> C[Play + Terminal + Full]
  C --> D[Home Lore Rankings]
  D --> E[base 部署文档 + 清理旧入口策略]
```

---

## 设计决策与备选方案

| 决策 | 选中方案 | 备选 | 理由 |
|------|----------|------|------|
| 应用形态 | SPA | MPA 多入口 Vite | 需求要求统一壳与导航；SPA 更利于设计系统一致 |
| 样式 | Tailwind + CSS 变量 | 纯 UnoCSS / 纯 CSS Modules | 与现有类名思维接近，迁移成本较低 |
| ECharts 集成 | 指令式 `init` 于组件 | `vue-echarts` | 控制主题与 resize 更直接；包体可 tree-shake |
| TS | 推荐首版即 TS | 先 JS | 长期维护与 `createGame` 类型契约更清晰；若工期紧可任务中拆分 |

---

## 支持性参考

- 现有玩法与页面行为基线：`.kiro/specs/neon-snake-concept-game/requirements.md`
- 原始核心实现：`assets/js/snake-core.js`（迁移源文件）
