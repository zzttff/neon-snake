# 实施计划

> 特性：`vue-project-migration`  
> 依据：`requirements.md`、`design.md`（Vue 3 + Vite SPA、`snake-core` ESM、`useSnakeGame`、设计令牌与路由表）。

## 任务说明

- 勾选框：`- [ ]` 为必做；`- [ ]*` 为可延后或非阻塞的增强（见各条说明）。
- `(P)`：在依赖任务完成后，可与同阶段其它标 `(P)` 的子任务并行。
- 文末 `_Requirements:` 仅列需求追溯 ID：`M.N` 表示 **Requirement M** 下验收标准第 **N** 条（与 `requirements.md` 章节顺序一致）。

---

- [x] 1. 初始化 Vue + Vite 工程与运行基线
- [x] 1.1 使用官方 Vue + Vite 模板（推荐 TypeScript）建立 `package.json`、开发/生产脚本；安装 `vue-router`、`tailwindcss` + PostCSS、`@iconify/vue`、`echarts`；移除对 `cdn.tailwindcss.com` 与页面内联 CDN 脚本的依赖路径（逻辑迁完后不再作为生产依赖）。
  - `vite.config` 中导出可配置的 `base`，与 `createWebHistory(import.meta.env.BASE_URL)` 对齐，便于 GitHub Pages 子路径部署。
  - _Requirements: 1.1, 1.2, 1.4_
- [x] 1.2 注册 `vue-router` 路由：`/`、`/play`、`/terminal`、`/experience`、`/rankings`、`/lore`；404 时落到友好占位或回首页（行为在实现时二选一并在 README 写明）。
  - 使用 `<RouterView>` 与 `App.vue` 根挂载；禁止死链。
  - _Requirements: 4.1, 4.2_

- [x] 2. 全局科幻设计令牌与应用壳
- [x] 2.1 在全局样式中定义 CSS 变量（色彩、玻璃、发光、字体栈、动效时长）；`tailwind.config` 的 `theme.extend` 映射到上述变量，保证各视图引用一致。
  - 正文字体与霓虹标题层级可读；与现有 Orbitron / Rajdhani 意图对齐。
  - _Requirements: 2.1, 2.2, 6.2, 6.3_
- [x] 2.2 实现 `CyberBackdrop`（网格/渐变/可选扫描线等至少一类全站可感知装饰），并通过 `usePrefersReducedMotion`（或等效 `matchMedia`）在 `prefers-reduced-motion: reduce` 时关闭或简化动画。
  - _Requirements: 2.4, 3.4, 5.3, 5.4_
- [x] 2.3 实现 `AppLayout`：`AppNav`（Logo + 标题结构、各 `RouterLink`、当前路由高亮、主 CTA）、主内容槽、可选页脚；`UiGlassPanel`、`UiNeonButton` 统一玻璃面板与主按钮 hover/focus 过渡（时长与曲线用令牌）。
  - 导航与 CTA 在全路由一致；`:focus-visible` 焦点环可见。
  - _Requirements: 2.3, 2.5, 3.1, 5.2, 6.1, 6.2_

- [x] 3. `snake-core` 模块化与 `useSnakeGame`
- [x] 3.1 将 `assets/js/snake-core.js` 迁移为 ESM（如 `src/game/snakeCore.ts` 或 `.js`），导出 `createGame`、`RULES`、`STORAGE_KEY`、`loadHighScore`、`saveHighScore` 等与现有 `NeonSnakeCore` 行为等价 API；**不复制**第二套计分/升级公式。
  - 保留 `localStorage` 键与 try/catch 降级语义；便于后续从旧 HTML 与 SPA 共用高分（迁移期可文档说明仅 SPA 写入）。
  - _Requirements: 1.3, 4.1_
- [x] 3.2 实现 `useSnakeGame`：`canvasRef` 就绪时 `createGame`，注册 `keydown` 转发 `handleKey`，在 `onBeforeUnmount` 中 `stopLoop` 并移除监听；支持注入 `wallModeGetter`、`speedSliderGetter`、`onHud`、`onDraw` 等，getter 从 `ref` 读取避免陈旧闭包。
  - canvas 无法创建上下文时展示「终端不可用」类占位，不抛出未捕获错误。
  - _Requirements: 1.3, 5.3_

