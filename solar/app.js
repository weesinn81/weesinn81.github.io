// 路由、目录、阅读位置记忆、学习进度、自测题、术语表、计算器。
(function () {
  const $ = id => document.getElementById(id);
  const LS = {
    get(k, d) { try { const v = localStorage.getItem('pv.' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('pv.' + k, JSON.stringify(v)); } catch (e) { } }
  };
  const CH = window.CH, QZ = window.QZ, GL = window.GL, FIG = window.FIG;
  const done = new Set(LS.get('done', []));
  const STATIC = ['home', 'symbols', 'tools', 'quiz', 'glossary'];
  const NAMES = { home: '课程首页', symbols: '图例符号表', tools: '设计与财务计算器', quiz: '自测题', glossary: '术语表' };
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
    document.title = (i >= 0 ? CH[i].title + ' · ' : v !== 'home' ? NAMES[v] + ' · ' : '') + '光伏储能通识课';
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
  const n0 = x => Math.round(x).toLocaleString('en-US'), n1 = x => x.toFixed(1), n2 = x => x.toFixed(2);
  const bad = (...v) => v.some(x => !isFinite(x));
  const F = window.PVF;
  const calc = {
    str() {
      const p = { voc: val('s-voc'), vmp: val('s-vmp'), bvoc: val('s-bvoc'), bvmp: val('s-bvmp'), tmin: val('s-tmin'), thot: val('s-thot'), vmax: val('s-vmax'), mmin: val('s-mmin'), mmax: val('s-mmax') };
      if (bad(...Object.values(p)) || p.voc <= 0 || p.vmp <= 0) return $('s-out').textContent = '九个数都要填。温度系数填负数，例如 -0.25。';
      const r = F.string(p);
      if (r.nmin > r.nmax) return $('s-out').textContent = '这块组件配不上这台逆变器：下限 ' + r.nmin + ' 块已经超过上限 ' + r.nmax + ' 块。';
      $('s-out').innerHTML = '每串 <span class="big">' + r.nmin + ' 到 ' + r.nmax + ' 块</span><br>最冷时每块开路电压 ' + n1(r.vocCold) + ' V，' + r.nmax + ' 块串联 ' + n0(r.nmax * r.vocCold) + ' V，不超过 ' + p.vmax + ' V<br>最热时每块工作电压 ' + n1(r.vmpHot) + ' V，' + r.nmin + ' 块串联 ' + n0(r.nmin * r.vmpHot) + ' V，不低于 ' + p.mmin + ' V' + (r.nmppt < r.nmax ? '<br>超过 ' + r.nmppt + ' 块时，冷天的工作电压会高出 MPPT 上限' : '');
    },
    yld() {
      const k = val('y-kwp'), h = val('y-psh'), pr = val('y-pr');
      if (bad(k, h, pr) || k <= 0) return $('y-out').textContent = '请填三个数。';
      const d = k * h * pr / 100;
      $('y-out').innerHTML = '平均每天 ' + n0(d) + ' kWh，每年 <span class="big">' + n0(d * 365) + ' kWh</span><br>单位发电量 ' + n0(h * 365 * pr / 100) + ' kWh/kWp·年，容量系数 ' + n1(h * pr / 24) + '%';
    },
    drop() {
      const p = { ph: +$('d-ph').value, len: val('d-len'), i: val('d-i'), a: val('d-a'), v: val('d-v'), rho: +$('d-mat').value };
      if (bad(p.len, p.i, p.a, p.v) || p.a <= 0 || p.v <= 0) return $('d-out').textContent = '请填电流、单程长度、截面积和电压。';
      const r = F.drop(p);
      $('d-out').innerHTML = '压降 ' + n2(r.dv) + ' V，占 <span class="big">' + n2(r.pct) + '%</span>' + (r.pct > 3 ? '　偏大，换粗一号' : r.pct > 1.5 ? '　可用，直流侧建议压到 1.5% 以内' : '　合格') + '<br>线上发热 ' + n0(r.loss) + ' W';
    },
    sto() {
      const p = { load: val('b-load'), days: val('b-days'), dod: val('b-dod'), eff: val('b-eff'), v: val('b-v'), psh: val('b-psh'), sys: val('b-sys') };
      if (bad(...Object.values(p)) || p.dod <= 0 || p.eff <= 0 || p.v <= 0) return $('b-out').textContent = '七个数都要填。';
      const r = F.store(p);
      $('b-out').innerHTML = '电池标称容量 <span class="big">' + n1(r.kwh) + ' kWh</span>，在 ' + p.v + ' V 下是 ' + n0(r.ah) + ' Ah<br>光伏阵列至少 ' + n2(r.kwp) + ' kWp，才能在最差的月份每天把电补回来';
    },
    lcos() {
      const p = { capex: val('l-capex'), cycles: val('l-cyc'), dod: val('l-dod'), ret: val('l-ret'), om: val('l-om'), years: val('l-yrs'), charge: val('l-chg'), rte: val('l-rte') };
      if (bad(...Object.values(p)) || p.cycles <= 0 || p.rte <= 0) return $('l-out').textContent = '八个数都要填。';
      const r = F.lcos(p);
      $('l-out').innerHTML = '每 1 kWh 标称容量一生能放出约 ' + n0(r.out) + ' kWh<br>设备摊到每度电 ' + n2(r.hw) + '，加上充电成本后 <span class="big">' + n2(r.total) + ' / kWh</span><br>放电时段的电价要高过这个数，套利才有钱赚';
    },
    row() {
      const l = val('r-l'), b = val('r-b') * Math.PI / 180, a = val('r-a') * Math.PI / 180;
      if (bad(l, b, a) || a <= 0) return $('r-out').textContent = '请填三个数。';
      const h = l * Math.sin(b), s = h / Math.tan(a), w = l * Math.cos(b);
      $('r-out').innerHTML = '后沿抬高 ' + n2(h) + ' m，影子长 <span class="big">' + n2(s) + ' m</span><br>排距（前排前沿到后排前沿）至少 ' + n2(w + s) + ' m，地面利用率 ' + n0(100 * w / (w + s)) + '%';
    },
    fin() {
      const p = { kwp: val('f-kwp'), capex: val('f-capex'), yield: val('f-yield'), self: val('f-self'), tariff: val('f-tariff'), exp: val('f-exp'), om: val('f-om'), omesc: 3, deg: val('f-deg'), esc: val('f-esc'), disc: val('f-disc'), years: val('f-years'), rep: val('f-rep'), repy: 12 };
      if (bad(...Object.values(p)) || p.kwp <= 0 || !(p.years >= 1 && p.years <= 40)) return $('f-out').textContent = '每一格都要填。年限填 1 到 40。', $('f-chart').innerHTML = '';
      p.years = Math.round(p.years);
      const r = F.fin(p);
      $('f-out').innerHTML = '总投资 ' + n0(r.capex) + '　第一年发电 ' + n0(r.rows[1].gen) + ' kWh，净收入 ' + n0(r.rows[1].net) +
        '<br>静态回收期 <span class="big">' + (r.payback === null ? '期内收不回' : n1(r.payback) + ' 年') + '</span>　内部收益率 <span class="big">' + (r.irr === null ? '—' : n1(r.irr * 100) + '%') + '</span>' +
        '<br>净现值 ' + n0(r.npv) + '　度电成本 ' + r.lcoe.toFixed(3) + ' / kWh　' + p.years + ' 年累计净现金 ' + n0(r.rows[p.years].cum);
      $('f-chart').innerHTML = FIG.cash(r.rows);
    }
  };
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
