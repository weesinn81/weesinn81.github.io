(function () {
  'use strict';
  var CH = window.CH, QUIZ = window.QUIZ, PARTS = window.PARTS;
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  function load(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* 存不了就只在本次访问中有效 */ } }

  // ---------- 学习进度与阅读位置（只存在本机浏览器） ----------
  var done = load('fresh-done', []); if (!Array.isArray(done)) done = [];
  var mem = load('fresh-mem', {}) || {}; if (!mem.ys) mem.ys = {};
  var restoreFor = null, restoreY = 0;
  function isDone(id) { return done.indexOf(id) >= 0; }

  // ---------- 九个部分的插图（画在部分色上） ----------
  var W = '#fff', L = '#ffe2a8', D = 'rgba(0,0,0,.26)', T = 'rgba(255,255,255,.34)';
  var ART = [
    // 路牌
    '<path d="M-1400 160V136H-20q80-32 144-22t116-8h1400v54z" fill="' + D + '"/><path d="M138 34h10v104h-10z" fill="' + W + '"/><path d="M84 42h84l16 13-16 13H84z" fill="' + L + '"/><path d="M200 74h-78l-16 13 16 13h78z" fill="' + W + '"/><path d="M96 53h52M130 85h50" stroke="' + D + '" stroke-width="5"/><circle cx="143" cy="28" r="7" fill="' + L + '"/>',
    // 员工证
    '<path d="M96 0l44 56L184 0" fill="none" stroke="' + D + '" stroke-width="13"/><rect x="86" y="50" width="108" height="124" rx="9" fill="' + W + '"/><rect x="126" y="58" width="28" height="7" rx="3.5" fill="' + D + '"/><circle cx="140" cy="96" r="17" fill="' + L + '"/><path d="M108 144c2-22 14-30 32-30s30 8 32 30z" fill="' + D + '"/><path d="M106 154h68" stroke="' + D + '" stroke-width="5"/>',
    // 书桌
    '<path d="M-1400 136h3000v24h-3000z" fill="' + D + '"/><path d="M104 74h92v58h-92z" fill="' + W + '"/><path d="M111 81h78v44h-78z" fill="' + D + '"/><path d="M92 132h116l8 8H84z" fill="' + W + '"/><path d="M122 94h36M122 105h52M122 116h26" stroke="' + W + '" stroke-width="4"/><path d="M52 136V88l26-34" fill="none" stroke="' + W + '" stroke-width="6" stroke-linejoin="round"/><path d="M62 36l36 30-26 12-22-20z" fill="' + L + '"/><path d="M36 132h34v6H36z" fill="' + W + '"/><path d="M72 78l28 58H44z" fill="' + L + '" opacity=".3"/>',
    // 存钱罐与芽
    '<path d="M-1400 144h3000v16h-3000z" fill="' + D + '"/><path d="M96 62h84c10 8 14 18 14 32v38c0 8-5 12-12 12H94c-7 0-12-4-12-12V94c0-14 4-24 14-32z" fill="' + T + '"/><path d="M84 104h108v28c0 7-4 11-10 11H94c-6 0-10-4-10-11z" fill="' + L + '"/><path d="M98 114h26M132 124h30M104 134h24M158 112h20" stroke="' + D + '" stroke-width="5" stroke-linecap="round"/><path d="M94 52h88v11H94z" fill="' + W + '"/><path d="M138 104V34" stroke="' + W + '" stroke-width="6"/><path d="M138 50c-2-22-18-28-36-26 0 18 14 28 36 26zM138 38c2-20 18-26 36-24 0 18-14 26-36 24z" fill="' + W + '"/>',
    // 有灯的家
    '<path d="M-1400 140h3000v20h-3000z" fill="' + D + '"/><path d="M68 74h122v68H68z" fill="' + W + '"/><path d="M54 78l75-54 75 54z" fill="' + L + '"/><path d="M166 32h16v28h-16z" fill="' + L + '"/><path d="M84 90h32v28H84zM156 90h20v28h-20z" fill="' + D + '"/><path d="M87 93h26v22H87z" fill="' + L + '"/><path d="M126 94h22v48h-22z" fill="' + D + '"/><circle cx="143" cy="119" r="2.6" fill="' + W + '"/><path d="M214 142V104" stroke="' + D + '" stroke-width="6"/><circle cx="214" cy="92" r="21" fill="' + T + '"/>',
    // 山路与两个人
    '<circle cx="178" cy="44" r="22" fill="' + L + '"/><path d="M-1400 160V146H-30L62 56l44 48 48-62 86 92 20 12h1400v14z" fill="' + D + '"/><path d="M154 42l19 20-15 8-9-7-13 1z" fill="' + W + '"/><path d="M84 160c26-16 74-12 66-30s-40-10-30-26 26-14 34-26" fill="none" stroke="' + W + '" stroke-width="7" stroke-linecap="round"/><g fill="' + W + '"><circle cx="42" cy="116" r="7"/><path d="M34 160l2-34h12l2 34z"/><circle cx="62" cy="120" r="6.4"/><path d="M55 160l2-31h10l2 31z"/></g>',
    // 树下的一家三口
    '<path d="M-1400 140h3000v20h-3000z" fill="' + D + '"/><path d="M196 140V78" stroke="' + D + '" stroke-width="9"/><circle cx="196" cy="56" r="38" fill="' + T + '"/><circle cx="172" cy="74" r="20" fill="' + T + '"/><g fill="' + W + '"><circle cx="62" cy="66" r="11"/><path d="M48 140l3-56q11-8 22 0l3 56z"/><circle cx="138" cy="72" r="10.5"/><path d="M121 140l8-52q9-7 18 0l8 52z"/></g><g fill="' + L + '"><circle cx="100" cy="102" r="9"/><path d="M89 140l3-26q8-5 16 0l3 26z"/></g><path d="M73 92l19 24M129 96l-20 20" stroke="' + W + '" stroke-width="6" stroke-linecap="round"/><path d="M100 54c-5-9-17-4-14 5 2 6 9 10 14 14 5-4 12-8 14-14 3-9-9-14-14-5z" fill="' + L + '"/>',
    // 灯塔
    '<path d="M140 46L66 58A75 75 0 0 1 66 33zM140 46L214 33A75 75 0 0 1 214 58z" fill="' + L + '" opacity=".15"/><path d="M140 46L12 66A130 130 0 0 1 12 23zM140 46L268 23A130 130 0 0 1 268 66z" fill="' + L + '" opacity=".15"/><path d="M140 46L-53 77A195 195 0 0 1 -52 12zM140 46L332 12A195 195 0 0 1 333 77z" fill="' + L + '" opacity=".15"/><path d="M-1400 160v-18q30-10 60 0t60 0h1200q30-10 60 0t60 0 60 0 60 0 60 0h1400v18z" fill="' + D + '"/><path d="M88 146q20-22 52-22t52 22z" fill="' + D + '"/><path d="M122 128l8-70h20l8 70z" fill="' + W + '"/><path d="M126 96l1.800-16h24.400l1.800 16zM123 124l1.600-14h30.800l1.600 14z" fill="' + D + '"/><path d="M122 52h36v7h-36z" fill="' + W + '"/><path d="M129 36h22v16h-22z" fill="' + L + '"/><path d="M124 36l16-16 16 16z" fill="' + W + '"/>',
    // 台阶尽头的朝阳
    '<circle cx="176" cy="62" r="40" fill="' + L + '"/><path d="M176 8V-6M130 26l-10-10M222 26l10-10M118 62h-14M234 62h14" stroke="' + L + '" stroke-width="6" stroke-linecap="round"/><path d="M-1400 160v-12H24v-16h34v-16h34v-16h34V84h34v-2h1440v78z" fill="#434700"/><g fill="#434700"><circle cx="180" cy="34" r="8.500"/><path d="M169 83l3-35q8-6 16 0l3 35z"/><path d="M172 50l-13-17 5-4 14 15zM188 50l13-17-5-4-14 15z"/></g><g fill="' + W + '"><circle cx="78" cy="78" r="6.500"/><path d="M69 116l3-28q6-4 12 0l3 28z"/></g>'
  ];
  var CN = ['一', '二', '三', '四', '五', '六', '七', '八', '九'];

  // ---------- 章节组合：先会做、再弄懂、常见问题、练四周 ----------
  var TIERS = [['先会做', '看完就能用的做法。'], ['再弄懂', '背后的道理、案例、对话和范本。'], ['常见问题', '点一下看回答。'], ['练四周', '每周一件，做完再往下一章。']];
  function tier(i) { return '<div class="tier" data-t="' + i + '"><h2>' + TIERS[i][0] + '</h2><p>' + TIERS[i][1] + '</p></div>'; }
  function compose(c) {
    var D1 = window.DEEP[c.id], R = window.DRILL[c.id], h = c.html;
    var one = h.indexOf('</div>') + 6, todo = h.indexOf('<div class="box todo">'), W4 = ['第一周', '第二周', '第三周', '第四周'];
    return h.slice(0, one) + tier(0) + h.slice(one, todo) + tier(1) + D1.html + window.MORE[c.id] +
      tier(2) + '<div class="faq">' + D1.faq.map(function (f) { return '<details><summary>' + esc(f[0]) + '</summary><p>' + esc(f[1]) + '</p></details>'; }).join('') + '</div>' +
      tier(3) + '<div class="weeks">' + R.w.map(function (w, i) { return '<div><b>' + W4[i] + '<small>' + esc(w[0]) + '</small></b><span>' + esc(w[1]) + '</span></div>'; }).join('') + '</div>' +
      '<div class="box"><b class="t">怎样算学会了</b><ul>' + R.ok.map(function (o) { return '<li>' + esc(o) + '</li>'; }).join('') + '</ul></div>' + h.slice(todo);
  }
  var strip = function (h) { return h.replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' '); };
  CH.forEach(function (c, i) {
    c.full = compose(c); c.n = strip(c.full).replace(/\s/g, '').length; c.min = Math.round(c.n / 420); c.no = i % 4;
  });

  // ---------- 目录、封面 ----------
  function buildNav() {
    $('navch').innerHTML = PARTS.map(function (p, i) {
      return '<div class="grp" data-p="' + (i + 1) + '">' + CN[i] + '　' + esc(p[0]) + '</div>' + CH.filter(function (c) { return c.p === i + 1; }).map(function (c) {
        return '<a href="#' + c.id + '" data-v="' + c.id + '" data-p="' + c.p + '"' + (isDone(c.id) ? ' class="is-done"' : '') + '>' + esc(c.title) + '</a>';
      }).join('');
    }).join('');
    $('parts').innerHTML = PARTS.map(function (p, i) {
      return '<section class="part" data-p="' + (i + 1) + '"><div class="plate"><p>第' + CN[i] + '部分</p><h3>' + esc(p[0]) + '</h3><p>' + esc(p[1]) + '</p><svg viewBox="0 0 240 160" aria-hidden="true">' + ART[i] + '</svg></div><ol>' +
        CH.filter(function (c) { return c.p === i + 1; }).map(function (c) {
          return '<li><a href="#' + c.id + '"' + (isDone(c.id) ? ' class="is-done"' : '') + '><b>' + esc(c.title) + '</b><i>' + (isDone(c.id) ? '已学' : c.min + ' 分钟') + '</i><span>' + esc(c.lead) + '</span></a></li>';
        }).join('') + '</ol></section>';
    }).join('');
    var n = CH.filter(function (c) { return isDone(c.id); }).length;
    $('progtxt').textContent = n ? '已经读完 ' + n + ' / ' + CH.length + ' 章。' : '';
  }
  function buildHome() {
    $('stuck').innerHTML = window.STUCK.map(function (s) { return '<a href="#' + s[1] + '">' + esc(s[0]) + '</a>'; }).join('');
    $('kit').innerHTML = window.KIT.map(function (k) { return '<a href="#' + k[2] + '" data-p="' + k[3] + '"><b>' + esc(k[0]) + '</b><span>' + esc(k[1]) + '</span></a>'; }).join('');
  }

  // ---------- 路由 ----------
  var VIEWS = ['home', 'search', 'tools', 'wheel', 'phrases', 'checklists', 'quiz', 'glossary', 'help'];
  var current = null, pendingSec = null, pendingFaq = null, heads = [];
  function closeNav() { $('nav').classList.remove('open'); $('menuBtn').setAttribute('aria-expanded', 'false'); }
  function closeToc() { $('toc').classList.remove('open'); $('secbtn').setAttribute('aria-expanded', 'false'); }
  function show() {
    var h = (location.hash || '#home').slice(1);
    var idx = CH.findIndex(function (c) { return c.id === h; });
    if (idx < 0 && VIEWS.indexOf(h) < 0) h = 'home';
    VIEWS.concat('chapter').forEach(function (v) { $('view-' + v).classList.toggle('hidden', idx >= 0 ? v !== 'chapter' : v !== h); });
    document.body.classList.toggle('at-home', h === 'home');
    heads = [];
    if (idx >= 0) renderChapter(idx); else document.querySelector('.top').removeAttribute('data-p');
    if (h === 'quiz') renderQuiz();
    markNav(h); closeNav(); closeToc(); toggleFs(false);
    var changed = current !== h, y = restoreFor === h ? restoreY : 0;
    restoreFor = null; current = h;
    if (pendingSec !== null && heads[pendingSec]) {
      var t = heads[pendingSec], fq = pendingFaq !== null && $('chb').querySelectorAll('.faq details')[pendingFaq];
      if (fq) { fq.open = true; t = fq; }
      window.scrollTo(0, 0); setTimeout(function () { t.scrollIntoView(); }, 30); }
    else if (changed) {
      window.scrollTo(0, y);
      if (y) setTimeout(function () { if (current === h) window.scrollTo(0, y); }, 400);
    }
    pendingSec = null; pendingFaq = null;
    if (idx >= 0) mem.ch = h;
    mem.h = h; mem.ys[h] = y; mem.v = 2; save('fresh-mem', mem);
    var ci = CH.findIndex(function (c) { return c.id === mem.ch; });
    if (ci >= 0) { $('resume').href = '#' + mem.ch; $('resume').textContent = '继续读：' + CH[ci].title.split('：')[0]; }
    track();
  }
  function markNav(h) {
    document.querySelectorAll('#nav a').forEach(function (a) { a.classList.toggle('on', a.dataset.v === h); });
  }
  function renderChapter(i) {
    var c = CH[i], p = CH[i - 1], n = CH[i + 1];
    $('view-chapter').dataset.p = c.p; document.querySelector('.top').dataset.p = c.p;
    $('chk').textContent = '第' + CN[c.p - 1] + '部分　' + PARTS[c.p - 1][0] + '　第 ' + (i + 1) + ' 章';
    $('cht').textContent = c.title; $('chl').textContent = c.lead; $('cha').innerHTML = ART[c.p - 1];
    $('chm').textContent = '全章约 ' + (Math.round(c.n / 100) * 100).toLocaleString('en-US') + ' 字，读完大约 ' + c.min + ' 分钟。赶时间就先读“先会做”。';
    $('chb').innerHTML = c.full;
    $('chb').querySelectorAll('.tpl').forEach(function (t) {
      var txt = t.textContent; t.textContent = '';
      t.innerHTML = '<header><b>' + esc(t.dataset.t) + '</b><button type="button" class="copy">复制</button></header><pre></pre>';
      t.querySelector('pre').textContent = txt;
    });
    heads = [].slice.call($('chb').querySelectorAll('h2'));
    $('toc').innerHTML = heads.map(function (h, k) {
      return h.parentNode.classList.contains('tier') ? '<b><a href="#' + c.id + '" data-s="' + k + '" style="border:0;padding-left:0;color:inherit">' + esc(h.textContent) + '</a></b>' : '<a href="#' + c.id + '" data-s="' + k + '">' + esc(h.textContent) + '</a>';
    }).join('');
    $('prev').href = p ? '#' + p.id : '#home'; $('prev').innerHTML = '<small>上一章</small>' + (p ? esc(p.title) : '封面');
    $('next').href = n ? '#' + n.id : '#quiz'; $('next').innerHTML = '<small>下一章</small>' + (n ? esc(n.title) : '全部情境题');
    function paint() { var d = isDone(c.id); $('done').textContent = d ? '已学，点一下取消' : '标记为已学'; $('done').classList.toggle('line', d); }
    paint();
    $('done').onclick = function () {
      var k = done.indexOf(c.id); if (k >= 0) done.splice(k, 1); else done.push(c.id);
      save('fresh-done', done); buildNav(); markNav(c.id); paint();
    };
    $('toquiz').onclick = function () { quizScope = c.id; };
  }
  // 顶部进度线和本章目录的位置
  function track() {
    var max = document.documentElement.scrollHeight - innerHeight, y = window.scrollY || 0;
    $('rp').style.width = heads.length && max > 0 ? Math.min(100, y / max * 100) + '%' : '0';
    if (!heads.length) return;
    var k = 0; heads.forEach(function (h, i) { if (h.getBoundingClientRect().top < 150) k = i; });
    var as = $('toc').querySelectorAll('a');
    if (as[k] && !as[k].classList.contains('on')) {
      as.forEach(function (a, i) { a.classList.toggle('on', i === k); });
      $('secnow').textContent = heads[k].textContent;
      var tb = $('toc'), a = as[k]; if (getComputedStyle(tb).position === 'sticky') tb.scrollTop = Math.max(0, a.offsetTop - tb.clientHeight / 2);
    }
  }
  function copyFrom(b, text, node) {
    var old = b.textContent;
    function sel() { var r = document.createRange(); r.selectNodeContents(node); var s = getSelection(); s.removeAllRanges(); s.addRange(r); b.textContent = '已选取，请长按复制'; }
    function ok() { b.textContent = '已复制'; setTimeout(function () { b.textContent = old; }, 1800); }
    try { navigator.clipboard.writeText(text).then(ok, sel); } catch (x) { sel(); }
  }

  // ---------- 字号 ----------
  function setFs(n) {
    document.documentElement.dataset.fs = n; save('fresh-fs', n);
    document.querySelectorAll('#fsz button').forEach(function (b) { b.classList.toggle('on', b.dataset.fs === String(n)); b.setAttribute('aria-pressed', b.dataset.fs === String(n)); });
  }
  function toggleFs(o) { $('fsz').classList.toggle('hidden', !o); $('fsBtn').setAttribute('aria-expanded', o ? 'true' : 'false'); }

  // ---------- 全站搜索 ----------
  var index = null;
  function buildIndex() {
    index = [];
    CH.forEach(function (c) {
      var k = -1;
      c.full.split(/(?=<h2>)/).forEach(function (part) {
        if (part.indexOf('<h2>') === 0) k++;
        if (part.indexOf('<h2>常见问题') === 0) { window.DEEP[c.id].faq.forEach(function (f, j) { index.push({ c: c, k: k, f: j, t: f[0], x: f[1] }); }); return; }
        var m = part.match(/^<h2>(.*?)<\/h2>/), t = strip(part.replace(/^<h2>.*?<\/h2>/, ''));
        index.push({ c: c, k: Math.max(0, k), t: m ? strip(m[1]) : '一句话', x: t });
      });
    });
    window.PHRASES.forEach(function (p) { index.push({ v: 'phrases', w: '话术', t: p.s, x: p.g + ' ' + p.w }); });
    window.GLOSSARY.forEach(function (g) { index.push({ v: 'glossary', w: '术语表', t: g[0] + ' ' + g[1], x: g[2] }); });
  }
  function runSearch() {
    var q = $('ssearch').value.trim(), o = $('slist');
    if (q.length < 2) { o.innerHTML = ''; $('scount').textContent = ''; return; }
    if (!index) buildIndex();
    var lq = q.toLowerCase(), hit = [];
    index.forEach(function (e) {
      var a = e.t.toLowerCase().indexOf(lq), b = e.x.toLowerCase().indexOf(lq);
      if (a >= 0 || b >= 0) hit.push([(a >= 0 ? 100 : 0) + e.x.toLowerCase().split(lq).length, e, b]);
    });
    hit.sort(function (m, n) { return n[0] - m[0]; });
    $('scount').textContent = hit.length ? '找到 ' + hit.length + ' 处' + (hit.length > 40 ? '，先列出最相关的 40 处' : '') + '。' : '没有找到，换个说法试试。';
    var mark = function (s) { return esc(s).split(esc(q)).join('<mark>' + esc(q) + '</mark>'); };
    o.innerHTML = hit.slice(0, 40).map(function (h) {
      var e = h[1], i = Math.max(0, h[2]), s = Math.max(0, i - 26), sn = (s ? '…' : '') + e.x.slice(s, i + 70).trim() + '…';
      return '<a href="#' + (e.c ? e.c.id : e.v) + '"' + (e.c ? ' data-k="' + e.k + (e.f >= 0 ? '" data-f="' + e.f : '') + '" data-p="' + e.c.p + '"' : '') + '><small>' + esc(e.c ? e.c.title : e.w) + '</small><b>' + mark(e.t) + '</b>' + mark(sn) + '</a>';
    }).join('');
  }

  // ---------- 计算器 ----------
  var val = function (id) { return parseFloat(String($(id).value).replace(/,/g, '')); };
  var fmt = function (x, d) { return Number(x).toLocaleString('en-US', { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 }); };
  var row = function (a, b) { return '<span class="r"><span>' + a + '</span><span>' + b + '</span></span>'; };
  var note = function (s) { return '<small>' + s + '</small>'; };
  function tiered(x, t) { var tax = 0, lo = 0; t.forEach(function (b) { if (x > lo) tax += (Math.min(x, b[0]) - lo) * b[1]; lo = b[0]; }); return tax; }
  var MY26 = [[5e3, 0], [2e4, .01], [35e3, .03], [5e4, .06], [7e4, .11], [1e5, .19], [4e5, .25], [6e5, .26], [2e6, .28], [Infinity, .30]];
  var MY27 = [[5e3, 0], [2e4, .01], [35e3, .03], [5e4, .06], [7e4, .11], [1e5, .18], [4e5, .24], [6e5, .26], [1e6, .28], [Infinity, .30]];
  var SG = [[2e4, 0], [3e4, .02], [4e4, .035], [8e4, .07], [12e4, .115], [16e4, .15], [2e5, .18], [24e4, .19], [28e4, .195], [32e4, .20], [5e5, .22], [1e6, .23], [Infinity, .24]];
  var ceil5 = function (x) { return Math.ceil(x * 20 - 1e-6) / 20; };
  function calcPay() {
    var g = val('pg'), w = $('pw').value, o = $('po');
    $('py').disabled = w !== 'my';
    if (!(g > 0)) { o.innerHTML = note('请填入大于 0 的月薪'); return; }
    if (w === 'my') {
      var step = g <= 5000 ? 20 : 100, epf = g > 20000 ? g * .11 : Math.ceil(Math.ceil(g / step) * step * .11 - 1e-6);
      var base = Math.ceil(Math.min(g, 6000) / 100) * 100 - 50;               // PERKESO 按每 RM100 一级的中间值计算
      var soc = ceil5(base * .005), l24 = ceil5(base * .0075), eis = ceil5(base * .002);
      var y27 = $('py').value === '27', ch = Math.max(0, g * 12 - (y27 ? 12000 : 9000) - Math.min(epf * 12, 4000));
      var tax = Math.max(0, tiered(ch, y27 ? MY27 : MY26) - (ch <= 35000 ? 400 : 0)), pcb = tax / 12;
      var er = g <= 5000 ? Math.ceil(Math.ceil(g / 20) * 20 * .13 - 1e-6) : g * .12;
      o.innerHTML = '到手大约<strong>RM' + fmt(g - epf - soc - l24 - eis - pcb) + '</strong>' +
        row('公积金 EPF 11%', '−' + fmt(epf)) + row('SOCSO', '−' + fmt(soc, 2)) + row('LINDUNG 24 Jam（可以不参加）', '−' + fmt(l24, 2)) + row('就业保险 EIS', '−' + fmt(eis, 2)) + row('所得税（每月平均）', '−' + fmt(pcb)) +
        row('公司另外存进你的公积金', 'RM' + fmt(er)) +
        note('税只算了个人和公积金两项减免，没有计入花红，实际预扣会有出入。' + (y27 ? '2027 课税年用的是 2027 年度预算案建议的税率和 RM12,000 个人减免。' : ''));
    } else {
      var cpf = 0;
      if (w === 'sg') cpf = g > 750 ? Math.floor(Math.min(g, 8000) * .2 + 1e-6) : g > 500 ? Math.floor((g - 500) * .6 + 1e-6) : 0;
      var t = tiered(Math.max(0, g * 12 - cpf * 12 - 1000), SG), erc = w === 'sg' && g > 50 ? Math.min(g, 8000) * .17 : 0;
      o.innerHTML = '到手大约<strong>S$' + fmt(g - cpf) + '</strong>' +
        (cpf ? row('公积金 CPF 20%', '−' + fmt(cpf)) + row('公司另外存进你的 CPF', 'S$' + fmt(erc)) : '') +
        row('一年的所得税大约', 'S$' + fmt(t)) + row('建议每月先留起来', 'S$' + fmt(t / 12)) +
        note((w === 'sg' ? '适用于 55 岁或以下。另有几元的社区基金扣款。' : '按税务居民计算；住不满 183 天的算法不同。没有 CPF，退休储蓄要自己安排。') + '新加坡的税隔年才收账单，不从每月薪水扣。');
    }
  }
  function calcHour() {
    function one(p, h, c, x) { var net = val(p) - val(x), hrs = (val(h) + val(c) / 60) * 21.67; return net > 0 && hrs > 0 ? net / hrs : NaN; }
    var a = one('ha', 'hc', 'he', 'hg'), b = one('hb', 'hd', 'hf', 'hh'), o = $('ho');
    if (!isFinite(a) || !isFinite(b)) { o.innerHTML = note('请填满八个数字，到手月薪要大于开销'); return; }
    var m = Math.max(a, b), far = Math.abs(a - b) / m;
    o.innerHTML = (far < .03 ? '两份几乎一样' : '<b>工作' + (a > b ? '甲' : '乙') + '</b>每小时多赚 ' + Math.round((m / Math.min(a, b) - 1) * 100) + '%') +
      '<div class="bars"><div><span><b>甲</b>每小时 ' + fmt(a, 2) + '</span><i style="--w:' + a / m * 100 + '%"></i></div><div><span><b>乙</b>每小时 ' + fmt(b, 2) + '</span><i style="--w:' + b / m * 100 + '%"></i></div></div>' +
      row('乙每天比甲多花', fmt((val('hd') + val('hf') / 60 - val('hc') - val('he') / 60), 1) + ' 小时') +
      note('每月以 21.67 个工作天计算，已经扣掉交通伙食、加上通勤时间。能学到什么，还是要另外考虑。');
  }
  function calcBud() {
    var a = val('ba'), n = +$('bn').value, w = +$('bw').value, s = 100 - n - w, o = $('bo');
    $('bnv').textContent = n + '%'; $('bwv').textContent = w + '%';
    if (!(a > 0)) { o.innerHTML = note('请填入到手薪水'); return; }
    if (s < 0) { o.innerHTML = '<b>超支了</b>' + note('必要和想要加起来是 ' + (n + w) + '%，每个月要倒贴 ' + fmt(a * -s / 100) + '。'); return; }
    o.innerHTML = '每月可以存<strong>' + fmt(a * s / 100) + '</strong><div class="bars">' + [['必要', n], ['想要', w], ['存和还债', s]].map(function (r) {
      return '<div><span><b>' + r[0] + ' ' + r[1] + '%</b>' + fmt(a * r[1] / 100) + '</span><i style="--w:' + r[1] + '%"></i></div>';
    }).join('') + '</div>' + note(s < 10 ? '储蓄低于一成，先看房租、车和外食这三大项。' : s >= 20 ? '储蓄有两成以上，很稳。' : '先稳住一成，加薪时再往上调。') + row('一年可以存', fmt(a * s / 100 * 12));
  }
  function calcEm() {
    var e = val('ea'), m = val('eb'), h = val('ec') || 0, s = val('ed'), o = $('eo');
    if (!(e > 0 && m > 0)) { o.innerHTML = note('请填入每月必要开销和目标月数'); return; }
    var t = e * m, left = Math.max(0, t - h), k = left ? (s > 0 ? Math.ceil(left / s) : Infinity) : 0;
    o.innerHTML = '目标金额<strong>' + fmt(t) + '</strong><div class="bars"><div><span><b>已经有</b>' + Math.min(100, Math.round(h / t * 100)) + '%</span><i style="--w:' + Math.min(100, h / t * 100) + '%"></i></div></div>' +
      row('还差', fmt(left)) + row('还要', k === 0 ? '已经达标' : isFinite(k) ? k + ' 个月' : '每月存入要大于 0') + note('现在的存款够撑 ' + fmt(h / e, 1) + ' 个月。');
  }
  function payoff(b, r, pay) { var m = 0, t = 0; while (b > .005 && m < 1200) { var i = b * r / 1200; b += i; t += i; var p = Math.min(pay(b), b); if (p <= i && m > 0 && p < b) return null; b -= p; m++; } return b > .005 ? null : [m, t]; }
  function calcCard() {
    var b = val('ca'), r = val('cb'), mn = val('cc'), f = val('cd'), o = $('co');
    if (!(b > 0 && r >= 0 && mn > 0)) { o.innerHTML = note('请填入欠款、年利率和最低还款比例'); return; }
    var x = payoff(b, r, function (c) { return Math.max(c * mn / 100, 50); }), y = f > 0 ? payoff(b, r, function () { return f; }) : null;
    var len = function (m) { return (m >= 12 ? Math.floor(m / 12) + ' 年 ' : '') + (m % 12 || m < 12 ? m % 12 + ' 个月' : ''); };
    var mx = x ? x[1] : 1;
    o.innerHTML = (x && y ? '固定还可以少付利息<strong>' + fmt(Math.max(0, x[1] - y[1])) + '</strong>' : '') +
      '<div class="bars"><div><span><b>只还最低</b>' + (x ? len(x[0]) + '，利息 ' + fmt(x[1]) : '还不完') + '</span><i style="--w:100%"></i></div><div><span><b>每月 ' + (f > 0 ? fmt(f) : '—') + '</b>' + (y ? len(y[0]) + '，利息 ' + fmt(y[1]) : '还不完，请提高金额') + '</span><i style="--w:' + (y ? Math.max(2, Math.min(100, y[1] / mx * 100)) : 100) + '%"></i></div></div>' +
      note('最低还款以“比例或 50，取较高者”计算，实际算法看银行。');
  }
  function calcComp() {
    var p = val('ia'), r = val('ib'), y = val('ic'), q = val('id'), o = $('io');
    if (!(p > 0 && r >= 0 && y > 0 && y <= 70)) { o.innerHTML = note('请填入每月投入、回报率和 70 年以内的年数'); return; }
    function fv(n) { var m = r / 1200, k = Math.round(n * 12); return m ? p * (Math.pow(1 + m, k) - 1) / m : p * k; }
    var a = fv(y), l = Math.max(0, y - 10), b = l ? fv(l) : 0, real = a / Math.pow(1 + (q > 0 ? q : 0) / 100, y);
    var bar = function (n, v, c) { return '<div' + (c ? ' class="pale"' : '') + '><span><b>' + n + '</b>' + fmt(v) + '</span><i style="--w:' + v / a * 100 + '%"></i></div>'; };
    o.innerHTML = y + ' 年后大约<strong>' + fmt(a) + '</strong><div class="bars">' + bar('现在开始', a) + bar('其中本金', p * 12 * y, 1) + (l ? bar('晚十年开始', b) + bar('其中本金', p * 12 * l, 1) : '') + '</div>' +
      row('以今天的购买力来看', fmt(real)) + note('假设每个月底投入、每年回报一样、没有扣费用。真实结果会高低起伏，也可能亏损。');
  }
  function bindTools() {
    [[calcPay, 'pw pg py'], [calcHour, 'ha hb hc hd he hf hg hh'], [calcBud, 'ba bn bw'], [calcEm, 'ea eb ec ed'], [calcCard, 'ca cb cc cd'], [calcComp, 'ia ib ic id']].forEach(function (t) {
      t[1].split(' ').forEach(function (id) { $(id).addEventListener('input', t[0]); $(id).addEventListener('change', t[0]); });
      t[0]();
    });
  }

  // ---------- 平衡轮 ----------
  var DIM = [
    ['工作成长', 7, 'learn', '这周挑一件工作做到比上次好一点，下班前写一行成果记录。'],
    ['收入和理财', 5, 'budget', '设定一笔发薪隔天的自动转账，金额小没关系。'],
    ['身体', 4, 'health', '明天午饭后走十五分钟，今晚早半小时关手机。'],
    ['情绪', 6, 'health', '把最烦的一件事写下来，分成能决定的和不能决定的。'],
    ['家人', 6, 'family', '打一通没有事情要拜托的电话回家。'],
    ['感情和朋友', 5, 'hobby', '约一个朋友，讯息里写明时间和地点。'],
    ['兴趣', 3, 'hobby', '在日历上订一个两小时的时段，写上要做什么。'],
    ['方向感', 5, 'plan', '写下“十年后一个满意的星期二”，十分钟就好。']
  ];
  var scores = load('fresh-wheel', null), log = load('fresh-wheel-log', []);
  if (!Array.isArray(scores) || scores.length !== 8) scores = DIM.map(function (d) { return d[1]; });
  if (!Array.isArray(log)) log = [];
  function pt(i, v) { var a = (i * 45 - 90) * Math.PI / 180; return [210 + Math.cos(a) * v * 14.5, 200 + Math.sin(a) * v * 14.5]; }
  function poly(s) { return s.map(function (v, i) { return pt(i, v).map(function (n) { return n.toFixed(1); }).join(','); }).join(' '); }
  function drawWheel() {
    var last = log[log.length - 1], g = '';
    [2, 4, 6, 8, 10].forEach(function (v) { g += '<circle cx="210" cy="200" r="' + v * 14.5 + '" fill="none" stroke="var(--line)" stroke-width="' + (v === 10 ? 2 : 1) + '"/>'; });
    DIM.forEach(function (d, i) { var e = pt(i, 10); g += '<line x1="210" y1="200" x2="' + e[0] + '" y2="' + e[1] + '" stroke="var(--line)"/>'; });
    if (last) g += '<polygon points="' + poly(last.s) + '" fill="none" stroke="var(--muted)" stroke-width="2" stroke-dasharray="5 5"/>';
    g += '<polygon points="' + poly(scores) + '" fill="var(--c)" fill-opacity=".24" stroke="var(--c)" stroke-width="4" stroke-linejoin="round"/>';
    DIM.forEach(function (d, i) {
      var p = pt(i, scores[i]), e = pt(i, 11.4), an = Math.abs(e[0] - 210) < 8 ? 'middle' : e[0] > 210 ? 'start' : 'end';
      g += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="6" fill="var(--c)"/><text x="' + e[0] + '" y="' + (e[1] + 5) + '" text-anchor="' + an + '" fill="var(--ink)">' + d[0] + '</text>';
    });
    $('wsvg').innerHTML = g;
    var low = scores.map(function (v, i) { return [v, i]; }).sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; }).slice(0, 2);
    $('wtip').innerHTML = '<div class="box todo"><b class="t">目前最低的两块</b><ul>' + low.map(function (l) { var d = DIM[l[1]]; return '<li><b>' + d[0] + ' ' + l[0] + ' 分</b>：' + d[3] + '<a href="#' + d[2] + '">去看这一站</a></li>'; }).join('') + '</ul>先问自己：是暂时选择放下，还是不知不觉忘了？只挑一块来做。</div>';
    $('wlog').textContent = last ? '已记录 ' + log.length + ' 次，虚线是上次（' + last.d + '）。记录只留在这台设备的浏览器里。' : '记下分数后，下次会用虚线显示上次的形状。建议每三个月做一次。';
    $('wclear').classList.toggle('hidden', !log.length);
  }
  function bindWheel() {
    $('wrows').innerHTML = DIM.map(function (d, i) { return '<label for="w' + i + '">' + d[0] + '<input id="w' + i + '" type="range" min="1" max="10" value="' + scores[i] + '"><output>' + scores[i] + '</output></label>'; }).join('');
    $('wrows').addEventListener('input', function (e) {
      var i = +e.target.id.slice(1); scores[i] = +e.target.value; e.target.nextElementSibling.textContent = e.target.value; save('fresh-wheel', scores); drawWheel();
    });
    $('wsave').addEventListener('click', function () {
      var n = new Date(); log.push({ d: n.getFullYear() + '-' + (n.getMonth() + 1) + '-' + n.getDate(), s: scores.slice() }); log = log.slice(-24); save('fresh-wheel-log', log); drawWheel();
    });
    $('wclear').addEventListener('click', function () { log = []; save('fresh-wheel-log', log); drawWheel(); });
    drawWheel();
  }

  // ---------- 话术 ----------
  var pcat = '全部';
  function renderPhrases() {
    var P = window.PHRASES, cats = ['全部']; P.forEach(function (p) { if (cats.indexOf(p.c) < 0) cats.push(p.c); });
    $('pcats').innerHTML = cats.map(function (c) { return '<button type="button" aria-pressed="' + (c === pcat) + '" class="' + (c === pcat ? 'on' : '') + '">' + c + '</button>'; }).join('');
    $('plist').innerHTML = P.map(function (p, i) {
      if (pcat !== '全部' && p.c !== pcat) return '';
      return '<section class="ph"><h3>' + esc(p.s) + '</h3><p class="bad">' + esc(p.b) + '</p><p class="good">' + esc(p.g) + '</p><p class="why">' + esc(p.w) + '</p><button type="button" class="copy" data-i="' + i + '">复制这段话</button></section>';
    }).join('');
  }
  function bindPhrases() {
    renderPhrases();
    $('pcats').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) { pcat = b.textContent; renderPhrases(); } });
    $('plist').addEventListener('click', function (e) {
      var b = e.target.closest('.copy'); if (!b) return;
      copyFrom(b, window.PHRASES[+b.dataset.i].g, b.parentNode.querySelector('.good'));
    });
  }

  // ---------- 清单 ----------
  var ticks = load('fresh-lists', {}) || {};
  function countTxt(l) { var n = l[2].filter(function (_, i) { return ticks[l[0] + i]; }).length; return n + ' / ' + l[2].length; }
  function bindLists() {
    var L = window.LISTS;
    $('clists').innerHTML = L.map(function (l, k) {
      return '<details class="cl"' + (k < 2 ? ' open' : '') + '><summary>' + esc(l[1]) + '<span id="n-' + l[0] + '">' + countTxt(l) + '</span></summary>' + l[2].map(function (t, i) {
        var id = l[0] + i; return '<label for="k-' + id + '"><input type="checkbox" id="k-' + id + '" data-k="' + id + '" data-l="' + k + '"' + (ticks[id] ? ' checked' : '') + '><span>' + esc(t) + '</span></label>';
      }).join('') + '</details>';
    }).join('');
    $('clists').addEventListener('change', function (e) {
      var k = e.target.dataset.k; if (!k) return;
      if (e.target.checked) ticks[k] = 1; else delete ticks[k];
      save('fresh-lists', ticks); var l = L[+e.target.dataset.l]; $('n-' + l[0]).textContent = countTxt(l);
    });
  }

  // ---------- 自测 ----------
  QUIZ.forEach(function (q, i) { q.key = q.ch + QUIZ.slice(0, i).filter(function (x) { return x.ch === q.ch; }).length; });
  (function () { // 固定的打乱方式，每次打开都一样
    var seed = 11; function rnd() { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; }
    QUIZ.forEach(function (q) {
      var ix = q.o.map(function (_, i) { return i; });
      for (var i = ix.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)), t = ix[i]; ix[i] = ix[j]; ix[j] = t; }
      q.a = ix.indexOf(q.a); q.o = ix.map(function (i) { return q.o[i]; });
    });
  })();
  var quizScope = 'direction', answers = load('fresh-quiz', {}) || {};
  function inScope(q) { return quizScope === 'all' || q.ch === quizScope; }
  function buildQuiz() {
    $('qsel').innerHTML = '<option value="all">全部 ' + QUIZ.length + ' 题</option>' + CH.map(function (c) { return '<option value="' + c.id + '">' + esc(c.title) + '</option>'; }).join('');
    $('qsel').addEventListener('change', function () { quizScope = this.value; renderQuiz(); });
    $('qreset').addEventListener('click', function () { QUIZ.forEach(function (q) { if (inScope(q)) delete answers[q.key]; }); save('fresh-quiz', answers); renderQuiz(); });
    $('qlist').addEventListener('click', function (e) {
      var b = e.target.closest('button[data-q]'); if (!b || b.dataset.q in answers) return;
      answers[b.dataset.q] = +b.dataset.o; save('fresh-quiz', answers); renderQuiz();
    });
  }
  function renderQuiz() {
    $('qsel').value = quizScope;
    var total = 0, tried = 0, right = 0;
    $('qlist').innerHTML = QUIZ.map(function (q) {
      if (!inScope(q)) return '';
      total++;
      var c = CH.find(function (x) { return x.id === q.ch; }), has = q.key in answers, an = answers[q.key];
      if (has) { tried++; if (an === q.a) right++; }
      return '<div class="qc" data-p="' + c.p + '"><div class="tag">' + esc(c.title) + '</div><p class="q">' + esc(q.q) + '</p><div class="opts">' + q.o.map(function (o, k) {
        return '<button type="button" data-q="' + q.key + '" data-o="' + k + '" class="' + (has ? k === q.a ? 'right' : k === an ? 'wrong' : '' : '') + '"' + (has ? ' disabled' : '') + '>' + esc(o) + '</button>';
      }).join('') + '</div>' + (has ? '<p class="why"><b>' + (an === q.a ? '答对了。' : '再想一下：') + '</b>' + esc(q.w) + '</p>' : '') + '</div>';
    }).join('');
    $('score').textContent = '已答 ' + tried + ' / ' + total + '，答对 ' + right;
  }

  // ---------- 术语 ----------
  function renderGloss() {
    var k = $('gsearch').value.trim().toLowerCase();
    var r = window.GLOSSARY.filter(function (g) { return !k || g.join(' ').toLowerCase().indexOf(k) >= 0; });
    $('glist').innerHTML = r.length ? r.map(function (g) { return '<div><dt>' + esc(g[0]) + '<span>' + esc(g[1]) + '</span></dt><dd>' + esc(g[2]) + '</dd></div>'; }).join('') : '<div><dd>没有找到，换个词试试。</dd></div>';
  }

  // ---------- 启动 ----------
  buildNav(); buildHome(); bindTools(); bindWheel(); bindPhrases(); bindLists(); buildQuiz(); renderGloss();
  $('helpb').innerHTML = window.HELP;
  $('gsearch').addEventListener('input', renderGloss);
  $('ssearch').addEventListener('input', runSearch);
  $('slist').addEventListener('click', function (e) { var a = e.target.closest('a[data-k]'); if (a) { pendingSec = +a.dataset.k; pendingFaq = a.dataset.f ? +a.dataset.f : null; } });
  $('chb').addEventListener('click', function (e) { var b = e.target.closest('.copy'); if (b) { var pre = b.closest('.tpl').querySelector('pre'); copyFrom(b, pre.textContent, pre); } });
  $('toc').addEventListener('click', function (e) { var a = e.target.closest('a'); if (!a) return; e.preventDefault(); closeToc(); heads[+a.dataset.s].scrollIntoView(); });
  $('secbtn').addEventListener('click', function () { var o = $('toc').classList.toggle('open'); this.setAttribute('aria-expanded', o ? 'true' : 'false'); });
  $('menuBtn').addEventListener('click', function () { var o = $('nav').classList.toggle('open'); this.setAttribute('aria-expanded', o ? 'true' : 'false'); });
  $('fsBtn').addEventListener('click', function () { toggleFs($('fsz').classList.contains('hidden')); });
  $('fsz').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) setFs(+b.dataset.fs); });
  setFs([1, 2, 3, 4].indexOf(load('fresh-fs', 2)) >= 0 ? load('fresh-fs', 2) : 2);
  document.addEventListener('click', function (e) {
    if ($('nav').classList.contains('open') && !e.target.closest('#nav') && !e.target.closest('#menuBtn')) closeNav();
    if (!$('fsz').classList.contains('hidden') && !e.target.closest('#fsz') && !e.target.closest('#fsBtn')) toggleFs(false);
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { closeNav(); closeToc(); toggleFs(false); } });
  function toContents(e) {
    e.preventDefault(); if (current !== 'home') { location.hash = 'home'; }
    setTimeout(function () { $('contents').scrollIntoView(); }, current === 'home' ? 0 : 60);
  }
  document.querySelector('a[href="#contents"]').addEventListener('click', toContents);
  $('footc').addEventListener('click', toContents);
  if (mem.v !== 2) mem.ys = {}; // 版面换过，旧的阅读位置不再准确
  $('resume').addEventListener('click', function () { if (mem.ch) { restoreFor = mem.ch; restoreY = mem.ys[mem.ch] || 0; } });
  window.addEventListener('hashchange', show);
  // 打开时回到上次离开的页面和位置
  var start = (location.hash || '').slice(1);
  if (mem.h && (!start || start === mem.h)) {
    restoreFor = mem.h; restoreY = mem.ys[mem.h] || 0;
    if (!start && mem.h !== 'home') { try { history.replaceState(null, '', '#' + mem.h); } catch (e) { location.hash = mem.h; } }
  }
  show();
  var st = null, tk = false;
  window.addEventListener('scroll', function () {
    if (!tk) { tk = true; requestAnimationFrame(function () { tk = false; track(); }); }
    if (st) return;
    st = setTimeout(function () { st = null; if (current) { mem.ys[current] = Math.round(window.scrollY || 0); save('fresh-mem', mem); } }, 300);
  }, { passive: true });
})();
