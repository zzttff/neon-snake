# 设计文档：neon-snake-concept-game

**用途**：在纯静态、多页 HTML 前提下，固定信息架构、游戏语义、客户端存储与外部依赖边界，避免多实现分叉导致验收漂移。  
**语言**：与 `spec.json.language`（zh）一致。

---

## 概述

**NEON-SNAKE 2026** 由一组**相互链接的静态 HTML** 构成：门户与设定承担叙事与导航；**主游戏入口**为 `game.html`（精简终端）；`cyber.html` 提供同核心规则下的增强 UI 与可调参数；`cyber-full.html` 为单 URL 演示聚合页；`rankings.html` 使用 ECharts 呈现 mock 数据叙事。

**用户**：访客经首页进入游戏或浏览设定/排行；玩家在多页间共享本地最高分（同一存储键）。

**对现状的影响**：需求 **2.8** 要求计分、升级与等级对速度的规则**必须单源实现**（共享脚本如 `snake-core.js` 或构建期打包的同一模块），禁止三页各写一套公式。各页仍可独立组织 HUD、遮罩、皮肤与 `cyber` 专有控件；网格、键位、`neonSnakeHighScore`、碰撞与穿墙语义以本文合同为准。

### 目标

- 统一**主游戏入口**与全站导航，降低 `cyber*` 与主站关系歧义。
- 将贪吃蛇核心抽象为可描述的**状态机 + tick 循环**；**计分、升级与等级对速度的影响**在 `game.html`、`cyber.html`、`cyber-full.html` **三页强制一致**（单一实现来源，如共享 `snake-core.js`）。仅允许页级差异：`cyber.html` 的穿墙/暂停/速度滑杆（在统一公式上调参）、各页 HUD/皮肤/遮罩不同。
- 本地高分 **`neonSnakeHighScore`** 跨页一致；排行榜页明确**演示数据**标识。
- GitHub Pages 可发布；依赖 CDN 可替换且变更可追溯。

### 非目标

- 服务端 API、账号、真实全球排行。
- 构建工具链（Vite/Tailwind CLI）——可作为后续独立变更；本设计允许继续 Play CDN。
- 完整自动化测试流水线（仅给出可执行的验证思路）。

---

## 架构

### 既有架构简析

- **约束**：无打包器；每页自包含或内联脚本；Tailwind/Iconify/ECharts 自 CDN 注入。
- **边界**：页面即部署单元；逻辑重复存在于 `game.html` / `cyber.html` / `cyber-full.html`。
- **技术债**：三份游戏逻辑易导致规则漂移；**建议**在实现阶段抽离 `snake-core.js`（见组件节），本设计先锁定合同。

### 架构模式与边界

| 边界 | 职责 |
|------|------|
| **站点壳（Site Shell）** | 各页导航、品牌、SEO meta、页脚；相对路径互链。 |
| **游戏内核（Snake Core）** | 网格坐标、蛇/食物状态、tick、碰撞、得分、游戏结束判定。 |
| **终端外壳（Terminal Chrome）** | HUD、遮罩、皮肤、难度/穿墙/暂停（仅增强页）。 |
| **数据叙事层** | Mock 列表、ECharts 配置；不冒充实时 API。 |
| **持久化适配器** | `localStorage` 读写高分；异常时降级。 |

```mermaid
flowchart LR
  subgraph pages [静态 HTML 页面]
    I[index.html]
    L[lore.html]
    G[game.html]
    C[cyber.html]
    F[cyber-full.html]
    R[rankings.html]
  end
  subgraph cdn [浏览器端 CDN]
    TW[Tailwind Play]
    IC[Iconify]
    EC[ECharts]
  end
  subgraph client [客户端]
    LS[(localStorage)]
    CV[Canvas 2D]
  end
  I --- L
  I --- G
  I --- R
  G --> CV
  C --> CV
  F --> CV
  G --> LS
  C --> LS
  F --> LS
  R --> EC
  pages --> cdn
```

### 技术栈

