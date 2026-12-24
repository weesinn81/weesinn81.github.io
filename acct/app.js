// 会计学通识课：路由、目录、进度、续读、交易模拟器、借贷练习、计算器、自测题、术语表。
(function () {
  const CH = window.CH || [], QZ = window.QZ || [], GL = window.GL || [];
  const $ = id => document.getElementById(id);
  const f = (n, d) => (isFinite(n) ? n.toLocaleString('en-US', { maximumFractionDigits: d == null ? 2 : d, minimumFractionDigits: 0 }) : '—');
  const pct = n => (isFinite(n) ? (n * 100).toFixed(1) + '%' : '—');
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  // 本机存储：可能不可用，失败时照常运行
  const store = {
    get(k, d) { try { const v = localStorage.getItem('acct-' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('acct-' + k, JSON.stringify(v)); } catch (e) {} }
  };
  const ids = CH.map(c => c.id);
  const VIEWS = ['home', 'ledger', 'tools', 'quiz', 'glossary'];
  let done = store.get('done', []);

  // ---------- 分录排版：<pre class="je"> 里每行“借/贷 科目 金额”，# 开头是说明 ----------
  function jeHTML(text) {
    let h = '<div class="je">';
    text.trim().split('\n').forEach(line => {
      line = line.trim(); if (!line) return;
      if (line[0] === '#') { h += '<div class="cap">' + esc(line.slice(1).trim()) + '</div>'; return; }
      const p = line.split(/\s+/), side = p[0], amt = p[p.length - 1], ac = p.slice(1, -1).join(' ');
      h += '<div class="row ' + (side === '借' ? 'dr' : 'cr') + '"><span class="tag">' + side + '</span><span>' + esc(ac) + '</span><span class="amt">' + f(+amt) + '</span></div>';
    });
    return h + '</div>';
  }
  const withJE = html => html.replace(/<pre class="je">([\s\S]*?)<\/pre>/g, (m, t) => jeHTML(t));

  // ---------- 目录与首页路线 ----------
  function buildNav() {
    let h = '', part = '', r = '', n = 0;
    CH.forEach((c, i) => {
      if (c.part !== part) {
        if (part) r += '</ol></section>';
        part = c.part; h += '<div class="grp">' + part + '</div>';
        r += '<section><h3>' + part + '</h3><p>' + (c.partlead || '') + '</p><ol start="' + (i + 1) + '">';
      }
      n = i + 1;
      h += '<a href="#' + c.id + '" data-v="' + c.id + '"><span class="n"><i>' + n + '</i></span><span>' + c.title + '</span></a>';
      r += '<li><a href="#' + c.id + '">' + c.title + '</a></li>';
    });
    $('navch').innerHTML = h; $('route').innerHTML = r + '</ol></section>';
  }
  function paintProgress() {
    document.querySelectorAll('#nav a[data-v]').forEach(a => a.classList.toggle('done', done.includes(a.dataset.v)));
    const k = done.filter(d => ids.includes(d)).length;
    $('bar').firstElementChild.style.width = (k / CH.length * 100) + '%';
    if (k) $('progtxt').textContent = '已学 ' + k + ' / ' + CH.length + ' 章';
  }

  // ---------- 章节 ----------
  function showChapter(id) {
    const i = ids.indexOf(id), c = CH[i], prev = CH[i - 1], next = CH[i + 1], isDone = done.includes(id);
    $('view-ch').innerHTML =
      '<div class="kicker">' + c.part + ' · 第 ' + (i + 1) + ' 章</div><h1>' + c.title + '</h1><p class="lead">' + c.lead + '</p>' +
      withJE(c.html) +
      '<div class="row-btns"><button class="btn' + (isDone ? ' ghost' : '') + '" id="markBtn" type="button">' + (isDone ? '已学完，点此取消' : '标记为已学') + '</button>' +
      '<a class="btn ghost" href="#quiz" id="toQuiz" style="text-decoration:none">做本章自测题</a></div>' +
      '<div class="chfoot">' + (prev ? '<a href="#' + prev.id + '">← ' + prev.title + '</a>' : '<span></span>') +
      (next ? '<a href="#' + next.id + '">' + next.title + ' →</a>' : '<a href="#ledger">去交易模拟器 →</a>') + '</div>';
    $('markBtn').onclick = () => {
      done = done.includes(id) ? done.filter(d => d !== id) : done.concat(id);
      store.set('done', done); paintProgress(); showChapter(id);
    };
    $('toQuiz').onclick = () => { quizJump = id; };
  }

  // ---------- 路由与续读 ----------
  let quizJump = null, restoring = null;
  function route() {
    let h = location.hash.slice(1);
    if (!ids.includes(h) && !VIEWS.includes(h)) h = 'home';
    document.querySelectorAll('.view').forEach(v => v.classList.remove('on'));
    if (ids.includes(h)) { showChapter(h); $('view-ch').classList.add('on'); }
    else $('view-' + h).classList.add('on');
    document.querySelectorAll('#nav a[data-v]').forEach(a => a.classList.toggle('on', a.dataset.v === h));
    $('nav').classList.remove('open'); $('menuBtn').setAttribute('aria-expanded', 'false');
    if (h === 'home') paintResume();
    let y = 0;
    if (restoring && restoring.h === h) y = restoring.y;
    restoring = null;
    if (h === 'quiz' && quizJump) { const el = $('qh-' + quizJump); quizJump = null; if (el) { el.scrollIntoView(); return; } }
    window.scrollTo(0, y);
    if (h !== 'home') store.set('last', { h: h, y: y });
  }
  function paintResume() {
    const last = store.get('last', null), box = $('resume');
    if (!last || last.h === 'home') { box.style.display = 'none'; return; }
    const c = CH[ids.indexOf(last.h)];
    const name = c ? '第 ' + (ids.indexOf(last.h) + 1) + ' 章　' + c.title : { ledger: '交易模拟器', tools: '计算工具', quiz: '自测题', glossary: '术语表' }[last.h];
    box.style.display = 'block';
    box.innerHTML = '上次读到：<b>' + name + '</b>　<a href="#' + last.h + '" id="resumeGo">接着读 →</a>';
    $('resumeGo').onclick = () => { restoring = last; };
  }
  let st = 0;
  window.addEventListener('scroll', () => {
    clearTimeout(st);
    st = setTimeout(() => {
      const h = location.hash.slice(1);
      if (ids.includes(h) || (VIEWS.includes(h) && h !== 'home')) store.set('last', { h: h, y: Math.round(window.scrollY) });
    }, 300);
  }, { passive: true });
  $('menuBtn').onclick = () => { const o = $('nav').classList.toggle('open'); $('menuBtn').setAttribute('aria-expanded', o); };

  // ---------- 交易模拟器 ----------
  // 科目类别：A 资产，C 资产的抵减，L 负债，E 权益，R 收入，X 费用，D 分红
  const AC = { '现金': 'A', '应收账款': 'A', '存货': 'A', '设备': 'A', '累计折旧': 'C', '应付账款': 'L', '银行借款': 'L', '实收资本': 'E', '营业收入': 'R', '销售成本': 'X', '租金与工资': 'X', '折旧费用': 'X', '利息费用': 'X', '分红': 'D' };
  const TX = [
    { t: '阿明投入 100,000 元开店', l: [['借', '现金', 100000], ['贷', '实收资本', 100000]], w: '店里多了现金（资产增加），这笔钱来自老板（权益增加）。两边各加 100,000。' },
    { t: '向银行借款 50,000 元', l: [['借', '现金', 50000], ['贷', '银行借款', 50000]], w: '现金又多了，但这次钱是借来的，将来要还，所以增加的是负债，不是权益。' },
    { t: '花 60,000 元现金买咖啡机', l: [['借', '设备', 60000], ['贷', '现金', 60000]], w: '一种资产换成另一种资产，总资产不变。买设备不是费用，它会用好几年。' },
    { t: '赊购咖啡豆 20,000 元，下月付款', l: [['借', '存货', 20000], ['贷', '应付账款', 20000]], w: '豆子到手了（资产增加），钱还没付（负债增加）。没动现金，也要记账。' },
    { t: '卖咖啡收到现金 30,000 元，用掉的豆子成本 8,000 元', l: [['借', '现金', 30000], ['贷', '营业收入', 30000], ['借', '销售成本', 8000], ['贷', '存货', 8000]], w: '一笔销售记两组分录：一组记收入，一组把卖掉的存货转成费用。利润增加 22,000，留存收益跟着增加。' },
    { t: '给一家公司供应咖啡 12,000 元，对方下月付款，成本 3,000 元', l: [['借', '应收账款', 12000], ['贷', '营业收入', 12000], ['借', '销售成本', 3000], ['贷', '存货', 3000]], w: '钱没收到，但货已经交了，收入现在就要记。这就是权责发生制：利润增加了，现金没变。' },
    { t: '支付本月房租和工资 15,000 元', l: [['借', '租金与工资', 15000], ['贷', '现金', 15000]], w: '费用让利润减少，利润减少就是权益减少。现金同时减少 15,000。' },
    { t: '还给咖啡豆供应商 10,000 元', l: [['借', '应付账款', 10000], ['贷', '现金', 10000]], w: '还债不是费用。负债和现金同时减少，利润不受影响。' },
    { t: '收到公司客户付来的 12,000 元', l: [['借', '现金', 12000], ['贷', '应收账款', 12000]], w: '收入在第 6 笔已经记过，这次只是把“别人欠我的”变成现金，不能再记一次收入。' },
    { t: '月末计提咖啡机折旧 1,000 元', l: [['借', '折旧费用', 1000], ['贷', '累计折旧', 1000]], w: '咖啡机用了一个月，价值消耗了一点。没有付出任何现金，但利润减少 1,000。' },
    { t: '支付银行利息 500 元', l: [['借', '利息费用', 500], ['贷', '现金', 500]], w: '利息是使用别人资金的代价，记作费用。本金一分没还，银行借款余额不变。' },
    { t: '向老板分红 5,000 元', l: [['借', '分红', 5000], ['贷', '现金', 5000]], w: '分红不是费用，不影响本月利润。它是把赚到的钱分给股东，直接减少留存收益。' }
  ];
  let step = Math.min(store.get('sim', 0), TX.length);
  function simState(n) {
    const b = {}; Object.keys(AC).forEach(k => b[k] = 0);
    for (let i = 0; i < n; i++) TX[i].l.forEach(([s, a, v]) => {
      const debitNormal = 'AXD'.includes(AC[a]);
      b[a] += (s === '借') === debitNormal ? v : -v;
    });
    return b;
  }
  function paintSim() {
    const b = simState(step), tx = TX[step - 1];
    $('simstep').textContent = step ? '第 ' + step + ' / ' + TX.length + ' 笔' : '还没开始，共 ' + TX.length + ' 笔';
    $('simtitle').textContent = tx ? tx.t : '明记咖啡今天开业';
    $('simje').innerHTML = tx ? jeHTML(tx.l.map(l => l.join(' ')).join('\n')) : '';
    $('simwhy').textContent = tx ? tx.w : '点“记下一笔”开始。每一笔都会显示分录、解释，以及下面的报表怎么变。';
    $('simprev').disabled = step === 0; $('simnext').disabled = step === TX.length;
    $('simnext').textContent = step === TX.length ? '已记完' : '记下一笔';
    const rev = b['营业收入'], exp = b['销售成本'] + b['租金与工资'] + b['折旧费用'] + b['利息费用'], profit = rev - exp, re = profit - b['分红'];
    const A = [['现金', b['现金']], ['应收账款', b['应收账款']], ['存货', b['存货']], ['设备（原值）', b['设备']], ['减：累计折旧', -b['累计折旧']]];
    const L = [['应付账款', b['应付账款']], ['银行借款', b['银行借款']], ['实收资本', b['实收资本']], ['留存收益', re]];
    const sum = a => a.reduce((s, x) => s + x[1], 0), ta = sum(A), tl = sum(L);
    const tbl = (title, rows, tname, t) => '<div class="tw" style="margin:0"><table><tr><th>' + title + '</th><th class="r">金额</th></tr>' +
      rows.map(r => '<tr><td>' + r[0] + '</td><td class="r">' + f(r[1]) + '</td></tr>').join('') +
      '<tr class="tot"><td>' + tname + '</td><td class="r">' + f(t) + '</td></tr></table></div>';
    $('simbs').innerHTML = tbl('资产', A, '资产合计', ta) + tbl('负债和所有者权益', L, '负债和权益合计', tl);
    $('simsum').innerHTML = '<span class="' + (ta === tl ? 'ok' : 'bad') + '">' + (ta === tl ? '左右相等 ✓' : '不平衡') + '</span>　本月收入 ' + f(rev) + '，费用 ' + f(exp) + '，利润 <b>' + f(profit) + '</b>；手头现金 <b>' + f(b['现金']) + '</b>。' +
      (step === TX.length ? ' 利润 14,500 和现金 101,500 差得很远，原因在<a href="#cash-flow">现金流量表</a>一章里拆解。' : '');
    store.set('sim', step);
  }
  $('simnext').onclick = () => { if (step < TX.length) { step++; paintSim(); } };
  $('simprev').onclick = () => { if (step > 0) { step--; paintSim(); } };
  $('simreset').onclick = () => { step = 0; paintSim(); };

  // ---------- 借贷方向练习 ----------
  const DR = [['库存现金', 'A'], ['银行存款', 'A'], ['应收账款', 'A'], ['存货', 'A'], ['固定资产', 'A'], ['预付账款', 'A'], ['应付账款', 'L'], ['银行借款', 'L'], ['预收账款', 'L'], ['应付职工薪酬', 'L'], ['实收资本', 'E'], ['留存收益', 'E'], ['营业收入', 'R'], ['利息收入', 'R'], ['销售成本', 'X'], ['工资费用', 'X'], ['租金费用', 'X'], ['折旧费用', 'X'], ['累计折旧', 'C'], ['坏账准备', 'C']];
  const TYPE = { A: '资产', L: '负债', E: '所有者权益', R: '收入', X: '费用', C: '资产的抵减科目' };
  let dq = null, right = 0, total = 0;
  function newDrill() {
    const a = DR[Math.floor(Math.random() * DR.length)], inc = Math.random() < 0.65;
    const debitNormal = 'AX'.includes(a[1]);
    dq = { name: a[0], type: a[1], inc: inc, ans: debitNormal === inc ? '借' : '贷' };
    $('drillq').innerHTML = '“' + dq.name + '”<b>' + (inc ? '增加' : '减少') + '</b>，记在哪一方？';
  }
  document.querySelectorAll('[data-side]').forEach(btn => btn.onclick = () => {
    const ok = btn.dataset.side === dq.ans; total++; if (ok) right++;
    const normal = 'AX'.includes(dq.type) ? '借' : '贷';
    $('drillfb').innerHTML = '<span class="' + (ok ? 'ok' : 'bad') + '">' + (ok ? '对了。' : '不对，应记' + dq.ans + '方。') + '</span>' +
      '“' + dq.name + '”属于' + TYPE[dq.type] + '，增加记' + normal + '方，减少记' + (normal === '借' ? '贷' : '借') + '方。' +
      (dq.type === 'C' ? '抵减科目的方向和它所抵减的资产相反。' : '');
    $('drillscore').textContent = '答对 ' + right + ' / ' + total;
    newDrill();
  });

  // ---------- 计算器 ----------
  const num = id => parseFloat($(id).value);
  const kv = (k, v) => '<div class="kv"><span>' + k + '</span><b>' + v + '</b></div>';
  function calcDep() {
    const c = num('d-cost'), s = num('d-salv'), n = Math.round(num('d-life')), m = $('d-m').value;
    if (!(c > 0) || !(n >= 1) || !(s >= 0) || s > c || n > 50) { $('d-out').innerHTML = '<p class="hint">请填写大于 0 的原值、1 到 50 年的年限，残值不能超过原值。</p>'; return; }
    let nbv = c, acc = 0, rows = '';
    for (let y = 1; y <= n; y++) {
      let d;
      if (m === 'sl') d = (c - s) / n;
      else if (m === 'syd') d = (c - s) * (n - y + 1) / (n * (n + 1) / 2);
      else if (n <= 2 || y > n - 2) d = (y === n ? nbv - s : (nbv - s) / (n <= 2 ? n - y + 1 : 2));
      else d = nbv * 2 / n;
      d = Math.max(0, Math.min(d, nbv - s)); acc += d; nbv -= d;
      rows += '<tr><td>第 ' + y + ' 年</td><td class="r">' + f(d) + '</td><td class="r">' + f(acc) + '</td><td class="r">' + f(nbv) + '</td></tr>';
    }
    $('d-out').innerHTML = '<table><tr><th>年份</th><th class="r">当年折旧</th><th class="r">累计折旧</th><th class="r">年末账面价值</th></tr>' + rows + '</table>';
  }
  function calcBE() {
    const F = num('b-f'), p = num('b-p'), v = num('b-v'), t = num('b-t') || 0, cm = p - v;
    if (!(cm > 0) || !(F >= 0)) { $('b-out').innerHTML = '<p class="hint">单价必须高于单位变动成本，否则卖得越多亏得越多，没有保本点。</p>'; return; }
    $('b-out').innerHTML = kv('单位边际贡献', f(cm)) + kv('边际贡献率', pct(cm / p)) + kv('保本销量', f(F / cm, 1)) + kv('保本销售额', f(F / cm * p, 0)) + kv('达到目标利润需要的销量', f((F + t) / cm, 1));
  }
  function calcRatio() {
    const ca = num('r-ca'), inv = num('r-inv'), cl = num('r-cl'), ta = num('r-ta'), tl = num('r-tl'), rev = num('r-rev'), cg = num('r-cogs'), ni = num('r-ni'), eq = ta - tl;
    $('r-out').innerHTML = kv('流动比率', f(ca / cl)) + kv('速动比率', f((ca - inv) / cl)) + kv('资产负债率', pct(tl / ta)) + kv('毛利率', pct((rev - cg) / rev)) + kv('净利率', pct(ni / rev)) +
      kv('总资产周转率（次）', f(rev / ta, 3)) + kv('权益乘数', f(ta / eq, 3)) + kv('总资产报酬率 ROA', pct(ni / ta)) + kv('净资产收益率 ROE', pct(ni / eq)) +
      '<p class="hint">杜邦分解：ROE ' + pct(ni / eq) + ' = 净利率 ' + pct(ni / rev) + ' × 周转率 ' + f(rev / ta, 3) + ' × 权益乘数 ' + f(ta / eq, 3) + '。这里用期末数计算，严格做法用期初期末的平均数。</p>';
  }
  function calcNPV() {
    const I = num('n-i'), r = num('n-r') / 100, cf = $('n-cf').value.split(/[,，\s]+/).filter(x => x !== '').map(Number);
    if (!(I >= 0) || !isFinite(r) || r <= -1 || !cf.length || cf.some(x => !isFinite(x))) { $('n-out').innerHTML = '<p class="hint">请填写初始投资、折现率，以及用逗号隔开的各年现金流。</p>'; return; }
    const npv = k => cf.reduce((s, c, i) => s + c / Math.pow(1 + k, i + 1), -I);
    let lo = -0.99, hi = 10, irr = NaN;
    if (npv(lo) * npv(hi) < 0) { for (let i = 0; i < 200; i++) { const mid = (lo + hi) / 2; if (npv(lo) * npv(mid) <= 0) hi = mid; else lo = mid; } irr = (lo + hi) / 2; }
    let cum = -I, pb = NaN;
    for (let i = 0; i < cf.length; i++) { if (cum + cf[i] >= 0 && cf[i] > 0) { pb = i + (-cum) / cf[i]; break; } cum += cf[i]; }
    const v = npv(r);
    $('n-out').innerHTML = kv('现金流入的现值', f(v + I, 0)) + kv('净现值 NPV', f(v, 0)) + kv('内部收益率 IRR', isNaN(irr) ? '无解' : pct(irr)) + kv('静态回收期（年）', isNaN(pb) ? '收不回' : f(pb)) +
      '<p class="hint">' + (v >= 0 ? '净现值为正：按这个折现率衡量，项目值得做。' : '净现值为负：项目赚的钱抵不上资金的成本。') + '</p>';
  }
  function calcLoan() {
    const P = num('l-p'), r = num('l-r') / 100 / 12, yrs = Math.round(num('l-n')), n = yrs * 12;
    if (!(P > 0) || !(yrs >= 1) || yrs > 40 || !(r >= 0)) { $('l-out').innerHTML = '<p class="hint">请填写大于 0 的本金、不为负的利率和 1 到 40 年的期限。</p>'; return; }
    const pay = r === 0 ? P / n : P * r / (1 - Math.pow(1 + r, -n));
    let bal = P, rows = '', ti = 0;
    for (let y = 1; y <= yrs; y++) {
      let yi = 0, yp = 0;
      for (let m = 0; m < 12; m++) { const i = bal * r, p = pay - i; yi += i; yp += p; bal -= p; }
      ti += yi;
      rows += '<tr><td>第 ' + y + ' 年</td><td class="r">' + f(yp, 0) + '</td><td class="r">' + f(yi, 0) + '</td><td class="r">' + f(Math.max(0, bal), 0) + '</td></tr>';
    }
    $('l-out').innerHTML = kv('每月还款', f(pay)) + kv('利息合计', f(ti, 0)) + kv('还款总额', f(P + ti, 0)) +
      '<div class="tw"><table><tr><th>年份</th><th class="r">还本金</th><th class="r">付利息</th><th class="r">年末余额</th></tr>' + rows + '</table></div>' +
      '<p class="hint">月供不变，但前期大部分是利息，后期大部分是本金。记账时只有利息是费用，还本金是减少负债。</p>';
  }
  const calcs = { d: calcDep, b: calcBE, r: calcRatio, n: calcNPV, l: calcLoan };
  $('view-tools').addEventListener('input', e => { const c = calcs[(e.target.id || '').split('-')[0]]; if (c) c(); });
  $('view-tools').addEventListener('change', e => { const c = calcs[(e.target.id || '').split('-')[0]]; if (c) c(); });

  // ---------- 自测题：数据里第一个选项是正确答案，显示时打乱 ----------
  let ans = store.get('quiz', {});
  function buildQuiz() {
    let h = '';
    CH.forEach((c, ci) => {
      const qs = QZ.map((q, i) => [q, i]).filter(x => x[0].c === c.id);
      if (!qs.length) return;
      h += '<div class="qhead" id="qh-' + c.id + '">第 ' + (ci + 1) + ' 章　' + c.title + '</div>';
      qs.forEach(([q, i]) => {
        const order = q.o.map((_, k) => k).sort((a, b) => ((a * 7 + i * 3) % q.o.length) - ((b * 7 + i * 3) % q.o.length) || a - b);
        h += '<div class="qz" data-q="' + i + '"><p>' + q.q + '</p>' + order.map(k => '<button type="button" data-k="' + k + '">' + q.o[k] + '</button>').join('') + '<div class="ex"></div></div>';
      });
    });
    $('quizbox').innerHTML = h;
    document.querySelectorAll('.qz').forEach(box => { const i = box.dataset.q; if (ans[i] != null) paintQ(box, ans[i]); });
    paintScore();
  }
  function paintQ(box, k) {
    const q = QZ[box.dataset.q];
    box.querySelectorAll('button').forEach(b => { b.classList.remove('right', 'wrong'); if (b.dataset.k === '0') b.classList.add('right'); else if (+b.dataset.k === +k) b.classList.add('wrong'); });
    box.querySelector('.ex').textContent = (+k === 0 ? '答对了。' : '答错了。') + q.e;
  }
  function paintScore() {
    const ks = Object.keys(ans), r = ks.filter(k => +ans[k] === 0).length;
    $('qscore').textContent = ks.length ? '　已答 ' + ks.length + ' / ' + QZ.length + '，答对 ' + r + '。' : '';
  }
  $('quizbox').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const box = b.closest('.qz'); ans[box.dataset.q] = +b.dataset.k; store.set('quiz', ans); paintQ(box, b.dataset.k); paintScore();
  });

  // ---------- 术语表 ----------
  function paintGloss() {
    const k = $('gsearch').value.trim().toLowerCase();
    const rows = GL.filter(g => !k || g.join(' ').toLowerCase().includes(k));
    $('glist').innerHTML = rows.length ? rows.map(g => '<dt>' + g[0] + '<span>' + g[1] + '</span></dt><dd>' + g[2] + '</dd>').join('') : '<p class="hint">没有找到。换个词试试，或者到正文里找。</p>';
  }
  $('gsearch').addEventListener('input', paintGloss);

  // ---------- 启动 ----------
  buildNav(); paintProgress(); paintSim(); newDrill(); buildQuiz(); paintGloss();
  Object.values(calcs).forEach(c => c());
  $('nq').textContent = QZ.length;
  window.addEventListener('hashchange', route);
  // 直接打开网站（没有带具体页面）时，回到上次读到的位置
  const last = store.get('last', null);
  if (!location.hash && last && last.h && last.h !== 'home') { restoring = last; location.hash = last.h; if (location.hash.slice(1) !== last.h) route(); }
  else route();
})();
