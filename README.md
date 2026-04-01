# NEON-SNAKE 2026

赛博霓虹主题的静态网页「概念贪吃蛇」：多页门户 + Canvas 游戏，无后端。游戏逻辑单源在 `assets/js/snake-core.js`，三处终端共用同一套计分与升级规则。

## 主入口与页面地图

| 文件 | 说明 |
|------|------|
| [index.html](index.html) | 门户首页 |
| [game.html](game.html) | **主游戏入口**（精简终端） |
| [lore.html](lore.html) | 世界观 / FAQ / 设定 |
| [rankings.html](rankings.html) | 排行榜与图表（**演示数据**，非实时 API） |
| [cyber.html](cyber.html) | 赛博增强终端（穿墙、暂停、速度滑杆、皮肤；规则与 `game.html` 同源） |
| [cyber-full.html](cyber-full.html) | 单页聚合（营销区 + 游戏 + ECharts + 时间线 + FAQ） |

所有站内链接均为**相对路径**，适用于 GitHub Pages 项目站：`https://<用户>.github.io/<仓库名>/`。

### `cyber*` 与主站关系

- **cyber.html**：独立「赛博终端」体验，可从首页页脚进入；顶栏含返回门户链接。
- **cyber-full.html**：单 URL 演示/分享用聚合页；导航内提供 `PORTAL` / `GAME` 链回主站与精简终端。

## 本地预览

1. **直接打开**：用浏览器打开 `index.html`（需联网以加载 CDN）。
2. **本地静态服务**（推荐）：`npx --yes serve .` 后在提示的 `http://localhost:3000` 访问根路径。

## 外部依赖（CDN URL）

页面中实际引用（变更时请同步更新本文）：

- Tailwind CSS Play：`https://cdn.tailwindcss.com`
- Iconify：`https://code.iconify.design/iconify-icon/2.1.0/iconify-icon.min.js`
- ECharts（`rankings.html`、`cyber-full.html`）：`https://cdn.jsdelivr.net/npm/echarts@5.5.1/dist/echarts.min.js`
- Google Fonts：各页 `<link>` 中的 `fonts.googleapis.com` / `fonts.gstatic.com`

## 本地数据说明

- 最高分键名：`neonSnakeHighScore`（`localStorage`，三游戏页共享）。
- 排行榜列表与图表为 **Mock**，无服务端同步。

## 部署到 GitHub Pages

1. 将本仓库推送到 GitHub。
2. **Settings → Pages → Build and deployment**：Source 选 **GitHub Actions**。
3. 使用仓库内 [`.github/workflows/pages.yml`](.github/workflows/pages.yml)：向 `main` 或 `master` 推送后自动发布站点根目录。
4. 仓库根目录含 [`.nojekyll`](.nojekyll)，避免 Jekyll 误处理。

## 规格与实现

Kiro 规格目录：[`.kiro/specs/neon-snake-concept-game/`](.kiro/specs/neon-snake-concept-game/)（需求、设计、任务）。
