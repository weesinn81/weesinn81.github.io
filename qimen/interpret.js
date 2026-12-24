/* 奇门解盘引擎：按所问之事取用神，综合门、星、神、格局、旺衰、空亡、生克打分并生成解说。
 * 依赖 qimen.js。浏览器与 Node 通用。仅供传统文化学习与娱乐参考。 */
(function (root) {
  'use strict';
  const Q = root.Qimen || (typeof require !== 'undefined' ? require('./qimen.js') : null);
  const NUM = '〇一二三四五六七八九';

  const DOOR_LV = {休门:1,生门:1,开门:1,景门:0,杜门:0,伤门:-1,惊门:-1,死门:-1};
  const STAR_LV = {天任:1,天冲:1,天辅:1,天心:1,天禽:1,天英:0,天蓬:-1,天芮:-1,天柱:-1};
  const GOD_LV = {值符:1,太阴:1,六合:1,九地:1,九天:1,腾蛇:-1,白虎:-1,玄武:-1};
  const GOD_TIP = {
    值符:'有贵人或上级关照，可借助有地位的人推动',
    腾蛇:'信息真假难辨、易生虚惊，凡事多核实',
    太阴:'宜低调、私下运作，暗中有人相助',
    六合:'宜借助中间人、合伙与沟通促成',
    白虎:'防争执、冲突与意外损伤，行事宜稳',
    玄武:'防欺诈、遗失与合同陷阱，钱物要看紧',
    九地:'宜稳守、长线布局，不宜冒进',
    九天:'宜主动出击、高调行事，利远行扩张'
  };
  const STATE_SCORE = {旺:1,相:0.5,休:0,囚:-0.5,死:-1};

  // 所问之事 → 用神。type: door 门 / star 星 / god 神 / gan 天盘干 / self 日干 / thing 时干 / ma 驿马
  const TOPICS = [
    { id:'general', name:'综合运势', yong:[{type:'self',key:'日干',as:'自身'}], area:'自身状态',
      good:'整体气场顺畅，可以按计划推进手头的事情。', bad:'近期阻力偏多，宜放慢节奏、先理顺内部再求发展。' },
    { id:'wealth', name:'求财投资', yong:[{type:'door',key:'生门',as:'财路'},{type:'gan',key:'戊',as:'资金'}], area:'财务',
      good:'财路畅通，可把握机会适度投入，利正财与经营。', bad:'财气受阻，不宜大额投入或借贷，先守住现金流。' },
    { id:'career', name:'事业求职', yong:[{type:'door',key:'开门',as:'职位'},{type:'god',key:'值符',as:'上级'}], area:'工作',
      good:'事业门路打开，适合求职、面试、谈升迁或开拓新业务。', bad:'职场时机未到，宜积累实力、维护关系，暂缓跳槽。' },
    { id:'exam', name:'考试学业', yong:[{type:'door',key:'景门',as:'考场'},{type:'star',key:'天辅',as:'文星'}], area:'学业',
      good:'文星得力，复习效率高，考运较佳。', bad:'状态起伏，需查漏补缺，避免临场紧张与粗心。' },
    { id:'love', name:'婚恋感情', yong:[{type:'gan',key:'乙',as:'女方'},{type:'gan',key:'庚',as:'男方'},{type:'god',key:'六合',as:'姻缘'}], area:'感情',
      good:'缘分有助，双方沟通顺畅，适合表白、约会或谈婚论嫁。', bad:'感情中有隔阂或外扰，多倾听、少猜疑，不宜仓促决定。' },
    { id:'deal', name:'合作签约', yong:[{type:'god',key:'六合',as:'合作'},{type:'gan',key:'丁',as:'文书合同'}], area:'合作',
      good:'合作基础良好，条款容易谈拢，可推进签约。', bad:'合作中隐患较多，细看条款、保留证据，必要时暂缓签字。' },
    { id:'travel', name:'出行搬迁', yong:[{type:'door',key:'开门',as:'行程'},{type:'ma',key:'驿马',as:'动象'}], area:'出行',
      good:'出行顺利，适合启程、出差、搬家。', bad:'行程易生变故，注意交通安全与证件财物，可改期或改道。' },
    { id:'health', name:'健康疾病', yong:[{type:'star',key:'天芮',as:'病情'},{type:'star',key:'天心',as:'医药'}], area:'健康',
      good:'病势可控，求医用药容易见效。', bad:'病情需要重视，尽早就医检查，遵医嘱治疗。' },
    { id:'lawsuit', name:'官司诉讼', yong:[{type:'door',key:'惊门',as:'官司'},{type:'door',key:'开门',as:'法官'}], area:'纠纷',
      good:'纠纷有望得到公正处理，可据理力争。', bad:'诉讼于己不利，宜寻求调解和专业律师意见，避免硬碰。' },
    { id:'lost', name:'寻人寻物', yong:[{type:'thing',key:'时干',as:'所寻'},{type:'door',key:'杜门',as:'藏处'}], area:'寻找',
      good:'有望寻回，可按所指方位仔细查找。', bad:'一时难寻，物品可能已被移动或藏于隐蔽处。' },
    { id:'thing', name:'所问之事', yong:[{type:'thing',key:'时干',as:'事情'}], area:'事情',
      good:'事情发展有利，可积极推动。', bad:'事情阻滞较多，需等待时机或调整方案。' }
  ];

  function findYong(r, y, opt) {
    opt = opt || {};
    const P = r.palaces, ring = Q.RING;
    let p = 0, wx = '土', label = y.key;
    if (y.type === 'door') { p = ring.find(x => P[x].door === y.key); wx = Q.DOOR_WX[y.key]; }
    else if (y.type === 'star') { p = ring.find(x => P[x].stars.includes(y.key) || P[x].stars.includes('天' + y.key.slice(-1))); wx = Q.STAR_WX[y.key]; }
    else if (y.type === 'god') { p = ring.find(x => P[x].god === y.key); wx = P[p] ? P[p].wx : '土'; }
    else if (y.type === 'gan') { p = r.tianOf(y.key); wx = Q.GAN_WX[y.key]; }
    else if (y.type === 'self') {
      if (opt.ming) { p = r.tianOf(opt.ming); wx = Q.GAN_WX[opt.ming]; label = '年命' + opt.ming; }
      else { p = r.dayPalace; wx = Q.GAN_WX[r.dayGan]; label = '日干' + r.dayGan; }
    }
    else if (y.type === 'thing') { p = r.hourPalace; wx = Q.GAN_WX[r.hourGan]; label = '时干' + r.hourGan; }
    else if (y.type === 'ma') { p = Q.ZHI_PALACE[Q.ZHI.indexOf(r.ma)]; wx = Q.ZHI_WX[Q.ZHI.indexOf(r.ma)]; label = '驿马' + r.ma; }
    return { ...y, p: p || 0, wx, label };
  }

  // 给某宫中的用神打分，并记录每一条依据
  function scorePalace(r, y) {
    const c = r.palaces[y.p], why = [];
    let s = 0;
    const add = (v, t) => { s += v; why.push({ v, t }); };
    if (!c) return { s: 0, why };
    const st = Q.wxState(y.wx, r.monthWx);
    add(STATE_SCORE[st] * 1.2, `${y.label}属${y.wx}，生于${r.monthZhi}月为「${st}」${st==='旺'||st==='相'?'，有力':st==='休'?'，力量平平':'，力弱'}`);
    const pr = Q.rel(c.wx, y.wx);
    if (pr === '生') add(1, `落${c.gua}宫(${c.wx})，宫生用神，得地相助`);
    else if (pr === '克') add(-1, `落${c.gua}宫(${c.wx})，宫克用神，受环境压制`);
    else if (pr === '比和') add(0.5, `落${c.gua}宫(${c.wx})，与宫比和，根基稳定`);
    else if (pr === '被生') add(-0.3, `落${c.gua}宫(${c.wx})，用神生宫，有所耗泄`);
    else add(-0.3, `落${c.gua}宫(${c.wx})，用神克宫，需费力经营`);
    const dl = DOOR_LV[c.door];
    if (y.type !== 'door') add(dl * 1.5, `同宫${c.door}，${dl > 0 ? '吉门助力' : dl < 0 ? '凶门添阻' : '中平之门'}`);
    else add(dl * 1.5, `${c.door}本身${dl > 0 ? '为吉门' : dl < 0 ? '为凶门' : '为中平之门'}`);
    const drel = Q.rel(Q.DOOR_WX[c.door], c.wx);
    if (drel === '克') add(dl > 0 ? -1.5 : -1, `${c.door}克宫成「门迫」，${dl > 0 ? '吉门不吉' : '凶门更凶'}`);
    else if (drel === '被克' && dl < 0) add(0.8, `宫制${c.door}，凶门受制，凶性减轻`);
    const star = c.stars[0], sl = STAR_LV[star], sst = Q.wxState(Q.STAR_WX[star], r.monthWx);
    const strong = sst === '旺' || sst === '相';
    if (sl) add(sl * (strong ? 1.2 : 0.7), `临${star}(${sl > 0 ? '吉星' : '凶星'}，${sst})，${sl > 0 ? (strong ? '吉星得令，助力明显' : '吉星失令，助力有限') : (strong ? '凶星得令，阻力较大' : '凶星失令，为害较轻')}`);
    const gl = GOD_LV[c.god];
    add(gl, `逢${c.god}：${GOD_TIP[c.god]}`);
    r.patterns.filter(x => x.p === y.p).forEach(x => add(x.level === '吉' ? 1.5 : x.level === '凶' ? -1.5 : 0, `宫中有「${x.name}」：${x.text}`));
    if (c.tags.includes('空')) add(-2, `落空亡，事多虚而不实，或需等到出空才见分晓`);
    if (c.tags.includes('马')) add(0.5, `带驿马，主动象，事情推进较快`);
    return { s, why };
  }

  const LEVELS = [[3.5,'大吉'],[1.2,'吉'],[-1.2,'平'],[-3.5,'凶'],[-Infinity,'大凶']];
  const levelOf = s => LEVELS.find(([t]) => s >= t)[1];

  // 日干(求测人)与用神宫的生克
  function selfRelation(r, y, opt) {
    opt = opt || {};
    const sp = opt.ming ? r.tianOf(opt.ming) : r.dayPalace, sl = opt.ming ? '年命' + opt.ming : '日干' + r.dayGan, sn = opt.ming ? '年命宫' : '日干宫';
    if (!sp || !y.p || y.type === 'self') return null;
    const a = r.palaces[sp], b = r.palaces[y.p];
    if (sp === y.p) return { v: 1, t: `${sl}与${y.as}同落${a.gua}宫，事情与你关系紧密，容易亲自掌控` };
    const k = Q.rel(b.wx, a.wx);
    const map = {
      生: [1, `${y.as}宫(${b.wx})生${sn}(${a.wx})，事来就我，得之较易`],
      克: [-1, `${y.as}宫(${b.wx})克${sn}(${a.wx})，事情给你带来压力，需量力而行`],
      比和: [0.5, `${y.as}宫与${sn}五行比和，彼此相合`],
      被生: [-0.3, `${sn}(${a.wx})生${y.as}宫(${b.wx})，你需付出较多心力`],
      被克: [0.6, `${sn}(${a.wx})克${y.as}宫(${b.wx})，你能主动掌控局面`]
    };
    const [v, t] = map[k];
    return { v, t };
  }

  function timing(r, ys) {
    const out = [];
    const kongP = ys.filter(y => r.palaces[y.p] && r.palaces[y.p].tags.includes('空'));
    if (kongP.length) out.push(`用神逢空，应期多在出空之后：留意${r.kong.join('、')}日或${r.kong.join('、')}时，或空亡被冲填实之时。`);
    if (ys.some(y => r.palaces[y.p] && r.palaces[y.p].tags.includes('马'))) out.push('用神带驿马，事情来得快，近日内即可见动静。');
    const fy = r.patterns.find(x => x.name === '星门伏吟'), fan = r.patterns.find(x => x.name === '星门反吟');
    if (fy) out.push('全局伏吟，事情进展缓慢，宜耐心等待，不宜急于求成。');
    if (fan) out.push('全局反吟，事情反复变化快，结果可能来回摆动。');
    const y = ys[0];
    if (y && y.p) {
      const zs = Q.ZHI.filter((z, i) => Q.ZHI_PALACE[i] === y.p);
      out.push(`以${y.as}所落${r.palaces[y.p].gua}宫论，可留意${zs.join('、')}日或${zs.join('、')}月前后。`);
    }
    return out;
  }

  // 整体吉方：吉门 + 吉神 + 非空亡，无凶格
  function directions(r) {
    return Q.RING.map(p => {
      const c = r.palaces[p];
      let s = (DOOR_LV[c.door] || 0) * 2 + (GOD_LV[c.god] || 0) + (STAR_LV[c.stars[0]] || 0) * 0.7;
      if (c.tags.includes('空')) s -= 2;
      r.patterns.filter(x => x.p === p).forEach(x => { s += x.level === '吉' ? 1.5 : x.level === '凶' ? -1.5 : 0; });
      return { p, dir: c.dir, gua: c.gua, s, door: c.door, god: c.god, star: c.stars[0], kong: c.tags.includes('空') };
    }).sort((a, b) => b.s - a.s);
  }

  function interpret(r, topicId, opt) {
    opt = opt || {};
    const t = TOPICS.find(x => x.id === topicId) || TOPICS[0];
    let yong = t.yong;
    // 婚恋：男问以乙为对方，女问以庚为对方
    if (t.id === 'love' && opt.gender) {
      const yi = { type: 'gan', key: '乙', as: opt.gender === 'm' ? '对方(女)' : '自己(女)' }, geng = { type: 'gan', key: '庚', as: opt.gender === 'm' ? '自己(男)' : '对方(男)' }, he = { type: 'god', key: '六合', as: '姻缘' };
      yong = opt.gender === 'm' ? [yi, he, geng] : [geng, he, yi];
    }
    const ys = yong.map(y => findYong(r, y, opt)).filter(y => y.p);
    const parts = ys.map(y => ({ y, ...scorePalace(r, y) }));
    // 主用神权重大，副用神权重小
    let total = 0, wsum = 0;
    parts.forEach((x, i) => { const w = i === 0 ? 1 : 0.6; total += x.s * w; wsum += w; });
    let score = wsum ? total / wsum : 0;
    const self = ys[0] ? selfRelation(r, ys[0], opt) : null;
    if (self) score += self.v;
    const level = levelOf(score);
    const good = score >= 0;
    const tips = [];
    const gods = new Set(ys.map(y => r.palaces[y.p].god));
    gods.forEach(g => tips.push(GOD_TIP[g]));
    if (parts.some(x => x.why.some(w => w.t.includes('空亡')))) tips.push('目前条件尚未成熟，避免一次性投入，留出余地');
    if (parts.some(x => x.why.some(w => w.t.includes('门迫')))) tips.push('外部环境有压制，降低预期、循序渐进');
    if (r.patterns.some(x => x.name === '星门伏吟')) tips.push('局势停滞，守成为上');
    const dirs = directions(r);
    const best = dirs.filter(d => d.s > 0).slice(0, 2);
    const avoid = dirs.filter(d => d.s < 0).slice(-2).reverse();
    return {
      topic: t, score: Math.round(score * 10) / 10, level, ys, parts, self,
      summary: `${t.name}：${level}。${level === '平' ? `吉凶参半，${good ? '略偏有利，可小步试探、边做边看' : '略有阻力，宜多观察、谨慎行事'}。` : good ? t.good : t.bad}`,
      tips, timing: timing(r, ys), best, avoid,
      seek: ys[0] ? `${ys[0].as}在${r.palaces[ys[0].p].gua}宫（${r.palaces[ys[0].p].dir}方）` : ''
    };
  }

  // 择时：从起点开始逐个时辰排盘，按该事项得分排序
  function chooseTime(start, topicId, hours, opt) {
    const res = [];
    const d0 = new Date(start.y, start.m - 1, start.d, start.h, 0);
    // 对齐到时辰起点（奇数点）
    if (d0.getHours() % 2 === 0) d0.setHours(d0.getHours() - 1);
    for (let i = 0; i < hours / 2; i++) {
      const d = new Date(d0.getTime() + i * 7200000);
      if (i === 0 && d.getTime() + 7200000 <= new Date(start.y, start.m - 1, start.d, start.h, start.mi).getTime()) continue;
      const r = Q.paipan(d.getFullYear(), d.getMonth() + 1, d.getDate(), d.getHours(), 0, opt);
      const it = interpret(r, topicId, opt);
      res.push({ date: d, pillars: r.pillars, score: it.score, level: it.level, seek: it.seek, ju: `${r.yang ? '阳' : '阴'}遁${NUM[r.ju]}局` });
    }
    return res;
  }

  const ZHI_NAME = '子丑寅卯辰巳午未申酉戌亥';
  // 某一天十二时辰（从前一天 23 点的子时起）
  function dayHours(y, m, d, topicId, opt) {
    const out = [];
    for (let i = 0; i < 12; i++) {
      const t = new Date(y, m - 1, d, i * 2 - 1, 0), h = new Date(y, m - 1, d, i * 2, 0);
      const r = Q.paipan(h.getFullYear(), h.getMonth() + 1, h.getDate(), i === 0 ? 0 : h.getHours(), 0, opt);
      const it = interpret(r, topicId, opt);
      out.push({ zhi: ZHI_NAME[i], start: t, r, score: it.score, level: it.level, seek: it.seek, best: it.best[0] });
    }
    return out;
  }
  // 择日：一个月每天的最佳时辰（只取 5 点到 21 点之间的白天时辰）
  function monthCalendar(y, m, topicId, opt) {
    const days = new Date(y, m, 0).getDate(), out = [];
    for (let d = 1; d <= days; d++) {
      const hs = dayHours(y, m, d, topicId, opt).filter((x, i) => i >= 3 && i <= 10);
      const best = hs.reduce((a, b) => b.score > a.score ? b : a);
      const avg = hs.reduce((a, b) => a + b.score, 0) / hs.length;
      out.push({ d, best, avg: Math.round(avg * 10) / 10, level: best.level });
    }
    return out;
  }
  const api = { TOPICS, interpret, chooseTime, directions, levelOf, dayHours, monthCalendar };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.QimenJie = api;
})(typeof window !== 'undefined' ? window : this);
