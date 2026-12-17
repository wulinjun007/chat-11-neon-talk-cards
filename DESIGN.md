# 今晚聊什么 · DESIGN.md

> 视觉与交互规范（v2，2026-12-17）。把这一页当成一副「深夜发布会幻灯片」：产品（卡片）在台上，界面退到黑暗里。
> 参考来源：`VoltAgent/awesome-design-md` 收录的 Apple DESIGN.md（配色、字体、圆角、留白）、Radix Primitives（焦点与键盘可达）、Motion（缓动与 reduced-motion 分层）、shadcn/ui（组件状态默认值）、GitHub Primer（发丝线与表单状态）。所有参考均为设计原则层，不复制代码。

## 1. 概念

- **一句话**：Apple Keynote 式的深色舞台 + bento 幻灯片网格，用来展示一副真实的话题卡。
- **内容方向**：夜晚、围坐、面对面聊天。所以是纯黑舞台、暖白文字、五种语义色（像 keynote 里的图标色），不是霓虹酒馆，也不是 SaaS 落地页。
- **视觉主角**：卡片本身。首屏展示一张真实问题卡、100 张卡统计、计时环、一局 45 分钟的节奏条——全部用 HTML / CSS / SVG 现场绘制，不用 AI 插图，不需要图片资源。

## 2. 色彩

| Token | 值 | 用途 |
|---|---|---|
| `--bg` | `#000000` | 舞台底色 |
| `--tile` / `--tile-2` / `--tile-3` | `#131315` / `#1b1b1e` / `#2a2a2e` | 卡片、面板、分段控件选中态 |
| `--fg` | `#f5f5f7` | 主文字（off-white，不用纯白正文） |
| `--dim` / `--muted` | `#a1a1a6` / `#86868b` | 次级文字 / 说明文字（黑底对比度 ≥ 5:1） |
| `--line` / `--line-strong` | `rgba(255,255,255,.10)` / `.20` | 发丝线、输入框边框 |
| `--blue` | `#2997ff` | 暗底链接与强调色（Apple Action Blue 暗色对应） |
| `--blue-btn` | `#0071e3` | 主按钮底色（白字对比度 4.5:1） |
| `--c-ice` | `#0a84ff` | 陌生人破冰 |
| `--c-old` | `#ff9f0a` | 老朋友回忆 |
| `--c-hobby` | `#30d158` | 兴趣探索 |
| `--c-create` | `#ff375f` | 共同创作 |
| `--c-team` | `#bf5af2` | 团队合作 |
| `--d-1` / `--d-2` / `--d-3` | `#30d158` / `#ffd60a` / `#ff453a` | 深度 轻 / 中 / 深；也是计时 正常 / 到点 / 超时 的状态色 |

规则：
- 五个分类色**只做语义编码**：色点、图标、卡片顶部发丝线。不做装饰渐变。
- 深度用「3 个点 + 颜色 + 文字」三重编码，色弱也能分辨。
- 禁止：紫色渐变、渐变文字、霓虹发光边框、大面积玻璃拟态、`backdrop-filter` 堆叠（仅导航栏使用一次）。

## 3. 字体与排版

- 字体栈：`-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "PingFang SC", "Hiragino Sans GB", "Noto Sans SC", "Microsoft YaHei", system-ui, sans-serif`；编号用 `ui-monospace, "SF Mono", Menlo`。
- 正文：17px / 1.47；小字 12–13px；说明文字不小于 11px。
- 首屏标题：`clamp(3.1rem, 8.4vw, 6.75rem)`，字重 700，字距 -0.03em；中文短语用 `white-space: nowrap` 避免在词中间断行。
- 区块标题：`clamp(2.1rem, 4.4vw, 3.5rem)`，行高 1.08，字距 -0.025em。
- 数字：`font-variant-numeric: tabular-nums`，大数字字距收紧到 -0.05em。
- 不使用 Inter 作为默认字体，也不使用大写等宽「眉题」做装饰。

## 4. 间距、圆角、布局

