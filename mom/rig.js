// 场景插画的“演员和道具”。全部是原创矢量图，坐标直接写在场景里。
(function () {
  var C = { H: '#4b2c3c', S: '#f7cbae', S2: '#eab093', P: '#dc5f7c', PK: '#f6a5b1', T: '#4a9d88', Y: '#f3ac49', B: '#6b9fd6', L: '#a88ad6', W: '#fffaf6', G: '#b9adb4', N: '#4c5a7d', BR: '#b9825b', GR: '#7fb661', O: '#ec8b3c', K: '#3a2431', CR: '#fde2b4' };
  function n(v) { return Math.round(v * 10) / 10; }
  function shade(c, k) { var v = parseInt(c.slice(1), 16), f = function (s) { return Math.max(0, Math.min(255, Math.round(((v >> s) & 255) * k))); }; return 'rgb(' + f(16) + ',' + f(8) + ',' + f(0) + ')'; }
  // ---- 基本图形 ----
  function R(x, y, w, h, c, r, ex) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (r || 0) + '" fill="' + c + '" ' + (ex || '') + '/>'; }
  function E(x, y, a, b, c, ex) { return '<ellipse cx="' + n(x) + '" cy="' + n(y) + '" rx="' + n(a) + '" ry="' + n(b == null ? a : b) + '" fill="' + c + '" ' + (ex || '') + '/>'; }
  function D(d, c, ex) { return '<path d="' + d + '" fill="' + c + '" ' + (ex || '') + '/>'; }
  function Ln(d, c, w, ex) { return '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + (w || 4) + '" stroke-linecap="round" stroke-linejoin="round" ' + (ex || '') + '/>'; }
  function T(x, y, t, sz, c, ex) { return '<text x="' + x + '" y="' + y + '" font-size="' + (sz || 18) + '" text-anchor="middle" font-weight="700" style="fill:' + (c || C.K) + '" ' + (ex || '') + '>' + t + '</text>'; }
  function G(x, y, s, body, rot, flip) { return '<g transform="translate(' + x + ' ' + y + ')' + (rot ? ' rotate(' + rot + ')' : '') + ' scale(' + (flip ? -s : s) + ' ' + s + ')">' + body + '</g>'; }
  // ---- 动画：k 是动作名，ox/oy 是转动中心 ----
  function A(k, body, ox, oy, dur, delay) { return '<g class="a a-' + k + '" style="' + (ox != null ? 'transform-origin:' + ox + 'px ' + oy + 'px;' : 'transform-box:fill-box;transform-origin:center;') + (dur ? 'animation-duration:' + dur + 's;' : '') + (delay ? 'animation-delay:' + delay + 's' : '') + '">' + body + '</g>'; }
  function heart(x, y, s, c) { return '<path transform="translate(' + x + ' ' + y + ') scale(' + s + ')" d="M0 8C-16-4-8-16 0-8C8-16 16-4 0 8Z" fill="' + (c || C.P) + '"/>'; }
  function hearts(x, y, c) { return A('float', heart(x, y, 1, c), null, null, 3) + A('float', heart(x + 16, y + 8, .7, c), null, null, 3, 1.2); }
  function zzz(x, y, c) { return A('float', T(x, y, 'z', 20, c || C.N), null, null, 3.6) + A('float', T(x + 14, y - 14, 'z', 26, c || C.N), null, null, 3.6, 1.2); }
  var bl = 0;
  // ---- 头：t 发型，d 朝向 -1 左 1 右，rot 旋转，e 眼睛，m 嘴 ----
  function head(o) {
    var r = o.r || 21, d = o.d || 0, k = r / 25, t = o.t || 'mom', f = d * r * .34, s = '', hc = t === 'gran' ? C.G : t === 'doc' ? '#6b4433' : C.H, b = -d * r * .3;
    function q(a) { return a.map(function (v, i) { return typeof v === 'string' ? v : n(v * r + (i % 1)); }).join(' '); }
    if (t === 'mom' || t === 'gran') {
      s += E(b * 2.2, -r * (d ? 1.18 : 1.42), r * .5, null, hc);
      if (t === 'mom') s += D(q(['M', -1.24 + b / r, .1, 'C', -1.45 + b / r, -1.35, 1.35 + b / r, -1.4, 1.22 + b / r, .1, 'C', 1.3 + b / r, .8, 1.1 + b / r, 1.2, .8 + b / r, 1.35, 'H', -.95 + b / r, 'C', -1.2 + b / r, 1.2, -1.32 + b / r, .8, -1.24 + b / r, .1, 'Z']), hc);
      else s += E(b, -r * .12, r * 1.16, r * 1.14, hc);
    }
    if (t === 'doc') s += D(q(['M', -1.2 + b / r, .1, 'C', -1.4 + b / r, -1.4, 1.35 + b / r, -1.4, 1.2 + b / r, .1, 'Q', 1.2 + b / r, .8, .8 + b / r, .85, 'H', -.8 + b / r, 'Q', -1.2 + b / r, .8, -1.2 + b / r, .1, 'Z']), hc);
    s += E(0, 0, r, r, C.S);
    if (d) s += E(-d * r * .78, r * .12, r * .17, r * .22, C.S2);
    // 脸
    var ey = r * .04, ex = r * .36, ln = 'stroke="' + C.H + '" stroke-linecap="round" fill="none"', e = o.e || 'o';
    s += E(f * .9 - r * .58, r * .32, r * .17, r * .15, C.PK) + E(f * .9 + r * .58, r * .32, r * .17, r * .15, C.PK);
    if (e === 'o' || e === 'w') { bl = (bl + 1.3) % 5; s += '<g class="a a-blink" style="transform-box:fill-box;transform-origin:center;animation-delay:-' + n(bl) + 's"><path d="M' + n(f - ex) + ' ' + n(ey) + 'v' + n(3 * k) + 'M' + n(f + ex) + ' ' + n(ey) + 'v' + n(3 * k) + '" ' + ln + ' stroke-width="' + n(4 * k) + '"/></g>'; }
    if (e === 'w') s += '<path d="M' + n(f - ex - 5 * k) + ' ' + n(ey - 6 * k) + 'l' + n(8 * k) + ' ' + n(-4 * k) + 'M' + n(f + ex + 5 * k) + ' ' + n(ey - 6 * k) + 'l' + n(-8 * k) + ' ' + n(-4 * k) + '" ' + ln + ' stroke-width="' + n(2.4 * k) + '"/>';
    if (e === 'z') s += '<path d="M' + n(f - ex - 4 * k) + ' ' + n(ey) + 'q' + n(4 * k) + ' ' + n(4 * k) + ' ' + n(8 * k) + ' 0M' + n(f + ex - 4 * k) + ' ' + n(ey) + 'q' + n(4 * k) + ' ' + n(4 * k) + ' ' + n(8 * k) + ' 0" ' + ln + ' stroke-width="' + n(2.6 * k) + '"/>';
    if (e === '^') s += '<path d="M' + n(f - ex - 4 * k) + ' ' + n(ey + 3 * k) + 'q' + n(4 * k) + ' ' + n(-5 * k) + ' ' + n(8 * k) + ' 0M' + n(f + ex - 4 * k) + ' ' + n(ey + 3 * k) + 'q' + n(4 * k) + ' ' + n(-5 * k) + ' ' + n(8 * k) + ' 0" ' + ln + ' stroke-width="' + n(2.8 * k) + '"/>';
    var my = r * .44, m = o.m || 's';
    if (m === 's') s += '<path d="M' + n(f - 5 * k) + ' ' + n(my) + 'q' + n(5 * k) + ' ' + n(5 * k) + ' ' + n(10 * k) + ' 0" ' + ln + ' stroke-width="' + n(2.6 * k) + '"/>';
    if (m === 'f') s += '<path d="M' + n(f - 5 * k) + ' ' + n(my + 4 * k) + 'q' + n(5 * k) + ' ' + n(-5 * k) + ' ' + n(10 * k) + ' 0" ' + ln + ' stroke-width="' + n(2.6 * k) + '"/>';
    if (m === 'o') s += E(f, my + 2 * k, 4 * k, 5 * k, C.H);
    if (m === 'a') s += D('M' + n(f - 8 * k) + ' ' + n(my - 2 * k) + 'h' + n(16 * k) + 'q' + n(-1 * k) + ' ' + n(11 * k) + ' ' + n(-8 * k) + ' ' + n(11 * k) + 'q' + n(-7 * k) + ' 0 ' + n(-8 * k) + ' ' + n(-11 * k) + 'Z', '#8c2f45');
    // 前发
    var u = f * .6 / r;
    if (t === 'mom') s += D(q(['M', -1.04 + u * .4, .06, 'C', -1.05, -1.18, -.05 + u, -1.2, .2 + u, -.78, 'C', .62 + u, -1.05, 1.1, -.6, 1.04 + u * .4, .06, 'C', .76 + u, -.12, .42 + u, -.35, .2 + u, -.7, 'C', -.05 + u, -.28, -.52 + u, -.02, -1.04 + u * .4, .06, 'Z']), hc);
    if (t === 'doc') s += D(q(['M', -1.04 + u * .4, .04, 'C', -1.1, -1.25, 1.1, -1.25, 1.04 + u * .4, .04, 'C', .7 + u, -.5, -.1 + u, -.62, -.5 + u, -.55, 'Q', -.85 + u * .5, -.35, -1.04 + u * .4, .04, 'Z']), hc);
    if (t === 'gran') s += D(q(['M', -1.02, 0, 'C', -1, -1.2, 1, -1.2, 1.02, 0, 'C', .7 + u, -.62, -.7 + u, -.62, -1.02, 0, 'Z']), hc) + '<g fill="none" stroke="' + C.H + '" stroke-width="' + n(2 * k) + '"><circle cx="' + n(f - ex) + '" cy="' + n(ey + 2 * k) + '" r="' + n(7 * k) + '"/><circle cx="' + n(f + ex) + '" cy="' + n(ey + 2 * k) + '" r="' + n(7 * k) + '"/></g>';
    if (t === 'dad' || t === 'boss') s += D(q(['M', -1.06, .1, 'C', -1.3 , -1.35, 1.3, -1.35, 1.06, .1, 'C', 1.04 + u * .3, -.42, .7 + u, -.66, 0 + u, -.62, 'C', -.7 + u, -.66, -1.04 + u * .3, -.42, -1.06, .1, 'Z']), t === 'dad' ? C.H : '#7a4a35');
    if (t === 'tod') s += D(q(['M', -1.05, .06, 'C', -1.2, -1.3, 1.2, -1.3, 1.05, .06, 'C', .75 + u, -.5, .3 + u, -.6, 0 + u, -.5, 'C', -.3 + u, -.62, -.75 + u, -.5, -1.05, .06, 'Z']), hc);
    if (t === 'girl') s += E(-r * 1.05, -r * .55, r * .4, null, hc) + E(r * 1.05, -r * .55, r * .4, null, hc) + D(q(['M', -1.05, .06, 'C', -1.2, -1.3, 1.2, -1.3, 1.05, .06, 'C', .7 + u, -.45, .3 + u, -.7, 0 + u, -.72, 'C', -.3 + u, -.7, -.7 + u, -.45, -1.05, .06, 'Z']), hc);
    if (t === 'baby') s += Ln('M0 ' + n(-r * .96) + 'Q' + n(-r * .3) + ' ' + n(-r * 1.3) + ' ' + n(r * .08) + ' ' + n(-r * 1.42), hc, 3.4 * k);
    if (t === 'nb') s += D(q(['M', -1.02, -.16, 'C', -1.05, -1.35, 1.05, -1.35, 1.02, -.16, 'Q', 0, -.55, -1.02, -.16, 'Z']), o.hat || C.PK);
    if (o.sweat) s += D('M' + n(r * .9) + ' ' + n(-r * .7) + 'q' + n(6 * k) + ' ' + n(9 * k) + ' 0 ' + n(12 * k) + 'q' + n(-6 * k) + ' ' + n(-3 * k) + ' 0 ' + n(-12 * k), C.B);
    if (o.tear) s += A('drip', E(f - ex, r * .3, 2.6 * k, 4 * k, C.B), null, null, 1.8);
    return '<g transform="translate(' + o.x + ' ' + o.y + ')' + (o.rot ? ' rotate(' + o.rot + ')' : '') + '">' + s + '</g>';
  }
  function arm(a, c, w) { w = w || 11; var sk = a.length > 6 ? a[6] : 0; return Ln('M' + a[2] + ' ' + a[3] + 'L' + a[4] + ' ' + a[5], C.S, w - 1.5) + E(a[4], a[5], w * .56, null, C.S) + Ln('M' + a[0] + ' ' + a[1] + 'L' + a[2] + ' ' + a[3], sk ? C.S : c, w); }
  function leg(a, c, w) { w = w || 15; var fx = a[4], fy = a[5], bare = a[7]; return (a[6] === 0 ? '' : E(fx + (a[6] || 5), fy + 2, 10, 5.5, bare ? C.S : C.H)) + Ln('M' + a[0] + ' ' + a[1] + 'L' + a[2] + ' ' + a[3] + 'L' + fx + ' ' + (fy - 3), c, w); }
  // ---- 大人：b=[肩x,肩y,胯x,胯y,肩宽,胯宽]，arms 前手，la 后手，legs 腿 ----
  function man(o) {
    var b = o.b, dx = b[2] - b[0], dy = b[3] - b[1], L = Math.sqrt(dx * dx + dy * dy) || 1, nx = -dy / L, ny = dx / L, c = o.c || C.P, sl = shade(c, .9), lc = o.lc || (o.h && (o.h.t === 'dad' || o.h.t === 'doc') ? C.N : '#80607a'), s = '';
    (o.la || []).forEach(function (a) { s += arm(a, shade(c, .82), o.aw); });
    (o.legs || []).forEach(function (a, i) { s += leg(a, i ? lc : shade(lc, .86), o.lw); });
    var w1 = (b[4] || 30) / 2, w2 = (b[5] || 32) / 2;
    if (o.h) s += Ln('M' + b[0] + ' ' + b[1] + 'L' + n(b[0] + (o.h.x - b[0]) * .6) + ' ' + n(b[1] + (o.h.y - b[1]) * .6), C.S2, 11);
    s += '<path d="M' + n(b[0] + nx * w1) + ' ' + n(b[1] + ny * w1) + 'L' + n(b[0] - nx * w1) + ' ' + n(b[1] - ny * w1) + 'L' + n(b[2] - nx * w2) + ' ' + n(b[3] - ny * w2) + 'L' + n(b[2] + nx * w2) + ' ' + n(b[3] + ny * w2) + 'Z" fill="' + c + '" stroke="' + c + '" stroke-width="10" stroke-linejoin="round"/>';
    if (o.skirt) s += D(o.skirt, c);
    if (o.bump) s += E(o.bump[0], o.bump[1], o.bump[2], o.bump[3] || o.bump[2], o.bump[4] || c) + E(o.bump[0] - o.bump[2] * .2, o.bump[1] - o.bump[2] * .22, o.bump[2] * .6, o.bump[2] * .5, '#ffffff', 'opacity=".2"');
    if (o.coat) s += Ln('M' + n(b[0] - 9) + ' ' + b[1] + 'Q' + n(b[0] - 9) + ' ' + n(b[1] + 22) + ' ' + b[0] + ' ' + n(b[1] + 24) + 'Q' + n(b[0] + 9) + ' ' + n(b[1] + 22) + ' ' + n(b[0] + 9) + ' ' + b[1], C.T, 3) + E(b[0], b[1] + 26, 4.5, null, C.T);
    if (o.mid) s += o.mid;
    if (o.h) s += head(o.h);
    (o.arms || []).forEach(function (a) { s += arm(a, sl, o.aw); });
    return s;
  }
  // 站着的正面人物
  function stand(x, y, o) { // y 是脚底
    o = o || {}; var k = o.k || 1, t = o.t || 'mom', c = o.c || (t === 'dad' ? C.B : t === 'doc' ? C.W : t === 'gran' ? C.L : C.P), dress = t !== 'dad' && t !== 'boss';
    var a = o.arms || [[-17, -112, -25, -88, -21, -66], [17, -112, 25, -88, 21, -66]];
    return G(x, y, k, man({ b: [0, -112, 0, dress ? -70 : -72, 26, dress ? 32 : 28], c: c, lc: o.lc, coat: t === 'doc', legs: o.legs || [[-9, -66, -9, -36, -9, -4, -3], [9, -66, 9, -36, 9, -4, 3]], skirt: dress ? 'M-20 -80L-27 -30Q0 -24 27 -30L20 -80Z' : '', bump: o.bump ? [o.bx || 0, -78, 24, 23] : null, h: { x: 0, y: -144, r: 21, t: t, d: o.d, e: o.e, m: o.m, rot: o.hr, sweat: o.sweat, tear: o.tear }, arms: a, la: o.la, mid: o.mid }));
  }
  // ---- 宝宝 ----
  function babe(o) { // 仰躺，头在左；c 衣服
    o = o || {}; var c = o.c || C.Y;
    return Ln('M34 6L24 -14', shade(c, .92), 9) + E(23, -16, 4.6, null, C.S) + Ln('M66 4L82 -10L92 0', shade(c, .92), 10) + E(93, 2, 6, 5, C.S) + E(50, 6, 27, 15, c) + (o.d ? E(66, 7, 13, 14, C.W) : '') + Ln('M40 10L36 -8', c, 9) + E(35, -11, 4.6, null, C.S) + Ln('M68 8L88 8', c, 10) + E(94, 8, 6, 5, C.S) + head({ x: 12, y: 2, r: o.r || 19, t: o.t || 'baby', d: o.hd || 0, e: o.e, m: o.m, rot: o.hr == null ? -70 : o.hr });
  }
  function prone(o) { // 趴着，头在左抬起
    o = o || {}; var c = o.c || C.T;
    return Ln('M78 14L104 18', c, 11) + E(108, 18, 6, 5, C.S) + D('M22 22C22 2 44 -2 62 0C88 2 92 24 78 24Z', c) + Ln('M34 14L22 24', shade(c, .9), 10) + E(18, 25, 5, null, C.S) + head({ x: 18, y: -10, r: o.r || 19, t: 'baby', d: -1, e: o.e, m: o.m, rot: o.hr || 0 });
  }
  function bundle(o) { // 襁褓，头在左
    o = o || {}; return D('M6 -14Q50 -26 84 -4Q92 12 74 18Q36 26 6 14Z', o.c || C.W) + D('M22 -17Q60 -22 84 -4Q90 10 74 17Q44 14 22 -17Z', o.c2 || C.Y, 'opacity=".8"') + head({ x: 8, y: 0, r: o.r || 16, t: o.t || 'nb', hat: o.hat, e: o.e || 'z', m: o.m, rot: o.hr == null ? -60 : o.hr });
  }
  // ---- 道具 ----
  function floor(w, h, y, c) { return R(0, y, w, h - y, c || '#7a3b2e', 0, 'opacity=".1"'); }
  function bed(x, y, w, o) { o = o || {}; return R(x - 8, y - 44, 10, 82, C.BR, 4) + R(x + w, y - 12, 9, 50, C.BR, 4) + R(x, y + 14, w, 12, C.BR, 3) + R(x, y - 4, w, 22, C.W, 9) + (o.nop ? '' : D('M' + (x + 4) + ' ' + (y - 2) + 'q0-20 14-20h30q14 0 14 20Z', o.pc || '#dcebf8')); }
  function pillow(x, y, w, h, c, rot) { return '<g transform="rotate(' + (rot || 0) + ' ' + (x + w / 2) + ' ' + (y + h / 2) + ')">' + R(x, y, w, h, c || '#dcebf8', Math.min(w, h) / 2.2) + '</g>'; }
  function sofa(x, y, w, c) { c = c || C.T; return R(x + 8, y - 52, w - 16, 66, shade(c, .9), 16) + R(x, y - 26, 24, 56, c, 11) + R(x + w - 24, y - 26, 24, 56, c, 11) + R(x + 18, y - 4, w - 36, 34, c, 9) + R(x + 12, y + 28, 8, 10, C.BR, 2) + R(x + w - 20, y + 28, 8, 10, C.BR, 2); }
  function table(x, y, w, h) { return R(x, y, w, 9, C.BR, 4) + R(x + 9, y + 8, 8, h, '#a06f4b', 2) + R(x + w - 17, y + 8, 8, h, '#a06f4b', 2); }
  function chair(x, y, c, flip) { return G(x, y, 1, R(-18, 0, 36, 9, c || C.Y, 4) + R(-20, -46, 8, 50, shade(c || C.Y, .9), 4) + Ln('M-14 9L-16 44M14 9L16 44', C.BR, 5), 0, flip); }
  function win(x, y, night) { return R(x, y, 74, 62, C.W, 8) + R(x + 6, y + 6, 62, 50, night ? '#38406b' : '#cfe8fb', 5) + (night ? E(x + 48, y + 22, 9, null, '#fbe3a2') + E(x + 44, y + 19, 8, null, '#38406b') + E(x + 20, y + 40, 1.6, null, C.W) + E(x + 26, y + 18, 1.6, null, C.W) : E(x + 50, y + 20, 8, null, C.Y) + E(x + 22, y + 44, 12, 7, C.GR)) + R(x + 35, y + 4, 4, 54, C.W); }
  function plant(x, y, s) { return G(x, y, s || .8, A('rock', window.ART.I.plant, 42, 60, 4)); }
  function cup(x, y, c, st) { return R(x, y, 20, 20, c || C.W, 4) + Ln('M' + (x + 20) + ' ' + (y + 5) + 'q9 1 0 10', c || C.W, 3.5) + (st ? steam(x + 10, y - 4) : ''); }
  function steam(x, y) { return A('steam', Ln('M' + (x - 4) + ' ' + y + 'q-5-7 0-13M' + (x + 5) + ' ' + y + 'q-5-7 0-13', C.G, 3), null, null, 2.6); }
  function lamp(x, y) { return E(x, y + 22, 46, 40, '#fff2b8', 'opacity=".5"') + D('M' + (x - 13) + ' ' + y + 'h26l8 22h-42Z', C.Y) + R(x - 2, y + 22, 4, 20, C.BR) + R(x - 11, y + 40, 22, 5, C.BR, 2); }
  function pot(x, y, s) { return G(x, y, s || .6, window.ART.I.pot); }
  function cross(x, y, s) { return G(x, y, s || 1, E(0, 0, 15, null, '#c8372f') + Ln('M-6-6L6 6M6-6L-6 6', '#fff', 4.5)); }
  function tick(x, y, s) { return G(x, y, s || 1, E(0, 0, 15, null, '#2c8a6f') + Ln('M-7 0L-2 6L7-5', '#fff', 4.5)); }
  function arrow(x1, y1, x2, y2, c, w) { var a = Math.atan2(y2 - y1, x2 - x1), l = 11; c = c || C.P; return Ln('M' + x1 + ' ' + y1 + 'L' + x2 + ' ' + y2 + 'M' + n(x2 - l * Math.cos(a - .6)) + ' ' + n(y2 - l * Math.sin(a - .6)) + 'L' + x2 + ' ' + y2 + 'L' + n(x2 - l * Math.cos(a + .6)) + ' ' + n(y2 - l * Math.sin(a + .6)), c, w || 5); }
  function say(x, y, w, h, t, sz, tail) { return R(x, y, w, h, '#fff', 14) + D('M' + (x + (tail == null ? 22 : tail)) + ' ' + (y + h - 3) + 'l4 16l14-16Z', '#fff') + T(x + w / 2, y + h / 2 + (sz || 17) * .36, t, sz || 17); }
  var put = function (nm, x, y, s, rot, flip) { return G(x, y, s, window.ART.I[nm], rot, flip); };
  // 胎儿（蜷着的侧影），原点在中心，大约 100 宽
  function fetus(o) { o = o || {}; return Ln('M16 34Q40 40 34 14', C.S2, 13) + D('M-34 6C-40 44 10 54 32 30C48 8 32 -16 6 -12Z', C.S) + A('wave', Ln('M-8 10Q-24 26 -36 14', C.S2, 10), -8, 10, 2.4) + Ln('M22 30Q0 46 -8 34', C.S2, 13) + head({ x: -16, y: -24, r: 27, t: 'x', d: -.6, e: o.e || 'z', m: o.m }); }
  var BG = { 1: '#ffe4df', 2: '#ffe9cc', 3: '#eee6fa', 4: '#ddf1e8', 5: '#dcebf9', 6: '#fdf1c4', n: '#4b5385' };
  function S(w, h, bg, body, label) { return '<svg class="sc" viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="' + label + '" style="background:' + (BG[bg] || bg) + '">' + body + '</svg>'; }
  window.RIG = { C: C, R: R, E: E, D: D, Ln: Ln, T: T, G: G, A: A, heart: heart, hearts: hearts, zzz: zzz, head: head, man: man, stand: stand, arm: arm, leg: leg, babe: babe, prone: prone, bundle: bundle, floor: floor, bed: bed, pillow: pillow, sofa: sofa, table: table, chair: chair, win: win, plant: plant, cup: cup, steam: steam, lamp: lamp, pot: pot, cross: cross, tick: tick, arrow: arrow, say: say, put: put, fetus: fetus, S: S, shade: shade };
  // ---- 插进正文：PICS[章节] = [[标题, html]]，插在同名小标题后面 ----
  window.PICS = {};
  window.FIG = function (svg, cap) { return '<figure class="pic1">' + svg + '<figcaption>' + cap + '</figcaption></figure>'; };
  window.STRIP = function (list, cap) { return '<div class="pics">' + list.map(function (x) { return '<figure>' + x[0] + '<figcaption>' + x[1] + '</figcaption></figure>'; }).join('') + '</div>' + (cap ? '<p class="small">' + cap + '</p>' : ''); };
})();
