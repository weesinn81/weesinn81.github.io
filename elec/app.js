// 路由、目录、阅读位置记忆、学习进度、自测题、术语表、计算器。
(function () {
  const $ = id => document.getElementById(id);
  const LS = {
    get(k, d) { try { const v = localStorage.getItem('ee.' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('ee.' + k, JSON.stringify(v)); } catch (e) { } }
  };
  const CH = window.CH, QZ = window.QZ, GL = window.GL, FIG = window.FIG;
  const done = new Set(LS.get('done', []));
  const STATIC = ['home', 'symbols', 'tools', 'quiz', 'glossary'];
  const NAMES = { home: '课程首页', symbols: '元件符号表', tools: '电路计算器', quiz: '自测题', glossary: '术语表' };
  const num = i => String(i + 1).padStart(2, '0');

  // <m> 里的 _x、_{xx}、^2、^{xx} 变成上下标；<fig> 换成图
  const fmtM = s => s.replace(/_\{([^}]*)\}/g, '<sub>$1</sub>').replace(/\^\{([^}]*)\}/g, '<sup>$1</sup>').replace(/_([A-Za-z0-9])/g, '<sub>$1</sub>').replace(/\^([0-9])/g, '<sup>$1</sup>');
  const fmt = h => h.replace(/<m>([\s\S]*?)<\/m>/g, (_, x) => '<span class="m">' + fmtM(x) + '</span>')
    .replace(/<fig k="([\w-]+)" c="([^"]*)"><\/fig>/g, (_, k, c) => '<figure><div class="figw">' + (FIG[k] ? FIG[k]() : '') + '</div><figcaption>' + c + '</figcaption></figure>');

  // ---------- 目录与首页路线 ----------
  function drawNav() {
    let h = '', part = '';
    CH.forEach((c, i) => {
      if (c.part !== part) { part = c.part; h += '<div class="grp">' + part + '</div>'; }
      h += '<a href="#' + c.id + '" data-v="' + c.id + '" class="' + (done.has(c.id) ? 'done' : '') + '"><span class="n">' + (done.has(c.id) ? '✓' : num(i)) + '</span>' + c.title + '</a>';
    });
    $('navch').innerHTML = h;
    document.querySelectorAll('#nav a').forEach(a => a.classList.toggle('on', a.dataset.v === cur));
    const n = CH.filter(c => done.has(c.id)).length;
    $('progtxt').textContent = n ? '已学 ' + n + ' / ' + CH.length + ' 章' : '读完一章后点“标记为已学”';
    $('bar').firstElementChild.style.width = (100 * n / CH.length) + '%';
  }
  function drawRoute() {
    const parts = []; CH.forEach((c, i) => { let p = parts.find(x => x.t === c.part); if (!p) parts.push(p = { t: c.part, d: c.pd || '', s: i + 1, l: [] }); p.l.push(c); });
    $('route').innerHTML = parts.map(p => '<section><h3>' + p.t + '</h3><p>' + p.d + '</p><ol start="' + p.s + '">' + p.l.map(c => '<li><a href="#' + c.id + '">' + c.title + '</a></li>').join('') + '</ol></section>').join('');
  }

  // ---------- 自测题 ----------
  const qHTML = (q, i) => '<div class="qz" data-a="' + q.a + '"><p class="qq">' + (i + 1) + '. ' + fmt(q.q) + '</p>' + order(q).map(k => '<button type="button" data-k="' + k + '">' + fmt(q.o[k]) + '</button>').join('') + '<p class="why">' + fmt(q.e) + '</p></div>';
  // 选项顺序按题号固定打乱，避免正确答案总在同一位置
  function order(q) { let s = QZ.indexOf(q) * 7919 + 13; const o = q.o.map((_, k) => k); for (let i = o.length - 1; i > 0; i--) { s = (s * 1103515245 + 12345) % 2147483648; const j = s % (i + 1); [o[i], o[j]] = [o[j], o[i]]; } return o; }
  let nAns = 0, nOk = 0;
  document.addEventListener('click', e => {
    const b = e.target.closest('.qz button'); if (!b) return;
    const box = b.parentElement; if (box.classList.contains('ans')) return;
    const ok = b.dataset.k === box.dataset.a; nAns++; if (ok) nOk++;
    box.classList.add('ans');
    box.querySelectorAll('button').forEach(x => { x.disabled = true; if (x.dataset.k === box.dataset.a) x.classList.add('r'); else if (x === b) x.classList.add('w'); });
    $('score').textContent = ' 本次已答 ' + nAns + ' 题，答对 ' + nOk + ' 题。';
  });
  function drawQuiz() {
    $('quizall').innerHTML = CH.map((c, i) => '<h2>' + num(i) + ' ' + c.title + '</h2>' + QZ.filter(q => q.c === c.id).map(qHTML).join('')).join('');
  }

  // ---------- 术语表 ----------
  function drawGloss() {
    const k = $('gs').value.trim().toLowerCase();
    const l = GL.filter(g => !k || (g.t + g.en + g.d).toLowerCase().includes(k));
    $('gl').innerHTML = l.length ? l.map(g => '<dt>' + g.t + '<small>' + g.en + '</small></dt><dd>' + g.d + '</dd>').join('') : '<dd>没有找到。换一个词试试。</dd>';
  }
  $('gs').addEventListener('input', drawGloss);

  // ---------- 章节 ----------
  function drawChapter(i) {
    const c = CH[i], prev = CH[i - 1], next = CH[i + 1], qs = QZ.filter(q => q.c === c.id);
    $('view-ch').innerHTML = '<div class="kicker">第 ' + (i + 1) + ' 章 · ' + c.part + '</div><h1>' + c.title + '</h1><p class="lead">' + c.lead + '</p>' + fmt(c.html) +
      '<h2>本章自测</h2>' + qs.map(qHTML).join('') +
      '<div class="chfoot"><button type="button" class="btn ' + (done.has(c.id) ? 'ok' : '') + '" id="doneBtn">' + (done.has(c.id) ? '✓ 已学完（点击取消）' : '标记为已学') + '</button>' +
      '<span>' + (prev ? '<a class="btn ghost" href="#' + prev.id + '">← 上一章</a> ' : '') + (next ? '<a class="btn ghost" href="#' + next.id + '">下一章：' + next.title + ' →</a>' : '<a class="btn ghost" href="#home">回到首页</a>') + '</span></div>';
    $('doneBtn').onclick = () => { done.has(c.id) ? done.delete(c.id) : done.add(c.id); LS.set('done', [...done]); const y = scrollY; drawChapter(i); drawNav(); scrollTo(0, y); };
  }

  // ---------- 路由与阅读位置 ----------
  let cur = 'home', resumeY = null, quiet = 0;
  function route() {
    let v = location.hash.slice(1); const i = CH.findIndex(c => c.id === v);
    if (i < 0 && !STATIC.includes(v)) v = 'home';
    cur = v;
    document.querySelectorAll('.view').forEach(s => s.classList.remove('on'));
    if (i >= 0) { drawChapter(i); $('view-ch').classList.add('on'); } else $('view-' + v).classList.add('on');
    if (v === 'home') showResume();
    $('nav').classList.remove('open'); $('menuBtn').setAttribute('aria-expanded', 'false');
    drawNav();
    const on = document.querySelector('#nav a.on'); if (on && on.scrollIntoView) on.scrollIntoView({ block: 'nearest' });
    document.title = (i >= 0 ? CH[i].title + ' · ' : v !== 'home' ? NAMES[v] + ' · ' : '') + '电子学通识课';
    const y = resumeY; resumeY = null; quiet = Date.now() + 400;
    scrollTo(0, y || 0);
    if (y) setTimeout(() => scrollTo(0, y), 250); // 字体和图加载后再对一次位置
    if (v !== 'home') LS.set('last', { v: v, y: y || 0 });
  }
  function showResume() {
    const last = LS.get('last', null), box = $('resume');
    if (!last || last.v === 'home') { box.style.display = 'none'; return; }
    const i = CH.findIndex(c => c.id === last.v);
    $('resumeLink').textContent = (i >= 0 ? '第 ' + (i + 1) + ' 章 ' + CH[i].title : NAMES[last.v]) + '，点这里继续 →';
    $('resumeLink').href = '#' + last.v;
    $('resumeLink').onclick = () => { resumeY = last.y; };
    box.style.display = 'block';
  }
  let tmr = 0;
  addEventListener('scroll', () => {
    if (Date.now() < quiet || cur === 'home') return;
    clearTimeout(tmr); tmr = setTimeout(() => LS.set('last', { v: cur, y: Math.round(scrollY) }), 300);
  }, { passive: true });
  addEventListener('hashchange', route);
  $('menuBtn').onclick = () => { const o = $('nav').classList.toggle('open'); $('menuBtn').setAttribute('aria-expanded', o); };
  $('main').addEventListener('click', () => $('nav').classList.remove('open'));

  // ---------- 计算器 ----------
  const val = id => { const s = $(id).value.trim(); return s === '' ? NaN : Number(s); };
  function eng(x, u) {
    if (!isFinite(x)) return '—'; if (x === 0) return '0 ' + u;
    const P = [[1e9, 'G'], [1e6, 'M'], [1e3, 'k'], [1, ''], [1e-3, 'm'], [1e-6, 'µ'], [1e-9, 'n'], [1e-12, 'p']], a = Math.abs(x);
    for (const [f, p] of P) if (a >= f) return +(x / f).toPrecision(3) + ' ' + p + u;
    return x.toExponential(2) + ' ' + u;
  }
  const E24 = [10, 11, 12, 13, 15, 16, 18, 20, 22, 24, 27, 30, 33, 36, 39, 43, 47, 51, 56, 62, 68, 75, 82, 91];
  function e24up(r) { const d = Math.pow(10, Math.floor(Math.log10(r)) - 1); for (const e of E24) if (e * d >= r * 0.999) return e * d; return 100 * d; }
  const COL = [['黑', '#111'], ['棕', '#7a4a21'], ['红', '#d22'], ['橙', '#f80'], ['黄', '#fd0'], ['绿', '#2a2'], ['蓝', '#24c'], ['紫', '#82c'], ['灰', '#888'], ['白', '#fff'], ['金', '#c9a227'], ['银', '#bbb']];
  const TOL = [[1, '±1%'], [2, '±2%'], [10, '±5%'], [11, '±10%']];
  const calc = {
    ohm() {
      const v = val('o-v'), i = val('o-i'), r = val('o-r'), p = val('o-p'), n = [v, i, r, p].filter(x => !isNaN(x)).length;
      if (n !== 2) return $('o-out').textContent = '请正好填两个量。现在填了 ' + n + ' 个。';
      let V = v, I = i, R = r, Pw = p;
      if (!isNaN(v) && !isNaN(i)) { R = v / i; Pw = v * i; } else if (!isNaN(v) && !isNaN(r)) { I = v / r; Pw = v * v / r; } else if (!isNaN(v) && !isNaN(p)) { I = p / v; R = v * v / p; }
      else if (!isNaN(i) && !isNaN(r)) { V = i * r; Pw = i * i * r; } else if (!isNaN(i) && !isNaN(p)) { V = p / i; R = p / (i * i); } else { V = Math.sqrt(p * r); I = Math.sqrt(p / r); }
      $('o-out').textContent = 'V = ' + eng(V, 'V') + '　I = ' + eng(I, 'A') + '　R = ' + eng(R, 'Ω') + '　P = ' + eng(Pw, 'W');
    },
    div() {
      const v = val('d-v'), r1 = val('d-r1'), r2 = val('d-r2'), rl = val('d-rl');
      if ([v, r1, r2].some(isNaN) || r1 + r2 <= 0) return $('d-out').textContent = '请填输入电压、R1 和 R2。';
      const r2e = isNaN(rl) ? r2 : r2 * rl / (r2 + rl), vo = v * r2e / (r1 + r2e);
      $('d-out').innerHTML = '输出电压 ' + eng(vo, 'V') + (isNaN(rl) ? '（空载）' : '（带负载；空载时是 ' + eng(v * r2 / (r1 + r2), 'V') + '）') + '<br>流过 R1 的电流 ' + eng(v / (r1 + r2e), 'A') + '　等效内阻 ' + eng(r1 * r2 / (r1 + r2), 'Ω');
    },
    led() {
      const vs = val('l-vs'), vf = val('l-vf'), i = val('l-i') / 1000;
      if ([vs, vf, i].some(isNaN) || i <= 0) return $('l-out').textContent = '请填三个数。';
      if (vs <= vf) return $('l-out').textContent = '电源电压必须高于 LED 压降，否则点不亮。';
      const r = (vs - vf) / i, rs = e24up(r);
      $('l-out').innerHTML = '需要 ' + eng(r, 'Ω') + '，买得到的标准值取 ' + eng(rs, 'Ω') + '<br>电阻发热 ' + eng((vs - vf) * (vs - vf) / rs, 'W') + '，实际电流 ' + eng((vs - vf) / rs, 'A');
    },
    col() {
      const a = +$('c-1').value, b = +$('c-2').value, m = +$('c-3').value, t = +$('c-4').value;
      const mult = m === 10 ? 0.1 : m === 11 ? 0.01 : Math.pow(10, m);
      $('c-body').innerHTML = [a, b, m, t].map(k => '<i style="background:' + COL[k][1] + '"></i>').join('');
      $('c-out').textContent = eng((a * 10 + b) * mult, 'Ω') + '　' + TOL.find(x => x[0] === t)[1];
    },
    rc() {
      const r = val('rc-r') * $('rc-ru').value, c = val('rc-c') * $('rc-cu').value;
      if (!(r > 0 && c > 0)) return $('rc-out').textContent = '请填电阻和电容。';
      $('rc-out').innerHTML = '时间常数 τ = ' + eng(r * c, 's') + '　充到 99% 约 ' + eng(5 * r * c, 's') + '<br>截止频率 = ' + eng(1 / (2 * Math.PI * r * c), 'Hz');
    },
    x() {
      const f = val('x-f') * $('x-fu').value, l = val('x-l') * $('x-lu').value, c = val('x-c') * $('x-cu').value, o = [];
      if (f > 0 && l > 0) o.push('感抗 = ' + eng(2 * Math.PI * f * l, 'Ω'));
      if (f > 0 && c > 0) o.push('容抗 = ' + eng(1 / (2 * Math.PI * f * c), 'Ω'));
      if (l > 0 && c > 0) o.push('谐振频率 = ' + eng(1 / (2 * Math.PI * Math.sqrt(l * c)), 'Hz'));
      $('x-out').innerHTML = o.length ? o.join('<br>') : '请至少填两个量。';
    },
    db() {
      const x = val('db-x'), d = val('db-d');
      if (!isNaN(x) && isNaN(d)) { if (x <= 0) return $('db-out').textContent = '倍数必须大于 0。'; $('db-out').innerHTML = '按功率算：' + (10 * Math.log10(x)).toFixed(2) + ' dB<br>按电压算：' + (20 * Math.log10(x)).toFixed(2) + ' dB'; }
      else if (isNaN(x) && !isNaN(d)) $('db-out').innerHTML = '功率倍数：' + +Math.pow(10, d / 10).toPrecision(4) + '<br>电压倍数：' + +Math.pow(10, d / 20).toPrecision(4);
      else $('db-out').textContent = '两个框只填一个。';
    },
    t555() {
      const r1 = val('t-r1') * 1e3, r2 = val('t-r2') * 1e3, c = val('t-c') * 1e-6;
      if (!(r1 > 0 && r2 > 0 && c > 0)) return $('t-out').textContent = '请填三个数。';
      const f = 1.44 / ((r1 + 2 * r2) * c);
      $('t-out').innerHTML = '频率 = ' + eng(f, 'Hz') + '　周期 = ' + eng(1 / f, 's') + '<br>高电平占 ' + (100 * (r1 + r2) / (r1 + 2 * r2)).toFixed(1) + '%';
    },
    adc() {
      const n = val('a-n'), v = val('a-v');
      if (!(n >= 1 && n <= 32 && v > 0)) return $('a-out').textContent = '位数填 1 到 32，参考电压大于 0。';
      $('a-out').innerHTML = '共 ' + Math.pow(2, n).toLocaleString('en-US') + ' 级，每级 ' + eng(v / Math.pow(2, n), 'V') + '<br>理想信噪比 ' + (6.02 * n + 1.76).toFixed(1) + ' dB';
    }
  };
  const opt = (l, sel) => l.map(k => '<option value="' + k + '"' + (k === sel ? ' selected' : '') + '>' + COL[k][0] + '</option>').join('');
  $('c-1').innerHTML = opt([1, 2, 3, 4, 5, 6, 7, 8, 9], 1); $('c-2').innerHTML = opt([0, 1, 2, 3, 4, 5, 6, 7, 8, 9], 5);
  $('c-3').innerHTML = opt([0, 1, 2, 3, 4, 5, 6, 10, 11], 1); $('c-4').innerHTML = TOL.map(t => '<option value="' + t[0] + '"' + (t[0] === 10 ? ' selected' : '') + '>' + COL[t[0]][0] + ' ' + t[1] + '</option>').join('');
  const all = () => Object.values(calc).forEach(f => f());
  $('view-tools').addEventListener('input', all); $('view-tools').addEventListener('change', all);

  // ---------- 启动 ----------
  $('syms').innerHTML = FIG.symbols();
  drawRoute(); drawQuiz(); drawGloss(); all();
  const last = LS.get('last', null);
  if (last && last.v !== 'home' && (!location.hash || location.hash === '#' + last.v)) {
    resumeY = last.y; // 直接回到上次读到的地方
    if (!location.hash) { try { history.replaceState(null, '', '#' + last.v); } catch (e) { location.hash = last.v; } }
  }
  route();
})();
