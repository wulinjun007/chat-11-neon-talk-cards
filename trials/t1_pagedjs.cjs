// Paged.js：把 100 张卡排成 A4 打印页（3×3），在无头 Chromium 中分页
const fs = require('fs'); const path = require('path');
const { chromium } = require('/workspace/chat-sites/_w0506/node_modules/playwright');
const { CATS, CARDS } = require('../data/cards.js');
const esc = s => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
const html = '<!doctype html><html><head><meta charset="utf-8"><style>@page{size:A4;margin:12mm}body{font-family:"Noto Sans CJK SC",sans-serif;margin:0}.sheet{display:grid;grid-template-columns:repeat(3,60mm);grid-auto-rows:84mm;gap:2mm;break-after:page}.c{border:1px dashed #333;padding:4mm;box-sizing:border-box;display:flex;flex-direction:column;break-inside:avoid}.c b{font-size:13pt;margin:3mm 0;line-break:strict}.c i{font-style:normal;font-size:8.5pt;color:#555;margin-top:auto}small{font-size:7pt}</style>' +
  '<script>window.PagedConfig={auto:true,after:()=>{window.__done=true}}</' + 'script><script src="node_modules/pagedjs/dist/paged.polyfill.js"></' + 'script></head><body>' +
  Array.from({ length: Math.ceil(CARDS.length / 9) }, (_, p) => '<section class="sheet">' + CARDS.slice(p * 9, p * 9 + 9).map(c => '<div class="c"><small>' + String(c.no).padStart(3, '0') + ' · ' + CATS[c.cat].zh + '</small><b>' + esc(c.t) + '</b><i>' + esc(c.h) + '<br>' + c.m + ' 分钟</i></div>').join('') + '</section>').join('') + '</body></html>';
fs.mkdirSync(path.join(__dirname, 'out'), { recursive: true });
const file = path.join(__dirname, 't1_print.html'); fs.writeFileSync(file, html);
(async () => {
  const b = await chromium.launch({ executablePath: process.env.HOME + '/.cache/ms-playwright/chromium_headless_shell-1259/chrome-headless-shell-linux64/chrome-headless-shell' });
  const p = await b.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e)));
  const t0 = Date.now(); await p.goto('file://' + file); await p.waitForFunction(() => window.__done === true, null, { timeout: 60000 });
  const pages = await p.$$eval('.pagedjs_page', x => x.length);
  const cards = await p.$$eval('.pagedjs_page .c', x => x.length);
  await p.pdf({ path: path.join(__dirname, 'out/pagedjs-a4.pdf'), preferCSSPageSize: true });
  const res = { tool: 'pagedjs 0.4.3', pages, cards, ms: Date.now() - t0, errs, pass: pages === 12 && cards === 100 && errs.length === 0 };
  fs.writeFileSync(path.join(__dirname, 't1_result.json'), JSON.stringify(res, null, 1)); console.log(JSON.stringify(res)); await b.close();
})();
