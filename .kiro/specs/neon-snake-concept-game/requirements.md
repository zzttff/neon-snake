# 需求文档

## 引言

**NEON-SNAKE 2026** 是一款以「神经同步 / 赛博数据流」为叙事包装的网页概念贪吃蛇：当前实现为**纯静态前端**（HTML + 浏览器端 Tailwind CDN + Iconify + 部分页使用 ECharts），包含门户首页、设定页、精简游戏终端、赛博增强终端、单页完整体验，以及带图表的排行榜页。本规格在通读现有 `index.html`、`lore.html`、`game.html`、`cyber.html`、`cyber-full.html`、`rankings.html` 的基础上，界定**产品目标、行为需求与验收标准**，为后续设计与任务拆解提供基线；**不包含**本阶段的设计方案与实现任务列表。

**范围说明（概念游戏定位）**：世界观与 UI 文案允许夸张、虚构；**玩法层**须客观可测（碰撞、得分、键位、存档键名等）。若未来接入真实排行榜服务，应作为独立特性规格扩展。

---

## 需求

### Requirement 1: 站点信息架构与跨页导航

**目标：** 作为访客，我希望在任意主站页面间通过一致导航到达首页、游戏、排行榜与设定页，以便快速理解站点结构并开始游戏。

#### 验收标准

1. When 用户从 `index.html` 点击主导航中的「Play / 游戏」类入口， the NEON-SNAKE Web 站点 shall 导航至 `game.html` 或产品文档中明确定义的**唯一主游戏入口**（当前默认为 `game.html`）。
2. When 用户从 `index.html` 点击「排行榜」入口， the NEON-SNAKE Web 站点 shall 导航至 `rankings.html`。
3. When 用户从 `index.html` 点击「关于 / 设定」入口， the NEON-SNAKE Web 站点 shall 导航至 `lore.html`。
4. While 用户位于 `lore.html` 或 `rankings.html`， the NEON-SNAKE Web 站点 shall 在页眉或等价区域提供返回 `index.html` 的链路与各主栏目链接，且相对路径在 GitHub Pages 子路径部署下仍有效。
5. The NEON-SNAKE Web 站点 shall 在 `spec.json` 或项目 README 中记录 `cyber.html`、`cyber-full.html` 与主站的关系（独立演示页 / 第二入口 / 待合并），避免用户困惑。

---

### Requirement 2: 核心贪吃蛇玩法（Canvas）

**目标：** 作为玩家，我希望用键盘控制蛇移动、吃食物变长并计分，并在撞墙或撞到自己时结束本局，以便获得可重复的街机式体验。

#### 验收标准

1. When 用户在本局未开始时触发「开始游戏」交互（按钮或文档约定的按键）， the 游戏画布模块 shall 初始化蛇身、方向、得分（及等级若启用）、食物位置，并开始游戏循环。
2. When 游戏进行中且用户按下 WASD 或方向键中与当前移动轴**不冲突**的有效输入， the 游戏画布模块 shall 在后续 tick 更新移动方向，且 shall **禁止**在同一轴上立即反向（与现有实现一致）。
3. When 蛇头进入与食物相同的网格单元， the 游戏画布模块 shall 增加得分、延长蛇身，并重新生成不落在蛇身上的食物。
4. If 蛇头超出场地边界且「穿墙」未开启， then the 游戏画布模块 shall 结束本局并展示游戏结束状态。
5. If 蛇头与自身身体发生碰撞， then the 游戏画布模块 shall 结束本局并展示游戏结束状态。
6. While 本局已结束， the 游戏画布模块 shall 允许用户通过明确交互重新开始，并重置本局状态。
7. The 游戏画布模块 shall 以稳定帧间隔或定时 tick 驱动逻辑与绘制，且在桌面主流浏览器（Chromium / Safari / Firefox 最新两个大版本）中可玩、无控制台致命错误。
8. The `game.html`、`cyber.html` 与 `cyber-full.html` 中的游戏画布模块 shall 共享**同一套**每食物得分、等级提升条件与等级对移动速度的影响规则；不得以页面为单位维护不同的计分或升级逻辑。实现须通过共享脚本（或构建期的单源模块）保证一致；`cyber.html` 的速度滑杆等控件仅允许在统一规则下调整 tick 间隔等有界参数，不得引入独立于其他页的分数—等级曲线。

---

### Requirement 3: 赛博终端增强版（`cyber.html`）行为

**目标：** 作为偏好沉浸式 UI 的玩家，我希望在增强终端中调整难度、穿墙、暂停与皮肤，以便在同一世界观下获得比精简版更丰富的控制。

#### 验收标准

1. Where `cyber.html` 提供速度滑杆， the 赛博终端模块 shall 将速度变化反映到游戏循环间隔或等价机制，且保持在可玩范围内（有上下限）。
2. Where 用户切换「边界碰撞」开关， the 赛博终端模块 shall 在开启时使用撞墙判定结束，在关闭时使用穿墙环绕（与现有逻辑一致）。
3. When 用户在游戏进行中按下空格且实现支持暂停， the 赛博终端模块 shall 暂停或恢复游戏循环。
4. When 用户选择某一皮肤按钮， the 赛博终端模块 shall 更新蛇身绘制颜色，并给出可见选中反馈（如边框高亮）。
5. If 用户打开设置或帮助弹窗， then the 赛博终端模块 shall 可通过同一交互关闭弹窗，且不影响未开始时的入口状态。

---

