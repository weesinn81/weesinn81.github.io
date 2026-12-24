// 衍生品通识课：路由、目录、进度、损益图、计算器、自测、术语表。
(function () {
'use strict';
const CH = window.CH || [], QZ = window.QZ || {}, GL = window.GL || [];
const $ = id => document.getElementById(id);
const PART_DESC = {
  '一 入门': '衍生品是什么、谁在用、需要哪些最基本的金融常识。',
  '二 远期与期货': '最简单的衍生品：现在讲好价钱，将来再交割。',
  '三 互换': '把一串现金流换成另一串。全球规模最大的衍生品市场。',
  '四 期权': '花一笔小钱买一个“选择的权利”。全课的重头戏。',
  '五 信用与结构化': '把违约风险拿出来买卖，以及把简单零件拼成复杂产品。',
  '六 风险与现实': '风险怎样衡量，历史上谁栽过跟头，普通人该注意什么。'
};

/* ---------- 存储（可能不可用） ---------- */
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
};
let done = store.get('deriv.done', []);

/* ---------- 数学 ---------- */
const cdf = x => { const t = 1 / (1 + 0.2316419 * Math.abs(x)), d = 0.3989422804 * Math.exp(-x * x / 2);
  const p = d * t * (0.31938153 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429)))); return x > 0 ? 1 - p : p; };
const pdf = x => Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI);
function bs(S, K, r, v, T, q) {
  q = q || 0; const sq = v * Math.sqrt(T), d1 = (Math.log(S / K) + (r - q + v * v / 2) * T) / sq, d2 = d1 - sq;
  const eq = Math.exp(-q * T), er = Math.exp(-r * T);
  return { c: S * eq * cdf(d1) - K * er * cdf(d2), p: K * er * cdf(-d2) - S * eq * cdf(-d1), d1, d2,
    dc: eq * cdf(d1), dp: eq * (cdf(d1) - 1), gamma: eq * pdf(d1) / (S * sq), vega: S * eq * pdf(d1) * Math.sqrt(T),
    thc: -S * eq * pdf(d1) * v / (2 * Math.sqrt(T)) - r * K * er * cdf(d2) + q * S * eq * cdf(d1),
    thp: -S * eq * pdf(d1) * v / (2 * Math.sqrt(T)) + r * K * er * cdf(-d2) - q * S * eq * cdf(-d1),
    rhoc: K * T * er * cdf(d2), rhop: -K * T * er * cdf(-d2) };
}
function binom(S, K, r, v, T, n, isCall, american) {
  const dt = T / n, u = Math.exp(v * Math.sqrt(dt)), d = 1 / u, D = Math.exp(-r * dt), p = (Math.exp(r * dt) - d) / (u - d);
  const pay = s => Math.max(isCall ? s - K : K - s, 0), a = [];
  for (let i = 0; i <= n; i++) a[i] = pay(S * Math.pow(u, n - i) * Math.pow(d, i));
  for (let j = n - 1; j >= 0; j--) for (let i = 0; i <= j; i++) {
    a[i] = D * (p * a[i] + (1 - p) * a[i + 1]);
    if (american) a[i] = Math.max(a[i], pay(S * Math.pow(u, j - i) * Math.pow(d, i)));
  }
  return { price: a[0], u, d, p };
}
const fmt = (x, n) => isFinite(x) ? x.toLocaleString('en-US', { minimumFractionDigits: n == null ? 2 : n, maximumFractionDigits: n == null ? 2 : n }) : '—';
const num = id => parseFloat($(id).value);
const tile = (label, val, cls) => `<div${cls ? ` class="${cls}"` : ''}><b>${val}</b>${label}</div>`;