- 容器 `max-width: 1200px`，左右留白 24px（手机 18px）。
- 区块纵向节奏：桌面 104px，平板 80px，首屏底部 96px。
- 圆角：按钮 999px（胶囊）；卡片 20–28px；输入框 10–12px；小标签 999px。同一层级只用一种圆角。
- 网格：首屏 12 列舞台；bento 12 列（7/5、6/6 组合）；抽卡台 352px 设置栏 + 自适应舞台；五类图鉴 6 列（3+3 / 2+2+2）。
- 分隔优先用 1px 发丝线和留白，不用重边框，不做卡片套卡片。
- 移动端断点：1080 / 900 / 680 / 400px。

## 5. 组件状态

- 按钮：`.btn-primary`（蓝底白字）、`.btn-secondary`（半透明白）、`.btn-quiet`（透明底蓝字）；hover 只改背景色，按下 `scale(.97)`，disabled 透明度 0.35。
- 分类选择：隐藏原生 checkbox，保留焦点环；选中时图标底色变分类色、右侧出现对勾。
- 分段控件（深度）：iOS 风格灰底滑块，选中项背景 `#3a3a3e`。
- 当前卡：顶部 2px 分类色发丝线；`over` 边框与时钟变黄，`late` 变红；进度条用 `transform: scaleX()`。
- 所有交互控件有 `:focus-visible` 2px 蓝色焦点环，偏移 2px。

## 6. 动效

| Token | 值 | 说明 |
|---|---|---|
| `--ease-out` | `cubic-bezier(.16, 1, .3, 1)` | 进入、揭示、卡片切换 |
| `--ease-standard` | `cubic-bezier(.4, 0, .2, 1)` | 颜色、背景、按下反馈 |
| `--t-fast` / `--t-med` / `--t-slow` | 140ms / 260ms / 700ms | 反馈 / 状态 / 揭示 |

- 只动 `transform` 与 `opacity`（进度条也用 `scaleX`），不动 `width / height / top / left`。
- 揭示动画：`IntersectionObserver` 加 `.in`，16px 上移 + 淡入，按 `--stagger` 错开 90ms；只播一次。
- 换卡：`cardIn` 340ms（8–10px 上移 + 淡入）；不循环、不弹跳、不抢注意力。
- 计时到点只变色、不出声、不打断。
- `prefers-reduced-motion: reduce`：滚动改自动，揭示直接显示，所有动画/过渡时长降到 0.001ms；JS 同时跳过换卡动画。

## 7. 可达性

- 语义地标：`header / nav / main / section / footer`，跳转链接「跳到主要内容」。
- 动态区域：`#summary`、`#now`、`#sizeZh`、`#findN`、`#toast` 使用 `aria-live`；错误 `role="alert"`。
- 键盘：← → 翻卡，空格开始/暂停计时；所有控件可 Tab 到达。
- 进度条 `role="progressbar"` 并同步 `aria-valuenow`。
- 装饰性舞台用 `aria-hidden` 或 `role="group"` + 文字说明，不把关键信息只放在颜色里。
- 页面无外部图片与第三方脚本，离线可用；打印样式单独定义。

## 8. 禁止清单（去 AI 味）

- 不用紫色/靛蓝渐变、渐变标题、光晕粒子、霓虹外发光。
- 不用 AI 生成插图；不用 emoji 当图标；图标一律 24px 细线 SVG。
- 不做「卡片套卡片」、不做每张卡都挂一排胶囊徽章、不做假浏览器窗口圆点。
- 不把长报告堆在首页；档案折到 `archive.html`，首页只留可扫读的 bento 与真实交互。
- 文案写具体数字和动作（「7 张卡，约 44.5 分钟」「跳过：同类、不更深」），不写空泛口号。

## 9. 验证

```bash
node tests/session.test.cjs                              # 引擎单测 25/25
NODE_PATH=$(npm root -g) node tests/ui.cjs <url>         # 交互测试 42/42
# 打印验证：点击 #printAll 后 page.pdf() → 12 页 A4
```
