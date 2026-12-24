/* 奇门遁甲排盘核心：时家奇门 · 转盘 · 拆补法定局
 * 时间一律按北京时间（UTC+8）理解。浏览器与 Node 通用。 */
(function (root) {
  'use strict';
  const GAN = '甲乙丙丁戊己庚辛壬癸'.split('');
  const ZHI = '子丑寅卯辰巳午未申酉戌亥'.split('');
  // 从春分(0°)起，每 15° 一个节气
  const JIEQI = ['春分','清明','谷雨','立夏','小满','芒种','夏至','小暑','大暑','立秋','处暑','白露',
    '秋分','寒露','霜降','立冬','小雪','大雪','冬至','小寒','大寒','立春','雨水','惊蛰'];
  // 拆补法局数表：[阴阳, 上元, 中元, 下元]
  const JU = {
    冬至:[1,1,7,4], 小寒:[1,2,8,5], 大寒:[1,3,9,6], 立春:[1,8,5,2], 雨水:[1,9,6,3], 惊蛰:[1,1,7,4],
    春分:[1,3,9,6], 清明:[1,4,1,7], 谷雨:[1,5,2,8], 立夏:[1,4,1,7], 小满:[1,5,2,8], 芒种:[1,6,3,9],
    夏至:[0,9,3,6], 小暑:[0,8,2,5], 大暑:[0,7,1,4], 立秋:[0,2,5,8], 处暑:[0,1,4,7], 白露:[0,9,3,6],
    秋分:[0,7,1,4], 寒露:[0,6,9,3], 霜降:[0,5,8,2], 立冬:[0,6,9,3], 小雪:[0,5,8,2], 大雪:[0,4,7,1]
  };
  const QIYI = '戊己庚辛壬癸丁丙乙'.split('');           // 地盘布干顺序
  const LIUYI = '戊己庚辛壬癸'.split('');                 // 六甲所遁之仪
  const RING = [1, 8, 3, 4, 9, 2, 7, 6];                  // 外八宫顺时针
  const STAR = {1:'天蓬',8:'天任',3:'天冲',4:'天辅',9:'天英',2:'天芮',7:'天柱',6:'天心',5:'天禽'};
  const DOOR = {1:'休门',8:'生门',3:'伤门',4:'杜门',9:'景门',2:'死门',7:'惊门',6:'开门'};
  const GOD_YANG = ['值符','腾蛇','太阴','六合','白虎','玄武','九地','九天'];
  const PALACE = {
    1:{gua:'坎',dir:'北',wx:'水'}, 8:{gua:'艮',dir:'东北',wx:'土'}, 3:{gua:'震',dir:'东',wx:'木'},
    4:{gua:'巽',dir:'东南',wx:'木'}, 9:{gua:'离',dir:'南',wx:'火'}, 2:{gua:'坤',dir:'西南',wx:'土'},
    7:{gua:'兑',dir:'西',wx:'金'}, 6:{gua:'乾',dir:'西北',wx:'金'}, 5:{gua:'中',dir:'中',wx:'土'}
  };
  const DOOR_WX = {休门:'水',生门:'土',伤门:'木',杜门:'木',景门:'火',死门:'土',惊门:'金',开门:'金'};
  const ZHI_PALACE = [1,8,8,3,4,4,9,2,2,7,6,6];
  const KE = {木:'土',土:'水',水:'火',火:'金',金:'木'};  // A 克 KE[A]
  const SHENG = {木:'火',火:'土',土:'金',金:'水',水:'木'}; // A 生 SHENG[A]
  const ZHI_WX = '水土木木土火火土金金土水'.split('');
  const GAN_WX = {甲:'木',乙:'木',丙:'火',丁:'火',戊:'土',己:'土',庚:'金',辛:'金',壬:'水',癸:'水'};
  const STAR_WX = {天蓬:'水',天任:'土',天冲:'木',天辅:'木',天英:'火',天芮:'土',天柱:'金',天心:'金',天禽:'土'};
  // 五行在月令中的状态：旺 相 休 囚 死
  function wxState(x, month) {
    if (x === month) return '旺';
    if (SHENG[month] === x) return '相';
    if (SHENG[x] === month) return '休';
    if (KE[x] === month) return '囚';
    return '死';
  }
  // a 对 b 的关系：比和 / 生 / 克 / 被生 / 被克
  function rel(a, b) {
    if (a === b) return '比和';
    if (SHENG[a] === b) return '生';
    if (KE[a] === b) return '克';
    if (SHENG[b] === a) return '被生';
    return '被克';
  }

  const mod = (a, n) => ((a % n) + n) % n;
  const gz = i => GAN[i % 10] + ZHI[i % 12];
  const DEG = Math.PI / 180;

  // 公历(北京时间) → 儒略日(UT)
  function julian(y, m, d, h, mi, s) {
    const utH = h + mi / 60 + (s || 0) / 3600 - 8;
    if (m <= 2) { y -= 1; m += 12; }
    const A = Math.floor(y / 100), B = 2 - A + Math.floor(A / 4);
    return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + B - 1524.5 + utH / 24;
  }
  function fromJulian(jd) {
    const z = Math.floor(jd + 0.5 + 8 / 24), f = jd + 0.5 + 8 / 24 - z;
    const a = Math.floor((z - 1867216.25) / 36524.25), A = z + 1 + a - Math.floor(a / 4);
    const B = A + 1524, C = Math.floor((B - 122.1) / 365.25), D = Math.floor(365.25 * C), E = Math.floor((B - D) / 30.6001);
    const day = B - D - Math.floor(30.6001 * E), mon = E < 14 ? E - 1 : E - 13, yr = mon > 2 ? C - 4716 : C - 4715;
    const mins = Math.round(f * 1440);
    return { y: yr, m: mon, d: day, h: Math.floor(mins / 60), mi: mins % 60 };
  }
  // 太阳视黄经（Meeus 低精度算法，误差约 0.01°，即十几分钟）
  function sunLon(jd) {
    const T = (jd + 69 / 86400 - 2451545) / 36525;
    const L0 = 280.46646 + 36000.76983 * T + 0.0003032 * T * T;
    const M = (357.52911 + 35999.05029 * T - 0.0001537 * T * T) * DEG;
    const C = (1.914602 - 0.004817 * T - 0.000014 * T * T) * Math.sin(M)
      + (0.019993 - 0.000101 * T) * Math.sin(2 * M) + 0.000289 * Math.sin(3 * M);
    const om = (125.04 - 1934.136 * T) * DEG;
    return mod(L0 + C - 0.00569 - 0.00478 * Math.sin(om), 360);
  }
  // 求太阳到达黄经 deg 的时刻（在 jd 前后搜索）
  function termTime(deg, jdGuess) {
    let lo = jdGuess - 20, hi = jdGuess + 20;
    const f = j => mod(sunLon(j) - deg + 180, 360) - 180;
    for (let i = 0; i < 60; i++) { const mid = (lo + hi) / 2; if (f(mid) < 0) lo = mid; else hi = mid; }
    return (lo + hi) / 2;
  }

  // opt.zi: 'late'（默认，23 点换日）或 'midnight'（0 点换日，夜子时用次日日干起时）
  function paipan(y, m, d, h, mi, opt) {
    opt = opt || {};
    const midnight = opt.zi === 'midnight';
    const jd = julian(y, m, d, h, mi, 0);
    const lon = sunLon(jd);
    const ti = Math.floor(lon / 15);
    const term = JIEQI[ti];
    const termStart = termTime(ti * 15, jd - (lon - ti * 15));
    const nextTerm = JIEQI[(ti + 1) % 24];
    const termEnd = termTime(((ti + 1) % 24) * 15, termStart + 15.2);

    // 年柱：以立春(315°)为界
    const yy = (m <= 2 && lon >= 270 && lon < 315) ? y - 1 : y;
    const yearIdx = mod(yy - 4, 60);
    // 月柱：以节为界，寅月起于立春
    const mIdx = Math.floor(mod(lon - 315, 360) / 30);       // 0 = 寅月
    const mStem = mod((yearIdx % 10 % 5) * 2 + 2 + mIdx, 10);
    const mBranch = (mIdx + 2) % 12;
    const monthIdx = sixty(mStem, mBranch);
    // 日柱：23 点后作次日（子初换日）
    const dayJd = Math.floor(julian(y, m, d, 12, 0, 0) + 8 / 24 + 0.5) + (h >= 23 && !midnight ? 1 : 0);
    const dayIdx = mod(dayJd + 49, 60);
    const stemDay = (h >= 23 && midnight) ? dayIdx + 1 : dayIdx;
    // 时柱
    const hBranch = Math.floor((h + 1) / 2) % 12;
    const hStem = mod((stemDay % 10 % 5) * 2 + hBranch, 10);
    const hourIdx = sixty(hStem, hBranch);

    // 定局：拆补法，日柱符头定三元
    const fu = dayIdx - (dayIdx % 10 % 5);
    const fuZhi = fu % 12;
    const yuan = [0, 6, 3, 9].includes(fuZhi) ? 0 : [2, 8, 5, 11].includes(fuZhi) ? 1 : 2;
    const [yang, ...jus] = JU[term];
    const ju = jus[yuan];

    // 地盘
    const di = {};
    QIYI.forEach((g, i) => { di[yang ? mod(ju - 1 + i, 9) + 1 : mod(ju - 1 - i, 9) + 1] = g; });
    const palaceOf = g => +Object.keys(di).find(p => di[p] === g);

    // 旬首、值符、值使
    const xun = hourIdx - hourIdx % 10;
    const xunYi = LIUYI[xun / 10];
    const xunPalace = palaceOf(xunYi);
    const zhifuStar = STAR[xunPalace];
    const zhishiDoor = DOOR[xunPalace === 5 ? 2 : xunPalace];
    const origin = xunPalace === 5 ? 2 : xunPalace;

    // 天盘：值符随时干
    const hGan = GAN[hStem] === '甲' ? xunYi : GAN[hStem];
    let starTo = palaceOf(hGan); if (starTo === 5) starTo = 2;
    const sOff = RING.indexOf(starTo) - RING.indexOf(origin);
    // 八门：值使随时支（从旬首宫按阳顺阴逆数到时干）
    const n = hourIdx % 10;
    let doorTo = yang ? mod(xunPalace - 1 + n, 9) + 1 : mod(xunPalace - 1 - n, 9) + 1;
    const doorToRaw = doorTo; if (doorTo === 5) doorTo = 2;
    const dOff = RING.indexOf(doorTo) - RING.indexOf(origin);

    const pal = {};
    for (let p = 1; p <= 9; p++) pal[p] = { n: p, ...PALACE[p], di: di[p], tian: [], stars: [], door: null, god: null, tags: [] };
    RING.forEach((p, i) => {
      const to = RING[mod(i + sOff, 8)];
      pal[to].stars.push(STAR[p]); pal[to].tian.push(di[p]);
      if (p === 2) { pal[to].stars.push(STAR[5]); pal[to].tian.push(di[5]); }
      pal[RING[mod(i + dOff, 8)]].door = DOOR[p];
    });
    const gi = RING.indexOf(starTo);
    GOD_YANG.forEach((g, i) => { pal[RING[mod(gi + (yang ? i : -i), 8)]].god = g; });

    // 空亡、驿马
    const kong = [ZHI[(xun + 10) % 12], ZHI[(xun + 11) % 12]];
    kong.forEach(z => pal[ZHI_PALACE[ZHI.indexOf(z)]].tags.push('空'));
    const ma = ZHI[[2, 11, 8, 5][hBranch % 4]];
    pal[ZHI_PALACE[ZHI.indexOf(ma)]].tags.push('马');

    const patterns = findPatterns(pal, yang);
    // 日干（求测人）、时干（所问之事）在天盘的落宫；甲则取其旬首仪
    const dayXunYi = LIUYI[(dayIdx - dayIdx % 10) / 10];
    const dayGan = GAN[dayIdx % 10] === '甲' ? dayXunYi : GAN[dayIdx % 10];
    const tianOf = g => { for (const p of RING) if (pal[p].tian.includes(g)) return p; return 0; };

    return {
      input: { y, m, d, h, mi }, lon,
      pillars: { year: gz(yearIdx), month: gz(monthIdx), day: gz(dayIdx), hour: gz(hourIdx) },
      term, termStart: fromJulian(termStart), nextTerm, termEnd: fromJulian(termEnd),
      yang: !!yang, ju, yuan: '上中下'[yuan] + '元', fuTou: gz(fu),
      xun: gz(xun), xunYi, xunPalace, zhifu: zhifuStar, zhishi: zhishiDoor,
      zhifuTo: starTo, zhishiTo: doorTo, zhishiToRaw: doorToRaw, kong, ma, palaces: pal, patterns,
      idx: { year: yearIdx, month: monthIdx, day: dayIdx, hour: hourIdx },
      monthZhi: ZHI[mBranch], monthWx: ZHI_WX[mBranch], hourZhi: ZHI[hBranch],
      dayGan, hourGan: hGan, dayPalace: tianOf(dayGan), hourPalace: tianOf(hGan), tianOf
    };
  }
  function sixty(s, b) { for (let i = 0; i < 60; i++) if (i % 10 === s && i % 12 === b) return i; return 0; }

  // 常见格局（仅作参考）
  const COMBO = {
    '戊丙':['青龙返首','吉','天盘戊加地盘丙，动作大吉，宜谋为、求财。'],
    '丙戊':['飞鸟跌穴','吉','天盘丙加地盘戊，百事可为，谋事易成。'],
    '乙己':['日奇入墓','凶','乙加己，暗昧不明，宜守不宜进。'],
    '丙庚':['荧入太白','凶','丙加庚，防贼盗、失物，门户不安。'],
    '庚丙':['太白入荧','凶','庚加丙，贼必来，为客进利，为主破财。'],
    '庚庚':['战格','凶','庚加庚，兄弟雷同，易起争斗。'],
    '庚戊':['天乙伏宫','凶','庚加戊，百事不可谋，主客皆不利。'],
    '戊庚':['值符飞宫','凶','戊加庚，吉事不吉，凶事更凶。'],
    '辛乙':['白虎猖狂','凶','辛加乙，主人亡财破，远行多灾。'],
    '乙辛':['青龙逃走','凶','乙加辛，奴仆拐带，六畜皆伤。'],
    '癸丁':['腾蛇夭矫','凶','癸加丁，文书官司，火焚难逃。'],
    '丁癸':['朱雀投江','凶','丁加癸，文书口舌俱消，音信沉溺。'],
    '丙丙':['月奇悖师','凶','丙加丙，文书逼迫，破耗遗失。'],
    '乙乙':['日奇伏吟','平','乙加乙，不宜谒贵求名，只可安分守身。'],
    '丁丁':['星奇伏吟','平','丁加丁，文书即至，喜事从心。'],
    '乙丙':['奇仪顺遂','吉','乙加丙，吉星迁官进职，凶星夫妻离别。'],
    '丙丁':['星随月转','吉','丙加丁，贵人越级高升，常人乐极生悲。'],
    '丁乙':['人遁吉格','吉','丁加乙，贵人加官，常人婚姻财帛有喜。'],
    '壬壬':['蛇入地罗','凶','壬加壬，外人缠绕，内事索索。'],
    '癸癸':['天网四张','凶','癸加癸，行人失伴，病讼皆伤。']
  };
  const XING = { 戊:3, 己:2, 庚:8, 辛:9, 壬:4, 癸:4 };      // 六仪击刑
  const MU = { 乙:6, 丙:6, 丁:8 };                           // 三奇入墓
  function findPatterns(pal, yang) {
    const out = [];
    for (let p = 1; p <= 9; p++) {
      if (p === 5) continue;
      const c = pal[p];
      c.tian.forEach(t => {
        const k = COMBO[t + c.di];
        if (k) out.push({ p, name: k[0], level: k[1], text: k[2] });
        if (XING[t] === p) out.push({ p, name: '六仪击刑', level: '凶', text: `天盘${t}临${c.gua}宫，主刑伤、是非，事多阻滞。` });
        if (MU[t] === p) out.push({ p, name: '三奇入墓', level: '凶', text: `天盘${t}奇临${c.gua}宫入墓，奇不得用，事难伸展。` });
      });
      if (c.door && KE[DOOR_WX[c.door]] === c.wx)
        out.push({ p, name: '门迫', level: '凶', text: `${c.door}(${DOOR_WX[c.door]})克${c.gua}宫(${c.wx})，吉门不吉，凶门更凶。` });
    }
    const fy = RING.every(p => pal[p].stars[0] === STAR[p]);
    if (fy) out.unshift({ p: 0, name: '星门伏吟', level: '凶', text: '九星八门皆在本宫不动，主事迟滞，宜静守、收敛。' });
    const fan = RING.every(p => pal[p].stars[0] === STAR[10 - p]);
    if (fan) out.unshift({ p: 0, name: '星门反吟', level: '凶', text: '九星落于对冲之宫，主事反复、来去不定。' });
    return out;
  }

  // 干支序号的“用干”：甲遁于所在旬的旬首仪
  function useGan(i) { return GAN[i % 10] === '甲' ? LIUYI[(i - i % 10) / 10] : GAN[i % 10]; }
  // 年命：出生日期的年干（以立春为界）
  function mingGan(y, m, d) { const r = paipan(y, m, d, 12, 0); return { gan: useGan(r.idx.year), pillar: r.pillars.year }; }
  const api = { paipan, useGan, mingGan, sunLon, julian, GAN, ZHI, RING, PALACE, DOOR_WX, GAN_WX, STAR_WX, ZHI_WX, ZHI_PALACE, wxState, rel, KE, SHENG };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Qimen = api;
})(this);
