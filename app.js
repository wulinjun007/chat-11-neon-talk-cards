(function () {
  'use strict';
  document.documentElement.classList.add('js');
  var S = window.TalkSession, $ = function (id) { return document.getElementById(id); };
  var DEPTH = ['', '轻', '中', '深'];
  var CAT_COLOR = { ice: '#0a84ff', old: '#ff9f0a', hobby: '#30d158', create: '#ff375f', team: '#bf5af2' };
  var st = { cats: ['ice', 'hobby'], people: 6, minutes: 45, maxDepth: 2, seed: 20261217 };
  var ses = null, cur = 0, done = {}, secs = 0, tick = null;
  var reduceMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function fmt(t) { return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'); }
  function fmtNum(n) { return String(Math.round(n * 10) / 10); }
  function icon(name) { return '<svg class="ico" aria-hidden="true"><use href="#ico-' + name + '"/></svg>'; }
  function dots(d) { var h = ''; for (var k = 1; k <= 3; k++) h += '<i' + (k <= d ? ' class="on"' : '') + '></i>'; return h; }
  function color(cat) { return CAT_COLOR[cat] || '#2997ff'; }

  // 分类按钮
  $('cats').innerHTML = Object.keys(CATS).map(function (k) {
    var n = CARDS.filter(function (c) { return c.cat === k; }).length;
    return '<label class="cat-opt" style="--c:' + color(k) + '">' +
      '<input type="checkbox" value="' + k + '"' + (st.cats.indexOf(k) > -1 ? ' checked' : '') + '>' +
      '<span class="cat-box">' +
        '<span class="cat-ico">' + icon(k) + '</span>' +
        '<span class="cat-name">' + esc(CATS[k].zh) + '</span>' +
        '<span class="cat-n">' + n + ' 张</span>' +
        '<span class="cat-mark">' + icon('check') + '</span>' +
      '</span>' +
    '</label>';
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
  function say(t) { $('toast').textContent = t; }

  function swapCard() {
    var card = $('now');
    if (!card || reduceMotion) return;
    card.classList.remove('swap');
    void card.offsetWidth;
    card.classList.add('swap');
  }
  $('now').addEventListener('animationend', function () { $('now').classList.remove('swap'); });

  function rebuild() {
    readForm(); stop();
    say('');
    var size = S.sizeOf(st.people);
    $('sizeZh').textContent = st.people >= 2 ? size.zh + '档 · ' + size.play : '';
    if (!st.cats.length) { ses = null; err('至少选一类话题。'); return render(); }
    if (st.people < 2 || st.people > 60) { ses = null; err('人数请填 2–60。'); return render(); }
    var r = S.build(CARDS, { cats: st.cats, people: st.people, minutes: st.minutes, maxDepth: st.maxDepth, seed: st.seed });
    if (r.error) { ses = null; err(r.error); return render(); }
    err(''); ses = r; cur = 0; done = {}; secs = 0;
    if (!ses.cards.length) err('这个时长放不下一张卡，请加长时间或减少人数。');
    render();
  }

  function render() {
    var has = ses && ses.cards.length;
    ['prev', 'play', 'next', 'skip', 'printSession'].forEach(function (id) { $(id).disabled = !has; });
    if (!has) {
      $('summary').innerHTML = '';
      $('deck').innerHTML = '';
      $('host').innerHTML = '';
      $('nowNo').textContent = ''; $('nowCat').textContent = ''; $('nowDepth').textContent = '';
      $('nowT').textContent = '先在左边选好，卡单会出现在这里';
      $('nowH').textContent = '';
      $('limit').textContent = '–';
      $('now').style.setProperty('--cat', '#2997ff');
      paintTimer();
      return;
    }
    var p = ses.plan;
    $('summary').innerHTML = '<span class="sum-main">这一局 <b>' + ses.cards.length + ' 张卡</b>，约 <b>' + fmtNum(p.total) + ' 分钟</b></span>' +
      '<span class="sum-detail">开场 ' + p.opening + '′ · 聊卡 ' + fmtNum(ses.used) + '′ · 收尾 ' + p.closing + '′ · 备用 ' + ses.reserve.length + ' 张</span>';

    $('deck').innerHTML = ses.cards.map(function (c, i) {
      return '<li data-i="' + i + '" style="--c:' + color(c.cat) + '" class="' + (i === cur ? 'cur' : '') + (done[c.no] ? ' done' : '') + '">' +
        '<span class="deck-i">' + String(i + 1).padStart(2, '0') + '</span>' +
        '<span class="deck-dot" aria-hidden="true"></span>' +
        '<span class="deck-t">' + esc(c.t) + '</span>' +
        '<span class="deck-m">' + fmtNum(S.cardMinutes(c, st.people)) + '′</span>' +
      '</li>';
    }).join('');

    var c = ses.cards[cur];
    $('now').style.setProperty('--cat', color(c.cat));
    $('nowNo').textContent = '第 ' + (cur + 1) + ' / ' + ses.cards.length + ' 张 · #' + String(c.no).padStart(3, '0');
    $('nowCat').textContent = CATS[c.cat].zh;
    $('nowDepth').textContent = '深度：' + DEPTH[c.d];
    $('nowT').textContent = c.t;
    $('nowH').textContent = c.h;
    $('limit').textContent = fmtNum(S.cardMinutes(c, st.people));
    $('prev').disabled = cur === 0;
    $('next').textContent = cur === ses.cards.length - 1 ? '收尾' : '下一张 →';

    var names = st.cats.map(function (k) { return CATS[k].zh; });
    $('host').innerHTML = S.hostScript(ses, names).map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') +
      '<li>跳过：任何人说“跳过”即可，不追问；全组都跳过时，点“跳过这张”换一张同类、不更深的卡。</li>';
    paintTimer();
  }

  function paintTimer() {
    var card = $('now'), bar = $('tbar');
    $('clock').textContent = fmt(secs);
    if (!ses || !ses.cards.length) {
      $('tfill').style.transform = 'scaleX(0)';
      bar.setAttribute('aria-valuenow', '0');
      card.classList.remove('over', 'late');
      return;
    }
    var lim = S.cardMinutes(ses.cards[cur], st.people) * 60;
    var ratio = lim ? Math.min(1, secs / lim) : 0;
    $('tfill').style.transform = 'scaleX(' + ratio + ')';
    bar.setAttribute('aria-valuenow', String(Math.round(ratio * 100)));
    card.classList.toggle('over', secs >= lim && secs < lim + 60);
    card.classList.toggle('late', secs >= lim + 60);
    if (secs === lim) say('时间到了：等正在说的人说完这句再翻卡。');
    if (secs === lim + 60) say('已超过 1 分钟，可以收住了。');
  }

  function stop() { if (tick) { clearInterval(tick); tick = null; } $('play').textContent = secs ? '继续计时' : '开始计时'; }

  function go(i) {
    if (!ses) return;
    stop();
    if (ses.cards[cur]) done[ses.cards[cur].no] = i > cur || done[ses.cards[cur].no];
    cur = Math.max(0, Math.min(ses.cards.length - 1, i));
    secs = 0; say('');
    render(); swapCard(); stop();
  }

  $('play').onclick = function () {
    if (tick) { stop(); $('play').textContent = '继续计时'; return; }
    tick = setInterval(function () { secs++; paintTimer(); }, 1000);
    $('play').textContent = '暂停';
  };
  $('next').onclick = function () {
    if (!ses) return;
    if (cur === ses.cards.length - 1) {
      done[ses.cards[cur].no] = true; stop();
      say('卡片聊完了。收尾 ' + ses.plan.closing + ' 分钟：每人一句今天印象最深的一刻，不想说就说“过”。');
      render(); return;
    }
    go(cur + 1);
  };
  $('prev').onclick = function () { go(cur - 1); };
  $('skip').onclick = function () {
    if (!ses) return;
    var r = S.skip(ses, cur); stop(); secs = 0; done = {};
    if (r && r.replaced) say('已换成同类的 #' + String(r.replaced.no).padStart(3, '0') + '。不用解释，直接聊这张。');
    else {
      if (cur >= ses.cards.length) cur = Math.max(0, ses.cards.length - 1);
      say('这一类没有备用卡了，这张直接拿掉。');
    }
    if (!ses.cards.length) { err('卡都跳完了，换一批或者加一类话题吧。'); }
    render(); swapCard(); stop();
  };
  $('deck').onclick = function (e) {
    var li = e.target.closest('li[data-i]');
    if (li) go(+li.dataset.i);
  };
  $('reshuffle').onclick = function () { st.seed = (st.seed * 1103515245 + 12345) >>> 0; rebuild(); swapCard(); say('换了一批。'); };
  $('setup').addEventListener('input', function (e) { if (e.target.id === 'minutes') readForm(); });
  $('setup').addEventListener('change', rebuild);
  document.querySelectorAll('.step-btn').forEach(function (b) {
    b.addEventListener('click', function () {
      var input = $('people');
      var v = parseInt(input.value, 10) || 6;
      v = Math.max(2, Math.min(60, v + parseInt(b.dataset.step, 10)));
      input.value = v;
      input.dispatchEvent(new Event('change', { bubbles: true }));
    });
  });
  document.addEventListener('keydown', function (e) {
    if (e.target.matches('input,textarea,select') || e.metaKey || e.ctrlKey || e.altKey || !ses) return;
    if (e.key === 'ArrowRight') $('next').click();
    else if (e.key === 'ArrowLeft' && cur) $('prev').click();
    else if (e.key === ' ' && (e.target === document.body || e.target === document.documentElement)) { e.preventDefault(); $('play').click(); }
  });

  // 全部卡片
  function renderAll() {
    var q = $('find').value.trim();
    var list = CARDS.filter(function (c) { return !q || (c.t + c.h).indexOf(q) > -1; });
    $('findN').textContent = list.length ? list.length + ' 张' : '没有含“' + q + '”的卡，换个词试试';
    $('all').innerHTML = list.map(function (c) {
      return '<li style="--c:' + color(c.cat) + '">' +
        '<div class="mini-top">' +
          '<span class="card-no">#' + String(c.no).padStart(3, '0') + '</span>' +
          '<span class="mini-cat">' + icon(c.cat) + esc(CATS[c.cat].zh) + '</span>' +
          '<span class="depth-ind" aria-label="深度：' + DEPTH[c.d] + '">' + dots(c.d) + '<em>' + DEPTH[c.d] + '</em></span>' +
        '</div>' +
        '<p class="mini-q">' + esc(c.t) + '</p>' +
        '<p class="mini-h">' + esc(c.h) + '</p>' +
        '<div class="mini-foot"><span>' + c.m + ' 分钟</span><span>' + esc(CATS[c.cat].tag) + '</span></div>' +
      '</li>';
    }).join('');
  }
  $('find').addEventListener('input', renderAll);

  // 打印：3×3 每页 9 张
  function print(list) {
    $('printArea').innerHTML = list.map(function (c) {
      return '<div class="pc"><div class="pn"><span>#' + String(c.no).padStart(3, '0') + ' ' + esc(CATS[c.cat].zh) + '</span><span>' + c.m + ' 分钟 · ' + DEPTH[c.d] + '</span></div><div class="pt">' + esc(c.t) + '</div><div class="ph">' + esc(c.h) + '</div><div class="pf"><span>可以跳过，不用解释</span><span>CC BY 4.0</span></div></div>';
    }).join('');
    window.print();
  }
  $('printSession').onclick = function () { if (ses) print(ses.cards); };
  $('printAll').onclick = function () { print(CARDS); };
  document.querySelectorAll('[data-print]').forEach(function (b) {
    b.addEventListener('click', function () {
      var src = $(b.dataset.print === 'all' ? 'printAll' : 'printSession');
      if (src && !src.disabled) src.click();
    });
  });

  // 进入视口揭示：只加 class，动画交给 CSS；减少动态时直接显示
  var revealEls = [].slice.call(document.querySelectorAll('[data-reveal]'));
  if (reduceMotion || !('IntersectionObserver' in window)) {
    revealEls.forEach(function (el) { el.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
    revealEls.forEach(function (el) { io.observe(el); });
  }

  // 导航当前区块高亮
  if ('IntersectionObserver' in window) {
    var links = [].slice.call(document.querySelectorAll('.nav-links a'));
    var targets = links.map(function (a) { return document.querySelector(a.getAttribute('href')); }).filter(Boolean);
    if (targets.length) {
      var spy = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          links.forEach(function (a) { a.classList.toggle('active', a.getAttribute('href') === '#' + en.target.id); });
        });
      }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });
      targets.forEach(function (t) { spy.observe(t); });
    }
  }

  rebuild(); renderAll();
  window.__talk = {
    get session() { return ses; },
    get cur() { return cur; },
    setSecs: function (s) { secs = s; paintTimer(); }
  };
})();