| 层级 | 选型 | 在本特性中的角色 | 说明 |
|------|------|------------------|------|
| 标记/样式 | HTML5 + Tailwind Play CDN | 布局与视觉 | README 注明可迁移至构建产物 |
| 图标 | Iconify Web Component | 导航与装饰图标 | |
| 游戏渲染 | Canvas 2D API | 蛇/食物绘制 | 逻辑与绘制可同文件或拆模块 |
| 图表 | ECharts 5.x（jsDelivr） | 排行页与单页统计区 | `resize` 绑定窗口 |
| 存储 | `localStorage` | 最高分 | 键名固定见数据模型 |
| 托管 | GitHub Pages + Actions | 静态部署 | 根目录发布，`.nojekyll` |
| 后端 | 无 | — | 范围外 |

---

## 系统流程

### 游戏生命周期（核心状态机）

适用于 `game.html`、`cyber.html`、`cyber-full.html` 的**共享语义**（`cyber` 可增加 `Paused` 与穿墙分支）。

```mermaid
stateDiagram-v2
  [*] --> Idle
  Idle --> Running: 用户开始本局
  Running --> Running: tick 移动/吃食/增长
  Running --> GameOver: 撞墙或撞身
  Running --> Paused: 空格切换仅增强实现
  Paused --> Running: 空格恢复
  GameOver --> Idle: 用户确认再开一局
```

### 主站导航流（访客）

```mermaid
flowchart LR
  A[index.html] -->|Play| B[game.html]
  A -->|Leaderboard| C[rankings.html]
  A -->|About| D[lore.html]
  D --> A
  C --> A
  B --> A
```

---

## 需求可追溯性

需求编号与 `requirements.md` 中 **Requirement N** 的**验收标准序号**对应（`N.M` = 第 N 条需求下第 M 条验收标准）。

| 需求 ID | 摘要 | 设计落点 |
|---------|------|----------|
| 1.1–1.4 | 主导航与相对路径 | Site Shell：各页 `nav` 链接表；部署子路径仅用相对路径 |
| 1.5 | cyber* 关系说明 | README「站点地图」小节 + 可选 `index` 页脚链 |
| 2.1–2.8 | 核心玩法与三页同规 | Snake Core 状态机、tick、输入闸门、碰撞；2.8 单一计分/升级源 |
| 3.1–3.5 | 赛博终端 | `cyber.html`：滑杆/开关/空格/弹窗/皮肤 UI 绑定同一内核合同 |
| 4.1–4.4 | 单页体验 | `cyber-full.html`：锚点 id；图表 resize；互链策略二选一写 README |
| 5.1–5.4 | 排行榜叙事 | `rankings.html`：mock 标注；ECharts init；resize；失败降级策略 |
| 6.1–6.2 | Lore | `lore.html`：FAQ 结构；虚构 vs 真实标注 copy |
| 7.1–7.3 | 本地存储 | Storage 适配器：键名、格式、`try/catch` |
| 8.1–8.4 | 交付 | `pages.yml`、`.nojekyll`、README |
| 9.1–9.3 | 非功能 | 各页 meta；CDN 清单；Tailwind 说明 |

---

## 组件与接口

### 汇总表

| 组件 | 层级 | 意图 | 需求覆盖 | 关键依赖 |
|------|------|------|----------|----------|
| Site Shell | UI | 导航与品牌一致 | 1.*, 9.1 | 相对路径 |
| Snake Core | 逻辑 | 可复用游戏规则 | 2.*, 7.* | Canvas、定时器 |
| Terminal Chrome — Lite | UI | `game.html` HUD/遮罩 | 2.* | Snake Core |
| Terminal Chrome — Cyber | UI | 设置/暂停/皮肤 | 3.* | Snake Core + DOM 配置 |
| Leaderboard View | UI | 列表 + 图表 | 5.* | ECharts |
| Lore View | 内容 | 设定与 FAQ | 6.* | — |
| Storage Adapter | 客户端 | 高分读写 | 7.* | localStorage |
| Deploy Artifact | 工程 | 静态根 | 8.* | GitHub Actions |

---

### Snake Core（逻辑内核）

