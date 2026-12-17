(function () {
  'use strict';
  var S = window.TalkSession, $ = function (id) { return document.getElementById(id); };
  var DEPTH = ['', '轻', '中', '深'];
  var st = { cats: ['ice', 'hobby'], people: 6, minutes: 45, maxDepth: 2, seed: 20261217 };
  var ses = null, cur = 0, done = {}, secs = 0, tick = null;

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function fmt(t) { return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'); }

  // 分类按钮
  $('cats').innerHTML = Object.keys(CATS).map(function (k) {
    var n = CARDS.filter(function (c) { return c.cat === k; }).length;
    return '<label><input type="checkbox" value="' + k + '"' + (st.cats.indexOf(k) > -1 ? ' checked' : '') + '>' + esc(CATS[k].zh) + ' <span class="muted">' + n + '</span></label>';
  }).join('');

  function readForm() {
    st.cats = [].slice.call(document.querySelectorAll('#cats input:checked')).map(function (i) { return i.value; });
    st.people = parseInt($('people').value, 10) || 0;
    st.minutes = parseInt($('minutes').value, 10);
    st.maxDepth = parseInt(document.querySelector('#depth input:checked').value, 10);
    $('minOut').textContent = st.minutes;
    $('deepWarn').hidden = st.maxDepth < 3;
  }

  function err(msg) { $('err').textContent = msg || ''; $('err').hidden = !msg; }

  function rebuild() {
    readForm(); stop();
    if (!st.cats.length) { ses = null; err('至少选一类话题。'); return render(); }
    if (st.people < 2 || st.people > 60) { ses = null; err('人数请填 2–60。'); return render(); }
    var r = S.build(CARDS, { cats: st.cats, people: st.people, minutes: st.minutes, maxDepth: st.maxDepth, seed: st.seed });
    if (r.error) { ses = null; err(r.error); return render(); }
    err(''); ses = r; cur = 0; done = {}; secs = 0;
    if (!ses.cards.length) err('这个时长放不下一张卡，请加长时间或减少人数。');
    render();
  }

  function render() {
    $('sizeZh').textContent = st.people >= 2 ? '（' + S.sizeOf(st.people).zh + '档）' : '';
    var has = ses && ses.cards.length;
    ['prev', 'play', 'next', 'skip', 'printSession'].forEach(function (id) { $(id).disabled = !has; });
    if (!has) {
      $('summary').textContent = ''; $('deck').innerHTML = ''; $('host').innerHTML = '';
      $('nowNo').textContent = ''; $('nowCat').textContent = ''; $('nowDepth').textContent = '';
      $('nowT').textContent = '先在左边选好，卡单会出现在这里'; $('nowH').textContent = ''; $('limit').textContent = '–'; paintTimer();
      return;
    }
    var p = ses.plan;
    $('summary').innerHTML = '这一局 <b>' + ses.cards.length + ' 张卡</b>，大约 <b>' + Math.round(p.total) + ' 分钟</b>：开场 ' + p.opening + '，聊卡 ' + ses.used + '，收尾 ' + p.closing + '。另有 ' + ses.reserve.length + ' 张备用卡，跳过时自动补上。';
    $('deck').innerHTML = ses.cards.map(function (c, i) {
      return '<li data-i="' + i + '" class="' + (i === cur ? 'cur' : '') + (done[c.no] ? ' done' : '') + '"><b>' + (i + 1) + '</b>' + esc(c.t) + '<br><span class="muted">' + S.cardMinutes(c, st.people) + ' 分钟 · ' + DEPTH[c.d] + '</span></li>';
    }).join('');
    var c = ses.cards[cur];
    $('nowNo').textContent = '第 ' + (cur + 1) + ' / ' + ses.cards.length + ' 张 · #' + String(c.no).padStart(3, '0');
    $('nowCat').textContent = CATS[c.cat].zh; $('nowDepth').textContent = '深度：' + DEPTH[c.d];
    $('nowT').textContent = c.t; $('nowH').textContent = c.h;
    $('limit').textContent = S.cardMinutes(c, st.people);
    $('prev').disabled = cur === 0;
    $('next').textContent = cur === ses.cards.length - 1 ? '收尾' : '下一张';
    var names = st.cats.map(function (k) { return CATS[k].zh; });
    $('host').innerHTML = S.hostScript(ses, names).map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '<li>跳过：任何人说“跳过”即可，不追问；全组都跳过时，点“跳过这张”换一张同类、不更深的卡。</li>';
    paintTimer();
  }

  function paintTimer() {
    var card = $('now'); $('clock').textContent = fmt(secs);
    if (!ses || !ses.cards.length) { $('tfill').style.width = '0'; card.classList.remove('over', 'late'); return; }
    var lim = S.cardMinutes(ses.cards[cur], st.people) * 60;
    $('tfill').style.width = Math.min(100, secs / lim * 100) + '%';
    card.classList.toggle('over', secs >= lim && secs < lim + 60);
    card.classList.toggle('late', secs >= lim + 60);
    if (secs === lim) say('时间到了：等正在说的人说完这句再翻卡。');
    if (secs === lim + 60) say('已超过 1 分钟，可以收住了。');
  }
  function say(t) { $('toast').textContent = t; }
  function stop() { if (tick) { clearInterval(tick); tick = null; } $('play').textContent = secs ? '继续计时' : '开始计时'; }
  function go(i) { if (!ses) return; stop(); if (ses.cards[cur]) done[ses.cards[cur].no] = i > cur || done[ses.cards[cur].no]; cur = Math.max(0, Math.min(ses.cards.length - 1, i)); secs = 0; say(''); render(); stop(); }

  $('play').onclick = function () {
    if (tick) { stop(); $('play').textContent = '继续计时'; return; }
    tick = setInterval(function () { secs++; paintTimer(); }, 1000); $('play').textContent = '暂停';
  };
  $('next').onclick = function () {
    if (cur === ses.cards.length - 1) { done[ses.cards[cur].no] = true; stop(); say('卡片聊完了。收尾 ' + ses.plan.closing + ' 分钟：每人一句今天印象最深的一刻，不想说就说“过”。'); render(); return; }
    go(cur + 1);
  };
  $('prev').onclick = function () { go(cur - 1); };
  $('skip').onclick = function () {
    var r = S.skip(ses, cur); stop(); secs = 0;
    if (r && r.replaced) say('已换成同类的 #' + String(r.replaced.no).padStart(3, '0') + '。不用解释，直接聊这张。');
    else { if (cur >= ses.cards.length) cur = Math.max(0, ses.cards.length - 1); say('这一类没有备用卡了，这张直接拿掉。'); }
    if (!ses.cards.length) { err('卡都跳完了，换一批或者加一类话题吧。'); }
    render(); stop();
  };
  $('deck').onclick = function (e) { var li = e.target.closest('li[data-i]'); if (li) go(+li.dataset.i); };
  $('reshuffle').onclick = function () { st.seed = (st.seed * 1103515245 + 12345) >>> 0; rebuild(); say('换了一批。'); };
  $('setup').addEventListener('input', function (e) { if (e.target.id === 'minutes') readForm(); });
  $('setup').addEventListener('change', rebuild);
  document.addEventListener('keydown', function (e) {
    if (e.target.matches('input,textarea') || !ses) return;
    if (e.key === 'ArrowRight') $('next').click(); else if (e.key === 'ArrowLeft' && cur) $('prev').click(); else if (e.key === ' ' && e.target === document.body) { e.preventDefault(); $('play').click(); }
  });

  // 全部卡片
  function renderAll() {
    var q = $('find').value.trim();
    var list = CARDS.filter(function (c) { return !q || (c.t + c.h).indexOf(q) > -1; });
    $('findN').textContent = list.length ? list.length + ' 张' : '没有含“' + q + '”的卡，换个词试试';
    $('all').innerHTML = list.map(function (c) { return '<li><b>#' + String(c.no).padStart(3, '0') + '</b> ' + esc(c.t) + '<br><small>' + esc(CATS[c.cat].zh) + ' · ' + c.m + ' 分钟 · ' + DEPTH[c.d] + ' · ' + esc(c.h) + '</small></li>'; }).join('');
  }
  $('find').addEventListener('input', renderAll);

  // 打印：3×3 每页 9 张
  function print(list) {
    $('printArea').innerHTML = list.map(function (c) {
      return '<div class="pc"><div class="pn"><span>#' + String(c.no).padStart(3, '0') + ' ' + esc(CATS[c.cat].zh) + '</span><span>' + c.m + ' 分钟 · ' + DEPTH[c.d] + '</span></div><div class="pt">' + esc(c.t) + '</div><div class="ph">' + esc(c.h) + '</div><div class="pf">可以跳过，不用解释 · CC BY 4.0</div></div>';
    }).join('');
    window.print();
  }
  $('printSession').onclick = function () { if (ses) print(ses.cards); };
  $('printAll').onclick = function () { print(CARDS); };

  rebuild(); renderAll();
  window.__talk = { get session() { return ses; }, get cur() { return cur; }, setSecs: function (s) { secs = s; paintTimer(); } };
})();
