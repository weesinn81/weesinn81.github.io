(function () {
  'use strict';
  var CH = window.CH, EL = window.ELEMENTS, CATS = window.CATS, QUIZ = window.QUIZ, GLOSS = window.GLOSSARY;
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };

  // ---------- 化学式与公式排版 ----------
  function fmtChem(s) {
    return s.replace(/\^\{([^}]+)\}/g, '<sup>$1</sup>')
      .replace(/\^(\d*[+\-−])/g, function (_, x) { return '<sup>' + x.replace('-', '−') + '</sup>'; })
      .replace(/([A-Za-z)\]])(\d+)/g, '$1<sub>$2</sub>');
  }
  function fmtMath(s) {
    return s.replace(/\^\{([^}]+)\}/g, '<sup>$1</sup>').replace(/_\{([^}]+)\}/g, '<sub>$1</sub>');
  }
  function typeset(root) {
    root.querySelectorAll('c').forEach(function (e) { if (!e.dataset.f) { e.innerHTML = fmtChem(e.innerHTML); e.dataset.f = 1; } });
    root.querySelectorAll('m').forEach(function (e) { if (!e.dataset.f) { e.innerHTML = fmtMath(e.innerHTML); e.dataset.f = 1; } });
  }

  // ---------- 学习进度（只存在本机浏览器） ----------
  var done = [];
  try { done = JSON.parse(localStorage.getItem('chem-done') || '[]'); } catch (e) { done = []; }
  if (!Array.isArray(done)) done = [];
  function saveDone() { try { localStorage.setItem('chem-done', JSON.stringify(done)); } catch (e) { /* 存不了就只在本次访问中有效 */ } }

  // ---------- 记住上次读到哪里（只存在本机浏览器） ----------
  var mem = {};
  try { mem = JSON.parse(localStorage.getItem('chem-mem') || '{}') || {}; } catch (e) { mem = {}; }
  if (!mem.ys) mem.ys = {};
  function savePos() { try { localStorage.setItem('chem-mem', JSON.stringify(mem)); } catch (e) { /* 存不了就算了 */ } }
  var restoreFor = null, restoreY = 0;

  // ---------- 目录 ----------
  function buildNav() {
    var html = '', part = '';
    CH.forEach(function (c, i) {
      if (c.part !== part) { part = c.part; html += '<div class="grp">' + esc(part) + '</div>'; }
      html += '<a href="#' + c.id + '" data-v="' + c.id + '"><span class="n">' + (i + 1 < 10 ? '0' : '') + (i + 1) + '</span><span>' + esc(c.title) + '</span>' +
        (done.indexOf(c.id) >= 0 ? '<span class="ok" title="已学">✓</span>' : '') + '</a>';
    });
    $('navch').innerHTML = html;
    var n = CH.filter(function (c) { return done.indexOf(c.id) >= 0; }).length;
    $('progtxt').textContent = n ? '已学 ' + n + ' / ' + CH.length + ' 章' : '读完一章后点“标记为已学”，进度保存在本机浏览器';
    document.querySelector('#bar i').style.width = (n / CH.length * 100) + '%';
  }

  // ---------- 路由 ----------
  var VIEWS = ['home', 'ptable', 'tools', 'quiz', 'glossary'];
  var current = null;
  function show() {
    var h = (location.hash || '#home').slice(1);
    var idx = CH.findIndex(function (c) { return c.id === h; });
    if (idx < 0 && VIEWS.indexOf(h) < 0) h = 'home';
    ['home', 'chapter', 'ptable', 'tools', 'quiz', 'glossary'].forEach(function (v) {
      $('view-' + v).classList.toggle('hidden', idx >= 0 ? v !== 'chapter' : v !== h);
    });
    if (idx >= 0) renderChapter(idx);
    document.querySelectorAll('#nav a').forEach(function (a) { a.classList.toggle('on', a.dataset.v === h); });
    $('nav').classList.remove('open'); $('menuBtn').setAttribute('aria-expanded', 'false');
    var changed = current !== h, y = 0;
    if (restoreFor === h) y = restoreY;
    restoreFor = null;
    current = h;
    if (changed) {
      window.scrollTo(0, y);
      if (y) setTimeout(function () { if (current === h) window.scrollTo(0, y); }, 400);
    }
    mem.h = h; if (idx >= 0) mem.ch = h;
    mem.ys[h] = y; savePos();
    var r = $('resume'), ci = CH.findIndex(function (c) { return c.id === mem.ch; });
    if (ci >= 0) {
      r.classList.remove('hidden');
      r.querySelector('a').href = '#' + mem.ch;
      r.querySelector('a').textContent = '继续阅读：第 ' + (ci + 1) + ' 章 ' + CH[ci].title + ' →';
    }
  }
  function renderChapter(i) {
    var c = CH[i];
    $('chk').textContent = '第 ' + (i + 1) + ' 章 · ' + c.part.replace(/^.\s/, '');
    $('cht').textContent = c.title;
    $('chl').textContent = c.lead;
    $('chb').innerHTML = c.html;
    typeset($('chb'));
    var p = CH[i - 1], n = CH[i + 1];
    $('prev').href = p ? '#' + p.id : '#home'; $('prev').textContent = p ? '← ' + p.title : '← 课程首页';
    $('next').href = n ? '#' + n.id : '#quiz'; $('next').textContent = n ? n.title + ' →' : '去做自测 →';
    var d = done.indexOf(c.id) >= 0;
    $('done').textContent = d ? '已学 ✓（点击取消）' : '标记为已学';
    $('done').classList.toggle('ghost', d);
    $('done').onclick = function () {
      var k = done.indexOf(c.id);
      if (k >= 0) done.splice(k, 1); else done.push(c.id);
      saveDone(); buildNav(); renderChapter(i);
      document.querySelectorAll('#nav a').forEach(function (a) { a.classList.toggle('on', a.dataset.v === c.id); });
    };
    $('toquiz').onclick = function () { quizScope = c.id; };
  }

  // ---------- 周期表 ----------
  function pos(z) {
    if (z === 1) return [1, 1]; if (z === 2) return [1, 18];
    if (z <= 4) return [2, z - 2]; if (z <= 10) return [2, z + 8];
    if (z <= 12) return [3, z - 10]; if (z <= 18) return [3, z];
    if (z <= 36) return [4, z - 18]; if (z <= 54) return [5, z - 36];
    if (z <= 56) return [6, z - 54]; if (z <= 71) return [9, z - 54];
    if (z <= 86) return [6, z - 68];
    if (z <= 88) return [7, z - 86]; if (z <= 103) return [10, z - 86];
    return [7, z - 100];
  }
  var ORDER = ['1s', '2s', '2p', '3s', '3p', '4s', '3d', '4p', '5s', '4d', '5p', '6s', '4f', '5d', '6p', '7s', '5f', '6d', '7p'];
  var CAP = { s: 2, p: 6, d: 10, f: 14 };
  var CORES = [[86, 'Rn'], [54, 'Xe'], [36, 'Kr'], [18, 'Ar'], [10, 'Ne'], [2, 'He']];
  function config(z) {
    var s = window.CONFIG_EX[z];
    if (!s) {
      var core = CORES.find(function (c) { return c[0] < z; });
      var left = z, skip = core ? core[0] : 0, parts = [];
      ORDER.forEach(function (o) {
        if (left <= 0) return;
        var k = Math.min(CAP[o[1]], left); left -= k;
        if (skip >= k) { skip -= k; return; }
        parts.push(o + k);
      });
      parts.sort(function (a, b) { return a[0] - b[0] || 'spdf'.indexOf(a[1]) - 'spdf'.indexOf(b[1]); });
      s = (core ? '[' + core[1] + '] ' : '') + parts.join(' ');
    }
    return s.replace(/([spdf])(\d+)/g, '$1<sup>$2</sup>');
  }
  function buildTable() {
    var html = '';
    EL.forEach(function (e) {
      var p = pos(e.z);
      html += '<button type="button" class="el ' + e.cat + '" data-z="' + e.z + '" style="grid-row:' + p[0] + ';grid-column:' + p[1] + '" aria-label="' + e.z + ' ' + e.zh + ' ' + e.sym + '">' +
        '<span class="z">' + e.z + '</span><span class="s">' + e.sym + '</span><span class="c">' + e.zh + '</span></button>';
    });
    html += '<div class="ph" style="grid-row:6;grid-column:3">57–71</div><div class="ph" style="grid-row:7;grid-column:3">89–103</div><div style="grid-row:8;grid-column:1/-1;height:10px"></div>';
    $('pt').innerHTML = html;
    $('legend').innerHTML = Object.keys(CATS).map(function (k) { return '<button type="button" class="' + k + '" data-c="' + k + '">' + CATS[k] + '</button>'; }).join('');
    $('pt').addEventListener('click', function (ev) { var b = ev.target.closest('.el'); if (b) selectEl(+b.dataset.z); });
    var active = null;
    $('legend').addEventListener('click', function (ev) {
      var b = ev.target.closest('button'); if (!b) return;
      active = active === b.dataset.c ? null : b.dataset.c;
      $('legend').querySelectorAll('button').forEach(function (x) { x.classList.toggle('on', x.dataset.c === active); });
      $('pt').querySelectorAll('.el').forEach(function (x) { x.classList.toggle('dim', !!active && !x.classList.contains(active)); });
    });
    selectEl(11);
  }
  function selectEl(z) {
    var e = EL[z - 1], p = pos(z);
    var period = p[0] === 9 ? 6 : p[0] === 10 ? 7 : p[0];
    var group = p[0] >= 9 ? '—' : p[1];
    $('pt').querySelectorAll('.el').forEach(function (x) { x.classList.toggle('sel', +x.dataset.z === z); });
    $('eldetail').innerHTML = '<div class="big ' + e.cat + '"><span>' + z + '</span><b>' + e.sym + '</b></div>' +
      '<h2>' + e.zh + ' <span style="font-family:var(--body);font-weight:400;color:var(--muted);font-size:.95rem">' + e.en + '</span></h2>' +
      '<dl><div><dt>相对原子质量</dt><dd>' + e.mass + '</dd></div><div><dt>类别</dt><dd style="font-family:var(--body)">' + CATS[e.cat] + '</dd></div>' +
      '<div><dt>周期 / 族</dt><dd>' + period + ' / ' + group + '</dd></div><div><dt>电负性</dt><dd>' + (e.eneg || '—') + '</dd></div>' +
      '<div style="grid-column:1/-1"><dt>基态电子排布</dt><dd>' + config(z) + '</dd></div></dl>';
  }

  // ---------- 计算工具 ----------
  var MASS = {};
  EL.forEach(function (e) { MASS[e.sym] = parseFloat(e.mass.replace(/[\[\]]/g, '')); });
  function parseFormula(f) {
    f = f.replace(/\s+/g, '').replace(/[.*•]/g, '·');
    if (!f) throw new Error('请输入化学式');
    var total = {};
    f.split('·').forEach(function (seg) {
      var m = /^(\d+)(.*)$/.exec(seg), mult = 1;
      if (m) { mult = +m[1]; seg = m[2]; }
      var i = 0;
      function group(close) {
        var counts = {};
        while (i < seg.length) {
          var ch = seg[i];
          if (ch === '(' || ch === '[') {
            i++; var inner = group(ch === '(' ? ')' : ']');
            var n = num();
            for (var k in inner) counts[k] = (counts[k] || 0) + inner[k] * n;
          } else if (ch === ')' || ch === ']') {
            if (ch !== close) throw new Error('括号不匹配');
            i++; return counts;
          } else if (/[A-Z]/.test(ch)) {
            var sym = ch; i++;
            if (i < seg.length && /[a-z]/.test(seg[i])) { sym += seg[i]; i++; }
            if (!(sym in MASS)) throw new Error('不认识的元素符号：' + sym + '（注意大小写）');
            counts[sym] = (counts[sym] || 0) + num();
          } else throw new Error('无法识别的字符：' + ch);
        }
        if (close) throw new Error('括号不匹配');
        return counts;
      }
      function num() { var s = ''; while (i < seg.length && /\d/.test(seg[i])) s += seg[i++]; return s ? +s : 1; }
      var c = group(null);
      for (var k in c) total[k] = (total[k] || 0) + c[k] * mult;
    });
    return total;
  }
  function sig(x, n) {
    if (!isFinite(x)) return '—';
    if (x === 0) return '0';
    var a = Math.abs(x);
    if (a >= 1e5 || a < 1e-3) { var p = x.toExponential(n - 1).split('e'); return p[0] + '×10<sup>' + p[1].replace('+', '').replace('-', '−') + '</sup>'; }
    return String(parseFloat(x.toPrecision(n)));
  }
  var val = function (id) { return parseFloat($(id).value); };
  function calcMM() {
    try {
      var c = parseFormula($('mmf').value), M = 0, k;
      for (k in c) M += c[k] * MASS[k];
      var rows = Object.keys(c).map(function (k) { return k + ' ' + (c[k] * MASS[k] / M * 100).toFixed(2) + '%'; }).join('　');
      var g = val('mmg');
      $('mmo').innerHTML = 'M = ' + M.toFixed(3) + ' g/mol<small>质量分数：' + rows + '</small>' +
        (g > 0 ? '<small>' + g + ' g 相当于 ' + sig(g / M, 4) + ' mol，约 ' + sig(g / M * 6.02214076e23, 3) + ' 个化学式单元</small>' : '');
    } catch (e) { $('mmo').innerHTML = '<small>' + esc(e.message) + '</small>'; }
  }
  function calcPH() {
    var t = $('pht').value, c = val('phc'), pk = val('phk'), cb = val('phb'), Kw = 1e-14, ph, note = '';
    var needK = t !== 'sa' && t !== 'sb';
    $('phk').disabled = !needK; $('phb').disabled = t !== 'bf';
    if (!(c > 0) || (needK && !isFinite(pk)) || (t === 'bf' && !(cb > 0))) { $('pho').innerHTML = '<small>请填入大于 0 的浓度' + (needK ? '和 pKa' : '') + '</small>'; return; }
    var Ka = Math.pow(10, -pk), x;
    if (t === 'sa') { x = (c + Math.sqrt(c * c + 4 * Kw)) / 2; ph = -Math.log10(x); note = '完全电离，[H⁺] ≈ c'; }
    else if (t === 'sb') { x = (c + Math.sqrt(c * c + 4 * Kw)) / 2; ph = 14 + Math.log10(x); note = '完全电离，[OH⁻] ≈ c'; }
    else if (t === 'wa') { x = (-Ka + Math.sqrt(Ka * Ka + 4 * Ka * c)) / 2; ph = -Math.log10(x); note = '解 x²/(c−x) = Ka，电离度 ' + sig(x / c * 100, 2) + '%'; }
    else if (t === 'wb') { var Kb = Kw / Ka; x = (-Kb + Math.sqrt(Kb * Kb + 4 * Kb * c)) / 2; ph = 14 + Math.log10(x); note = 'Kb = Kw/Ka = ' + sig(Kb, 2) + '，电离度 ' + sig(x / c * 100, 2) + '%'; }
    else { ph = pk + Math.log10(cb / c); note = 'pH = pKa + log([A⁻]/[HA])' + (Math.abs(ph - pk) > 1 ? '；已超出 pKa ± 1，缓冲能力弱' : ''); }
    $('pho').innerHTML = 'pH = ' + ph.toFixed(2) + '<small>' + note + '</small>';
  }
  function calcDil() {
    var c1 = val('dc1'), c2 = val('dc2'), v2 = val('dv2');
    if (!(c1 > 0 && c2 > 0 && v2 > 0)) { $('do').innerHTML = '<small>三个数都要大于 0</small>'; return; }
    if (c2 > c1) { $('do').innerHTML = '<small>目标浓度不能高于浓溶液的浓度</small>'; return; }
    var v1 = c2 * v2 / c1;
    $('do').innerHTML = '取浓溶液 ' + sig(v1, 3) + ' mL<small>加溶剂定容到 ' + v2 + ' mL，稀释 ' + sig(c1 / c2, 3) + ' 倍</small>';
  }
  function calcGas() {
    var p = val('gp'), v = val('gv'), T = val('gt') + 273.15;
    if (!(p > 0 && v > 0 && T > 0)) { $('go').innerHTML = '<small>压强和体积要大于 0，温度要高于 −273.15 °C</small>'; return; }
    var n = p * v / (8.314462 * T);
    $('go').innerHTML = 'n = ' + sig(n, 4) + ' mol<small>约 ' + sig(n * 6.02214076e23, 3) + ' 个分子；该条件下摩尔体积 ' + sig(v / n, 4) + ' L/mol</small>';
  }
  function calcThermo() {
    var H = val('th'), S = val('ts'), T = val('tt') + 273.15;
    if (!isFinite(H) || !isFinite(S) || !(T > 0)) { $('to').innerHTML = '<small>请填入 ΔH°、ΔS° 和温度</small>'; return; }
    var G = H - T * S / 1000, lnK = -G * 1000 / (8.314462 * T), K = Math.exp(lnK);
    var kt = isFinite(K) && K > 0 ? sig(K, 2) : '10<sup>' + Math.round(lnK / Math.LN10) + '</sup>';
    var turn = '';
    if (S !== 0 && H / S > 0) { var Tc = H * 1000 / S; turn = 'ΔG° 在 ' + Math.round(Tc - 273.15) + ' °C 变号，' + (H < 0 ? '低于' : '高于') + '此温度时 K > 1'; }
    else turn = H < 0 ? '任何温度下 ΔG° 都为负' : '任何温度下 ΔG° 都为正';
    $('to').innerHTML = 'ΔG° = ' + G.toFixed(1) + ' kJ/mol　K ≈ ' + kt + '<small>' + turn + '（假定 ΔH°、ΔS° 不随温度变化）</small>';
  }
  function bindTools() {
    [['mmf', calcMM], ['mmg', calcMM], ['pht', calcPH], ['phc', calcPH], ['phk', calcPH], ['phb', calcPH], ['dc1', calcDil], ['dc2', calcDil], ['dv2', calcDil],
      ['gp', calcGas], ['gv', calcGas], ['gt', calcGas], ['th', calcThermo], ['ts', calcThermo], ['tt', calcThermo]].forEach(function (p) {
      $(p[0]).addEventListener('input', p[1]); $(p[0]).addEventListener('change', p[1]);
    });
    calcMM(); calcPH(); calcDil(); calcGas(); calcThermo();
  }

  // ---------- 自测 ----------
  // 打乱每道题的选项顺序（固定的打乱方式，每次打开都一样）
  (function () {
    var seed = 7;
    function rnd() { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; }
    QUIZ.forEach(function (q) {
      var idx = q.o.map(function (_, i) { return i; });
      for (var i = idx.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)); var t = idx[i]; idx[i] = idx[j]; idx[j] = t; }
      q.o = idx.map(function (i) { return q.o[i]; });
      q.a = idx.indexOf(q.a);
    });
  })();
  var quizScope = 'all', answers = {};
  function buildQuiz() {
    $('qsel').innerHTML = '<option value="all">全部 ' + QUIZ.length + ' 题</option>' + CH.map(function (c, i) { return '<option value="' + c.id + '">第 ' + (i + 1) + ' 章 ' + esc(c.title) + '</option>'; }).join('');
    $('qsel').addEventListener('change', function () { quizScope = this.value; renderQuiz(); });
    $('qreset').addEventListener('click', function () {
      QUIZ.forEach(function (q, i) { if (quizScope === 'all' || q.ch === quizScope) delete answers[i]; });
      renderQuiz();
    });
    $('qlist').addEventListener('click', function (ev) {
      var b = ev.target.closest('button[data-q]'); if (!b) return;
      var qi = +b.dataset.q; if (qi in answers) return;
      answers[qi] = +b.dataset.o; renderQuiz();
    });
  }
  function renderQuiz() {
    $('qsel').value = quizScope;
    var html = '', total = 0, tried = 0, right = 0;
    QUIZ.forEach(function (q, i) {
      if (quizScope !== 'all' && q.ch !== quizScope) return;
      total++;
      var ci = CH.findIndex(function (c) { return c.id === q.ch; }), ans = answers[i], has = i in answers;
      if (has) { tried++; if (ans === q.a) right++; }
      html += '<div class="qc"><div class="tag">第 ' + (ci + 1) + ' 章 · ' + esc(CH[ci].title) + '</div><p class="q">' + esc(q.q) + '</p><div class="opts">' +
        q.o.map(function (o, k) {
          var cls = has ? (k === q.a ? 'right' : (k === ans ? 'wrong' : '')) : '';
          return '<button type="button" data-q="' + i + '" data-o="' + k + '" class="' + cls + '"' + (has ? ' disabled' : '') + '>' + 'ABCD'[k] + '. ' + esc(o) + '</button>';
        }).join('') + '</div>' +
        (has ? '<p class="why">' + (ans === q.a ? '答对了。' : '正确答案是 ' + 'ABCD'[q.a] + '。') + esc(q.w) + '</p>' : '') + '</div>';
    });
    $('qlist').innerHTML = html;
    $('score').textContent = '已答 ' + tried + ' / ' + total + '，答对 ' + right;
  }

  // ---------- 术语 ----------
  function renderGloss() {
    var k = $('gsearch').value.trim().toLowerCase();
    var rows = GLOSS.filter(function (g) { return !k || (g[0] + g[1] + g[2]).toLowerCase().indexOf(k) >= 0; });
    $('glist').innerHTML = rows.length ? rows.map(function (g) { return '<div><dt>' + esc(g[0]) + '<span>' + esc(g[1]) + '</span></dt><dd>' + esc(g[2]) + '</dd></div>'; }).join('')
      : '<div><dd>没有匹配的术语，换个词试试。</dd></div>';
  }

  // ---------- 启动 ----------
  buildNav(); buildTable(); bindTools(); buildQuiz(); renderGloss();
  typeset(document);
  $('gsearch').addEventListener('input', renderGloss);
  $('menuBtn').addEventListener('click', function () {
    var o = $('nav').classList.toggle('open'); this.setAttribute('aria-expanded', o ? 'true' : 'false');
  });
  document.addEventListener('click', function (ev) {
    if ($('nav').classList.contains('open') && !ev.target.closest('#nav') && !ev.target.closest('#menuBtn')) $('nav').classList.remove('open');
  });
  window.addEventListener('hashchange', function () { show(); if ((location.hash || '').slice(1) === 'quiz') renderQuiz(); });
  $('resume').querySelector('a').addEventListener('click', function () { restoreFor = mem.ch; restoreY = mem.ys[mem.ch] || 0; });
  // 打开时回到上次离开的页面和位置
  var startHash = (location.hash || '').slice(1);
  if (mem.h && (!startHash || startHash === mem.h)) {
    restoreFor = mem.h; restoreY = mem.ys[mem.h] || 0;
    if (!startHash && mem.h !== 'home') { try { history.replaceState(null, '', '#' + mem.h); } catch (e) { location.hash = mem.h; } }
  }
  show(); renderQuiz();
  var st = null;
  window.addEventListener('scroll', function () {
    if (st) return;
    st = setTimeout(function () { st = null; if (current) { mem.ys[current] = Math.round(window.scrollY || document.documentElement.scrollTop || 0); savePos(); } }, 300);
  }, { passive: true });
})();
