// 原创插画。每个小零件是一段 SVG，SCENES 把它们拼成各章的横幅；DG 是正文里的示意图。
(function () {
  var H = '#4b2c3c', S = '#f7cbae', S2 = '#eab093', P = '#dc5f7c', PK = '#f6a5b1', T = '#4a9d88', Y = '#f3ac49', B = '#6b9fd6', L = '#a88ad6', W = '#fffaf6', G = '#b9adb4';

  function face(x, y, r, hap) {
    var e = r * .36, k = r / 25;
    return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + S + '"/>' +
      '<circle cx="' + (x - r * .6) + '" cy="' + (y + r * .3) + '" r="' + r * .17 + '" fill="' + PK + '"/><circle cx="' + (x + r * .6) + '" cy="' + (y + r * .3) + '" r="' + r * .17 + '" fill="' + PK + '"/>' +
      '<g fill="none" stroke="' + H + '" stroke-width="' + 2.4 * k + '" stroke-linecap="round">' +
      (hap === 'z' ? '<path d="M' + (x - e - 4 * k) + ' ' + (y + 2 * k) + 'q' + 4 * k + ' ' + 4 * k + ' ' + 8 * k + ' 0M' + (x + e - 4 * k) + ' ' + (y + 2 * k) + 'q' + 4 * k + ' ' + 4 * k + ' ' + 8 * k + ' 0"/>'
        : '<path d="M' + (x - e) + ' ' + y + 'v' + 3 * k + 'M' + (x + e) + ' ' + y + 'v' + 3 * k + '" stroke-width="' + 3.6 * k + '"/>') +
      '<path d="M' + (x - 5 * k) + ' ' + (y + 10 * k) + 'q' + 5 * k + ' ' + 5 * k + ' ' + 10 * k + ' 0"/></g>';
  }
  function arm(d, c) { return '<path d="' + d + '" fill="none" stroke="' + (c || S) + '" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>'; }
  function heart(x, y, s, c) { return '<path transform="translate(' + x + ' ' + y + ') scale(' + s + ')" d="M0 6C-10-6 4-14 0-4C-4-14 10-6 0 6Z M0 8C-16-4-8-16 0-8C8-16 16-4 0 8Z" fill="' + (c || P) + '"/>'; }

  function mom(c, mode) {
    var d = c || P, s = '<circle cx="60" cy="16" r="14" fill="' + H + '"/><path d="M27 56C24 22 96 22 93 56C95 82 90 94 84 97H36C30 94 25 82 27 56Z" fill="' + H + '"/><rect x="53" y="72" width="14" height="20" fill="' + S2 + '"/>' +
      '<path d="M39 91Q60 82 81 91L99 196Q60 204 21 196Z" fill="' + d + '"/>';
    s += face(60, 52, 25, mode === 'hold' ? 'z' : '') + '<path d="M34 53C34 24 60 24 65 33C76 27 88 38 86 54C78 50 70 45 65 36C59 46 47 52 34 53Z" fill="' + H + '"/>';
    if (mode === 'bump') s += '<ellipse cx="62" cy="142" rx="37" ry="35" fill="' + d + '"/><ellipse cx="56" cy="134" rx="24" ry="22" fill="#fff" opacity=".16"/>' + arm('M40 97Q14 122 38 142') + arm('M82 97Q112 134 80 162') + heart(62, 142, 1.1, '#fff');
    else if (mode === 'hold') s += '<g transform="rotate(-10 62 124)"><ellipse cx="68" cy="126" rx="35" ry="18" fill="' + W + '"/><ellipse cx="74" cy="126" rx="25" ry="16" fill="' + Y + '" opacity=".55"/>' + face(38, 119, 13, 'z') + '</g>' + arm('M40 97Q12 122 34 140L66 146') + arm('M82 97Q112 122 90 136');
    else if (mode === 'sit') s += arm('M40 97Q20 120 46 132') + arm('M82 97Q102 120 76 132');
    else s += arm('M40 97Q22 126 30 150') + arm('M82 97Q108 92 106 66');
    return s;
  }
  function dad(c, mode) {
    return '<path d="M33 150H87L84 197H64L60 164L56 197H36Z" fill="#4c5a7d"/><rect x="53" y="72" width="14" height="20" fill="' + S2 + '"/><path d="M33 94Q60 80 87 94L90 154H30Z" fill="' + (c || B) + '"/>' +
      face(60, 52, 25) + '<path d="M33 54C28 18 92 18 87 54C86 40 76 35 60 36C44 35 34 40 33 54Z" fill="' + H + '"/>' +
      (mode === 'hold' ? '<g transform="rotate(8 60 124)"><ellipse cx="56" cy="124" rx="33" ry="17" fill="' + W + '"/><ellipse cx="50" cy="124" rx="24" ry="15" fill="' + PK + '" opacity=".6"/>' + face(84, 118, 13, 'z') + '</g>' + arm('M38 98Q10 124 34 138L62 142') + arm('M84 98Q112 122 92 136')
        : arm('M37 98Q18 126 28 150') + arm('M84 98Q104 126 94 150'));
  }
  function gran() {
    return '<circle cx="60" cy="18" r="13" fill="' + G + '"/><path d="M29 54C26 22 94 22 91 54Q92 72 84 78H36Q28 72 29 54Z" fill="' + G + '"/><rect x="53" y="72" width="14" height="20" fill="' + S2 + '"/><path d="M37 92Q60 82 83 92L95 196Q60 203 25 196Z" fill="' + L + '"/><path d="M44 118H76L82 196H38Z" fill="' + W + '" opacity=".85"/>' +
      face(60, 54, 24) + '<path d="M36 52C38 28 82 28 84 52C76 38 44 38 36 52Z" fill="' + G + '"/><g fill="none" stroke="' + H + '" stroke-width="2"><circle cx="51" cy="56" r="7.5"/><circle cx="69" cy="56" r="7.5"/></g>' + arm('M40 98Q20 124 48 134') + arm('M81 98Q102 124 74 134');
  }
  function doc() { return mom(W, 'sit') + '<path d="M46 92Q46 116 60 118Q74 116 74 92" fill="none" stroke="' + T + '" stroke-width="4"/><circle cx="60" cy="122" r="6" fill="' + T + '"/>'; }
  var I = {
    momBump: mom(P, 'bump'), momHold: mom(T, 'hold'), momSit: mom(L, 'sit'), momWave: mom(Y), momHold2: mom(P, 'hold'), momBump2: mom(B, 'bump'), momWork: mom('#4c5a7d', 'sit'),
    dad: dad(), dadHold: dad(T, 'hold'), gran: gran(), doc: doc(),
    swad: '<ellipse cx="62" cy="40" rx="58" ry="28" fill="' + W + '"/><path d="M34 18Q76 8 112 30Q124 44 106 58Q70 74 34 62Q50 40 34 18Z" fill="' + Y + '"/>' + face(28, 40, 21, 'z') + '<path d="M9 34Q14 16 34 20Q22 22 9 34Z" fill="' + H + '"/>',
    sit: '<ellipse cx="50" cy="82" rx="28" ry="26" fill="' + T + '"/><ellipse cx="24" cy="102" rx="17" ry="9" fill="' + S + '"/><ellipse cx="76" cy="102" rx="17" ry="9" fill="' + S + '"/>' + arm('M28 74L12 62') + arm('M72 74L88 62') + face(50, 38, 27) + '<path d="M50 12Q42 4 52 0Q62 4 54 13" fill="none" stroke="' + H + '" stroke-width="4" stroke-linecap="round"/>',
    crawl: '<ellipse cx="82" cy="54" rx="37" ry="22" fill="' + Y + '"/>' + arm('M56 62L50 86') + arm('M104 66L118 86') + arm('M88 70L84 86') + face(36, 38, 25) + '<path d="M36 14Q28 6 38 2" fill="none" stroke="' + H + '" stroke-width="4" stroke-linecap="round"/><circle cx="116" cy="50" r="8" fill="' + W + '"/>',
    tod: '<path d="M34 104V134M56 104V134" stroke="' + S + '" stroke-width="11" stroke-linecap="round"/><path d="M26 66Q45 56 64 66L70 112H20Z" fill="' + B + '"/>' + arm('M28 72L10 56') + arm('M62 72L82 60') + face(45, 36, 25) + '<path d="M19 38C16 6 74 6 71 38C64 24 52 20 45 24C38 20 26 24 19 38Z" fill="' + H + '"/>',
    cot: '<rect x="8" y="22" width="134" height="8" rx="4" fill="#b9825b"/><rect x="8" y="22" width="9" height="86" rx="4" fill="#b9825b"/><rect x="133" y="22" width="9" height="86" rx="4" fill="#b9825b"/><rect x="14" y="76" width="122" height="14" rx="5" fill="' + W + '"/><g stroke="#cf9a72" stroke-width="5"><path d="M32 30V88M50 30V88M68 30V88M86 30V88M104 30V88M120 30V88"/></g><rect x="12" y="86" width="126" height="8" fill="#b9825b"/>',
    moon: '<path d="M44 6A34 34 0 1 0 74 56A28 28 0 0 1 44 6Z" fill="' + Y + '"/><g fill="' + W + '"><circle cx="84" cy="18" r="4"/><circle cx="98" cy="42" r="3"/><circle cx="70" cy="10" r="2.5"/></g>',
    sun: '<circle cx="40" cy="40" r="20" fill="' + Y + '"/><g stroke="' + Y + '" stroke-width="6" stroke-linecap="round"><path d="M40 4V10M40 70V76M4 40H10M70 40H76M15 15L19 19M61 61L65 65M65 15L61 19M19 61L15 65"/></g>',
    cloud: '<path d="M22 44A16 16 0 0 1 24 14A22 22 0 0 1 66 12A17 17 0 0 1 78 44Z" fill="' + W + '" opacity=".9"/>',
    bottle: '<path d="M22 20Q28 0 34 20Z" fill="' + S2 + '"/><rect x="14" y="20" width="28" height="12" rx="4" fill="' + P + '"/><path d="M12 32H44Q50 40 48 52V94Q48 102 40 102H16Q8 102 8 94V52Q6 40 12 32Z" fill="' + W + '"/><path d="M8 58H48V94Q48 102 40 102H16Q8 102 8 94Z" fill="#fde2b4"/><g stroke="' + H + '" stroke-width="2"><path d="M12 66H22M12 76H22M12 86H22"/></g>',
    bowl: '<ellipse cx="48" cy="30" rx="44" ry="12" fill="#fbe3b6"/><path d="M4 30H92Q90 74 48 74Q6 74 4 30Z" fill="' + T + '"/><circle cx="34" cy="26" r="6" fill="' + P + '"/><circle cx="52" cy="24" r="6" fill="#ec8b3c"/><circle cx="66" cy="28" r="5" fill="#7fb661"/><path d="M78 24L104 2" stroke="' + H + '" stroke-width="5" stroke-linecap="round"/>',
    cal: '<rect x="4" y="12" width="88" height="80" rx="10" fill="' + W + '"/><path d="M4 22Q4 12 14 12H82Q92 12 92 22V34H4Z" fill="' + P + '"/><g stroke="' + H + '" stroke-width="5" stroke-linecap="round"><path d="M26 6V18M70 6V18"/></g><g fill="' + G + '"><circle cx="22" cy="50" r="5"/><circle cx="40" cy="50" r="5"/><circle cx="58" cy="50" r="5"/><circle cx="76" cy="50" r="5"/><circle cx="22" cy="72" r="5"/><circle cx="40" cy="72" r="5"/></g>' + heart(66, 72, 1.1),
    scan: '<rect x="4" y="6" width="112" height="82" rx="10" fill="#4c5a7d"/><path d="M60 16L104 74Q60 92 16 74Z" fill="#22293f"/><g fill="#d6dcec"><circle cx="50" cy="54" r="12"/><path d="M58 58Q80 48 84 62Q82 76 62 72Z"/></g><rect x="50" y="88" width="20" height="14" fill="' + G + '"/><rect x="32" y="100" width="56" height="7" rx="3" fill="' + G + '"/>',
    fruit: '<circle cx="34" cy="48" r="25" fill="' + P + '"/><path d="M34 24Q36 12 46 8" stroke="' + H + '" stroke-width="4" fill="none" stroke-linecap="round"/><ellipse cx="50" cy="16" rx="11" ry="6" fill="#7fb661" transform="rotate(-20 50 16)"/><path d="M60 70Q92 62 96 26Q102 60 82 78Q68 84 60 70Z" fill="' + Y + '"/>',
    house: '<path d="M8 52L60 8L112 52V112H8Z" fill="' + W + '"/><path d="M0 56L60 4L120 56L110 64L60 22L10 64Z" fill="' + P + '"/><rect x="48" y="72" width="24" height="40" rx="4" fill="' + T + '"/><rect x="22" y="66" width="18" height="18" rx="3" fill="' + Y + '"/><rect x="80" y="66" width="18" height="18" rx="3" fill="' + Y + '"/>',
    hosp: '<rect x="10" y="24" width="110" height="88" rx="6" fill="' + W + '"/><rect x="40" y="4" width="50" height="40" rx="6" fill="' + P + '"/><path d="M65 12V36M53 24H77" stroke="#fff" stroke-width="7"/><g fill="' + B + '"><rect x="22" y="54" width="18" height="16" rx="3"/><rect x="90" y="54" width="18" height="16" rx="3"/><rect x="22" y="80" width="18" height="16" rx="3"/><rect x="90" y="80" width="18" height="16" rx="3"/></g><rect x="52" y="74" width="26" height="38" rx="3" fill="' + T + '"/>',
    blocks: '<rect x="4" y="46" width="38" height="38" rx="6" fill="' + P + '"/><rect x="46" y="46" width="38" height="38" rx="6" fill="' + B + '"/><rect x="24" y="6" width="38" height="38" rx="6" fill="' + Y + '"/><circle cx="23" cy="65" r="8" fill="#fff"/><path d="M65 56L74 73H56Z" fill="#fff"/><rect x="36" y="18" width="14" height="14" fill="#fff"/>',
    book: '<path d="M4 14Q28 4 50 16Q72 4 96 14V70Q72 60 50 72Q28 60 4 70Z" fill="' + W + '"/><path d="M50 16V72" stroke="' + H + '" stroke-width="3"/><circle cx="26" cy="36" r="9" fill="' + Y + '"/><path d="M62 32H86M62 44H86M14 54H38" stroke="' + PK + '" stroke-width="5" stroke-linecap="round"/>',
    plast: '<g transform="rotate(-24 50 34)"><rect x="4" y="18" width="92" height="32" rx="16" fill="' + S2 + '"/><rect x="34" y="18" width="32" height="32" fill="' + W + '"/><g fill="' + G + '"><circle cx="43" cy="28" r="2.4"/><circle cx="57" cy="28" r="2.4"/><circle cx="43" cy="40" r="2.4"/><circle cx="57" cy="40" r="2.4"/></g></g>',
    therm: '<rect x="16" y="4" width="18" height="76" rx="9" fill="' + W + '"/><circle cx="25" cy="88" r="16" fill="' + P + '"/><rect x="21" y="34" width="8" height="50" fill="' + P + '"/>',
    shield: '<path d="M44 4L84 18V50Q82 84 44 100Q6 84 4 50V18Z" fill="' + T + '"/><path d="M26 50L40 64L64 36" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>',
    lap: '<rect x="14" y="6" width="92" height="60" rx="7" fill="' + H + '"/><rect x="21" y="13" width="78" height="46" rx="3" fill="#dcebf8"/><path d="M2 68H118L112 80H8Z" fill="' + G + '"/>' + heart(60, 38, 1.2),
    pot: '<path d="M20 32H92V78Q92 88 82 88H30Q20 88 20 78Z" fill="' + P + '"/><rect x="14" y="26" width="84" height="10" rx="5" fill="' + H + '"/><circle cx="56" cy="22" r="6" fill="' + H + '"/><path d="M8 46H20M92 46H104" stroke="' + H + '" stroke-width="7" stroke-linecap="round"/><g fill="none" stroke="' + W + '" stroke-width="5" stroke-linecap="round"><path d="M40 10Q34 2 42-6M72 10Q66 2 74-6"/></g>',
    plant: '<path d="M24 60H60L54 94H30Z" fill="' + S2 + '"/><path d="M42 60V28" stroke="' + T + '" stroke-width="5"/><ellipse cx="26" cy="32" rx="18" ry="9" fill="' + T + '" transform="rotate(28 26 32)"/><ellipse cx="58" cy="24" rx="18" ry="9" fill="' + T + '" transform="rotate(-28 58 24)"/>',
    clock: '<circle cx="44" cy="44" r="40" fill="' + W + '"/><circle cx="44" cy="44" r="40" fill="none" stroke="' + P + '" stroke-width="7"/><path d="M44 20V46L60 56" fill="none" stroke="' + H + '" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>',
    pump: '<path d="M10 14L40 30V44L10 58Q0 36 10 14Z" fill="' + PK + '"/><rect x="38" y="28" width="26" height="18" fill="' + G + '"/><path d="M34 46H68V92Q68 100 60 100H42Q34 100 34 92Z" fill="' + W + '"/><path d="M34 66H68V92Q68 100 60 100H42Q34 100 34 92Z" fill="#fde2b4"/>',
    hrt: heart(16, 18, 1.3), hrt2: heart(16, 18, 1.3, '#fff')
  };
  function put(n, x, y, s, flip) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + (flip ? -s : s) + ' ' + s + ')">' + I[n] + '</g>'; }
  function scene(list, w, h) {
    w = w || 480; h = h || 190;
    return '<svg class="scene" viewBox="0 0 ' + w + ' ' + h + '" aria-hidden="true"><path class="gd" d="M0 ' + (h - 34) + 'Q' + w * .3 + ' ' + (h - 58) + ' ' + w * .55 + ' ' + (h - 36) + 'T' + w + ' ' + (h - 40) + 'V' + h + 'H0Z"/>' +
      list.map(function (a) { return put.apply(null, a); }).join('') + '</svg>';
  }
  var SC = {
    home: [['cloud', 30, 18, .8], ['sun', 400, 12, .75], ['momBump', 40, 34, .82], ['momHold', 176, 26, .86], ['tod', 356, 84, .72], ['crawl', 268, 126, .52], ['hrt', 148, 40, .8], ['hrt', 306, 52, .8], ['plant', 420, 112, .72]],
    prep: [['cal', 70, 50, 1], ['momWave', 196, 22, .84], ['dad', 290, 22, .84], ['fruit', 398, 106, .66], ['hrt', 280, 14, 1]],
    tri1: [['sun', 36, 18, .8], ['momBump2', 190, 22, .84], ['clock', 88, 82, .78], ['plant', 330, 82, .92], ['cloud', 380, 26, .8]],
    tri2: [['cloud', 40, 24, .9], ['momBump', 160, 20, .86], ['dad', 262, 20, .86], ['hrt', 246, 18, 1], ['fruit', 384, 100, .74], ['sun', 400, 14, .7]],
    tri3: [['moon', 390, 16, .74], ['momBump', 188, 20, .86], ['cot', 306, 88, .76], ['plant', 60, 78, .92]],
    checkups: [['scan', 52, 46, 1.1], ['momBump2', 210, 22, .84], ['doc', 316, 22, .84], ['hrt', 306, 16, 1]],
    nutrition: [['bowl', 62, 84, 1.05], ['momBump', 196, 20, .86], ['fruit', 324, 80, 1], ['sun', 404, 14, .7]],
    risks: [['shield', 84, 56, 1.02], ['momBump2', 206, 22, .84], ['doc', 310, 22, .84]],
    labor: [['clock', 58, 46, .92], ['momBump', 170, 20, .86], ['dad', 266, 20, .86], ['hosp', 370, 74, .8]],
    pain: [['hosp', 40, 58, .98], ['momBump', 188, 20, .86], ['doc', 294, 22, .84], ['hrt', 412, 60, 1.2]],
    firstday: [['momHold2', 156, 18, .88], ['dad', 262, 18, .88], ['hrt', 246, 14, 1.1], ['moon', 392, 18, .76], ['cot', 36, 96, .72]],
    recovery: [['plant', 64, 76, .95], ['momSit', 188, 20, .86], ['pot', 320, 92, .8], ['hrt', 298, 36, 1.1], ['cloud', 382, 24, .8]],
    confine: [['pot', 60, 88, 1], ['gran', 186, 20, .86], ['momHold2', 288, 20, .86], ['bowl', 404, 122, .56]],
    mind: [['cloud', 66, 20, 1.1], ['momSit', 186, 20, .86], ['hrt2', 300, 40, 1.8], ['cloud', 352, 54, .9], ['sun', 414, 12, .66]],
    milk: [['moon', 390, 16, .76], ['momHold', 184, 18, .88], ['clock', 78, 74, .84], ['hrt', 306, 54, 1.2], ['bowl', 330, 112, .7]],
    formula: [['bottle', 70, 62, 1.02], ['pump', 132, 74, .94], ['dadHold', 220, 18, .88], ['bottle', 350, 88, .74], ['hrt', 340, 34, 1.1]],
    newborn: [['swad', 176, 92, 1.1], ['therm', 90, 72, .92], ['hrt', 238, 40, 1.4], ['cloud', 60, 18, .9], ['plant', 352, 78, .9]],
    sleep: [['moon', 70, 20, 1.05], ['cot', 176, 58, 1.02], ['swad', 214, 102, .6], ['momSit', 346, 24, .82]],
    solids: [['sit', 180, 56, 1.1], ['bowl', 304, 100, .9], ['fruit', 66, 84, .94], ['sun', 404, 14, .7]],
    develop: [['crawl', 60, 84, 1], ['sit', 200, 62, 1.02], ['blocks', 312, 92, .8], ['book', 396, 118, .66], ['sun', 400, 12, .7]],
    toddler: [['tod', 200, 36, 1.02], ['blocks', 76, 90, .86], ['momWave', 306, 20, .86], ['cloud', 40, 18, .9]],
    illness: [['therm', 70, 60, 1.02], ['plast', 122, 100, .82], ['momHold', 212, 18, .88], ['doc', 320, 20, .86]],
    safety: [['house', 58, 48, 1.06], ['shield', 210, 66, .86], ['crawl', 306, 92, .88], ['cloud', 380, 20, .86]],
    family: [['gran', 74, 20, .86], ['momHold2', 170, 20, .86], ['dad', 266, 20, .86], ['tod', 372, 68, .84]],
    work: [['lap', 52, 96, .84], ['momWork', 172, 20, .86], ['tod', 282, 70, .82], ['house', 368, 74, .78], ['cal', 74, 14, .66]]
  };
  window.ART = {
    I: I,
    scene: function (id) { return SC[id] ? scene(SC[id]) : ''; },
    pic: function (n, vb) { return '<svg viewBox="' + (vb || '0 0 120 204') + '" aria-hidden="true">' + I[n] + '</svg>'; },
    // 孕周图：宝宝跟着身长长大（示意，早期特意画大一些才看得见）
    womb: function (cm) {
      var k = Math.max(.13, Math.pow(Math.min(1, cm / 51.2), .55)) * .98;
      return '<svg viewBox="0 0 200 200" role="img" aria-label="宝宝大小示意图"><circle cx="100" cy="100" r="96" fill="' + PK + '" opacity=".55"/><circle cx="100" cy="100" r="86" fill="#fff" opacity=".55"/><g transform="translate(100 100) scale(' + k + ') translate(-100 -100)">' +
        '<path d="M150 118C158 156 112 184 72 166C48 154 44 126 62 112C84 100 140 84 150 118Z" fill="' + S + '"/><path d="M70 152Q46 142 58 122Q70 108 86 124" fill="none" stroke="' + S2 + '" stroke-width="13" stroke-linecap="round"/><path d="M128 126Q104 134 96 112" fill="none" stroke="' + S2 + '" stroke-width="11" stroke-linecap="round"/>' + face(112, 68, 42, 'z') + '</g></svg>';
    }
  };

  function fig(svg, cap) { return '<figure>' + svg + '<figcaption>' + cap + '</figcaption></figure>'; }
  var a = 'var(--accent)', lf = 'var(--leaf)', ln = 'var(--line)', su = 'var(--sun)';
  window.DG = {
    cycle: (function () {
      var s = '';
      for (var i = 1; i <= 28; i++) {
        var x = 12 + ((i - 1) % 14) * 33.4, y = i <= 14 ? 34 : 92, c = i <= 5 ? PK : i === 14 ? P : (i >= 9 && i <= 13) ? Y : 'var(--tint)';
        s += '<rect x="' + x + '" y="' + y + '" width="29" height="34" rx="9" style="fill:' + c + '"/><text x="' + (x + 14.5) + '" y="' + (y + 22) + '" font-size="13" text-anchor="middle"' + ((i >= 9 && i <= 14) || i <= 5 ? ' style="fill:#3a2431"' : '') + '>' + i + '</text>';
      }
      return fig('<svg viewBox="0 0 480 134" role="img" aria-label="28 天月经周期示意图"><text x="12" y="20" font-size="13">月经</text><text x="279" y="20" font-size="13">容易怀上的 6 天</text>' + s + '</svg>', '以 28 天的周期为例：第 1 天是来月经的第一天，排卵大约在第 14 天。黄色和深粉色的 6 天是容易怀上的窗口，最好的是排卵前两三天。周期不是 28 天的人，从下次月经往回数 14 天来估计。');
    })(),
    weight: '<figure><div class="bars">' + [['宝宝', 3.4], ['母体脂肪储备', 3.2], ['增加的血液', 1.5], ['组织里的水分', 1.5], ['子宫', .9], ['羊水', .8], ['胎盘', .7], ['乳房', .5]].map(function (r) { return '<span>' + r[0] + '</span><i style="width:' + r[1] / 3.4 * 100 + '%"></i><span>' + r[1] + ' kg</span>'; }).join('') + '</div><figcaption>足月时大约增加 12.5 公斤，都去了哪里。每个人比例不同，这是教科书上的典型值。</figcaption></figure>',
    dilate: (function () {
      var x = 14, s = '';
      [1, 2, 3, 4, 6, 8, 10].forEach(function (d) { var r = d * 5; s += '<circle cx="' + (x + r) + '" cy="' + (118 - r) + '" r="' + r + '" style="fill:' + (d < 6 ? 'var(--p2)' : 'var(--p1)') + ';stroke:' + a + '" stroke-width="2"/><text x="' + (x + r) + '" y="138" font-size="13" text-anchor="middle">' + d + '</text>'; x += 2 * r + 14; });
      return fig('<svg viewBox="0 0 460 146" role="img" aria-label="宫口从 1 厘米开到 10 厘米的大小对比">' + s + '</svg>', '宫口开大的厘米数（按比例画）。前面 1 到 5 厘米往往最慢，约 6 厘米以后进入活跃期会明显加快，10 厘米就是“开全”。');
    })(),
    hormone: fig('<svg viewBox="0 0 480 190" role="img" aria-label="怀孕到产后雌激素和孕激素的变化"><path d="M20 160H462" style="stroke:' + ln + '" stroke-width="2"/><path d="M330 16V160" style="stroke:' + su + '" stroke-width="2" stroke-dasharray="5 5"/><path d="M20 152C120 146 220 96 326 26C334 60 338 140 356 152C390 158 430 156 462 154" fill="none" style="stroke:' + a + '" stroke-width="4"/><path d="M20 154C110 142 210 116 326 58C334 90 340 146 358 155C400 159 430 158 462 157" fill="none" style="stroke:' + lf + '" stroke-width="4"/><text x="150" y="74" font-size="13" style="fill:' + a + '">雌激素</text><text x="200" y="138" font-size="13" style="fill:' + lf + '">孕激素</text><text x="338" y="28" font-size="13" style="fill:' + su + '">胎盘娩出</text><text class="m" x="20" y="180" font-size="13">怀孕</text><text class="m" x="372" y="180" font-size="13">产后几天内</text></svg>', '示意图：两种激素用九个月慢慢爬到高处，胎盘一离开身体，几天之内就掉回低点。产后头几天莫名想哭，和这个悬崖有关。'),
    milk: fig('<svg viewBox="0 0 480 210" role="img" aria-label="母乳供需循环"><defs><marker id="ar" markerWidth="5" markerHeight="5" viewBox="0 0 9 9" refX="8" refY="4.5" orient="auto"><path d="M0 0L9 4.5L0 9Z" style="fill:' + a + '"/></marker></defs><g fill="none" style="stroke:' + a + '" stroke-width="4" marker-end="url(#ar)"><path d="M168 38H296"/><path d="M392 68V132"/><path d="M304 168H180"/><path d="M88 134V72"/></g>' +
      [[12, 14, '宝宝吸吮', '或者吸奶器'], [306, 14, '乳房被排空', '脑垂体收到信号'], [306, 142, '造奶加快', '泌乳素、催产素'], [12, 142, '下次奶更多', '宝宝愿意继续吸']].map(function (t) { return '<rect x="' + t[0] + '" y="' + t[1] + '" width="160" height="54" rx="18" style="fill:var(--p4)"/><text x="' + (t[0] + 80) + '" y="' + (t[1] + 24) + '" font-size="15" font-weight="700" text-anchor="middle">' + t[2] + '</text><text class="m" x="' + (t[0] + 80) + '" y="' + (t[1] + 43) + '" font-size="12.5" text-anchor="middle">' + t[3] + '</text>'; }).join('') + '</svg>', '奶量是“按订单生产”的。反过来也成立：奶长时间留在乳房里，身体就会减产。'),
    cyc: (function () {
      function wave(n, y, c) { var w = 440 / n, d = 'M20 ' + y; for (var i = 0; i < n; i++) d += 'q' + w / 4 + ' 0 ' + w / 2 + ' 42t' + w / 2 + ' -42'; return '<path d="' + d + '" fill="none" style="stroke:' + c + '" stroke-width="4" stroke-linecap="round"/>'; }
      return fig('<svg viewBox="0 0 480 190" role="img" aria-label="大人和宝宝睡眠周期对比"><text x="20" y="20" font-size="14">宝宝：约 50 分钟一个周期</text>' + wave(9, 34, a) + '<text x="20" y="112" font-size="14">大人：约 90 分钟一个周期</text>' + wave(5, 126, lf) + '</svg>', '同样睡七个多小时，宝宝要经过九次“浅滩”，大人只有五次。每次到浅滩都可能醒来，所以宝宝夜里醒得多是构造决定的。');
    })(),
    pct: fig('<svg viewBox="0 0 480 220" role="img" aria-label="生长曲线百分位示意图"><g fill="none" style="stroke:' + ln + '" stroke-width="3"><path d="M30 178C120 110 260 60 420 30"/><path d="M30 186C120 132 260 92 420 68"/><path d="M30 194C120 154 260 122 420 104"/></g><text class="m" x="426" y="35" font-size="13">97</text><text class="m" x="426" y="73" font-size="13">50</text><text class="m" x="426" y="109" font-size="13">3</text><path d="M40 187C120 146 260 110 420 88" fill="none" style="stroke:' + lf + '" stroke-width="4"/><path d="M40 178C100 134 160 112 220 106S340 112 420 112" fill="none" style="stroke:' + a + '" stroke-width="4" stroke-dasharray="9 7"/><text x="238" y="150" font-size="13" style="fill:' + lf + '">一直偏小，但沿着自己的线：正常</text><text x="40" y="30" font-size="13" style="fill:' + a + '">原本居中，后来一路往下掉：要查原因</text><text class="m" x="30" y="214" font-size="13">出生</text><text class="m" x="392" y="214" font-size="13">月龄</text></svg>', '看生长曲线，看的是走势，不是名次。第 10 百分位的宝宝只是比较小，不等于长得不好。'),
    nipt: (function () {
      var s = '';
      for (var i = 0; i < 20; i++) s += '<circle cx="' + (30 + (i % 10) * 44) + '" cy="' + (30 + Math.floor(i / 10) * 44) + '" r="16" style="fill:' + (i < 10 ? a : 'var(--p5)') + ';stroke:' + a + '" stroke-width="2"/>';
      return fig('<svg viewBox="0 0 456 100" role="img" aria-label="二十个阳性结果里十个是真的">' + s + '</svg>', '假设 10 000 位年轻孕妇去验，真正有唐氏的是 10 个，全部验出（实心）；另外 9 990 个没有问题的人里，有千分之一被误报，也是约 10 个（浅色）。所以拿到“阳性”时，只有一半是真的，必须再做确诊检查。');
    })()
  };
})();
