// 通识课和“暖巢孕育”服务网站的连接。NEST[章节] = [[去向, 名称, 说明]]
// 去向对应服务网站的 #svc-…（服务）、#shop-…（用品）、#budget（开销）。
// 情绪、并发症、生病这几章故意不放：这时候需要的是医生。配方奶一章只放开销计算，不推荐奶粉。
window.NEST_SITES={my:['马来西亚',''],sg:['新加坡','']};
window.NEST={};
(function () {
  var KEY = 'mama-region', r = null;
  try { r = localStorage.getItem(KEY); } catch (e) { r = null; }
  if (!window.NEST_SITES[r]) { var z = ''; try { z = Intl.DateTimeFormat().resolvedOptions().timeZone; } catch (e) { z = ''; } r = z === 'Asia/Singapore' ? 'sg' : 'my'; }
  function url(k) { return window.NEST_SITES[r][1] + '#course-' + k; }
  function paint(root) {
    (root || document).querySelectorAll('[data-nest]').forEach(function (a) { a.href = url(a.dataset.nest); });
    (root || document).querySelectorAll('[data-region]').forEach(function (b) { var on = b.dataset.region === r; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
  }
  var pick = '<div class="seg" role="group" aria-label="你在哪里">' + Object.keys(window.NEST_SITES).map(function (k) { return '<button type="button" data-region="' + k + '">' + window.NEST_SITES[k][0] + '</button>'; }).join('') + '</div>';
  var note = '<p class="small">暖巢孕育是和这门课同一团队的服务预订网站。你通过它下单或签约，我们可能得到佣金。课程正文不推荐任何品牌。</p>';
  function link(x) { return '<a class="nl" data-nest="' + x[0] + '" target="_blank" rel="noopener"><b>' + x[1] + '</b><span>' + x[2] + '</span></a>'; }
  function card(list, title, intro) { return '<div class="nest"><div class="nh"><div class="np">' + window.ART.pic('house', '0 0 120 114') + '</div><div><b class="t">' + title + '</b><p>' + intro + '</p></div></div>' + pick + '<div class="ng">' + list.map(link).join('') + '</div>' + note + '</div>'; }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-region]'); if (!b) return;
    r = b.dataset.region; try { localStorage.setItem(KEY, r); } catch (x) { /* 忽略 */ } paint();
  });
  window.NESTUI = {
    chapter: function (id) { return window.NEST[id] ? card(window.NEST[id], '需要人帮忙的话', '读懂了再去问，会更知道要问什么。') : ''; },
    home: function () { return card([['services', '预订服务', '产检、医院、月子中心、陪月嫂'], ['shop', '按月龄选购', '每个阶段真正用得上的'], ['budget', '开销计算', '每月和到一岁要多少钱'], ['journey', '九个阶段清单', '要知道、要做、要买']], '暖巢孕育：找人帮忙', '这门课讲为什么和怎么做。要找人、比较价钱、预订，去这里。'); },
    line: function (k, t) { return '<p class="nlk"><a data-nest="' + k + '" target="_blank" rel="noopener">' + t + '</a></p>'; },
    paint: paint, region: function () { return r; }
  };
})();
// 外部版本不放服务网站的入口
NESTUI.home=NESTUI.line=function(){return ''};
