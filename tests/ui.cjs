// node tests/ui.cjs <url> [out.json]  交互测试（需持 /tmp/sidebiz-browser.lock）
// 本机运行：NODE_PATH=$(npm root -g) node tests/ui.cjs http://127.0.0.1:PORT/
const fs = require('fs'), path = require('path');
let chromium;
try { ({ chromium } = require('playwright')); }
catch (e) {
  const root = require('child_process').execSync('npm root -g').toString().trim();
  ({ chromium } = require(path.join(root, 'playwright')));
}
(async () => {
  const url = process.argv[2], outF = process.argv[3] || path.join(__dirname, 'ui_result.json');
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1440, height: 1000 } });
  const errs = []; const out = []; let pass = 0;
  p.on('pageerror', e => errs.push(String(e)));
  p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  const ok = (c, n) => { out.push((c ? 'PASS ' : 'FAIL ') + n); if (c) pass++; };
  await p.goto(url, { waitUntil: 'load' });
  await p.waitForTimeout(400);
  await p.evaluate(() => { window.print = () => { window.__printed = (window.__printed || 0) + 1; }; });

  ok(/今晚聊什么/.test(await p.title()), '标题包含品牌名');
  ok(await p.locator('#cats input').count() === 5, '5 个话题分类');
  const s0 = await p.evaluate(() => { const s = __talk.session; return { n: s.cards.length, total: s.plan.total, first: s.cards[0].d, last: s.cards[s.cards.length - 1].d }; });
  ok(s0.n > 0 && s0.total <= 45, '默认卡单 ' + s0.n + ' 张，总 ' + s0.total + ' 分钟 ≤ 45');
  ok(s0.first === 1 && s0.last === 1, '首尾都是轻话题');
  ok(await p.locator('#deck li').count() === s0.n, '卡单列表与引擎一致');
  ok(await p.locator('#host li').count() === 6, '主持稿 6 段');

  await p.keyboard.press('ArrowRight');
  const kNext = await p.evaluate(() => __talk.cur);
  await p.keyboard.press('ArrowLeft');
  const kPrev = await p.evaluate(() => __talk.cur);
  ok(kNext === 1 && kPrev === 0, '键盘 ← → 翻卡');

  const before = await p.evaluate(() => { const c = __talk.session.cards[0]; return { no: c.no, cat: c.cat, d: c.d }; });
  await p.click('#skip');
  const after = await p.evaluate(() => { const c = __talk.session.cards[0]; return { no: c.no, cat: c.cat, d: c.d }; });
  ok(after.no !== before.no && after.cat === before.cat && after.d <= before.d, '跳过后补同类、不更深的卡');
  ok(/已换成同类/.test(await p.textContent('#toast')), '跳过后给出提示');
  await p.click('#next'); ok(await p.evaluate(() => __talk.cur) === 1, '下一张');
  await p.click('#prev'); ok(await p.evaluate(() => __talk.cur) === 0, '上一张');

  const lim = await p.evaluate(() => TalkSession.cardMinutes(__talk.session.cards[0], 6) * 60);
  await p.evaluate(l => __talk.setSecs(l), lim);
  ok(await p.locator('#now.over').count() === 1, '到建议时长 → 黄色提示');
  ok(/说完这句/.test(await p.textContent('#toast')), '到时提示不打断');
  await p.evaluate(l => __talk.setSecs(l + 60), lim);
  ok(await p.locator('#now.late').count() === 1, '超 1 分钟 → 红色');
  await p.click('#play'); await p.waitForTimeout(1250);
  ok((await p.textContent('#play')) === '暂停', '计时可开始');
  await p.click('#play');
  ok((await p.textContent('#play')) === '继续计时', '计时可暂停');

  await p.click('#depth label:has-text("深")');
  ok(await p.isVisible('#deepWarn'), '选“深”时出现提醒');
  ok(await p.evaluate(() => __talk.session.cards.length > 0), '深度 3 时卡单仍有效');
  await p.click('#depth label:has-text("轻")');
  ok(await p.evaluate(() => __talk.session.cards.every(c => c.d === 1)), '深度上限“轻”只出轻卡');
  await p.click('#depth label:has-text("中")');
  await p.fill('#people', '20'); await p.dispatchEvent('#people', 'change');
  ok(/16 人以上/.test(await p.textContent('#sizeZh')), '20 人 → 16 人以上档');
  ok(/按桌分组/.test(await p.textContent('#host')), '大场主持稿含分桌玩法');
  await p.fill('#people', '1'); await p.dispatchEvent('#people', 'change');
  ok(await p.isVisible('#err'), '人数 1 报错');
  await p.fill('#people', '6'); await p.dispatchEvent('#people', 'change');
  await p.click('.step-btn[data-step="1"]');
  ok(await p.inputValue('#people') === '7' && /5–8 人档/.test(await p.textContent('#sizeZh')), '人数步进器 +1 → 7 人');
  await p.fill('#people', '6'); await p.dispatchEvent('#people', 'change');

  await p.evaluate(() => { document.querySelectorAll('#cats input').forEach(e => { e.checked = false; }); document.querySelector('#cats input').dispatchEvent(new Event('change', { bubbles: true })); });
  ok(/至少选一类/.test(await p.textContent('#err')) && await p.isDisabled('#skip'), '不选分类 → 提示且按钮禁用');
  await p.locator('#cats input').first().evaluate(e => { e.checked = true; e.dispatchEvent(new Event('change', { bubbles: true })); });
  ok(await p.evaluate(() => __talk.session && __talk.session.cards.length > 0), '重新勾选后卡单恢复');
  await p.evaluate(() => { const all = document.querySelectorAll('#cats input'); all[1].checked = true; all[1].dispatchEvent(new Event('change', { bubbles: true })); });
  const n1 = await p.evaluate(() => __talk.session.cards.map(c => c.no).join());
  await p.click('#reshuffle');
  ok(n1 !== await p.evaluate(() => __talk.session.cards.map(c => c.no).join()), '换一批得到不同卡单');

  await p.click('#printAll');
  ok(await p.locator('#printArea .pc').count() === 100 && await p.evaluate(() => window.__printed) === 1, '打印全部 → 100 张卡');
  await p.click('[data-print="all"]');
  ok(await p.evaluate(() => window.__printed) === 2 && await p.locator('#printArea .pc').count() === 100, '打印区按钮可触发打印');
  await p.click('[data-print="session"]');
  ok(await p.evaluate(() => window.__printed) === 3, '打印区按钮可打印本局');

  await p.click('.browse summary');
  await p.fill('#find', '第一次');
  const fn = await p.locator('#all li').count();
  ok(fn > 0 && fn < 100, '全部卡片可搜索（第一次 ' + fn + ' 张）');
  await p.fill('#find', '火星');
  ok(await p.locator('#all li').count() === 0 && /换个词/.test(await p.textContent('#findN')), '搜不到时有提示');
  await p.fill('#find', '');
  ok(await p.locator('#all li').count() === 100, '清空搜索恢复 100 张');

  ok(await p.locator('.cat-gallery .cat-tile').count() === 5, '五类图鉴 5 个分类');
  ok(await p.locator('.bento .tile').count() === 6, '一眼看懂 6 个模块');
  ok(await p.locator('img').count() === 0 && await p.locator('.ai-tag').count() === 0, '无 AI 生成插图，全部 HTML/CSS/SVG 绘制');
  ok(await p.locator('#verify').count() === 1, '#verify 在页面中');
  const anchorsOk = await p.evaluate(() => [...document.querySelectorAll('.nav-links a')].every(a => document.querySelector(a.getAttribute('href'))));
  ok(anchorsOk, '导航锚点都有对应区块');

  const rm = await b.newPage({ reducedMotion: 'reduce', viewport: { width: 1280, height: 900 } });
  await rm.goto(url, { waitUntil: 'load' });
  await rm.waitForTimeout(250);
  const hidden = await rm.evaluate(() => [...document.querySelectorAll('[data-reveal]')].filter(el => getComputedStyle(el).opacity !== '1').length);
  ok(hidden === 0, '减少动态效果时内容直接可见');
  await rm.close();

  const m = await b.newPage({ viewport: { width: 390, height: 844 } });
  const merrs = []; m.on('pageerror', e => merrs.push(String(e)));
  await m.goto(url, { waitUntil: 'load' });
  await m.waitForTimeout(400);
  ok(await m.evaluate(() => document.documentElement.scrollWidth) <= 390, '手机宽 390 无横向滚动');
  const h1lines = await m.evaluate(() => { const h = document.querySelector('h1'); return { w: h.getBoundingClientRect().width, sw: document.documentElement.scrollWidth, txt: h.textContent }; });
  ok(h1lines.txt.includes('今晚，聊点什么'), '首屏标题文案完整');
  ok(merrs.length === 0, '手机视口无脚本错误');
  await m.close();

  ok(errs.length === 0, '控制台无错误' + (errs.length ? '：' + errs[0] : ''));
  await b.close();
  const res = { url, pass, total: out.length, out };
  fs.writeFileSync(outF, JSON.stringify(res, null, 1));
  console.log(pass + '/' + out.length);
  out.filter(x => x.startsWith('FAIL')).forEach(x => console.log(x));
  process.exit(pass === out.length ? 0 : 1);
})();
