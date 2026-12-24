(function () {
  'use strict';
  var CH = window.CH, QUIZ = window.QUIZ, GLOSS = window.GLOSSARY, WEEKS = window.WEEKS, STAGES = window.STAGES;
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  // 所有保存都只在本机浏览器，存不了就只在本次访问有效
  function load(k, d) { try { var v = JSON.parse(localStorage.getItem('mama-' + k)); return v == null ? d : v; } catch (e) { return d; } }
  function save(k, v) { try { localStorage.setItem('mama-' + k, JSON.stringify(v)); } catch (e) { /* 忽略 */ } }

  var done = load('done', []), mem = load('mem', {});
  if (!Array.isArray(done)) done = [];
  if (!mem.ys) mem.ys = {};
  var restoreFor = null, restoreY = 0;

  // ---------- 把场景插画插到对应的小标题后面 ----------
  CH.forEach(function (c) {
    (window.PICS[c.id] || []).forEach(function (p) {
      c.html = c.html.replace(new RegExp('<(h[23])>' + p[0].replace(/[()?（）]/g, '\\$&') + '</\\1>'), function (m) { p.ok = true; return m + p[1]; });
    });
  });
  // 只播放看得见的插画；按钮可以全部暂停
  var still = load('still', false), io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) { es.forEach(function (e) { e.target.classList.toggle('off', !e.isIntersecting); }); }, { rootMargin: '80px' }) : null;
  function paintAnim() { document.body.classList.toggle('still', !!still); $('anim').textContent = still ? '播放动画' : '暂停动画'; $('anim').setAttribute('aria-pressed', still ? 'true' : 'false'); }
  $('anim').addEventListener('click', function () { still = !still; save('still', still); paintAnim(); });
  paintAnim();

  // ---------- 目录与首页 ----------
  var PARTS = [], PINFO = {
    1: ['从还没有他，到就快见到他。', 'momBump'], 2: ['把他带到世界上的那一天。', 'hosp', '0 0 130 114'], 3: ['大家看宝宝的时候，这里看你。', 'momSit'],
    4: ['头一年最累人的两件事。', 'momHold'], 5: ['看他长大，也学会保护他。', 'tod', '0 0 90 142'], 6: ['关系、工作，和以后的你。', 'momWave']
  };
  CH.forEach(function (c, i) { var p = PARTS[PARTS.length - 1]; if (!p || p.name !== c.part) PARTS.push(p = { name: c.part, pn: c.pn, list: [] }); p.list.push([c, i]); });
  function buildNav() {
    $('navch').innerHTML = PARTS.map(function (p) {
      return '<div class="grp pt' + p.pn + '">' + p.name + '</div>' + p.list.map(function (x) {
        return '<a href="#' + x[0].id + '" data-v="' + x[0].id + '"><span class="n">' + (x[1] + 1) + '</span><span>' + esc(x[0].title) + '</span>' + (done.indexOf(x[0].id) >= 0 ? '<span class="ok" title="已学">✓</span>' : '') + '</a>';
      }).join('');
    }).join('');
    var n = CH.filter(function (c) { return done.indexOf(c.id) >= 0; }).length;
    $('progtxt').textContent = n ? '已学 ' + n + ' / ' + CH.length + ' 章' : '读完一章后点“标记为已学”，进度会存在这台设备上。';
    document.querySelector('#bar i').style.width = n / CH.length * 100 + '%';
  }
  $('hero').innerHTML = ART.scene('home');
  $('route').innerHTML = PARTS.map(function (p) {
    var f = PINFO[p.pn];
    return '<section class="pt' + p.pn + '"><div><h3>' + p.name + '</h3><p>' + f[0] + '</p></div><div class="pic">' + ART.pic(f[1], f[2]) + '</div><ol start="' + (p.list[0][1] + 1) + '">' +
      p.list.map(function (x) { return '<li><a href="#' + x[0].id + '">' + esc(x[0].title) + '</a></li>'; }).join('') + '</ol></section>';
  }).join('');
  $('srclist').innerHTML = window.SOURCES;
  $('homen').innerHTML = NESTUI.home();

  // ---------- 路由 ----------
  var VIEWS = ['home', 'map', 'tools', 'sos', 'quiz', 'glossary', 'sources'], current = null;
  function mark(h) { document.querySelectorAll('#nav a').forEach(function (a) { var on = a.dataset.v === h; a.classList.toggle('on', on); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); }); }
  function show() {
    var h = (location.hash || '#home').slice(1), idx = CH.findIndex(function (c) { return c.id === h; });
    if (idx < 0 && VIEWS.indexOf(h) < 0) h = 'home';
    VIEWS.concat('chapter').forEach(function (v) { $('view-' + v).classList.toggle('hidden', idx >= 0 ? v !== 'chapter' : v !== h); });
    if (idx >= 0) renderChapter(idx);
    mark(h); menu(false);
    var changed = current !== h, y = restoreFor === h ? restoreY : 0;
    restoreFor = null; current = h;
    if (changed) { window.scrollTo(0, y); if (y) setTimeout(function () { if (current === h) window.scrollTo(0, y); }, 400); mem.ys[h] = y; }
    mem.h = h; if (idx >= 0) mem.ch = h; save('mem', mem);
    var ci = CH.findIndex(function (c) { return c.id === mem.ch; });
    if (ci >= 0) {
      $('resume').classList.remove('hidden');
      var a = $('resume').querySelector('a'); a.href = '#' + mem.ch; a.textContent = '继续读第 ' + (ci + 1) + ' 章';
    }
  }
  function renderChapter(i) {
    var c = CH[i], p = CH[i - 1], n = CH[i + 1];
    $('view-chapter').className = 'view pt' + c.pn;
    $('chs').innerHTML = ART.scene(c.id);
    $('chk').textContent = '第 ' + (i + 1) + ' 章，' + c.part.replace(/^.\s/, '');
    $('cht').textContent = c.title; $('chl').textContent = c.lead; $('chb').innerHTML = c.html;
    if (io) { io.disconnect(); $('chb').querySelectorAll('.sc').forEach(function (s) { io.observe(s); }); }
    $('prev').href = p ? '#' + p.id : '#home'; $('prev').textContent = p ? '← 上一章' : '← 首页';
    $('next').href = n ? '#' + n.id : '#quiz'; $('next').textContent = n ? '下一章 →' : '去做自测 →';
    $('chn').innerHTML = NESTUI.chapter(c.id); NESTUI.paint();
    paintDone(c.id);
    $('done').onclick = function () { var k = done.indexOf(c.id); if (k >= 0) done.splice(k, 1); else done.push(c.id); save('done', done); buildNav(); mark(c.id); paintDone(c.id); };
    $('toquiz').onclick = function () { scope = c.id; };
  }
  function paintDone(id) { var d = done.indexOf(id) >= 0; $('done').textContent = d ? '已学 ✓' : '标记为已学'; $('done').classList.toggle('ghost', d); }
  function menu(o) { $('nav').classList.toggle('open', o); $('menuBtn').setAttribute('aria-expanded', o ? 'true' : 'false'); }

  // ---------- 成长地图 ----------
  function sec(t, b) { return '<section><h3>' + t + '</h3>' + b + '</section>'; }
  function showWeek(w) {
    var d = WEEKS[w - 4]; if (!d) return;
    $('wkr').value = w; save('wk', w);
    var len = d[1] < 1 ? Math.round(d[1] * 10) + ' 毫米' : d[1] + ' 厘米', wt = d[2] ? (d[2] >= 1000 ? (d[2] / 1000).toFixed(1) + ' 公斤' : d[2] + ' 克') : '还不到 1 克';
    $('wkcard').innerHTML = ART.womb(d[1]) + '<div><div class="num">第 ' + w + ' 周</div><p>大约像<b>' + d[3] + '</b></p><p>' + len + '，' + wt + '</p></div>';
    $('wktri').innerHTML = sec('宝宝', '<p>' + d[4] + '</p>') + sec('你', '<p>' + d[5] + '</p>') + sec('这周可以做', '<p>' + d[6] + '</p>' + NESTUI.line(w <= 13 ? 's1' : w <= 27 ? 's2' : 's3', '这个阶段要买要订的清单 →'));
    NESTUI.paint($('wktri'));
    $('wkp').disabled = w <= 4; $('wkn').disabled = w >= 40;
  }
  function showStage(i) {
    var s = STAGES[i]; if (!s) return;
    save('st', i);
    $('mbcard').innerHTML = ART.pic(s[1], s[2]) + '<div><div class="num">' + s[0] + '</div><p>' + s[3] + '</p></div>';
    $('mbtri').innerHTML = sec('多数孩子已经会', '<ul><li>' + s[4].join('</li><li>') + '</li></ul>') + sec('吃', '<p>' + s[5] + '</p>') + sec('睡', '<p>' + s[6] + '</p>') + sec('你', '<p>' + s[7] + '</p>') + sec('提醒', '<p>' + s[8] + '</p>' + NESTUI.line(i < 2 ? 's5' : i < 4 ? 's6' : i < 5 ? 's7' : 's8', '这个阶段要买要订的清单 →'));
    NESTUI.paint($('mbtri'));
    $('mbchips').querySelectorAll('button').forEach(function (b, k) { b.classList.toggle('on', k === i); });
  }
  function setMap(m) {
    document.querySelectorAll('.seg button').forEach(function (b) { b.classList.toggle('on', b.dataset.m === m); b.setAttribute('aria-pressed', b.dataset.m === m); });
    $('mapw').classList.toggle('hidden', m !== 'w'); $('mapb').classList.toggle('hidden', m !== 'b'); save('map', m);
  }
  $('mbchips').innerHTML = STAGES.map(function (s, i) { return '<button type="button" data-i="' + i + '">' + s[0] + '</button>'; }).join('');
  $('mbchips').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) showStage(+b.dataset.i); });
  document.querySelector('.seg').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) setMap(b.dataset.m); });
  $('wkr').addEventListener('input', function () { showWeek(+this.value); });
  $('wkp').addEventListener('click', function () { showWeek(Math.max(4, +$('wkr').value - 1)); });
  $('wkn').addEventListener('click', function () { showWeek(Math.min(40, +$('wkr').value + 1)); });

  // ---------- 日期小工具（用 UTC 天数计算，避开时区） ----------
  var DAY = 864e5;
  function parseD(s) { var m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(s || ''); return m ? Date.UTC(+m[1], m[2] - 1, +m[3]) : NaN; }
  function today() { var n = new Date(); return Date.UTC(n.getFullYear(), n.getMonth(), n.getDate()); }
  function fmt(t) { var d = new Date(t); return d.getUTCFullYear() + ' 年 ' + (d.getUTCMonth() + 1) + ' 月 ' + d.getUTCDate() + ' 日'; }
  function addM(t, m) { var d = new Date(t), day = d.getUTCDate(), r = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + m, 1)), last = new Date(Date.UTC(r.getUTCFullYear(), r.getUTCMonth() + 1, 0)).getUTCDate(); return Date.UTC(r.getUTCFullYear(), r.getUTCMonth(), Math.min(day, last)); }
  function age(from, to) { var m = 0; while (addM(from, m + 1) <= to) m++; var d = Math.round((to - addM(from, m)) / DAY); return (m >= 24 ? Math.floor(m / 12) + ' 岁 ' + (m % 12 ? m % 12 + ' 个月' : '') : m + ' 个月') + (m < 24 && d ? '又 ' + d + ' 天' : ''); }

  function calcLMP() {
    var o = $('lmpo'), l = parseD($('lmp').value), c = parseInt($('cyc').value, 10), t = today();
    if (isNaN(l)) { o.textContent = '选好日期，这里会算出孕周和重要的检查时间。'; return; }
    if (!(c >= 20 && c <= 45)) { o.textContent = '周期请填 20 到 45 天。差太多的话，用早期超声的结果更准。'; return; }
    var s = l + (c - 28) * DAY, edd = s + 280 * DAY, g = Math.round((t - s) / DAY);
    if (g < 0) { o.textContent = '这个日期还没有到，检查一下年份。'; return; }
    if (g > 308) { o.innerHTML = '推算的预产期是 ' + fmt(edd) + '，已经过去一段时间了。宝宝出生了的话，用下面的月龄工具。'; return; }
    var w = Math.floor(g / 7), R = [['颈项透明层超声', 77, 97], ['结构超声', 126, 154], ['葡萄糖耐量试验', 168, 196], ['百日咳疫苗（新加坡建议）', 112, 224], ['收好待产包', 238, 252], ['满 37 周，足月', 259, 259]].sort(function (a, b) { return a[1] - b[1]; });
    o.innerHTML = '<b class="big">今天是 ' + w + ' 周 ' + g % 7 + ' 天</b>预产期：' + fmt(edd) + (g < 280 ? '，还有 ' + (280 - g) + ' 天' : '，已经过了预产期，照医生安排复查') +
      '<ul>' + R.filter(function (r) { return r[2] >= g; }).map(function (r) { return '<li>' + r[0] + '：' + fmt(s + r[1] * DAY) + (r[2] > r[1] ? ' 到 ' + fmt(s + r[2] * DAY) : '') + '</li>'; }).join('') + '</ul>' +
      (w >= 4 && w <= 40 ? '<p style="margin:8px 0 0"><a href="#map" id="gow">看第 ' + w + ' 周的宝宝</a></p>' : '');
    var a = $('gow'); if (a) a.onclick = function () { setMap('w'); showWeek(w); };
  }
  function num(id) { return parseFloat(String($(id).value).replace(',', '.')); }
  function calcWT() {
    var o = $('wto'), h = num('ht'), w = num('wt');
    if (!(h >= 120 && h <= 210 && w >= 30 && w <= 200)) { o.textContent = '填好身高和孕前体重，这里会给出建议范围。'; return; }
    var b = w / Math.pow(h / 100, 2), r = b < 18.5 ? [12.5, 18, '0.4–0.5', '偏低'] : b < 25 ? [11.5, 16, '约 0.4', '标准范围'] : b < 30 ? [7, 11.5, '约 0.3', '偏高'] : [5, 9, '约 0.2', '较高'];
    o.innerHTML = '<b class="big">整个孕期增加 ' + r[0] + '–' + r[1] + ' 公斤</b>孕前 BMI ' + b.toFixed(1) + '（' + r[3] + '）。到足月时体重大约 ' + (w + r[0]).toFixed(1) + '–' + (w + r[1]).toFixed(1) + ' 公斤。孕中晚期每周增加' + r[2] + ' 公斤。' +
      '<br><span class="small">用的是美国医学研究院的标准。亚洲人 BMI 23 以上，医生可能会给更低的目标。</span>';
  }
  var VAX = {
    my: [[0, '卡介苗、乙肝第 1 剂'], [2, '六合一第 1 剂'], [3, '六合一第 2 剂'], [4, '肺炎链球菌第 1 剂'], [5, '六合一第 3 剂'], [6, '肺炎链球菌第 2 剂（沙巴加麻疹）'], [9, '麻疹腮腺炎风疹第 1 剂（砂拉越加日本脑炎）'], [12, '麻疹腮腺炎风疹第 2 剂'], [15, '肺炎链球菌加强'], [18, '六合一加强']],
    sg: [[0, '卡介苗、乙肝第 1 剂'], [2, '六合一第 1 剂'], [4, '五合一第 2 剂、肺炎链球菌第 1 剂'], [6, '六合一第 3 剂、肺炎链球菌第 2 剂，开始每年流感'], [12, '麻疹腮腺炎风疹第 1 剂、水痘第 1 剂、肺炎链球菌加强'], [15, '麻疹腮腺炎风疹水痘第 2 剂'], [18, '五合一加强']]
  };
  function calcBD() {
    var o = $('bdo'), b = parseD($('bd').value), e = parseD($('edd').value), t = today();
    if (isNaN(b)) { o.textContent = '选好出生日期，这里会列出疫苗的大概日期。'; return; }
    if (b > t) { o.textContent = '出生日期还没有到，检查一下年份。'; return; }
    var h = '<b class="big">今天 ' + age(b, t) + '</b>', pre = Math.round((e - b) / DAY);
    if (!isNaN(e)) {
      if (pre > 126) h += '两个日期相差超过 18 周，检查一下有没有填错。';
      else if (pre >= 21) h += '提早 ' + Math.floor(pre / 7) + ' 周 ' + pre % 7 + ' 天出生。' + (t < e ? '还没到原本的预产期，矫正月龄从 0 开始算。' : '矫正月龄 ' + age(e, t) + '，看发育用这个，到两岁为止。');
      else h += '满 37 周出生，不需要矫正月龄。';
    }
    h += '<ul>' + VAX[$('cty').value].map(function (v) { var d = addM(b, v[0]); return '<li>' + (v[0] ? v[0] + ' 个月' : '出生') + '，' + fmt(d) + (d < t ? '（已过）' : '') + '：' + v[1] + '</li>'; }).join('') + '</ul><span class="small">日期是推算的，以宝宝手册和诊所预约为准。</span>';
    o.innerHTML = h;
  }

  // ---------- 宫缩计时 ----------
  var con = load('con', []);
  if (!Array.isArray(con)) con = [];
  var tick = null;
  function ms(s) { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ' 分 ' + (s % 60 < 10 ? '0' : '') + s % 60 + ' 秒'; }
  function hm(t) { var d = new Date(t); return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); }
  function paintCon() {
    var on = con.length && !con[con.length - 1][1], b = $('cbtn'), o = $('cono');
    b.classList.toggle('on', !!on);
    b.textContent = on ? '停了，按这里（' + ms((Date.now() - con[con.length - 1][0]) / 1000) + '）' : '宫缩开始了，按这里';
    clearInterval(tick); if (on) tick = setInterval(function () { b.textContent = '停了，按这里（' + ms((Date.now() - con[con.length - 1][0]) / 1000) + '）'; }, 1000);
    var f = con.filter(function (c) { return c[1]; });
    if (!f.length) { o.textContent = '还没有记录。至少记三次，才能看出规律。'; return; }
    var r = f.filter(function (c) { return c[0] > Date.now() - 36e5; }), txt = '';
    if (r.length >= 3) {
      var gap = (r[r.length - 1][0] - r[0][0]) / (r.length - 1) / 6e4, dur = r.reduce(function (a, c) { return a + (c[1] - c[0]); }, 0) / r.length / 1000;
      txt = '<b class="big">平均每 ' + gap.toFixed(1) + ' 分钟一次，每次 ' + Math.round(dur) + ' 秒</b>最近一小时内 ' + r.length + ' 次。';
      var span = (r[r.length - 1][0] - r[0][0]) / 6e4;
      if (gap <= 5.5 && dur >= 45) txt += span >= 50 ? '已经符合 5-1-1，可以出发去医院。' : '越来越密了，准备好东西。生过孩子的人现在就可以出发。';
      else txt += '还不到 5-1-1，继续休息、喝水、走动。';
    } else txt = '再记几次，就能看出间隔。';
    o.innerHTML = txt + '<ul>' + f.slice(-6).reverse().map(function (c) { var k = con.indexOf(c), pv = con[k - 1]; return '<li>' + hm(c[0]) + '，持续 ' + ms((c[1] - c[0]) / 1000) + (pv ? '，距上次 ' + ms((c[0] - pv[0]) / 1000) : '') + '</li>'; }).join('') + '</ul><span class="small">破水、出血、胎动变少，或不到 37 周，不用等 5-1-1，马上去。</span>';
  }
  $('cbtn').addEventListener('click', function () { var l = con[con.length - 1]; if (l && !l[1]) l[1] = Date.now(); else con.push([Date.now(), 0]); if (con.length > 60) con.shift(); save('con', con); paintCon(); });
  var arm = 0;
  $('cclr').addEventListener('click', function () { if (Date.now() - arm > 4000) { arm = Date.now(); this.textContent = '再按一次，确定清空'; var t = this; setTimeout(function () { t.textContent = '清空记录'; }, 4000); return; } arm = 0; con = []; save('con', con); this.textContent = '清空记录'; paintCon(); });

  // ---------- 待产包 ----------
  var BAG = { '文件': ['身份证、结婚证、产检手册', '医院预约信和保险资料', '现金和信用卡'], '给妈妈': ['前开扣的睡衣和外套', '产妇卫生巾、一次性内裤', '哺乳内衣、乳垫、羊脂膏', '拖鞋、袜子、毛巾、牙刷、发圈', '润唇膏、有吸管的水瓶、小点心', '长充电线、耳机', '出院穿的宽松衣服'], '给宝宝': ['包巾、衣服、帽子各两套', '新生儿尿布、湿巾', '出院用的婴儿安全座椅（先装在车上）'], '给陪产的人': ['换洗衣服、外套（医院很冷）', '自己的点心和水', '要通知的人的名单'] }, bag = load('bag', {});
  $('bag').innerHTML = Object.keys(BAG).map(function (k, i) { return '<h3 style="font-size:1rem;margin-top:12px">' + k + '</h3><ul class="chk">' + BAG[k].map(function (x, j) { var id = 'bag-' + i + '-' + j; return '<li><label><input type="checkbox" id="' + id + '"' + (bag[id] ? ' checked' : '') + '><span>' + x + '</span></label></li>'; }).join('') + '</ul>'; }).join('');
  $('bag').addEventListener('change', function (e) { bag[e.target.id] = e.target.checked; save('bag', bag); });

  // ---------- 自测 ----------
  (function () { var seed = 11; function rnd() { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; }
    QUIZ.forEach(function (q) { var x = q.o.map(function (_, i) { return i; }); for (var i = x.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)), t = x[i]; x[i] = x[j]; x[j] = t; } q.o = x.map(function (i) { return q.o[i]; }); q.a = x.indexOf(q.a); }); })();
  var scope = 'all', ans = load('ans', {});
  $('qsel').innerHTML = '<option value="all">全部 ' + QUIZ.length + ' 题</option>' + CH.map(function (c, i) { return '<option value="' + c.id + '">第 ' + (i + 1) + ' 章 ' + esc(c.title) + '</option>'; }).join('');
  $('qsel').addEventListener('change', function () { scope = this.value; renderQuiz(); });
  $('qreset').addEventListener('click', function () { QUIZ.forEach(function (q, i) { if (scope === 'all' || q.ch === scope) delete ans[i]; }); save('ans', ans); renderQuiz(); });
  $('qlist').addEventListener('click', function (e) { var b = e.target.closest('button[data-q]'); if (!b || b.dataset.q in ans) return; ans[b.dataset.q] = +b.dataset.o; save('ans', ans); renderQuiz(); });
  function renderQuiz() {
    $('qsel').value = scope;
    var html = '', n = 0, tried = 0, ok = 0;
    QUIZ.forEach(function (q, i) {
      if (scope !== 'all' && q.ch !== scope) return;
      n++; var ci = CH.findIndex(function (c) { return c.id === q.ch; }), has = i in ans, my = ans[i];
      if (has) { tried++; if (my === q.a) ok++; }
      html += '<div class="qc"><div class="tag">第 ' + (ci + 1) + ' 章 ' + esc(CH[ci].title) + '</div><p class="q">' + esc(q.q) + '</p><div class="opts">' +
        q.o.map(function (o, k) { return '<button type="button" data-q="' + i + '" data-o="' + k + '"' + (has ? ' disabled class="' + (k === q.a ? 'right' : k === my ? 'wrong' : '') + '"' : '') + '>' + 'ABCD'[k] + '. ' + esc(o) + '</button>'; }).join('') + '</div>' +
        (has ? '<p class="why">' + (my === q.a ? '<b>答对了。</b>' : '<b>正确答案是 ' + 'ABCD'[q.a] + '。</b>') + esc(q.w) + '</p>' : '') + '</div>';
    });
    $('qlist').innerHTML = html; $('score').textContent = '已答 ' + tried + ' / ' + n + '，答对 ' + ok;
  }

  // ---------- 术语 ----------
  function renderGloss() {
    var k = $('gsearch').value.trim().toLowerCase(), r = GLOSS.filter(function (g) { return !k || g.join(' ').toLowerCase().indexOf(k) >= 0; });
    $('glist').innerHTML = r.length ? r.map(function (g) { return '<div><dt>' + esc(g[0]) + '<span>' + esc(g[1]) + '</span></dt><dd>' + esc(g[2]) + '</dd></div>'; }).join('') : '<div><dd>没有找到，换个词试试。</dd></div>';
  }

  // ---------- 记住填过的内容 ----------
  var fields = load('f', {});
  ['lmp', 'cyc', 'ht', 'wt', 'bd', 'edd', 'cty'].forEach(function (id) {
    if (fields[id] != null) $(id).value = fields[id];
    ['input', 'change'].forEach(function (ev) { $(id).addEventListener(ev, function () { fields[id] = this.value; save('f', fields); calcLMP(); calcWT(); calcBD(); }); });
  });

  // ---------- 启动 ----------
  if (fields.cty == null) $('cty').value = NESTUI.region();
  buildNav(); renderGloss(); NESTUI.paint(); calcLMP(); calcWT(); calcBD(); paintCon();
  setMap(load('map', 'w') === 'b' ? 'b' : 'w'); showWeek(Math.min(40, Math.max(4, +load('wk', 12) || 12))); showStage(Math.min(STAGES.length - 1, +load('st', 0) || 0));
  $('gsearch').addEventListener('input', renderGloss);
  $('menuBtn').addEventListener('click', function () { menu(!$('nav').classList.contains('open')); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') menu(false); });
  document.addEventListener('click', function (e) { if ($('nav').classList.contains('open') && !e.target.closest('#nav') && !e.target.closest('#menuBtn')) menu(false); });
  window.addEventListener('hashchange', function () { show(); if (current === 'quiz') renderQuiz(); if (current === 'tools') { calcLMP(); calcBD(); } });
  $('resume').querySelector('a').addEventListener('click', function () { restoreFor = mem.ch; restoreY = mem.ys[mem.ch] || 0; });
  var st = (location.hash || '').slice(1);
  if (mem.h && (!st || st === mem.h)) { restoreFor = mem.h; restoreY = mem.ys[mem.h] || 0; if (!st && mem.h !== 'home') { try { history.replaceState(null, '', '#' + mem.h); } catch (e) { location.hash = mem.h; } } }
  show(); renderQuiz();
  var tm = null;
  window.addEventListener('scroll', function () { if (tm) return; tm = setTimeout(function () { tm = null; if (current) { mem.ys[current] = Math.round(window.scrollY || 0); save('mem', mem); } }, 300); }, { passive: true });
})();