- [x] 4. 游戏相关视图迁移
- [x] 4.1 (P) `PlayView`（对应 `game.html`）：`GameCanvasFrame` + HUD（得分/等级/高分）、开始/结束遮罩、蛇身颜色切换与绘制回调；规则与 `neon-snake-concept-game` 核心验收一致（键盘、碰撞、重启）。
  - 游戏进行中/暂停时提供 HUD 状态指示（如 STABLE / PAUSED 或脉冲边框等，与设计一致即可）。
  - _Requirements: 3.2, 3.3, 4.1, 4.4_
- [x] 4.2 (P) `CyberTerminalView`（对应 `cyber.html`）：同一 `createGame`；速度滑杆、`wallMode`、空格暂停、皮肤与弹窗仅影响配置或外壳，不另写计分逻辑；`rescheduleIfRunning` 在滑杆变更时可用。
  - _Requirements: 3.2, 3.3, 4.1, 4.4_
- [x] 4.3 (P) `CyberFullView`（对应 `cyber-full.html`）：单页内各区块布局 + 内嵌游戏区块挂接同一内核；页内 ECharts（若有）在窗口尺寸变化时 `resize`；锚点滚动行为保留或等价实现。
  - _Requirements: 3.2, 4.1, 4.3, 4.4_

- [x] 5. 门户、设定与排行榜视图迁移
- [x] 5.1 (P) `HomeView`：迁移并**强化**门户科幻视觉（Hero、特性区块、入场动效克制）；区块进入视口可用 `IntersectionObserver` 触发单次过渡。
  - _Requirements: 2.1, 2.2, 2.3, 2.4, 3.2, 4.4, 6.1_
- [x] 5.2 (P) `LoreView`：迁移设定/FAQ 内容；叙事与术语与现有世界观兼容，新增术语需在页内有解释或链至相关段落。
  - _Requirements: 4.1, 4.4, 6.1_
- [x] 5.3 (P) `RankingsView`：迁移列表与 ECharts；主题色读取设计令牌，保证深色背景下可读；`resize`/`ResizeObserver` 自适应；失败时图表区中文降级文案，列表仍可读。
  - 标明演示/非实时数据，与现站一致。
  - _Requirements: 2.1, 4.3, 4.4, 5.1, 5.2_

- [x] 6. 静态资源、入口与文档
- [x] 6.1 将仍需引用的图片/字体等迁入 `public/` 或 `src/assets/`（按 Vite 约定）；`index.html` 设置 `theme-color` 与 `lang`；`meta description` 各路由可用 `vue-router` + `useHead` 简化方案或根级默认描述（实现时选一种并文档化）。
  - _Requirements: 1.2, 6.3_
- [x] 6.2 更新根目录 `README`：`npm install` / `npm run dev` / `npm run build`；站点地图与路由对照表；`/terminal`、`/experience` 与旧 `cyber.html`、`cyber-full.html` 的对应关系；GitHub Pages 的 `base` 配置步骤。
  - 可选：根目录保留极简 `*.html` 做 meta refresh 至 SPA，或明确声明仅 SPA —— 选定一种并写入 README。
  - _Requirements: 1.1, 1.2, 1.4, 4.1_
- [x] 6.3 在 `spec.json` 或 README 中记录最终「旧 HTML」策略（删除、重定向或保留说明页），避免与实现不一致。
  - _Requirements: 4.1_

- [x] 7. 集成验收与对比走查
- [x] 7.1 按设计「测试策略」走查：全路由导航与焦点顺序、`prefers-reduced-motion` 开关下背景与入场动效、三处游戏终端相同操作下的得分/等级时间线一致、排行榜图表 resize、子路径部署心智下 `base` 构建抽检。
  - 生产构建无错误；控制台无致命报错。
  - _Requirements: 1.1, 1.2, 2.2, 3.1, 3.4, 4.2, 4.3, 5.1, 5.2, 5.3, 5.4, 6.1_

- [ ]* 8. （可选）自动化测试与类型加固
- [ ]* 8.1 为 `effectiveTickMs` / `baseTickMs` 与升级边界补充单元测试；或为 `useSnakeGame` 编写挂载/卸载测试（Vitest + jsdom 或轻量 mock）。
  - _Requirements: 1.3, 5.3_
- [ ]* 8.2 （可选）Playwright 冒烟：首页 → `/play` → 返回 → `/rankings`。
  - _Requirements: 4.2, 1.1_
