import { jsPDF } from 'jspdf';
import fs from 'node:fs'; import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module'; const require = createRequire(import.meta.url);
const { CARDS } = require('../data/cards.js');
const doc = new jsPDF({ unit: 'pt', format: 'a4' });
// 用 t2 生成的 Noto CJK 子集（CFF/OTF）尝试嵌入
let cjk = 'ok', err = '';
try { const b64 = fs.readFileSync('out/sc-sub.otf').toString('base64'); doc.addFileToVFS('sc.otf', b64); doc.addFont('sc.otf', 'sc', 'normal'); doc.setFont('sc'); doc.text(CARDS[0].t, 40, 60); }
catch (e) { cjk = 'failed'; err = String(e).slice(0, 160); doc.setFont('helvetica'); }
for (let i = 0; i < 12; i++) { if (i) doc.addPage(); doc.text('Talk cards page ' + (i + 1), 40, 100); }
const bytes = Buffer.from(doc.output('arraybuffer')); fs.writeFileSync('out/jspdf-a4.pdf', bytes);
let txt = ''; try { txt = execFileSync('pdftotext', ['-f', '1', '-l', '1', 'out/jspdf-a4.pdf', '-'], { stdio: ['ignore', 'pipe', 'ignore'] }).toString(); } catch {}
if (!txt.includes(CARDS[0].t.slice(0, 4))) { cjk = '未生效'; err = err || 'jsPDF PubSub Error: Cannot use \'in\' operator to search for \'0\' in undefined（控制台输出）'; }
const res = { tool: 'jsPDF 4.2.1', pages: doc.getNumberOfPages(), cjkEmbed: cjk, err, chineseExtractable: txt.includes(CARDS[0].t.slice(0, 4)), status: '实测受限', note: 'jsPDF 自定义字体只支持 TrueType（glyf）轮廓，Noto CJK 为 CFF 轮廓，需先转 TTF 或换用 TrueType 中文字体（原因为推断）' };
res.pass = res.pages === 12;
fs.writeFileSync('t4_result.json', JSON.stringify(res, null, 1)); console.log(JSON.stringify(res));
