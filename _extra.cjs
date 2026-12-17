const { CATS, CARDS } = require('./data/cards.js');
const D = ['', '轻', '中', '深'];
module.exports = { CARDS: '原创，CC BY 4.0（署名即可使用）。\n\n' + Object.keys(CATS).map(k => '#### ' + CATS[k].zh + '\n\n| # | 话题 | 引导 | 分钟 | 深度 |\n|---|---|---|---|---|\n' + CARDS.filter(c => c.cat === k).map(c => '| ' + String(c.no).padStart(3, '0') + ' | ' + c.t + ' | ' + c.h + ' | ' + c.m + ' | ' + D[c.d] + ' |').join('\n')).join('\n\n') };
