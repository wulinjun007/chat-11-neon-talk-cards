更新于 2026-12-17 16:38 上海时间。本节只放验证结果，命令都可复制重跑。

| 项 | 结果 | 命令 / 证据 |
|---|---|---|
| 引擎单测 | 25 / 25 通过 | node tests/*.test.cjs → tests/unit_result.json |
| 交互测试（本地） | 28 / 28 通过 | node tests/ui.cjs http://localhost:PORT/ → tests/ui_result.json |
| 交互测试（线上） | 28 / 28 通过 | node tests/ui.cjs https://wulinjun007.github.io/chat-11-neon-talk-cards/ |
| 试跑 t1（pagedjs 0.4.3） | 实测通过 | trials/t1_result.json |
| 试跑 t2（pdf-lib + @pdf-lib/fontkit） | 实测通过 | trials/t2_result.json |
| 试跑 t3（cards.py） | 实测受限 | trials/t3_result.json |
| 试跑 t4（jsPDF 4.2.1） | 实测受限 | trials/t4_result.json |
| 部署 | main 988383b · gh-pages 255f581（Pages 只从 gh-pages 提供，含 .nojekyll）。这是本次更新前的最终提交；更新本行会产生新提交，以仓库最新提交为准 | GitHub 连接器 pushFiles（整批一次提交，未逐文件上传） |

### curl HEAD

```
# curl -sI，2026-12-17 16:32 上海时间
200 https://wulinjun007.github.io/chat-11-neon-talk-cards/
200 https://wulinjun007.github.io/chat-11-neon-talk-cards/.nojekyll
200 https://wulinjun007.github.io/chat-11-neon-talk-cards/index.html
200 https://wulinjun007.github.io/chat-11-neon-talk-cards/app.js
200 https://wulinjun007.github.io/chat-11-neon-talk-cards/styles.css
200 https://wulinjun007.github.io/chat-11-neon-talk-cards/report.md
200 https://wulinjun007.github.io/chat-11-neon-talk-cards/README.md
200 https://wulinjun007.github.io/chat-11-neon-talk-cards/LICENSE
200 https://wulinjun007.github.io/chat-11-neon-talk-cards/iterations/ROUND_LOG.md
200 https://wulinjun007.github.io/chat-11-neon-talk-cards/media/branches.svg
200 https://wulinjun007.github.io/chat-11-neon-talk-cards/media/hero-ai.svg
200 https://wulinjun007.github.io/chat-11-neon-talk-cards/media/sketch-ai.svg
200 https://wulinjun007.github.io/chat-11-neon-talk-cards/media/repos/01.svg
200 https://wulinjun007.github.io/chat-11-neon-talk-cards/samples/verified-repos.json
200 https://wulinjun007.github.io/chat-11-neon-talk-cards/lib/session.js
200 https://wulinjun007.github.io/chat-11-neon-talk-cards/data/cards.js
```

### 说明

- 插图为二进制 JPEG，连接器只能推送文本，所以把压缩后的图以 data URI 包进 media/hero-ai.svg、media/sketch-ai.svg（仍是同一张 AI 生成图）；原图与截图保留在本地 /workspace/chat-sites/11-neon-talk-cards/，没有上传。
- GitHub 读取（仓库核验）走连接器，无法直接套 shell 的 flock，改为同一单元内串行、每次间隔 ≥1.1 秒；推送期间由后台进程持有 /tmp/sidebiz-github.lock 与 /tmp/sidebiz-push.lock，浏览器测试套 /tmp/sidebiz-browser.lock。
- trials/node_modules 未推送；重跑请先 npm i。
