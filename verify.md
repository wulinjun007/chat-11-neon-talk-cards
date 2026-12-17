更新于 2026-12-17（v2 重构后）。本节只放验证结果，命令都可复制重跑。

| 项 | 结果 | 命令 / 证据 |
|---|---|---|
| 引擎单测 | 25 / 25 通过 | `node tests/session.test.cjs` → `tests/unit_result.json` |
| 交互测试（本地） | 42 / 42 通过 | `NODE_PATH=$(npm root -g) node tests/ui.cjs http://127.0.0.1:PORT/` → `tests/ui_result.json` |
| 交互测试（线上） | 42 / 42 通过 | `NODE_PATH=$(npm root -g) node tests/ui.cjs https://wulinjun007.github.io/chat-11-neon-talk-cards/` → `tests/ui_result_live.json` |
| 打印输出 | 12 页 A4 | 点击「打印全部 100 张」后 `page.pdf()`，共 12 页（3×3 每页 9 张） |
| 减少动态效果 | 0 个隐藏元素 | `prefers-reduced-motion: reduce` 下所有 `[data-reveal]` 计算透明度为 1 |
| 移动端 390px | 无横向滚动 | `document.documentElement.scrollWidth === 390`，无脚本错误 |
| 控制台错误 | 0 | 交互测试监听 `pageerror` 与 `console.error` |
| 档案页 | HTTP 200，10 个章节锚点 | `archive.html` 的 `h2#p01–#p10` 均可跳转 |
| 部署 | v2 首次部署 `d97fb00`（随后仅更新文档，以仓库最新提交为准） | `main` 与 `gh-pages` 指向同一提交（Pages 从 `gh-pages` 提供，含 `.nojekyll`），Pages 状态 `built` |

### curl HEAD

```
# 2026-12-17 部署后复查
200 https://wulinjun007.github.io/chat-11-neon-talk-cards/
200 https://wulinjun007.github.io/chat-11-neon-talk-cards/index.html
200 https://wulinjun007.github.io/chat-11-neon-talk-cards/styles.css
200 https://wulinjun007.github.io/chat-11-neon-talk-cards/app.js
200 https://wulinjun007.github.io/chat-11-neon-talk-cards/archive.html
200 https://wulinjun007.github.io/chat-11-neon-talk-cards/archive.css
200 https://wulinjun007.github.io/chat-11-neon-talk-cards/data/cards.js
200 https://wulinjun007.github.io/chat-11-neon-talk-cards/lib/session.js
200 https://wulinjun007.github.io/chat-11-neon-talk-cards/media/branches.svg
200 https://wulinjun007.github.io/chat-11-neon-talk-cards/DESIGN.md
200 https://wulinjun007.github.io/chat-11-neon-talk-cards/README.md
200 https://wulinjun007.github.io/chat-11-neon-talk-cards/report.md
200 https://wulinjun007.github.io/chat-11-neon-talk-cards/verify.md
200 https://wulinjun007.github.io/chat-11-neon-talk-cards/LICENSE
200 https://wulinjun007.github.io/chat-11-neon-talk-cards/iterations/ROUND_LOG.md
```

### 说明

- v2 重构只改界面与包装：卡片数据（100 张）、编排引擎 `lib/session.js`、打印数据结构（`.pc`）与 `window.__talk` 测试接口保持兼容。
- 删除了 v1 的两张 AI 生成插图与 14 张仓库评分 SVG；页面不再引用任何 AI 生成图片。
- 初版十项设计报告与试跑记录仍在 `archive.html`、`report.md`、`trials/`、`iterations/` 中；其中提到的旧截图与旧插图为历史记录。
- 测试环境：本机 Playwright Chromium（headless）；交互测试含 3 个打印触发、搜索、跳过补位、计时状态、减少动态与 390px 视口检查。
