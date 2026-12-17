# 今晚聊什么 · 原创社交话题卡

在线：https://wulinjun007.github.io/chat-11-neon-talk-cards/

一副卡，让冷场的前十分钟过去。100 张原创社交话题卡（五类各 20 张），按人数、时长、深度上限排好一局卡单和主持稿；可计时、可跳过补位、可打印。

## 页面

- `/`（index.html）：Apple Keynote 风格的产品页 + 抽卡台
  - 首屏：真实问题卡、100 张统计、计时环、一局 45 分钟节奏条
  - 一眼看懂：6 个 bento 模块（五类分布、三级深度、节奏、跳过补位、四档人数、计时变色）
  - 抽卡台：分类 / 人数 / 时长 / 深度设置，当前卡计时，卡单，主持稿，100 张搜索
  - 五类图鉴、A4 打印预览（3×3）、全球参照（话题卡产品 + GitHub 项目 + 设计规范）、设计档案入口、验证数据
- `archive.html`：初版十项设计报告全文（需求重写、仓库核验、第一性原理、100 张卡全表、风险、验证），浅色阅读样式
- `report.md` / `verify.md` / `DESIGN.md`：文字报告、验证记录、视觉与动效规范

## 数据与机制

- 卡片数据：`data/cards.js`（CC BY 4.0，原创，100 张，五类各 20 张）
- 编排引擎：`lib/session.js`（MIT）——按人数档、时间预算、深度上限选卡，首尾轻卡，跳过时补同类、不更深、不重复
- 抽卡台：`app.js`（无依赖、无网络请求，纯前端）
- 样式：`styles.css`（视觉 token 与动效规范见 `DESIGN.md`）、`archive.css`
- 页面无 AI 生成插图、无外部图片、无第三方字体/脚本；所有图形由 HTML / CSS / SVG 绘制

## 本地运行与测试

```bash
python3 -m http.server 8080
# 引擎单测
node tests/session.test.cjs
# 交互测试（需本机安装 playwright 与 chromium）
NODE_PATH=$(npm root -g) node tests/ui.cjs http://127.0.0.1:8080/
# 线上交互测试
NODE_PATH=$(npm root -g) node tests/ui.cjs https://wulinjun007.github.io/chat-11-neon-talk-cards/
```

打印：抽卡台里「打印全部 100 张」→ 浏览器打印（A4，3×3 共 9 张/页，100 张 = 12 页）；「打印本局」只打印当前卡单。

## 部署

GitHub Pages 从 `gh-pages` 分支根目录提供（含 `.nojekyll`），`main` 与 `gh-pages` 保持同一提交。

## 许可与来源

- 卡片文字：原创，CC BY 4.0（署名即可使用）
- 代码：MIT
- 时长建议（单张 2–6 分钟、一轮 40–70 分钟）来源：用户 Grok 对话，未独立核验，作为建议值沿用；价格、阈值标「建议值」，判断标「推断」
- 初版完整设计报告：`report.md` 与 `archive.html`（原文保留；v2 只改界面与包装，卡片数据与编排引擎未变）
