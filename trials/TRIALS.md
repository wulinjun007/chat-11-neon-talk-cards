排名前三是 Paged.js（84）、jsPDF（75）、pdf-lib（74），三个都在本机跑过。另外加试了第 4 名 cards.py（70），因为它是唯一专门“从表格生成卡片”的工具。结果文件在 trials/t*_result.json。

| 试跑 | 仓库 | 做了什么 | 结果 | 状态 |
|---|---|---|---|---|
| t1 | pagedjs/pagedjs 0.4.3 | 用无头 Chromium 把 100 张卡按 3×3 排进 A4 | 12 页，401ms，无报错 | 实测通过 |
| t4 | parallax/jsPDF 4.2.1 | 生成 12 页 A4，并嵌入 Noto CJK 字体写卡名 | 12 页正常；中文没写进 PDF（控制台报 PubSub Error，pdftotext 提取不到中文）。原因推断：jsPDF 自定义字体只支持 TrueType 轮廓，Noto CJK 是 CFF 轮廓 | 实测受限 |
| t2 | Hopding/pdf-lib 1.17.1 + fontkit | 子集化 Noto CJK，逐张绘制 100 张卡，按中文行首禁则换行 | 12 页，202KB，约 115ms；首卡可提取，行首无标点 | 实测通过 |
| t3 | jhauberg/cards.py（已归档） | 由 CSV 和 HTML 模板生成卡片页 | 100 张卡，12 页，中文正常；新版 Python 要装 setuptools<81 | 实测受限 |

复制运行（在 trials/ 目录下）：

~~~bash
npm i pagedjs@0.4.3 pdf-lib@1.17.1 @pdf-lib/fontkit@1.1.1 jspdf playwright
node t1_pagedjs.cjs        # Paged.js → out/pagedjs-a4.pdf
node t2_pdflib.mjs         # pdf-lib → out/cards-a4.pdf（需 fonttools 做字体子集）
node t4_jspdf.mjs          # jsPDF → out/jspdf-a4.pdf（中文受限，见上）
python3 -m venv venv && venv/bin/pip install "setuptools<81" docopt
git clone --depth 1 https://github.com/jhauberg/cards.py ext-cards.py
venv/bin/python t3_cardspy.py
~~~

jsPDF 的受限可以这样解决（未实测）：换一个 TrueType 轮廓的中文字体，用 jsPDF 官方 fontconverter 转成 JS 后再 addFont。