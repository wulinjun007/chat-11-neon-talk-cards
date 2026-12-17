import { PDFDocument, rgb } from 'pdf-lib';
import fontkit from '@pdf-lib/fontkit';
import fs from 'node:fs'; import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module'; const require = createRequire(import.meta.url);
const { CATS, CARDS } = require('../data/cards.js');
const text = CARDS.map(c => c.t + c.h + CATS[c.cat].zh).join('') + '0123456789分钟第张 ·/';
fs.mkdirSync('out', { recursive: true }); fs.writeFileSync('out/chars.txt', text);
// 从系统 Noto Sans CJK（TTC）取简体中文字面并子集化
execFileSync('/workspace/chat-sites/_w1112/venv/bin/python', ['-c', "from fontTools.ttLib import TTCollection;from fontTools import subset;c=TTCollection('/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc');f=[x for x in c.fonts if x['name'].getDebugName(6)=='NotoSansCJKsc-Regular'][0];f.save('out/sc.otf');s=subset.Subsetter();s.populate(text=open('out/chars.txt').read());s.subset(f);f.save('out/sc-sub.otf')"]);
const t0 = performance.now();
const doc = await PDFDocument.create(); doc.registerFontkit(fontkit);
const font = await doc.embedFont(fs.readFileSync('out/sc-sub.otf'), { subset: false });
const W = 595, H = 842, cw = 180, ch = 250, mx = 27, my = 46; let page;
// 按字数折行，并做避头标点：行首不能是 ，。？！、；：”）
const wrap = (s, n) => { const out = []; let i = 0; while (i < s.length) { let j = Math.min(i + n, s.length); while (j < s.length && '，。？！、；：”）'.includes(s[j])) j++; out.push(s.slice(i, j)); i = j; } return out; };
CARDS.forEach((c, i) => { if (i % 9 === 0) page = doc.addPage([W, H]); const k = i % 9, x = mx + (k % 3) * (cw + 4), y = H - my - (Math.floor(k / 3) + 1) * (ch + 4);
  page.drawRectangle({ x, y, width: cw, height: ch, borderColor: rgb(.2,.2,.2), borderWidth: .6, borderDashArray: [3, 3] });
  page.drawText(String(c.no).padStart(3, '0') + ' · ' + CATS[c.cat].zh, { x: x + 10, y: y + ch - 20, size: 8, font });
  wrap(c.t, 11).forEach((l, j) => page.drawText(l, { x: x + 10, y: y + ch - 46 - j * 18, size: 14, font }));
  wrap(c.h, 15).forEach((l, j) => page.drawText(l, { x: x + 10, y: y + 70 - j * 12, size: 9, font, color: rgb(.35,.35,.35) }));
  page.drawText(c.m + ' 分钟', { x: x + 10, y: y + 10, size: 8, font }); });
const bytes = await doc.save(); fs.writeFileSync('out/cards-a4.pdf', bytes);
const ms = Math.round(performance.now() - t0);
const txt = execFileSync('pdftotext', ['-f', '1', '-l', '1', 'out/cards-a4.pdf', '-']).toString();
const orphan = CARDS.some(c => wrap(c.t, 11).concat(wrap(c.h, 15)).some(l => '，。？！、；：”）'.includes(l[0])));
const res = { orphanPunct: orphan, popplerNote: 'pdftotext/pdftoppm 对内嵌 CFF 字体报 Mismatch 警告，但文字可提取、渲染正常', tool: 'pdf-lib + @pdf-lib/fontkit', pages: doc.getPageCount(), kb: Math.round(bytes.length / 1024), ms, firstCardFound: txt.includes(CARDS[0].t.slice(0, 6)), pass: !orphan && doc.getPageCount() === 12 && txt.includes(CARDS[0].t.slice(0, 6)) };
fs.writeFileSync('t2_result.json', JSON.stringify(res, null, 1)); console.log(JSON.stringify(res));
