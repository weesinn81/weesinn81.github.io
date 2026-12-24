// 纯计算函数：组串、发电量、线缆、储能、财务。页面和核对脚本共用。
(function (g) {
  const F = {};
  // 组串：低温开路电压决定上限，高温工作电压决定下限
  F.string = function (p) {
    const vocCold = p.voc * (1 + p.bvoc / 100 * (p.tmin - 25));
    const vmpHot = p.vmp * (1 + p.bvmp / 100 * (p.thot - 25));
    const vmpCold = p.vmp * (1 + p.bvmp / 100 * (p.tmin - 25));
    return { vocCold, vmpHot, vmpCold, nmax: Math.floor(p.vmax / vocCold), nmin: Math.ceil(p.mmin / vmpHot), nmppt: Math.floor(p.mmax / vmpCold) };
  };
  // 线缆压降：直流和单相来回两根线，三相用 √3
  F.drop = function (p) {
    const k = p.ph === 3 ? Math.sqrt(3) : 2, dv = k * p.len * p.i * p.rho / p.a;
    return { dv, pct: 100 * dv / p.v, loss: (p.ph === 3 ? 3 : 2) * p.i * p.i * p.rho * p.len / p.a };
  };
  // 离网储能与阵列
  F.store = function (p) {
    const kwh = p.load * p.days / (p.dod / 100 * p.eff / 100);
    return { kwh, ah: kwh * 1000 / p.v, kwp: p.load / (p.psh * p.sys / 100) };
  };
  // 储能度电成本：每放出 1 kWh 摊多少设备钱，再加充电电费
  F.lcos = function (p) {
    const out = p.cycles * p.dod / 100 * p.ret / 100;        // 每 kWh 标称容量一生放出的电
    const hw = p.capex * (1 + p.om / 100 * p.years) / out;
    return { out, hw, total: hw + p.charge / (p.rte / 100) };
  };
  // 光伏项目现金流
  F.fin = function (p) {
    const capex = p.kwp * p.capex, rows = [{ y: 0, gen: 0, rev: 0, cost: capex, net: -capex, cum: -capex }];
    let cum = -capex, payback = null, npv = -capex, pvCost = capex, pvGen = 0;
    for (let t = 1; t <= p.years; t++) {
      const gen = p.kwp * p.yield * Math.pow(1 - p.deg / 100, t - 1);
      const rev = gen * (p.self / 100 * p.tariff * Math.pow(1 + p.esc / 100, t - 1) + (1 - p.self / 100) * p.exp);
      const cost = capex * p.om / 100 * Math.pow(1 + p.omesc / 100, t - 1) + (t === p.repy ? capex * p.rep / 100 : 0);
      const net = rev - cost, d = Math.pow(1 + p.disc / 100, t);
      if (payback === null && cum + net >= 0) payback = t - 1 + (-cum) / net;
      cum += net; npv += net / d; pvCost += cost / d; pvGen += gen / d;
      rows.push({ y: t, gen, rev, cost, net, cum });
    }
    const f = r => rows.reduce((s, x) => s + x.net / Math.pow(1 + r, x.y), 0);
    let lo = -0.9, hi = 5, irr = null;
    if (f(lo) > 0 && f(hi) < 0) { for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; f(m) > 0 ? lo = m : hi = m; } irr = (lo + hi) / 2; }
    return { capex, rows, payback, npv, irr, lcoe: pvCost / pvGen, total: rows.reduce((s, x) => s + x.gen, 0) };
  };
  g.PVF = F; if (typeof module !== 'undefined') module.exports = F;
})(typeof window !== 'undefined' ? window : globalThis);