### Requirement 4: 单页完整体验（`cyber-full.html`）

**目标：** 作为希望一页看完营销、游戏与数据的访客，我希望在同一页内滚动访问各区块并游玩贪吃蛇，以便演示或分享单一 URL。

#### 验收标准

1. When 用户通过页内锚点（如 `#terminal`）导航， the 单页模块 shall 将视口滚动到对应区块。
2. When 用户进入游戏区块并满足开始条件， the 单页模块 shall 提供与 Requirement 2 一致的贪吃蛇核心规则（**含 2.8 所指计分与升级与 `game.html` 相同**、碰撞、重启），且与 `localStorage` 高分键策略在文档中说明一致。
3. Where 页面包含 ECharts 图表， the 单页模块 shall 在窗口尺寸变化时调用图表 `resize`，避免布局错位。
4. The 单页模块 shall 在首屏或页脚提供与主站或游戏入口的互链策略（可选），并在需求评审中确认是否必须。

---

### Requirement 5: 排行榜与数据叙事（`rankings.html`）

**目标：** 作为访客，我希望看到与「全球排行」叙事一致的列表与趋势图，以便理解产品定位（即使数据为演示性质）。

#### 验收标准

1. The 排行榜页 shall 展示静态或 mock 的 Top N 列表，并在 UI 或文档中标明数据性质（演示 / 非实时），避免误导为已接后端。
2. When 页面加载完成， the 排行榜页 shall 初始化折线图与饼图（ECharts），且数据与赛博主题配色可读。
3. When 浏览器窗口尺寸变化， the 排行榜页 shall 对图表执行 `resize`。
4. If ECharts 脚本加载失败， then the 排行榜页 shall 降级为无图或错误提示（推荐目标，可在设计阶段定具体策略）。

---

### Requirement 6: 世界观与设定呈现（`lore.html`）

**目标：** 作为对设定感兴趣的用户，我希望阅读连贯的 Lore、技术向条目与 FAQ，以便理解「概念游戏」的叙事边界。

#### 验收标准

1. The 设定页 shall 包含可折叠或可浏览的 FAQ 或等价结构，且文案与首页、游戏页术语风格一致。
2. The 设定页 shall 明确区分**虚构设定**与**真实技术栈说明**（若提供），避免将玩笑规格（如夸大延迟、加密算法名称）表述为工程事实而不加标注。

---

### Requirement 7: 本地持久化与多页高分一致

**目标：** 作为回头玩家，我希望最高分在支持的页面间一致（若产品选择共享），以便有长期目标感。

#### 验收标准

1. Where 多个游戏入口使用同一 `localStorage` 键名（当前为 `neonSnakeHighScore`）， the 客户端存储模块 shall 以相同格式读写（建议整数分数字符串），避免一页写入另一页无法解析。
2. When 本局得分超过已存最高分， the 游戏画布模块 shall 更新存储与界面展示。
3. If 浏览器禁用存储或存储抛出异常， then the 游戏画布模块 shall 仍可完成单局游戏，高分仅会话内有效或静默失败（行为在设计中选定并在验收中可测）。

---

### Requirement 8: 工程交付与 GitHub Pages 部署

**目标：** 作为维护者，我希望仓库可被克隆后本地打开或通过 CI 发布静态站点，以便持续迭代与演示。

#### 验收标准

1. The 工程 shall 通过 GitHub Actions 或文档说明的方式发布到 GitHub Pages，且默认入口为 `index.html`。
2. The 工程 shall 包含 `.nojekyll`（或等价说明）以避免 Jekyll 处理破坏静态资源（若适用）。
3. When 向默认分支推送变更， the CI shall 成功完成部署任务（在启用 Actions 部署的前提下）。
4. The 仓库 shall 提供 README，说明本地预览方式、目录结构概要、以及主游戏入口 URL 路径。

---

### Requirement 9: 非功能需求（基础）

**目标：** 作为访客与维护者，我希望站点具备基本 SEO、元信息与可维护的前端依赖策略。

#### 验收标准

1. The 各 HTML 页 shall 设置 `lang`（如 `zh-CN`）、`viewport` 与描述站点或页面的 `meta description`（可与现状对齐并逐步统一）。
2. The 站点 shall 避免依赖已失效或不可信的第三方脚本源；对外部 CDN 的选型须在变更时记录于 README 或 steering。
3. Where 使用 Tailwind Play CDN， the 文档 shall 说明其为开发/轻量部署友好方案，若未来替换为构建产物须在独立任务中跟踪。

---

## 超出当前规格范围（供后续特性）

- 真实用户账号、服务端排行榜与防作弊。
- 多语言完整 i18n 资源文件与切换。
- PWA、离线缓存与安装到桌面。
- 单元测试 / E2E 测试流水线（可作为独立 spec 追加）。

---

## 需求追溯说明

| 需求编号 | 主要涉及现有文件 |
|---------|------------------|
| 1 | `index.html`, `lore.html`, `rankings.html`, `game.html` |
| 2 | `game.html`, `cyber.html`, `cyber-full.html`（2.8 强制三页同一计分/升级源） |
| 3 | `cyber.html` |
| 4 | `cyber-full.html` |
| 5 | `rankings.html` |
| 6 | `lore.html` |
| 7 | `game.html`, `cyber.html`, `cyber-full.html` |
| 8 | `.github/workflows/pages.yml`, `README`（待补）, 根目录静态文件 |
| 9 | 全部 HTML |