| 项 | 说明 |
|----|------|
| 意图 | 在离散网格上驱动蛇移动、吃食、计分、结束判定。 |
| 需求 | 2.1–2.8；与 3.*、4.* 共享时不得破坏 2.* 语义（2.8 计分/升级单源）。 |

**职责与约束**

- **网格**：逻辑尺寸与画布像素通过 `cellSize` 换算；`tileCount = canvasCssWidth / cellSize`（与现实现一致，默认 30×30 @ 20px）。
- **输入**：仅在本局 `Running`（及 `Paused` 时是否吞键由实现定，但不得导致未开局误移）处理 WASD/方向键；**禁止**当前轴即时反向（与现实现一致）。
- **食物**：生成位置不得与蛇身重叠；可用有限次重试 + 回退策略。
- **得分与升级（已裁决）**：三页**必须相同**——每食物得分增量、升级触发条件、升级后 tick 间隔（或等价速度）的计算方式一致；实现上**禁止**在各 HTML 内维护多套分叉公式，应抽离共享模块或在构建中打包单源。`cyber.html` 的速度滑杆仅在上述统一公式上乘以/偏移有界系数，且不得改变「吃一口得多少分、几级升一级」的语义。

**对外合同（概念接口，实现可为单文件函数）**

```typescript
// 设计用伪代码：实现可用纯函数 + 可变状态对象，不强制 TypeScript
interface SnakeGameConfig {
  tileCount: number;
  cellSize: number;
  wallMode: 'die' | 'wrap';
  tickMs: number;
  scorePerFood: number;
  levelUpEvery: 'length' | 'score' | 'none';
}

type GamePhase = 'idle' | 'running' | 'paused' | 'gameover';

interface SnakeGameApi {
  start(): void;
  /** 键盘事件经此入口；内部过滤非法/反向输入 */
  onDirectionInput(key: string): void;
  /** 仅 cyber 系可选 */
  togglePause?(): void;
  getPhase(): GamePhase;
}
```

**不变量**

- `Running` 时每 tick 至多移动一格；蛇身无断裂。
- `GameOver` 后须显式 `start()` 才能进入 `Running`。
- `game.html`、`cyber.html`、`cyber-full.html` 在相同初始参数与相同局内事件序列下，**得分与等级时间线**须一致（穿墙开关等仅改变是否触发 `GameOver`，不改变计分函数）。

---

### Storage Adapter（本地高分）

| 项 | 说明 |
|----|------|
| 意图 | 读写全局最高分，多游戏页共享。 |
| 需求 | 7.1–7.3 |

**合同**

- **键名**：`neonSnakeHighScore`
- **值**：十进制整数字符串（例 `"8420"`），与 `parseInt(x, 10) || 0` 兼容。
- **写入时机**：本局结束或得分即时超过已存时（与现 `cyber` 行为对齐即可）。
- **异常**：任何 `localStorage` 访问包在 `try/catch`；失败时界面仍可玩，不写盘。

---

### Leaderboard View（`rankings.html`）

| 项 | 说明 |
|----|------|
| 意图 | Mock 数据 + 图表；视觉符合赛博主题。 |
| 需求 | 5.1–5.4 |

**ECharts**

- `window.onload` 或 `DOMContentLoaded` 后 `echarts.init`；`resize` 监听。
- **降级**：若 `typeof echarts === 'undefined'`，在图表容器内展示简短中文提示「图表资源加载失败」，列表区仍可展示。

---

### Site Shell（导航合同）

| 链接文案（可英可中，全站一致） | `href` |
|--------------------------------|--------|
| Home | `index.html` |
| Play / 游戏（主入口） | `game.html` |
| Leaderboard | `rankings.html` |
| About / 设定 | `lore.html` |

**`cyber.html` / `cyber-full.html`**：至少提供「返回门户」→ `index.html`；是否在主导航露出由 README 站点地图声明（满足 1.5）。

---

## 数据模型

### 客户端持久化

| 键 | 值类型 | 语义 | 读写方 |
|----|--------|------|--------|
| `neonSnakeHighScore` | string（整数） | 历史最高分 | `game.html`, `cyber.html`, `cyber-full.html` |

无服务端实体；排行榜列表为**静态 DOM 或内联数组**，不定义 API Schema。

