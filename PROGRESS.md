# 进度（对话 11）
- [x] 十项内容、抽卡台、单测 25/25、本地 UI 28/28、5 轮去 AI 味、图片（已生成，不重做）
- [x] 建仓 + 首次整批推送 main e776d16，gh-pages 由 main 建分支（16:29 上海时间）
- [x] curl HEAD 16/16 200；线上 UI 28/28（16:32）
- [x] verify.md、deploy.json 更新并重建（16:33）
- [ ] 第二次整批推送（含线上验证）到 main 与 gh-pages —— 16:33 一次尝试被中断，需先核对分支是否已更新
- [ ] 推送后再 curl HEAD
- [x] 第二次推送 main：main 988383b389c2337d567380e9d3c1c28e59bc5557（16:35）
- [x] 第二次推送 gh-pages 255f5814dd374eca9f2ce83be48cc6f869bf6a36（16:36）
- [x] 推送后 curl HEAD 复查完成（16:37），见回报

## v2 重构（Keynote 风格）
- [x] 调研：appleslides.com、全球话题卡产品（WNRS / TableTopics / {THE AND} / Where Should We Begin）、GitHub 相关项目与设计规范（Apple DESIGN.md、shadcn、Motion、Radix、Primer）
- [x] 重写首页：纯黑舞台 + bento 幻灯片 + 真实卡片可视化；新增五类图鉴、A4 预览、全球参照、档案入口
- [x] 交互与动效：仅 transform/opacity、340ms 换卡、IntersectionObserver 揭示、reduced-motion 分层降级、focus-visible、aria-live
- [x] 初版报告迁移 `archive.html`（浅色阅读页），新增 `DESIGN.md`
- [x] 测试：引擎 25/25、交互 42/42（本地）、打印 PDF 12 页、390px 无横向滚动
- [x] 推送 main + gh-pages d97fb00（2026-12-17），Pages built，标题更新为「今晚聊什么 — 100 张原创社交话题卡」
- [x] 线上复核：交互测试 42/42（tests/ui_result_live.json）、15 项资源 curl HEAD 全部 200；verify.md 定稿提交紧随本次部署
