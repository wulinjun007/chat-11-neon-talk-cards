/* 话题卡局面编排引擎（原创，MIT）。浏览器与 Node 通用，无网络调用。 */
(function (root) {
  // 人数档：时长系数与玩法（系数为建议值）
  const SIZES = [
    { id: 's', zh: '2–4 人', min: 2, max: 4, k: 1, play: '围坐轮流回答，每张卡每人都说。', host: '不需要专职主持，抽卡的人当这一张的主持。' },
    { id: 'm', zh: '5–8 人', min: 5, max: 8, k: 1.5, play: '每张卡每人限 30 秒；想多说的人在下一轮补充。', host: '一位主持人控时，提前说好“30 秒到了我会轻敲桌子”。' },
    { id: 'l', zh: '9–15 人', min: 9, max: 15, k: 1, extra: 2, play: '分成 3–4 人小组各自聊，每张卡结束留 2 分钟，每组派一人用一句话分享。', host: '主持人只管计时和换卡；每组自选一位“话筒人”。' },
    { id: 'x', zh: '16 人以上', min: 16, max: 999, k: 1, extra: 3, play: '按桌分组（4–6 人一桌），每桌一套卡；全场统一换卡，最后 3 分钟抽 2–3 桌分享。', host: '总主持控时，每桌一位桌长；提前打印卡片，每桌一套。' }
  ];
  function sizeOf(people) { return SIZES.find(s => people >= s.min && people <= s.max) || SIZES[0]; }
  function rng(seed) { let s = (seed >>> 0) || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
  function shuffle(a, r) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  function cardMinutes(card, people) { const s = sizeOf(people); return Math.round((card.m * s.k + (s.extra || 0)) * 2) / 2; }

  // 编排：在时间预算内挑卡；顺序为 轻 → 中/深 → 轻收尾；深度不超过 maxDepth
  function build(cards, opt) {
    const o = Object.assign({ cats: ['ice'], people: 4, minutes: 45, maxDepth: 2, seed: 1, opening: 5, closing: 5 }, opt || {});
    if (o.people < 2) return { error: '至少 2 人' };
    const r = rng(o.seed);
    const pool = shuffle(cards.filter(c => o.cats.includes(c.cat) && c.d <= o.maxDepth), r);
    const budget = o.minutes - o.opening - o.closing;
    if (budget <= 0) return { error: '总时长需大于开场 + 收尾（' + (o.opening + o.closing) + ' 分钟）' };
    const picked = []; let used = 0;
    for (const c of pool) { const m = cardMinutes(c, o.people); if (used + m <= budget) { picked.push(c); used += m; } if (budget - used < 2) break; }
    const light = picked.filter(c => c.d === 1), deep = picked.filter(c => c.d > 1).sort((a, b) => a.d - b.d);
    let order;
    if (light.length >= 2) order = [light[0]].concat(light.slice(1, -1), deep, [light[light.length - 1]]);
    else order = light.concat(deep);
    const reserve = pool.filter(c => !picked.includes(c));
    return { size: sizeOf(o.people), cards: order, used, budget, reserve, plan: { opening: o.opening, closing: o.closing, total: o.opening + used + o.closing } };
  }

  // 跳过：不需要解释；从备用池取同类、深度不高于原卡的下一张，不重复
  function skip(session, index) {
    const cur = session.cards[index]; if (!cur) return null;
    const i = session.reserve.findIndex(c => c.cat === cur.cat && c.d <= cur.d);
    if (i < 0) { session.cards.splice(index, 1); return { replaced: null, removed: cur }; }
    const rep = session.reserve.splice(i, 1)[0]; session.cards[index] = rep; return { replaced: rep, removed: cur };
  }

  function hostScript(session, catsZh) {
    const s = session.size;
    return [
      '开场（' + session.plan.opening + ' 分钟）：今天我们用卡片聊天，主题是「' + catsZh.join('、') + '」。三条规则：任何一张卡都可以跳过，不用解释；说多说少都可以；在这里听到的事，不往外传。',
      '人数玩法（' + s.zh + '）：' + s.play,
      '主持分工：' + s.host,
      '控时：共 ' + session.cards.length + ' 张卡，预计 ' + session.used + ' 分钟。时间到不打断正在说的人，等他说完这句再换卡。',
      '收尾（' + session.plan.closing + ' 分钟）：每人一句话说今天印象最深的一刻；不想说的人可以只说“过”。'
    ];
  }

  const api = { SIZES, sizeOf, build, skip, cardMinutes, hostScript, rng };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.TalkSession = api;
})(typeof self !== 'undefined' ? self : this);
