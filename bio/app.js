(function () {
  'use strict';
  var CH = window.CH || [], QUIZ = window.QUIZ || {}, GLOSS = window.GLOSS || [];
  var $ = function (id) { return document.getElementById(id); };
  var TOOLS = ['home', 'codon', 'tools', 'timeline', 'quiz', 'glossary'];
  var PARTS = {
    '一 生命的基础': '活着是什么意思，细胞长什么样，能量从哪里来。',
    '二 遗传与信息': '一套四个字母写成的说明书，怎样被复制、读取、传给下一代，又怎样被人改写。',
    '三 进化与多样性': '为什么生物看上去像被设计过，以及地球上到底有哪些生命。',
    '四 人体': '我们自己这台机器：运输、神经、激素、免疫、生老病死。',
    '五 生命与环境': '植物怎样过日子，所有生物怎样连成一张网。'
  };

  // ---------- 本机存储（可能不可用） ----------
  function load(k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  var done = load('bio_done', {});
  var last = load('bio_last', null); // {v:视图名, y:滚动位置}

  function chIndex(id) { for (var i = 0; i < CH.length; i++) if (CH[i].id === id) return i; return -1; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  // ---------- 目录与首页路线 ----------
  function buildNav() {
    var h = '', r = '', part = '';
    CH.forEach(function (c, i) {
      if (c.part !== part) {
        if (part) r += '</ol></section>';
        part = c.part;
        h += '<div class="grp">' + part + '</div>';
        r += '<section><h3>' + part + '</h3><p>' + (PARTS[part] || '') + '</p><ol start="' + (i + 1) + '">';
      }
      h += '<a href="#' + c.id + '" data-v="' + c.id + '"><span class="n">' + (i + 1) + '</span><span>' + c.title + '</span></a>';
      r += '<li data-c="' + c.id + '"><a href="#' + c.id + '">' + c.title + '</a></li>';
    });
    $('navch').innerHTML = h;
    $('route').innerHTML = r + '</ol></section>';
  }
  function paintDone() {
    var n = 0;
    CH.forEach(function (c) {
      var d = !!done[c.id]; if (d) n++;
      var a = document.querySelector('#nav a[data-v="' + c.id + '"]'); if (a) a.classList.toggle('done', d);
      var li = document.querySelector('#route li[data-c="' + c.id + '"]'); if (li) li.classList.toggle('done', d);
    });
    if (n) $('progtxt').textContent = '已学 ' + n + ' / ' + CH.length + ' 章（记录保存在本机浏览器）';
    document.querySelector('#bar i').style.width = (n / CH.length * 100) + '%';
  }

  // ---------- 测验 ----------
  var score = { right: 0, total: 0 };
  function quizBlock(q) {
    var box = document.createElement('div'); box.className = 'qz';
    var p = document.createElement('p'); p.className = 'qt'; p.textContent = q.q; box.appendChild(p);
    shuffle(q.o.map(function (t, i) { return { t: t, ok: i === 0 }; })).forEach(function (o) {
      var b = document.createElement('button'); b.type = 'button'; b.textContent = o.t;
      b.addEventListener('click', function () {
        if (box.classList.contains('ans')) return;
        box.classList.add('ans');
        box.querySelectorAll('button').forEach(function (x) { x.disabled = true; });
        b.classList.add(o.ok ? 'right' : 'wrong');
        if (!o.ok) box.querySelectorAll('button').forEach(function (x) { if (x._ok) x.classList.add('right'); });
        score.total++; if (o.ok) score.right++;
        $('score').textContent = ' 本次已答 ' + score.total + ' 题，答对 ' + score.right + ' 题。';
      });
      b._ok = o.ok; box.appendChild(b);
    });
    var e = document.createElement('p'); e.className = 'ex'; e.textContent = '解析：' + q.e; box.appendChild(e);
    return box;
  }
  function buildQuizAll() {
    var root = $('quizAll'); root.innerHTML = '';
    CH.forEach(function (c, i) {
      var h = document.createElement('h2'); h.textContent = '第 ' + (i + 1) + ' 章　' + c.title; root.appendChild(h);
      (QUIZ[c.id] || []).forEach(function (q) { root.appendChild(quizBlock(q)); });
    });
  }

  // ---------- 章节 ----------
  function renderChapter(i) {
    var c = CH[i], v = $('view-ch');
    v.innerHTML = '<div class="kicker">' + c.part + ' · 第 ' + (i + 1) + ' 章</div><h1>' + c.title + '</h1><p class="lead">' + c.lead + '</p>' + c.html + '<h2>本章小测</h2><div id="chq"></div>';
    (QUIZ[c.id] || []).forEach(function (q) { $('chq').appendChild(quizBlock(q)); });
    var pn = document.createElement('div'); pn.className = 'pn';
    var mk = document.createElement('button'); mk.type = 'button';
    function paint() { mk.className = 'btn' + (done[c.id] ? ' ok' : ''); mk.textContent = done[c.id] ? '✓ 已学（点击取消）' : '标记为已学'; }
    mk.addEventListener('click', function () { if (done[c.id]) delete done[c.id]; else done[c.id] = 1; save('bio_done', done); paint(); paintDone(); });
    paint(); pn.appendChild(mk);
    var nx = document.createElement('span');
    nx.innerHTML = (i > 0 ? '<a class="btn ghost" href="#' + CH[i - 1].id + '">← 上一章</a> ' : '') + (i < CH.length - 1 ? '<a class="btn ghost" href="#' + CH[i + 1].id + '">下一章：' + CH[i + 1].title + ' →</a>' : '<a class="btn ghost" href="#quiz">去做全部自测题 →</a>');
    pn.appendChild(nx); v.appendChild(pn);
  }

  // ---------- 路由与“回到上次位置” ----------
  var cur = null, first = true;
  function route() {
    var h = location.hash.replace(/^#/, '');
    if (first && !h && last && last.v && (TOOLS.indexOf(last.v) > -1 || chIndex(last.v) > -1)) h = last.v;
    var i = chIndex(h), view = i > -1 ? 'ch' : (TOOLS.indexOf(h) > -1 ? h : 'home');
    if (view === 'home') h = 'home';
    if (i > -1) renderChapter(i);
    document.querySelectorAll('.view').forEach(function (s) { s.classList.toggle('on', s.id === 'view-' + view); });
    document.querySelectorAll('#nav a').forEach(function (a) { a.classList.toggle('on', a.getAttribute('data-v') === h); });
    $('nav').classList.remove('open'); $('menuBtn').setAttribute('aria-expanded', 'false');
    document.title = (i > -1 ? CH[i].title + ' · ' : '') + '生物通识课';
    // 首页上的“继续阅读”
    var rs = $('resume'), li = last ? chIndex(last.v) : -1;
    if (view === 'home' && li > -1) { rs.style.display = 'block'; rs.innerHTML = '上次读到：第 ' + (li + 1) + ' 章　' + CH[li].title + '　<a class="btn" href="#' + CH[li].id + '">继续阅读</a>'; } else rs.style.display = 'none';
    var y = (first && last && last.v === h) ? (last.y || 0) : 0;
    cur = h;
    if (view === 'tools') drawGrowth();
    requestAnimationFrame(function () { window.scrollTo(0, y); });
    if (!first || view !== 'home') { if (h !== 'home') { last = { v: h, y: y }; save('bio_last', last); } }
    first = false;
  }
  var st = 0;
  window.addEventListener('scroll', function () {
    if (st) return;
    st = setTimeout(function () { st = 0; if (cur && cur !== 'home') { last = { v: cur, y: Math.round(window.scrollY) }; save('bio_last', last); } }, 400);
  }, { passive: true });
  window.addEventListener('hashchange', route);
  $('menuBtn').addEventListener('click', function () { var o = $('nav').classList.toggle('open'); this.setAttribute('aria-expanded', o ? 'true' : 'false'); });

  // ---------- 密码子表 ----------
  var B = 'UCAG', AAS = 'FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG';
  var AA = {
    F: ['苯丙氨酸', 'Phe', 'np'], L: ['亮氨酸', 'Leu', 'np'], S: ['丝氨酸', 'Ser', 'po'], Y: ['酪氨酸', 'Tyr', 'po'], C: ['半胱氨酸', 'Cys', 'po'],
    W: ['色氨酸', 'Trp', 'np'], P: ['脯氨酸', 'Pro', 'np'], H: ['组氨酸', 'His', 'ba'], Q: ['谷氨酰胺', 'Gln', 'po'], R: ['精氨酸', 'Arg', 'ba'],
    I: ['异亮氨酸', 'Ile', 'np'], M: ['甲硫氨酸', 'Met', 'np'], T: ['苏氨酸', 'Thr', 'po'], N: ['天冬酰胺', 'Asn', 'po'], K: ['赖氨酸', 'Lys', 'ba'],
    V: ['缬氨酸', 'Val', 'np'], A: ['丙氨酸', 'Ala', 'np'], D: ['天冬氨酸', 'Asp', 'ac'], E: ['谷氨酸', 'Glu', 'ac'], G: ['甘氨酸', 'Gly', 'np'], '*': ['终止', 'Stop', 'st']
  };
  var KIND = { np: '不亲水（非极性），常被折进蛋白质内部', po: '亲水但不带电（极性）', ac: '带负电（酸性）', ba: '带正电（碱性）', st: '不对应氨基酸，告诉核糖体到此为止' };
  var CODE = {};
  function buildCodons() {
    var h = '';
    for (var a = 0; a < 4; a++) for (var b = 0; b < 4; b++) {
      h += '<div class="box">';
      for (var c = 0; c < 4; c++) {
        var cod = B[a] + B[b] + B[c], aa = AAS[a * 16 + b * 4 + c], inf = AA[aa]; CODE[cod] = aa;
        h += '<button type="button" class="' + inf[2] + '" data-c="' + cod + '"><b>' + cod + '</b><span>' + inf[0] + '</span></button>';
      }
      h += '</div>';
    }
    $('ctable').innerHTML = h;
    $('ctable').addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      this.querySelectorAll('.sel').forEach(function (x) { x.classList.remove('sel'); }); b.classList.add('sel');
      var cod = b.getAttribute('data-c'), aa = CODE[cod], inf = AA[aa], same = Object.keys(CODE).filter(function (k) { return CODE[k] === aa; });
      $('cinfo').innerHTML = '<b class="seq" style="display:inline">' + cod + '</b>（DNA 上写作 ' + cod.replace(/U/g, 'T') + '）→ <b>' + inf[0] + '</b>' + (aa === '*' ? '' : '，缩写 ' + inf[1] + ' / ' + aa) + '。<br>性质：' + KIND[inf[2]] + '。<br>' +
        (same.length > 1 ? '共有 ' + same.length + ' 个密码子是这个意思：' + same.join('、') + '。所以有些字母改了，蛋白质并不变。' : '只有这一个密码子对应它。') + (cod === 'AUG' ? '<br>AUG 同时是“从这里开始翻译”的信号。' : '');
    });
  }
  function translate() {
    var raw = $('dnaIn').value.toUpperCase().replace(/\s+/g, ''), out = $('dnaOut');
    if (!raw) { out.textContent = '请输入一段 DNA 序列。'; return; }
    if (/[^ATGC]/.test(raw)) { out.textContent = '序列里只能有 A、T、G、C 四个字母，请检查有没有别的字符。'; return; }
    var comp = raw.replace(/[ATGC]/g, function (x) { return { A: 'T', T: 'A', G: 'C', C: 'G' }[x]; });
    var rna = raw.replace(/T/g, 'U'), s = rna.indexOf('AUG'), h = '<b>配对的另一条链</b><span class="seq">' + comp + '</span><b>信使 RNA（T 换成 U）</b><span class="seq">' + rna + '</span>';
    if (s < 0) { out.innerHTML = h + '<b>蛋白质</b>没有找到起始信号 ATG，核糖体不知道从哪里开始读。'; return; }
    var cods = [], names = [], stop = false;
    for (var i = s; i + 3 <= rna.length; i += 3) { var c = rna.substr(i, 3), aa = CODE[c]; cods.push(c); if (aa === '*') { stop = true; names.push('终止'); break; } names.push(AA[aa][0]); }
    out.innerHTML = h + '<b>三个一组读</b><span class="seq">' + cods.join(' ') + '</span><b>蛋白质（' + (names.length - (stop ? 1 : 0)) + ' 个氨基酸）</b>' + names.join(' – ') + (stop ? '' : '<br><span style="color:var(--muted)">序列读完了还没遇到终止密码子，真实的基因会继续往后读。</span>');
  }

  // ---------- 遗传方格 ----------
  var PM = {
    ad: { mom: [['AA', 'AA（两份显性）'], ['Aa', 'Aa（一显一隐）'], ['aa', 'aa（两份隐性）']], dad: null, dm: 1, dd: 1 },
    abo: { mom: [['AA', 'A 型（AA）'], ['AO', 'A 型（AO）'], ['BB', 'B 型（BB）'], ['BO', 'B 型（BO）'], ['AB', 'AB 型'], ['OO', 'O 型']], dad: null, dm: 1, dd: 3 },
    xl: { mom: [['HH', '正常，不携带'], ['Hh', '正常，携带者'], ['hh', '患者']], dad: [['HY', '正常'], ['hY', '患者']], dm: 1, dd: 0 }
  };
  function fillParents() {
    var m = PM[$('pMode').value], opt = function (l) { return l.map(function (o) { return '<option value="' + o[0] + '">' + o[1] + '</option>'; }).join(''); };
    $('pMom').innerHTML = opt(m.mom); $('pDad').innerHTML = opt(m.dad || m.mom);
    $('pMom').selectedIndex = m.dm; $('pDad').selectedIndex = m.dd; punnett();
  }
  function showAllele(x, mode) { if (mode !== 'xl') return x; return x === 'Y' ? 'Y' : 'X<sup>' + (x === 'H' ? 'A' : 'a') + '</sup>'; }
  function pheno(a, b, mode) {
    var g = [a, b];
    if (mode === 'ad') return g.indexOf('A') > -1 ? '显性性状' : '隐性性状';
    if (mode === 'abo') { var A = g.indexOf('A') > -1, Bq = g.indexOf('B') > -1; return A && Bq ? 'AB 型' : A ? 'A 型' : Bq ? 'B 型' : 'O 型'; }
    var boy = g.indexOf('Y') > -1, n = g.filter(function (x) { return x === 'h'; }).length;
    return boy ? (n ? '儿子，患病' : '儿子，正常') : (n === 2 ? '女儿，患病' : n === 1 ? '女儿，正常但携带' : '女儿，正常');
  }
  function punnett() {
    var mode = $('pMode').value, m = $('pMom').value.split(''), d = $('pDad').value.split(''), cnt = {}, order = [];
    if (m.length < 2 || d.length < 2) return;
    var h = '<div class="tw"><table class="pun"><tr><th>母＼父</th><th>' + showAllele(d[0], mode) + '</th><th>' + showAllele(d[1], mode) + '</th></tr>';
    m.forEach(function (x) {
      h += '<tr><th>' + showAllele(x, mode) + '</th>';
      d.forEach(function (y) { var p = pheno(x, y, mode); if (!cnt[p]) { cnt[p] = 0; order.push(p); } cnt[p]++; h += '<td>' + showAllele(x, mode) + showAllele(y, mode) + '<br><span style="font-family:var(--body);font-size:.82rem;color:var(--muted)">' + p + '</span></td>'; });
      h += '</tr>';
    });
    h += '</table></div><b>每个孩子的可能性：</b>' + order.map(function (p) { return p + ' ' + (cnt[p] * 25) + '%'; }).join('；') + '。<br><span style="color:var(--muted);font-size:.9rem">这是每一胎各自的概率。生过一个，不会改变下一个的概率。</span>';
    $('pOut').innerHTML = h;
  }
  function hw() {
    var N = parseFloat($('hwN').value), o = $('hwOut');
    if (!(N >= 1)) { o.textContent = '请输入不小于 1 的数字。'; return; }
    var q = Math.sqrt(1 / N), p = 1 - q, c = 2 * p * q;
    o.innerHTML = '致病基因在人群里的比例 q ≈ ' + (q * 100).toFixed(2) + '%。<br>携带者比例 2pq ≈ <b>' + (c * 100).toFixed(2) + '%</b>，大约每 <b>' + (c > 0 ? (1 / c).toFixed(c > 0.1 ? 1 : 0) : '—') + '</b> 人里有 1 人。<br><span style="color:var(--muted);font-size:.9rem">携带者远比患者多，这就是隐性致病基因很难从人群中消失的原因。</span>';
  }

  // ---------- 种群增长 ----------
  function drawGrowth() {
    var cv = $('gCv'); if (!cv || !cv.offsetParent) return;
    var N0 = Math.max(1, parseFloat($('gN0').value) || 1), r = Math.min(3, Math.max(0.01, parseFloat($('gR').value) || 0.5)), K = Math.max(2, parseFloat($('gK').value) || 1000);
    var cs = getComputedStyle(document.documentElement), col = function (n) { return cs.getPropertyValue(n).trim(); };
    var w = Math.min(640, cv.parentNode.clientWidth - 24), hgt = 300, dpr = window.devicePixelRatio || 1;
    cv.style.width = w + 'px'; cv.style.height = hgt + 'px'; cv.width = w * dpr; cv.height = hgt * dpr;
    var g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, hgt);
    var T = N0 < K ? Math.max(6, Math.log(99 * (K - N0) / N0) / r * 1.25) : 10, top = Math.max(K, N0) * 1.15;
    var L = 52, R = 12, Tp = 14, Bm = 34, X = function (t) { return L + t / T * (w - L - R); }, Y = function (n) { return hgt - Bm - Math.min(n, top) / top * (hgt - Tp - Bm); };
    g.font = '12px sans-serif'; g.fillStyle = col('--muted'); g.strokeStyle = col('--line'); g.lineWidth = 1;
    [0, 0.25, 0.5, 0.75, 1].forEach(function (f) { var n = K * f; g.beginPath(); g.moveTo(L, Y(n)); g.lineTo(w - R, Y(n)); g.stroke(); g.textAlign = 'right'; g.fillText(Math.round(n), L - 6, Y(n) + 4); });
    g.textAlign = 'center'; for (var k = 0; k <= 4; k++) { var t = T * k / 4; g.fillText(t.toFixed(0), X(t), hgt - Bm + 16); }
    g.fillText('时间（代）', (L + w - R) / 2, hgt - 4);
    g.fillStyle = col('--eosin'); g.textAlign = 'right'; g.fillText('K = ' + K, w - R, Y(K) - 5);
    function curve(f, c, dash) { g.beginPath(); g.setLineDash(dash); g.strokeStyle = c; g.lineWidth = 2.5; for (var i = 0; i <= 200; i++) { var t = T * i / 200, n = f(t); if (n > top) { g.lineTo(X(t), Y(top)); break; } i ? g.lineTo(X(t), Y(n)) : g.moveTo(X(t), Y(n)); } g.stroke(); g.setLineDash([]); }
    curve(function (t) { return N0 * Math.exp(r * t); }, col('--muted'), [6, 5]);
    curve(function (t) { return K / (1 + (K - N0) / N0 * Math.exp(-r * t)); }, col('--hema'), []);
    var td = Math.log(2) / r;
    $('gOut').innerHTML = '没有限制时每 ' + td.toFixed(1) + ' 代翻一倍。有限制时，数量到 K 的一半（' + Math.round(K / 2) + '）时增长最快，之后越来越慢。';
  }

  // ---------- 时间轴 ----------
  var TL = [
    ['约 46 亿年前', '地球形成', '太阳系里的尘埃和岩石聚成行星，最初表面是岩浆。'],
    ['约 40–38 亿年前', '最早的生命', '海洋形成后不久生命就出现了。最早的可靠化石（微生物垫留下的叠层石）约 35 亿年。'],
    ['约 27–24 亿年前', '蓝细菌开始放氧', '光合作用把氧气排进海洋和大气，约 24 亿年前大气中第一次有了明显的氧，称为大氧化事件。'],
    ['约 20–18 亿年前', '真核细胞出现', '一个古菌吞下一个细菌而没有消化它，后者成了线粒体。有细胞核的复杂细胞由此诞生。'],
    ['约 10 亿年前之后', '多细胞生命', '细胞开始粘在一起、分工合作。这件事在动物、植物、真菌里各自独立发生过。'],
    ['约 5.4 亿年前', '寒武纪大爆发', '两三千万年内，几乎所有主要动物类群的祖先都出现在化石里，眼睛、外壳、捕食行为随之登场。'],
    ['约 4.7 亿年前', '植物登上陆地', '先是类似苔藓的矮小植物，之后有了输水的管道，才长出森林。'],
    ['约 4.45 亿年前', '奥陶纪末大灭绝', '大冰期使海平面骤降，约 85% 的海洋物种消失。', 1],
    ['约 3.7 亿年前', '脊椎动物上岸', '有肉质鳍的鱼演化出四肢，成为两栖类的祖先。同一时期发生泥盆纪晚期大灭绝。', 1],
    ['约 2.52 亿年前', '二叠纪末大灭绝', '史上最惨烈的一次，与西伯利亚大规模火山喷发有关，约九成海洋物种消失。', 1],
    ['约 2.3 亿年前', '恐龙与早期哺乳类', '两者几乎同时出现。此后一亿多年，哺乳类一直是恐龙脚下的小个子。'],
    ['约 2.01 亿年前', '三叠纪末大灭绝', '大西洋裂开时的火山活动清空了许多竞争者，恐龙从此称霸。', 1],
    ['约 1.4 亿年前', '开花植物兴起', '花和果实让植物能雇昆虫和鸟兽传粉、播种，今天约九成陆地植物是开花植物。'],
    ['约 6600 万年前', '白垩纪末大灭绝', '一颗直径约 10 公里的小行星撞在今天的墨西哥尤卡坦，非鸟类恐龙全部灭绝，哺乳类得到机会。', 1],
    ['约 600–700 万年前', '人和黑猩猩的祖先分家', '在非洲，一支猿类开始走向直立行走。'],
    ['约 30 万年前', '智人出现', '最早的智人化石来自非洲。约六七万年前，其中一批走出非洲，散布到全世界。'],
    ['约 1 万年前', '农业', '人类开始驯化小麦、水稻、玉米和牲畜，人口从几百万增长到今天的八十亿。']
  ];
  function buildTL() { $('tl').innerHTML = TL.map(function (e) { return '<li' + (e[3] ? ' class="x"' : '') + '><time>' + e[0] + '</time><b>' + e[1] + '</b><span>' + e[2] + '</span></li>'; }).join(''); }

  // ---------- 术语表 ----------
  function buildGloss(f) {
    f = (f || '').trim().toLowerCase();
    var l = GLOSS.filter(function (g) { return !f || (g[0] + g[1] + g[2]).toLowerCase().indexOf(f) > -1; });
    $('glist').innerHTML = l.length ? l.map(function (g) { return '<dt>' + g[0] + '<span>' + g[1] + '</span></dt><dd>' + g[2] + '</dd>'; }).join('') : '<p>没有找到“' + f.replace(/</g, '&lt;') + '”。换个说法试试，或者只输入其中一两个字。</p>';
  }

  // ---------- 启动 ----------
  buildNav(); paintDone(); buildQuizAll(); buildCodons(); buildTL(); buildGloss(); translate(); fillParents(); hw();
  $('dnaIn').addEventListener('input', translate);
  $('exNormal').addEventListener('click', function () { $('dnaIn').value = 'ATGGTGCATCTGACTCCTGAGGAGAAGTCT'; translate(); });
  $('exSickle').addEventListener('click', function () { $('dnaIn').value = 'ATGGTGCATCTGACTCCTGTGGAGAAGTCT'; translate(); });
  $('pMode').addEventListener('change', fillParents);
  $('pMom').addEventListener('change', punnett); $('pDad').addEventListener('change', punnett);
  $('hwN').addEventListener('input', hw);
  ['gN0', 'gR', 'gK'].forEach(function (id) { $(id).addEventListener('input', drawGrowth); });
  window.addEventListener('resize', drawGrowth);
  $('gsearch').addEventListener('input', function () { buildGloss(this.value); });
  route();
})();