### 运行时状态（概念）

| 状态 | 字段示例 | 生命周期 |
|------|----------|----------|
| 一局游戏 | `snake: {x,y}[]`, `food`, `dx,dy`, `score`, `level` | `start` 初始化 → `gameover` 丢弃或保留展示 |

---

## 错误处理与降级

| 场景 | 策略 |
|------|------|
| ECharts 未加载 | 图表区中文提示；列表保留 |
| `localStorage` 不可用 | 静默跳过读写；本局可玩 |
| Canvas `getContext('2d')` 失败 | 展示「浏览器不支持」类提示（可选，低优先级） |

---

## 测试策略（轻量）

本阶段以**人工探索式测试**为主，覆盖以下路径即可认为满足设计意图：

1. **导航**：从 `index` 往返 `game`、`rankings`、`lore`，子路径部署下链接不死链。
2. **游戏**：开局、吃食增长、撞墙/撞身结束、再开一局；反向键无效。
3. **cyber**：穿墙开关、速度滑杆、空格暂停、皮肤选中态。
4. **存储与计分一致性**：`game` 刷新后高分仍在；`cyber` / `cyber-full` 同浏览器下高分一致；三页在相同操作下得分与等级 progression 一致（可与共享模块对照）。
5. **排行**：窗口缩放后图表不变形；断网或屏蔽 ECharts URL 时降级可接受。

（后续若引入构建与模块，可补充针对 Snake Core 纯函数的单元测试。）

---

## 安全与隐私

- 无用户账号；不采集 PII。
- 第三方 CDN 仅加载样式/图标/图表脚本；**建议**在 README 列出完整 URL 供安全审计。

---

## 支持性引用

- 需求全文：同目录 `requirements.md`。
- 深度调研（CDN 对比、构建迁移）：可选 `research.md`；未创建则结论已吸收于上文技术栈表。

---

## README 最小必备章节（交付 8.4 / 9.2 / 1.5）

仓库根目录 `README.md`（或项目约定的主说明文件）**至少**包含以下块，标题可用中文或中英并列，内容须可执行、可验证：

1. **项目简介**：一句话说明 NEON-SNAKE 是什么；标明**主游戏入口**为 `game.html`（相对路径及在 GitHub Pages 上的典型 URL 形态，如 `.../game.html`）。
2. **站点地图**：表格或列表列出 `index.html`、`lore.html`、`game.html`、`rankings.html`、`cyber.html`、`cyber-full.html` 的职责；说明**仅相对路径**互链，以支持 `username.github.io/repo-name/` 子路径部署。
3. **`cyber*` 与主站关系**（满足 1.5）：明确二者为「赛博终端演示 / 单页聚合演示」或等价角色，并说明是否从主导航链入、推荐访客路径。
4. **本地预览**：至少一种方式（例如「直接用浏览器打开 `index.html`」或「`npx serve .` 后访问根路径」），并注明若用 `file://` 时 CDN 须可联网。
5. **外部依赖与 CDN URL**：列出本站点实际引用的脚本/样式源完整 URL（Tailwind Play、Iconify、`echarts` 若使用、Google Fonts 等），变更时在此同步（满足 9.2）。
6. **部署到 GitHub Pages**：说明使用 **GitHub Actions**（`.github/workflows/pages.yml`）时的启用步骤（Settings → Pages → Source: GitHub Actions）；默认分支名（`main`）；可选提及 `.nojekyll`。
7. **玩法与数据说明（可选但推荐）**：本地高分存储键名 `neonSnakeHighScore`；排行榜为演示数据非实时 API；三页游戏计分规则**单源**（见需求 2.8）的一句话指向 `design.md` 或共享脚本路径。

---

## 设计评审检查清单（实现前）

- [ ] README 是否包含上文「README 最小必备章节」所列 1–6 项（及推荐的第 7 项）？
- [ ] 三处游戏是否已用**单一来源**实现相同计分/升级/速度规则（不得再维护多套公式）？
- [ ] `neonSnakeHighScore` 是否无第二套键名？
- [ ] `rankings` 是否可见「演示数据」说明？