/* ---------- 损益图 ---------- */
// leg: {t:'c'|'p'|'s', q:数量(负数为卖出), k:行权价或买入价, pr:权利金}
const legPay = (l, s) => l.t === 's' ? l.q * (s - l.k) : l.q * (Math.max(l.t === 'c' ? s - l.k : l.k - s, 0) - l.pr);
const total = (legs, s) => legs.reduce((a, l) => a + legPay(l, s), 0);
function analyse(legs) {
  const ks = [...new Set(legs.map(l => l.k))].sort((a, b) => a - b), hi = ks[ks.length - 1];
  const pts = [0, ...ks, hi * 3], ys = pts.map(s => total(legs, s)), be = [];
  for (let i = 0; i < pts.length - 1; i++) { const a = ys[i], b = ys[i + 1];
    if ((a < 0 && b > 0) || (a > 0 && b < 0)) be.push(pts[i] + (pts[i + 1] - pts[i]) * (-a) / (b - a));
    else if (a === 0 && i > 0) be.push(pts[i]); }
  const slope = ys[ys.length - 1] - ys[ys.length - 2], inner = ys.slice(0, -1);
  return { be, max: slope > 1e-9 ? Infinity : Math.max(...inner), min: slope < -1e-9 ? -Infinity : Math.min(...inner) };
}
let pfSeq = 0;
function drawPF(el, legs, nowFn, spot) {
  const ks = legs.map(l => l.k), lo = Math.min(...ks, spot || Infinity), hi = Math.max(...ks, spot || 0);
  const pad = Math.max((hi - lo) * 0.9, hi * 0.22), x0 = Math.max(0, lo - pad), x1 = hi + pad;
  const W = 600, H = 310, L = 58, R = 14, T = 18, B = 38, N = 160, xs = [], ys = [], ns = [];
  for (let i = 0; i <= N; i++) { const s = x0 + (x1 - x0) * i / N; xs.push(s); ys.push(total(legs, s)); if (nowFn) ns.push(nowFn(s)); }
  let y0 = Math.min(0, ...ys, ...ns), y1 = Math.max(0, ...ys, ...ns); const m = (y1 - y0) * 0.1 || 1; y0 -= m; y1 += m;
  const X = s => L + (s - x0) / (x1 - x0) * (W - L - R), Y = v => T + (y1 - v) / (y1 - y0) * (H - T - B);
  const path = a => a.map((v, i) => (i ? 'L' : 'M') + X(xs[i]).toFixed(1) + ' ' + Y(v).toFixed(1)).join('');
  const area = path(ys) + `L${X(x1)} ${Y(0)}L${X(x0)} ${Y(0)}Z`, id = 'pf' + (++pfSeq);
  const step = v => { const p = Math.pow(10, Math.floor(Math.log10(v))); return [1, 2, 5, 10].map(k => k * p).find(k => v / k <= 4); };
  let g = ''; const sy = step(y1 - y0), sx = step(x1 - x0);
  for (let v = Math.ceil(y0 / sy) * sy; v <= y1; v += sy) g += `<line class="gr" x1="${L}" x2="${W - R}" y1="${Y(v)}" y2="${Y(v)}"/><text x="${L - 6}" y="${Y(v) + 4}" text-anchor="end">${+v.toFixed(2)}</text>`;
  for (let s = Math.ceil(x0 / sx) * sx; s <= x1; s += sx) g += `<text x="${X(s)}" y="${H - 14}" text-anchor="middle">${+s.toFixed(2)}</text>`;
  const dots = analyse(legs).be.filter(b => b > x0 && b < x1).map(b => `<circle class="dot" cx="${X(b)}" cy="${Y(0)}" r="4"/>`).join('');
  el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="到期损益图：横轴是到期时的标的价格，纵轴是盈亏">
<defs><clipPath id="${id}a"><rect x="0" y="0" width="${W}" height="${Y(0)}"/></clipPath><clipPath id="${id}b"><rect x="0" y="${Y(0)}" width="${W}" height="${H}"/></clipPath></defs>
${g}<path class="ga" d="${area}" clip-path="url(#${id}a)"/><path class="lo" d="${area}" clip-path="url(#${id}b)"/>
<line class="ax" x1="${L}" x2="${W - R}" y1="${Y(0)}" y2="${Y(0)}"/>${nowFn ? `<path class="now" d="${path(ns)}"/>` : ''}<path class="ln" d="${path(ys)}"/>${dots}
<text x="${W - R}" y="${T}" text-anchor="end">横轴：到期价格</text><text x="${L + 6}" y="${T}">盈亏</text></svg>`;
}
function inlineFigures(root) {
  root.querySelectorAll('[data-legs]').forEach(el => {
    const legs = el.dataset.legs.split(';').map(s => { const a = s.split(':'); return { t: a[0], q: +a[1], k: +a[2], pr: +(a[3] || 0) }; });
    const box = document.createElement('div'); el.prepend(box); drawPF(box, legs);
  });
}

const STRATS = [
  ['买入看涨（看大涨）', (S, w) => [['c', 1, S]], '最多亏掉权利金，涨得越多赚得越多。'],
  ['买入看跌（看大跌）', (S, w) => [['p', 1, S]], '最多亏掉权利金，跌得越多赚得越多。'],
  ['卖出看涨（裸卖）', (S, w) => [['c', -1, S]], '最多赚到权利金，上涨时亏损没有上限。'],
  ['卖出看跌', (S, w) => [['p', -1, S]], '最多赚到权利金，大跌时要按行权价接货。'],
  ['备兑开仓（持股 + 卖看涨）', (S, w) => [['s', 1, S], ['c', -1, S * (1 + w)]], '用上涨空间换一笔收入。下跌时仍然要亏，只是少亏一点权利金。'],
  ['保护性看跌（持股 + 买看跌）', (S, w) => [['s', 1, S], ['p', 1, S * (1 - w)]], '给股票买保险。形状和买入看涨几乎一样。'],
  ['领口（持股 + 买看跌 + 卖看涨）', (S, w) => [['s', 1, S], ['p', 1, S * (1 - w)], ['c', -1, S * (1 + w)]], '卖看涨的收入拿去付保险费，盈亏都被框在一个区间里。'],
  ['牛市看涨价差', (S, w) => [['c', 1, S], ['c', -1, S * (1 + w)]], '温和看涨。成本低于单买看涨，但盈利封顶。'],
  ['熊市看跌价差', (S, w) => [['p', 1, S], ['p', -1, S * (1 - w)]], '温和看跌。成本低于单买看跌，但盈利封顶。'],
  ['买入跨式（赌大波动）', (S, w) => [['c', 1, S], ['p', 1, S]], '不管涨跌，只要动得够大就赚。不动就两份权利金一起亏。'],
  ['买入宽跨式', (S, w) => [['p', 1, S * (1 - w)], ['c', 1, S * (1 + w)]], '比跨式便宜，但需要更大的波动才能回本。'],
  ['买入蝶式（赌不动）', (S, w) => [['c', 1, S * (1 - w)], ['c', -2, S], ['c', 1, S * (1 + w)]], '价格停在中间行权价附近时赚得最多，盈亏都有限。'],
  ['铁鹰（卖波动）', (S, w) => [['p', 1, S * (1 - 2 * w)], ['p', -1, S * (1 - w)], ['c', -1, S * (1 + w)], ['c', 1, S * (1 + 2 * w)]], '价格留在中间区间就收下权利金，冲出去的亏损被两翼封住。']
];
function payoffTool() {
  const S = num('pfP'), v = num('pfV') / 100, T = num('pfT') / 365, r = num('pfR') / 100, w = num('pfW') / 100, st = STRATS[+$('pfS').value];
  if (!(S > 0 && v > 0 && T > 0 && w > 0)) { $('pfOut').innerHTML = tile('请填入大于零的数', '—'); return; }
  const legs = st[1](S, w).map(a => { const k = +a[2].toFixed(2); return { t: a[0], q: a[1], k, pr: a[0] === 's' ? 0 : bs(S, k, r, v, T)[a[0]] }; });
  const name = { c: '看涨', p: '看跌', s: '股票' };
  $('pfLegs').innerHTML = legs.map(l => `<li>${l.q > 0 ? '买入' : '卖出'} ${Math.abs(l.q)} × ${name[l.t]}　${l.t === 's' ? '买入价' : '行权价'} ${fmt(l.k)}${l.t === 's' ? '' : '　权利金 ' + fmt(l.pr)}</li>`).join('');
  const nowFn = s => legs.reduce((a, l) => a + (l.t === 's' ? l.q * (s - l.k) : l.q * (bs(Math.max(s, 1e-6), l.k, r, v, T)[l.t] - l.pr)), 0);
  drawPF($('pfChart'), legs, nowFn, S);
  const a = analyse(legs), net = legs.reduce((x, l) => x + (l.t === 's' ? 0 : l.q * l.pr), 0);
  $('pfOut').innerHTML = tile(net >= 0 ? '净付出权利金' : '净收入权利金', fmt(Math.abs(net)))
    + tile('最大盈利', a.max === Infinity ? '无上限' : fmt(a.max), 'pos') + tile('最大亏损', a.min === -Infinity ? '无上限' : fmt(Math.abs(a.min)), 'neg')
    + tile('盈亏平衡点', a.be.length ? a.be.map(b => fmt(b)).join(' / ') : '—');
  $('pfNote').textContent = st[2];
}

/* ---------- 计算器 ---------- */
function calcBS() {
  const S = num('bsS'), K = num('bsK'), T = num('bsT'), v = num('bsV') / 100, r = num('bsR') / 100, q = num('bsQ') / 100;
  if (!(S > 0 && K > 0 && T > 0 && v > 0)) { $('bsOut').innerHTML = tile('S、K、T、σ 都要大于零', '—'); return; }
  const b = bs(S, K, r, v, T, q);
  $('bsOut').innerHTML = tile('看涨期权价格', fmt(b.c, 4)) + tile('看跌期权价格', fmt(b.p, 4))
    + tile('Delta 看涨 / 看跌', fmt(b.dc, 3) + ' / ' + fmt(b.dp, 3)) + tile('Gamma', fmt(b.gamma, 4))
    + tile('Vega（波动率 +1 个百分点）', fmt(b.vega / 100, 4)) + tile('Theta 每天，看涨 / 看跌', fmt(b.thc / 365, 4) + ' / ' + fmt(b.thp / 365, 4))
    + tile('Rho（利率 +1 个百分点），看涨 / 看跌', fmt(b.rhoc / 100, 3) + ' / ' + fmt(b.rhop / 100, 3))
    + tile('行权概率 N(d₂)，看涨', fmt(cdf(b.d2) * 100, 1) + '%');
}
function calcIV() {
  const t = $('ivType').value, P = num('ivP'), S = num('ivS'), K = num('ivK'), T = num('ivT'), r = num('ivR') / 100;
  if (!(P > 0 && S > 0 && K > 0 && T > 0)) { $('ivOut').innerHTML = tile('请填入大于零的数', '—'); return; }
  const lo0 = bs(S, K, r, 0.0005, T)[t], hi0 = bs(S, K, r, 5, T)[t];
  if (P <= lo0 || P >= hi0) { $('ivOut').innerHTML = tile('这个价格低于期权的最低合理价（或高得离谱），算不出波动率', '无解', 'neg'); return; }
  let lo = 0.0005, hi = 5; for (let i = 0; i < 70; i++) { const m = (lo + hi) / 2; if (bs(S, K, r, m, T)[t] > P) hi = m; else lo = m; }
  const iv = (lo + hi) / 2;
  $('ivOut').innerHTML = tile('隐含波动率（年化）', fmt(iv * 100, 2) + '%') + tile('相当于每天波动约', fmt(iv * 100 / Math.sqrt(252), 2) + '%')
    + tile('到期前一个标准差的幅度', '±' + fmt(S * iv * Math.sqrt(T), 2));
}
function calcBT() {
  const c = $('btType').value === 'c', am = $('btAm').value === '1', S = num('btS'), K = num('btK'), T = num('btT'), v = num('btV') / 100, r = num('btR') / 100;
  const n = Math.min(2000, Math.max(1, Math.round(num('btN')) || 1));
  if (!(S > 0 && K > 0 && T > 0 && v > 0)) { $('btOut').innerHTML = tile('S、K、T、σ 都要大于零', '—'); return; }
  const b = binom(S, K, r, v, T, n, c, am), eu = binom(S, K, r, v, T, n, c, false).price, ref = bs(S, K, r, v, T)[c ? 'c' : 'p'];
  $('btOut').innerHTML = tile((am ? '美式' : '欧式') + (c ? '看涨' : '看跌') + '价格', fmt(b.price, 4)) + tile('同一棵树的欧式价格', fmt(eu, 4))
    + tile('提前行权的价值', fmt(b.price - eu, 4)) + tile('Black-Scholes 欧式价格', fmt(ref, 4))
    + tile('每步上涨倍数 u / 下跌倍数 d', fmt(b.u, 4) + ' / ' + fmt(b.d, 4)) + tile('风险中性上涨概率', fmt(b.p * 100, 2) + '%');
}
function calcFW() {
  const S = num('fwS'), T = num('fwT'), r = num('fwR') / 100, q = num('fwQ') / 100, u = num('fwU') / 100, M = num('fwM');
  if (!(S > 0 && T >= 0)) { $('fwOut').innerHTML = tile('请填入现货价格和期限', '—'); return; }
  const F = S * Math.exp((r + u - q) * T);
  let h = tile('理论价格 F', fmt(F, 4)) + tile('比现货' + (F >= S ? '高' : '低'), fmt(Math.abs(F - S), 4) + '（' + fmt(Math.abs(F / S - 1) * 100, 2) + '%）') + tile('净持有成本（年）', fmt((r + u - q) * 100, 2) + '%');
  if (M > 0) h += tile('市场价 − 理论价', fmt(M - F, 4), M > F ? 'pos' : 'neg') + tile('若偏差超过交易成本', M > F ? '买现货、卖期货' : '卖现货、买期货');
  $('fwOut').innerHTML = h;
}
function calcMG() {
  const d = +$('mgDir').value, P = num('mgP'), M = num('mgM'), N = num('mgN'), I = num('mgI'), K = num('mgK'), x = num('mgX') / 100;
  if (!(P > 0 && M > 0 && N > 0 && I > 0)) { $('mgOut').innerHTML = tile('请填入大于零的数', '—'); return; }
  const notional = P * M * N, dep = I * N, pnl = d * notional * x, bal = dep + pnl, call = bal < K * N, wipe = -I / (P * M) * d;
  $('mgOut').innerHTML = tile('合约名义金额', fmt(notional, 0)) + tile('投入的保证金', fmt(dep, 0)) + tile('杠杆倍数', fmt(notional / dep, 1) + ' 倍')
    + tile('盈亏', (pnl >= 0 ? '+' : '−') + fmt(Math.abs(pnl), 0), pnl >= 0 ? 'pos' : 'neg') + tile('相对保证金的回报', (pnl >= 0 ? '+' : '−') + fmt(Math.abs(pnl / dep) * 100, 1) + '%', pnl >= 0 ? 'pos' : 'neg')
    + tile('账户余额', fmt(bal, 0), bal < 0 ? 'neg' : '') + tile('追加保证金通知', call ? '会收到，需补 ' + fmt(dep - bal, 0) : '不会', call ? 'neg' : '')
    + tile('保证金亏光所需的价格变动', (wipe >= 0 ? '+' : '−') + fmt(Math.abs(wipe) * 100, 2) + '%');
}
function calcHG() {
  const V = num('hgV'), b = num('hgB'), b2 = num('hgB2'), F = num('hgF'), M = num('hgM');
  if (!(V > 0 && F > 0 && M > 0)) { $('hgOut').innerHTML = tile('请填入大于零的数', '—'); return; }
  const n = (b - b2) * V / (F * M), r = Math.round(n);
  $('hgOut').innerHTML = tile('每张期货的名义金额', fmt(F * M, 0)) + tile('理论张数', fmt(Math.abs(n), 2)) + tile('实际操作', (n >= 0 ? '卖出 ' : '买入 ') + Math.abs(r) + ' 张')
    + tile('取整后实际的贝塔', fmt(b - r * F * M / V, 3)) + tile('若大盘跌 10%，组合约亏', fmt(V * b * 0.1, 0), 'neg') + tile('期货约' + (r >= 0 ? '赚' : '亏'), fmt(Math.abs(r) * F * M * 0.1, 0), r >= 0 ? 'pos' : 'neg');
}
const CALCS = [['bs', calcBS], ['iv', calcIV], ['bt', calcBT], ['fw', calcFW], ['mg', calcMG], ['hg', calcHG], ['pf', payoffTool]];

/* ---------- 正文 ---------- */
const math = s => s.replace(/_\{([^}]*)\}/g, '<sub>$1</sub>').replace(/\^\{([^}]*)\}/g, '<sup>$1</sup>');
function renderChapter(i) {
  const c = CH[i], v = $('view-ch'), prev = CH[i - 1], next = CH[i + 1], isDone = done.includes(c.id);
  v.innerHTML = `<div class="kicker">第 ${i + 1} 章 · ${c.part}</div><h1>${c.title}</h1><p class="lead">${c.lead}</p>${c.html}
<div class="chfoot"><button class="btn ${isDone ? 'ok' : ''}" id="markBtn" type="button">${isDone ? '已学 ✓（点击取消）' : '标记为已学'}</button>
<a class="btn ghost" href="#quiz" id="toQuiz">做本章自测</a><span style="flex:1"></span>
${prev ? `<a class="btn ghost" href="#${prev.id}">← 上一章</a>` : ''}${next ? `<a class="btn ghost" href="#${next.id}">下一章 →</a>` : ''}</div>
<p class="disc">本课讲的是原理，例子里的价格和利率都是为了好算而假设的，不构成投资建议。</p>`;
  v.querySelectorAll('m,.f').forEach(e => { e.innerHTML = math(e.innerHTML); });
  inlineFigures(v);
  $('markBtn').onclick = () => { done = done.includes(c.id) ? done.filter(x => x !== c.id) : done.concat(c.id); store.set('deriv.done', done); renderChapter(i); progress(); };
  $('toQuiz').onclick = () => { quizCh = c.id; };
  store.set('deriv.last', c.id);
}
function progress() {
  const n = CH.filter(c => done.includes(c.id)).length;
  $('progtxt').textContent = n ? `已学 ${n} / ${CH.length} 章` : '读完一章后点“标记为已学”，进度保存在本机浏览器';
  document.querySelector('#bar i').style.width = (n / CH.length * 100) + '%';
  document.querySelectorAll('#navch a').forEach(a => a.classList.toggle('done', done.includes(a.dataset.v)));
  const last = store.get('deriv.last', null), c = CH.find(x => x.id === last), r = $('resume');
  if (c) { r.style.display = 'block'; r.innerHTML = `上次读到：<a href="#${c.id}">第 ${CH.indexOf(c) + 1} 章　${c.title}</a>`; }
}
function buildNav() {
  let nav = '', route = '', part = '';
  CH.forEach((c, i) => {
    if (c.part !== part) { if (part) route += '</ol></section>'; part = c.part; nav += `<div class="grp">${part}</div>`;
      route += `<section><h3>${part.replace(' ', '　')}</h3><p>${PART_DESC[part] || ''}</p><ol start="${i + 1}">`; }
    nav += `<a href="#${c.id}" data-v="${c.id}"><span class="n"><i>${i + 1}</i></span><span>${c.title}</span></a>`;
    route += `<li><a href="#${c.id}">${c.title}</a></li>`;
  });
  $('navch').innerHTML = nav; $('route').innerHTML = route + '</ol></section>';
}

/* ---------- 自测 ---------- */
let quizCh = null, score = [0, 0];
function renderQuiz() {
  const sel = $('qsel'); if (quizCh) sel.value = quizCh; quizCh = sel.value; score = [0, 0]; $('qscore').textContent = '';
  $('qbox').innerHTML = (QZ[quizCh] || []).map((q, i) => `<div class="qz" data-i="${i}"><p class="qq">${i + 1}. ${q.q}</p>${q.o.map((o, j) => [o, j]).sort(() => Math.random() - 0.5).map(x => `<button type="button" data-j="${x[1]}">${x[0]}</button>`).join('')}<p class="why">${q.e}</p></div>`).join('') || '<p>这一章还没有题目。</p>';
}
function quizClick(e) {
  const b = e.target.closest('.qz button'); if (!b || b.disabled) return;
  const box = b.closest('.qz'), q = QZ[quizCh][+box.dataset.i], ok = +b.dataset.j === q.a;
  box.querySelectorAll('button').forEach(x => { x.disabled = true; if (+x.dataset.j === q.a) x.classList.add('right'); });
  if (!ok) b.classList.add('wrong'); box.classList.add('ans'); score[1]++; if (ok) score[0]++;
  $('qscore').textContent = `答对 ${score[0]} / ${score[1]}`;
}
function renderGloss() {
  const k = $('gsearch').value.trim().toLowerCase();
  const rows = GL.filter(g => !k || (g[0] + g[1] + g[2]).toLowerCase().includes(k));
  $('glist').innerHTML = rows.map(g => `<dt>${g[0]}<span>${g[1]}</span></dt><dd>${g[2]}</dd>`).join('') || '<p>没有找到。换个词试试。</p>';
}

/* ---------- 路由 ---------- */
function route() {
  let h = location.hash.slice(1) || 'home', i = CH.findIndex(c => c.id === h);
  if (i < 0 && !$('view-' + h)) h = 'home';
  document.querySelectorAll('.view').forEach(v => v.classList.remove('on'));
  if (i >= 0) { renderChapter(i); $('view-ch').classList.add('on'); } else $('view-' + h).classList.add('on');
  if (h === 'quiz') renderQuiz();
  if (h === 'home') progress();
  document.querySelectorAll('#nav a').forEach(a => a.classList.toggle('on', a.dataset.v === h));
  $('nav').classList.remove('open'); $('menuBtn').setAttribute('aria-expanded', 'false');
  window.scrollTo(0, 0);
}

function start() {
  buildNav();
  $('qcount').textContent = Object.values(QZ).reduce((a, q) => a + q.length, 0);
  $('qsel').innerHTML = CH.map((c, i) => `<option value="${c.id}">第 ${i + 1} 章　${c.title}</option>`).join('');
  $('pfS').innerHTML = STRATS.map((s, i) => `<option value="${i}">${s[0]}</option>`).join('');
  $('qsel').onchange = () => { quizCh = $('qsel').value; renderQuiz(); };
  $('qbox').addEventListener('click', quizClick);
  $('gsearch').addEventListener('input', renderGloss);
  $('menuBtn').onclick = () => { const o = $('nav').classList.toggle('open'); $('menuBtn').setAttribute('aria-expanded', o); };
  const run = () => CALCS.forEach(c => c[1]());
  document.querySelectorAll('.tool input,.tool select').forEach(e => { e.addEventListener('input', run); e.addEventListener('change', run); });
  run(); renderGloss(); progress(); route();
  window.addEventListener('hashchange', route);
  window.addEventListener('claude:export', e => { try { e.detail.setRows('#glist', GL.map(g => ({ 术语: g[0], 英文: g[1], 解释: g[2] }))); } catch (x) {} });
}
window.DERIV = { bs, binom, analyse, total };
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
