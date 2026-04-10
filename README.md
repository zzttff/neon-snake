# NEON-SNAKE 2026

赛博霓虹主题的网页「概念贪吃蛇」：**主交付物为 Vue 3 + Vite SPA**（Tailwind、vue-router、`@iconify/vue`、ECharts、Canvas 2D）。无后端；排行榜为演示数据。

游戏逻辑**单源**在 [`src/game/snakeCore.ts`](src/game/snakeCore.ts)（与旧版 `assets/js/snake-core.js` 规则等价，迁移后以 TypeScript 模块为准）。

## 开发与构建

```bash
npm install
npm run dev      # 本地开发 http://localhost:5173
npm run build    # 产出 dist/（默认 base=/）
npm run preview  # 预览生产构建
```

### GitHub Pages（项目站子路径）

生产构建若部署在 `https://<用户>.github.io/<仓库名>/`，需设置 **`VITE_BASE`** 为 `/<仓库名>/`（与 `vite.config.ts` 一致）。CI 已在 [`.github/workflows/pages.yml`](.github/workflows/pages.yml) 中注入 `VITE_BASE: /<repository>/`。

本地模拟子路径：

```bash
VITE_BASE=/snake/ npm run build
npm run preview
```

## 路由（站点地图）

| 路径 | 说明 |
|------|------|
| `/` | 门户首页 |
| `/play` | 精简游戏终端（原 `game.html`） |
| `/terminal` | 赛博增强终端（原 `cyber.html`） |
| `/experience` | 单页完整体验（原 `cyber-full.html`） |
| `/rankings` | 排行榜与 ECharts（演示数据） |
| `/lore` | 设定 / FAQ |

未知路径会重定向到 `/`。

## 旧版静态 HTML（归档）

原根目录多页 HTML 已移至 [`legacy-static/`](legacy-static/)，**仅供对照**，其中资源相对路径未再维护；日常开发与发布请使用本 README 上半部分的 Vue 流程。

## 本地数据说明

- 最高分键名：`neonSnakeHighScore`（`localStorage`，各游戏路由共享）。
- 排行榜列表与图表为 **Mock**，无服务端同步。

## 规格与实现

- 概念站玩法与导航基线：[`.kiro/specs/neon-snake-concept-game/`](.kiro/specs/neon-snake-concept-game/)
- Vue 迁移与科幻化 UI：[`.kiro/specs/vue-project-migration/`](.kiro/specs/vue-project-migration/)
