{
'use strict';
const Q = window.Qimen, J = window.QimenJie;
const STAR_INFO={天蓬:['水','凶','智谋、胆大，亦主盗贼、冒险'],天任:['土','吉','稳重、诚信，宜置产、求财'],天冲:['木','吉','勇猛、迅速，宜出击、竞争'],天辅:['木','吉','文教、礼仪，宜求学、考试'],天英:['火','平','文明、声名，亦主血光、急躁'],天芮:['土','凶','病符，主疾病、问题、学生'],天柱:['金','凶','口舌、破坏，宜坚守、修缮'],天心:['金','吉','谋略、医药，宜治病、管理'],天禽:['土','吉','中正、统领，寄坤随天芮行']};
const DOOR_INFO={休门:['水','吉','休养、求见贵人、婚嫁'],生门:['土','吉','生财、置业、营造'],伤门:['木','凶','捕猎、讨债、竞技'],杜门:['木','平','躲避、隐藏、保密'],景门:['火','平','文书、考试、宣传'],死门:['土','凶','吊丧、刑戮，诸事不宜'],惊门:['金','凶','惊恐、官讼、口舌'],开门:['金','吉','开业、出行、求职']};
const GOD_INFO={值符:['吉','诸神之首，贵人扶助'],腾蛇:['凶','虚诈、怪异、惊恐'],太阴:['吉','阴佑、暗中相助、谋划'],六合:['吉','和合、婚姻、交易中介'],白虎:['凶','刑伤、争斗、道路'],玄武:['凶','盗贼、遗失、暧昧'],九地:['吉','坚守、藏伏、宜屯守'],九天:['吉','扬威、远行、宜进攻']};
const CITIES=[['off','不使用（按北京时间起局）'],['116.4','北京'],['121.5','上海'],['113.3','广州'],['114.1','深圳'],['104.1','成都'],['106.5','重庆'],['108.9','西安'],['114.3','武汉'],['118.8','南京'],['120.2','杭州'],['117.2','天津'],['126.6','哈尔滨'],['123.4','沈阳'],['102.7','昆明'],['91.1','拉萨'],['87.6','乌鲁木齐'],['114.2','香港'],['113.5','澳门'],['121.5','台北'],['103.8','新加坡'],['101.7','吉隆坡'],['100.3','槟城'],['110.3','古晋'],['116.1','亚庇'],['121.0','马尼拉'],['custom','自定义经度']];
const NUM='〇一二三四五六七八九';
const LAYOUT=[4,9,2,3,5,7,8,1,6];
const $=id=>document.getElementById(id);
const pad=n=>String(n).padStart(2,'0');
const fmt=t=>`${t.y}年${t.m}月${t.d}日 ${pad(t.h)}:${pad(t.mi)}`;
const cls=v=>v==='吉'||v==='大吉'?'ji':v==='凶'||v==='大凶'?'xiong':'ping';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const store={get(k,d){try{const v=localStorage.getItem('qm-'+k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem('qm-'+k,JSON.stringify(v))}catch(e){}}};

let R=null,sel=1,topic=store.get('topic','general'),lastJie=null;
const S=Object.assign({zi:'late',city:'off',lon:120,birth:'',gender:''},store.get('settings',{}));
const WK='日一二三四五六';
function ming(){const m=/^(\d{4})-(\d+)-(\d+)/.exec(S.birth||'');if(!m)return null;try{return Q.mingGan(+m[1],+m[2],+m[3])}catch(e){return null}}
function jopt(){const mg=ming();return {zi:S.zi,ming:mg?mg.gan:'',gender:S.gender}}
const prevBoard={};

function localValue(d){return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`}
function beijingNow(){const d=new Date();return new Date(d.getTime()+(d.getTimezoneOffset()+480)*60000)}
function parse(v){const m=/^(\d+)-(\d+)-(\d+)T(\d+):(\d+)/.exec(v);return m?m.slice(1).map(Number):null}
function lonSetting(){return S.city==='off'?null:S.city==='custom'?+S.lon:+S.city}
// 真太阳时 = 北京时间 + (经度-120)×4 分钟 + 均时差
function solarAdjust(a){
  const lon=lonSetting(); const d=new Date(a[0],a[1]-1,a[2],a[3],a[4]);
  if(lon==null||isNaN(lon))return {d,diff:0};
  const N=Math.floor((d-new Date(a[0],0,0))/864e5), B=2*Math.PI*(N-81)/365;
  const eot=9.87*Math.sin(2*B)-7.53*Math.cos(B)-1.5*Math.sin(B);
  const diff=(lon-120)*4+eot;
  return {d:new Date(d.getTime()+diff*60000),diff};
}
function toast(t){const el=$('toast');el.textContent=t;el.classList.add('on');clearTimeout(toast.h);toast.h=setTimeout(()=>el.classList.remove('on'),1800)}
async function copy(text){try{await navigator.clipboard.writeText(text);toast('已复制')}catch(e){toast('无法访问剪贴板')}}

function run(){
  const a=parse($('dt').value);if(!a)return;
  const {d,diff}=solarAdjust(a);
  R=Q.paipan(d.getFullYear(),d.getMonth()+1,d.getDate(),d.getHours(),d.getMinutes(),{zi:S.zi});
  $('solar').textContent=diff?`真太阳时 ${pad(d.getHours())}:${pad(d.getMinutes())}（校正 ${diff>0?'+':''}${Math.round(diff)} 分钟）`:'';
  lastJie=null;
  renderPan();renderJie();
}
function loadTime(t,view){$('dt').value=localValue(t);run();if(view)location.hash=view}
function shift(h){const a=parse($('dt').value);if(!a)return;$('dt').value=localValue(new Date(a[0],a[1]-1,a[2],a[3]+h,a[4]));run()}

function boardHTML(r,yong,key){
  const P=r.palaces,mg=ming(),mp=mg?r.tianOf(mg.gan):0;
  const prev=prevBoard[key]||{},next={};
  return LAYOUT.map((n,i)=>{
    const c=P[n];
    if(n===5)return `<div class="cell c5" role="gridcell"><div><div class="big">${r.yang?'阳':'阴'}遁${NUM[r.ju]}局</div><div class="gan">${c.di}</div><div class="note">中五宫</div></div></div>`;
    const di=DOOR_INFO[c.door],sig=c.god+c.stars+c.door+c.tian;
    next[n]=sig;if(key)prevBoard[key]=next;
    const flip=key&&prev[n]&&prev[n]!==sig;
    const tags=[...c.tags,...(mp===n?['命']:[])];
    return `<div class="cell${sel===n&&!yong?' on':''}${yong&&yong.has(n)?' yong':''}${flip?' flip':''}" style="${flip?`animation-delay:${i*35}ms`:''}" role="gridcell" tabindex="0" data-p="${n}" aria-label="${c.gua}${NUM[n]}宫">
      <div class="r"><span class="god${c.god==='值符'?' zf':''}">${c.god}</span><span class="tags">${tags.map(t=>`<span class="${t==='马'?'ma':t==='命'?'ming':''}">${t}</span>`).join('')}</span></div>
      <div class="r mid"><span class="star">${c.stars.map(s=>s.slice(1)).join('·')}<small>${c.stars.join(' ')}</small></span><span class="gan t">${c.tian.join('')}</span></div>
      <div class="r"><span class="door ${cls(di[1])}">${c.door}</span><span class="gan">${c.di}</span></div>
      <span class="pn">${c.gua}${NUM[n]} · ${c.dir}</span></div>`;
  }).join('');
}

function renderPan(){
  const r=R,P=r.palaces;
  $('board').innerHTML=boardHTML(r,null,'pan');
  const pl=[['年柱',r.pillars.year],['月柱',r.pillars.month],['日柱',r.pillars.day],['时柱',r.pillars.hour]];
  $('pillars').innerHTML=pl.map(([k,v])=>`<div><small>${k}</small><b>${v}</b></div>`).join('');
  $('ju').textContent=`${r.term}${r.yuan} · ${r.yang?'阳':'阴'}遁${NUM[r.ju]}局`;
  const kv=[['节气',`${r.term}（${fmt(r.termStart)} 交）`],['下一节气',`${r.nextTerm}（约 ${fmt(r.termEnd)}）`],['旬首',`${r.xun}（遁${r.xunYi}）`],['值符',`${r.zhifu}，落${P[r.zhifuTo].gua}${NUM[r.zhifuTo]}宫`],['值使',`${r.zhishi}，落${P[r.zhishiTo].gua}${NUM[r.zhishiTo]}宫`],['日干',`${r.dayGan}，落${P[r.dayPalace].gua}${NUM[r.dayPalace]}宫（代表求测人）`],['时干',`${r.hourGan}，落${P[r.hourPalace].gua}${NUM[r.hourPalace]}宫（代表所问之事）`],...(ming()?[['年命',`${ming().pillar}年生，用${ming().gan}，落${P[r.tianOf(ming().gan)].gua}${NUM[r.tianOf(ming().gan)]}宫`]]:[]),['旬空',r.kong.join('')],['驿马',r.ma],['月令',`${r.monthZhi}月，${r.monthWx}旺`]];
  $('info').innerHTML=kv.map(([k,v])=>`<dt>${k}</dt><dd>${v}</dd>`).join('');
  renderDetail();
  const pats=r.patterns;
  $('pats').innerHTML=pats.length?pats.map(x=>`<div class="pat" ${x.p?`data-p="${x.p}" role="button" tabindex="0" style="cursor:pointer"`:''}><b>${x.name}</b><span class="lv ${x.level}">${x.level}</span><div class="note">${x.p?P[x.p].gua+NUM[x.p]+'宫':'全局'}</div><p>${x.text}</p></div>`).join(''):'<p class="note">本局未检出常见特殊格局，以星门神与用神所落宫的旺衰生克为断。</p>';
  const zp=P[r.xunPalace];
  $('steps').innerHTML=[
    `四柱：${r.pillars.year}年 ${r.pillars.month}月 ${r.pillars.day}日 ${r.pillars.hour}时。年以立春、月以“节”为界，${S.zi==='late'?'23 点后换日':'0 点换日'}。`,
    `定节气：太阳视黄经 ${r.lon.toFixed(2)}°，处于<b>${r.term}</b>，${r.yang?'冬至后用阳遁':'夏至后用阴遁'}。`,
    `定三元：日柱 ${r.pillars.day} 的符头是 ${r.fuTou}，${r.fuTou[1]}属${'子午卯酉'.includes(r.fuTou[1])?'子午卯酉 → 上元':'寅申巳亥'.includes(r.fuTou[1])?'寅申巳亥 → 中元':'辰戌丑未 → 下元'}。查${r.term}${r.yuan}得<b>${r.yang?'阳':'阴'}遁${NUM[r.ju]}局</b>。`,
    `布地盘：从${NUM[r.ju]}宫起戊，依“戊己庚辛壬癸丁丙乙”${r.yang?'顺':'逆'}布九宫。`,
    `找值符值使：时柱 ${r.pillars.hour} 属 ${r.xun} 旬，甲遁于${r.xunYi}；地盘${r.xunYi}在${zp.gua}${NUM[r.xunPalace]}宫${r.xunPalace===5?'（中五寄坤）':''}，故值符为<b>${r.zhifu}</b>、值使为<b>${r.zhishi}</b>。`,
    `转天盘：时干${r.pillars.hour[0]}${r.pillars.hour[0]==='甲'?`（甲用旬首${r.xunYi}）`:''}在地盘${P[r.zhifuTo].gua}${NUM[r.zhifuTo]}宫，值符星移到此宫，其余八星按顺时针同步转动，各带本宫地盘干上天盘。`,
    `转八门：从${NUM[r.xunPalace]}宫起旬首，${r.yang?'顺':'逆'}数到时干，到${NUM[r.zhishiToRaw]}宫${r.zhishiToRaw===5?'（寄坤二宫）':''}，值使门落此，其余七门顺时针同步。`,
    `排八神：值符随天盘值符星落${P[r.zhifuTo].gua}宫，${r.yang?'阳遁顺时针':'阴遁逆时针'}排 腾蛇、太阴、六合、白虎、玄武、九地、九天。`,
    `标旬空与驿马：${r.xun}旬空${r.kong.join('')}；时支${r.hourZhi}的驿马在${r.ma}。`
  ].map(s=>`<li>${s}</li>`).join('');
}

const GR={生:'天盘生地盘，上助下，外力相助，事易推进',克:'天盘克地盘，上制下，主动一方占优，宜进取',比和:'天地同气，彼此相合，事情平稳',被生:'地盘生天盘，下助上，需自己多付出才有回报',被克:'地盘克天盘，下制上，静守一方占优，宜以守为攻'};
const SR={生:'星生门，天时助人事，做事顺手',克:'星克门，天时压制人事，事倍功半',比和:'星门比和，天时人事相合',被生:'门生星，人事迎合天时，宜主动顺势',被克:'门克星，人事胜天时，人为努力可扭转局面'};
function renderDetail(){
  const r=R,c=r.palaces[sel];
  const ps=r.patterns.filter(x=>x.p===sel);
  const st=Q.wxState(c.wx,r.monthWx);
  $('detail').innerHTML=`<h3>${c.gua}${NUM[sel]}宫 · ${c.dir}方 · 属${c.wx}（${st}）</h3>
  <p><b>${c.god}</b>：${GOD_INFO[c.god][1]}。</p>
  ${c.stars.map(s=>`<p><b>${s}</b>（${STAR_INFO[s][0]}，${Q.wxState(STAR_INFO[s][0],r.monthWx)}，<span class="${cls(STAR_INFO[s][1])}">${STAR_INFO[s][1]}</span>）：${STAR_INFO[s][2]}。</p>`).join('')}
  <p><b class="${cls(DOOR_INFO[c.door][1])}">${c.door}</b>（${DOOR_INFO[c.door][0]}，门${Q.rel(DOOR_INFO[c.door][0],c.wx)==='克'?'克宫为门迫':Q.rel(DOOR_INFO[c.door][0],c.wx)==='被克'?'受宫制':Q.rel(DOOR_INFO[c.door][0],c.wx)==='生'?'生宫':Q.rel(DOOR_INFO[c.door][0],c.wx)==='被生'?'得宫生':'与宫比和'}）：宜${DOOR_INFO[c.door][2]}。</p>
  <p><b>天地盘</b>：${c.tian[0]}(${Q.GAN_WX[c.tian[0]]})加${c.di}(${Q.GAN_WX[c.di]})，${GR[Q.rel(Q.GAN_WX[c.tian[0]],Q.GAN_WX[c.di])]}。</p>
  <p><b>星门</b>：${c.stars[0]}(${Q.STAR_WX[c.stars[0]]})与${c.door}(${DOOR_INFO[c.door][0]})，${SR[Q.rel(Q.STAR_WX[c.stars[0]],DOOR_INFO[c.door][0])]}。</p>
  <p>天盘 <b class="xiong">${c.tian.join('、')}</b> 加地盘 <b>${c.di}</b>${c.tags.length?`；本宫逢${c.tags.map(t=>t==='空'?'旬空':'驿马').join('、')}`:''}${r.dayPalace===sel?'；日干在此（求测人）':''}${r.hourPalace===sel?'；时干在此（所问之事）':''}。</p>
  ${ps.map(x=>`<p><span class="lv ${x.level}" style="margin:0 6px 0 0">${x.level}</span><b>${x.name}</b>：${x.text}</p>`).join('')}
  <p class="note">点击盘上其他宫位查看详解。</p>`;
}

// ---------- 解盘 ----------
function renderTopics(){
  $('topics').innerHTML=J.TOPICS.map(t=>`<button type="button" class="chip" data-t="${t.id}" aria-pressed="${t.id===topic}">${t.name}</button>`).join('');
  $('zeTopic').innerHTML=J.TOPICS.map(t=>`<option value="${t.id}"${t.id===topic?' selected':''}>${t.name}</option>`).join('');
}
function renderJie(){
  if(!R)return;
  const it=lastJie||J.interpret(R,topic,jopt());
  lastJie=it;
  const yong=new Set(it.ys.map(y=>y.p));
  $('board2').innerHTML=boardHTML(R,yong,'jie');
  const pct=Math.max(2,Math.min(98,50+it.score*7));
  const q=$('q').value.trim();
  $('jieOut').innerHTML=`
    <div class="verdict"><div class="seal ${it.level}">${it.level}</div>
      <div><h3>${esc(q||it.topic.name)}</h3><div class="note">${R.pillars.year}年 ${R.pillars.month}月 ${R.pillars.day}日 ${R.pillars.hour}时 · ${R.yang?'阳':'阴'}遁${NUM[R.ju]}局 · 综合分 ${it.score}</div></div>
      <div><div class="meter"><i style="left:${pct}%"></i></div><div class="note"><span>凶</span><span>平</span><span>吉</span></div></div>
    </div>
    <p><b>总断：</b>${it.summary}</p>
    <h4>用神分析</h4>
    ${it.parts.map((x,i)=>`<p style="margin:12px 0 0"><b>${i===0?'主':'副'}用神 · ${x.y.as}</b>（${x.y.label}，落${R.palaces[x.y.p].gua}${NUM[x.y.p]}宫 ${R.palaces[x.y.p].dir}方）<span class="lv ${J.levelOf(x.s)}">${J.levelOf(x.s)}</span></p>
      <ul class="why">${x.why.map(w=>`<li><b class="${w.v>0.05?'ji':w.v<-0.05?'xiong':''}">${w.v>0?'+':''}${w.v.toFixed(1)}</b><span>${w.t}</span></li>`).join('')}</ul>`).join('')}
    ${it.self?`<h4>你与此事</h4><p>${it.self.t}。</p>`:''}
    <h4>建议</h4><ul class="plain">${(it.tips.length?it.tips:['按部就班推进即可']).map(t=>`<li>${t}。</li>`).join('')}</ul>
    <h4>应期</h4><ul class="plain">${it.timing.map(t=>`<li>${t}</li>`).join('')}</ul>
    <h4>方位</h4>
    <p>${it.topic.id==='lost'?'寻找方向：':'用神所在：'}${it.seek}。</p>
    <div class="dirs">${it.best.map(d=>`<div class="dir"><span class="lv 吉" style="margin:0">宜往</span> <b>${d.dir}</b><div class="note">${d.gua}宫 · ${d.door} · ${d.god} · ${d.star}${d.kong?' · 逢空':''}</div></div>`).join('')}${it.avoid.map(d=>`<div class="dir"><span class="lv 凶" style="margin:0">忌往</span> <b>${d.dir}</b><div class="note">${d.gua}宫 · ${d.door} · ${d.god} · ${d.star}</div></div>`).join('')}</div>
    <div class="acts"><button type="button" class="pri" id="save">保存记录</button><button type="button" id="copyJie">复制解说</button><button type="button" id="shareJie">生成分享图</button></div>
    <p class="note">解说由程序依传统规则自动生成，仅供文化学习与娱乐参考，不构成任何专业建议。</p>`;
}
function jieText(){
  const it=lastJie,q=$('q').value.trim();
  return [`【奇门解盘】${q||it.topic.name}`,`起局：${$('dt').value.replace('T',' ')}（${R.pillars.year} ${R.pillars.month} ${R.pillars.day} ${R.pillars.hour}）${R.term}${R.yuan} ${R.yang?'阳':'阴'}遁${NUM[R.ju]}局`,`总断：${it.summary}`,...it.parts.map(x=>`${x.y.as}（${x.y.label}）落${R.palaces[x.y.p].gua}宫：${x.why.map(w=>w.t).join('；')}`),it.self?`你与此事：${it.self.t}`:'',`建议：${it.tips.join('；')}`,`应期：${it.timing.join(' ')}`,`方位：${it.seek}；宜往 ${it.best.map(d=>d.dir).join('、')}`].filter(Boolean).join('\n');
}
function panText(){
  const r=R;
  return [`【奇门盘】${$('dt').value.replace('T',' ')}  ${r.pillars.year} ${r.pillars.month} ${r.pillars.day} ${r.pillars.hour}`,`${r.term}${r.yuan} ${r.yang?'阳':'阴'}遁${NUM[r.ju]}局  值符${r.zhifu} 值使${r.zhishi}  旬空${r.kong.join('')} 驿马${r.ma}`,...LAYOUT.filter(n=>n!==5).map(n=>{const c=r.palaces[n];return `${c.gua}${NUM[n]}：${c.god} ${c.stars.join('/')} ${c.door} 天${c.tian.join('')} 地${c.di}${c.tags.length?' ['+c.tags.join('')+']':''}`})].join('\n');
}

// ---------- 今日 ----------
const HOUR_TOPICS=['wealth','career','love','deal','travel','exam'];
let nowKey='';
function nowChart(){
  const n=beijingNow(),a=[n.getFullYear(),n.getMonth()+1,n.getDate(),n.getHours(),n.getMinutes()];
  const {d}=solarAdjust(a);
  return {n,d,r:Q.paipan(d.getFullYear(),d.getMonth()+1,d.getDate(),d.getHours(),d.getMinutes(),{zi:S.zi})};
}
function hourRange(z){const i='子丑寅卯辰巳午未申酉戌亥'.indexOf(z),h=(i*2+23)%24;return `${pad(h)}:00–${pad((h+2)%24)}:00`}
function renderToday(){
  const {n,d,r}=nowChart();
  nowKey=r.pillars.hour+r.pillars.day;
  const P=r.palaces;
  $('nowDate').textContent=`${n.getFullYear()}年${n.getMonth()+1}月${n.getDate()}日 周${WK[n.getDay()]} · ${r.pillars.year}年 ${r.pillars.month}月 ${r.pillars.day}日`;
  $('nowShi').textContent=`${r.hourZhi}时`;
  $('nowRange').textContent=`${hourRange(r.hourZhi)} · ${r.pillars.hour}时 · ${r.term}${r.yuan} ${r.yang?'阳':'阴'}遁${NUM[r.ju]}局`;
  const dirs=J.directions(r),good=dirs.filter(x=>x.s>0).slice(0,2),bad=dirs.filter(x=>x.s<0).slice(-2).reverse();
  const te=r.termEnd,days=Math.max(0,Math.ceil((new Date(te.y,te.m-1,te.d,te.h,te.mi)-d)/864e5));
  $('nowInfo').innerHTML=[['值符',`${r.zhifu}（${P[r.zhifuTo].dir}）`],['值使',`${r.zhishi}（${P[r.zhishiTo].dir}）`],['宜往',good.map(x=>`${x.dir}（${x.door}）`).join('、')||'无明显吉方'],['忌往',bad.map(x=>`${x.dir}（${x.door}）`).join('、')||'无'],['节气',`${r.term} · 距${r.nextTerm}还有 ${days} 天`]].map(([k,v])=>`<dt>${k}</dt><dd>${v}</dd>`).join('');
  const sc={};dirs.forEach(x=>sc[x.p]=x);
  $('cmp').innerHTML=LAYOUT.map(p=>{
    if(p===5){const mg=ming();return `<div class="cc c"><b>${r.yang?'阳':'阴'}遁${NUM[r.ju]}局</b><span>${mg?'年命'+mg.gan+'在'+P[r.tianOf(mg.gan)].dir:'此刻'}</span></div>`}
    const x=sc[p],lv=x.s>=1.5?'g2':x.s>0?'g1':x.s<=-1.5?'b2':x.s<0?'b1':'';
    return `<div class="cc ${lv}" role="button" tabindex="0" data-p="${p}"><b>${x.dir}</b><span>${x.door}</span><small>${x.god}${x.kong?' · 空':''}</small></div>`;
  }).join('');
  const hs=J.dayHours(n.getFullYear(),n.getMonth()+1,n.getDate(),'general',jopt());
  const cur=r.hourZhi;
  $('dayLead').textContent=`按${ming()?'你的年命':'日干'}看综合运势，给今天每个时辰打分。点任一时辰查看盘面。`;
  $('strip').innerHTML=hs.map(x=>`<div class="hr ${cls(x.level)}${x.zhi===cur?' cur':''}" role="button" tabindex="0" data-in="${x.r.input.y},${x.r.input.m},${x.r.input.d},${x.r.input.h}"><b>${x.zhi}</b><small>${hourRange(x.zhi).slice(0,5)}</small><span class="lv ${x.level}">${x.level}</span></div>`).join('');
  $('todayBest').innerHTML=HOUR_TOPICS.map(t=>{
    const tp=J.TOPICS.find(x=>x.id===t);
    const best=J.dayHours(n.getFullYear(),n.getMonth()+1,n.getDate(),t,jopt()).filter((x,i)=>i>=3&&i<=10).reduce((a,b)=>b.score>a.score?b:a);
    return `<div class="dir tb" role="button" tabindex="0" data-in="${best.r.input.y},${best.r.input.m},${best.r.input.d},${best.r.input.h}" data-t="${t}"><div class="note">${tp.name}</div><b>${best.zhi}时</b> <span class="lv ${best.level}">${best.level}</span><div>${hourRange(best.zhi)}</div><div class="note">${best.seek}</div></div>`;
  }).join('');
  const mg=ming();
  if(mg){const it=J.interpret(r,'general',jopt());$('mingCard').innerHTML=`<h3>你的此刻运势 <span class="lv ${it.level}">${it.level}</span></h3><p>年命${mg.gan}（${mg.pillar}年生）落${P[r.tianOf(mg.gan)].gua}宫（${P[r.tianOf(mg.gan)].dir}方）。${it.summary.replace(/^综合运势：[^。]+。/,'')}</p><p class="note">${it.tips.slice(0,2).join('；')}${it.tips.length?'。':''}</p>`}
  else $('mingCard').innerHTML=`<h3>加入你的年命</h3><p>在“我的”里填写出生日期，今日运势、解盘和盘面都会按你的年命来看。</p><a class="btn" href="#wo">去填写 →</a>`;
  tickToday();
}
function tickToday(){
  const {d,r}=nowChart();
  if(r.pillars.hour+r.pillars.day!==nowKey){renderToday();return}
  const end=new Date(d);end.setMinutes(0,0,0);end.setHours(end.getHours()+(end.getHours()%2===0?1:2));
  const left=Math.max(1,Math.round((end-d)/60000)),nz='子丑寅卯辰巳午未申酉戌亥'[('子丑寅卯辰巳午未申酉戌亥'.indexOf(r.hourZhi)+1)%12];
  $('nowLeft').textContent=`距${nz}时还有 ${left>=60?Math.floor(left/60)+' 小时 ':''}${left%60} 分钟`;
}

// ---------- 择日择时 ----------
let zeY=0,zeM=0,zeDay=0;
function runZe(){
  if(!zeY){const a=parse($('dt').value)||[2026,1,1];zeY=a[0];zeM=a[1];zeDay=a[2]}
  const t=$('zeTopic').value;
  $('mLabel').textContent=`${zeY}年${zeM}月`;
  const cal=J.monthCalendar(zeY,zeM,t,jopt());
  const first=new Date(zeY,zeM-1,1).getDay(),tn=beijingNow();
  const col=s=>{const k=Math.min(72,Math.abs(s)*16);return s>=0?`background:color-mix(in srgb,var(--blue) ${k}%,var(--cell));${k>40?'color:#fff':''}`:`background:color-mix(in srgb,var(--red) ${k}%,var(--cell));${k>40?'color:#fff':''}`};
  $('cal').innerHTML=[...WK].map(w=>`<div class="wh">${w}</div>`).join('')+'<div></div>'.repeat(first)+cal.map(x=>{
    const today=tn.getFullYear()===zeY&&tn.getMonth()+1===zeM&&tn.getDate()===x.d;
    return `<div class="cd${x.d===zeDay?' on':''}${today?' today':''}" role="button" tabindex="0" data-d="${x.d}" style="${col(x.best.score)}"><b>${x.d}</b><span>${x.best.zhi}时</span><small>${x.level}</small></div>`}).join('');
  renderDay();
}
function renderDay(){
  if(!zeDay)return;
  const t=$('zeTopic').value,tp=J.TOPICS.find(x=>x.id===t);
  const hs=J.dayHours(zeY,zeM,zeDay,t,jopt()),dd=new Date(zeY,zeM-1,zeDay);
  const top=[...hs].filter((x,i)=>i>=3&&i<=10).sort((a,b)=>b.score-a.score)[0];
  $('dayTitle').textContent=`${zeM}月${zeDay}日 周${WK[dd.getDay()]} · ${hs[6].r.pillars.day}日 · ${tp.name}`;
  $('zeList').innerHTML=hs.map(x=>{const w=Math.min(50,Math.abs(x.score)*7);return `<div class="tlr${x===top?' top':''}" role="button" tabindex="0" data-in="${x.r.input.y},${x.r.input.m},${x.r.input.d},${x.r.input.h}"><time>${x.zhi}时 ${hourRange(x.zhi)}</time><div class="bar"><i style="${x.score>=0?`left:50%;width:${w}%;background:var(--blue)`:`right:50%;width:${w}%;background:var(--red)`}"></i></div><span class="sc">${x.score>0?'+':''}${x.score}</span><span class="lvw"><span class="lv ${x.level}" style="margin:0">${x.level}</span></span></div>`}).join('');
}

// ---------- 分享图 ----------
async function shareImage(withJie){
  try{await document.fonts.ready}catch(e){}
  const r=R,W=1080,H=withJie&&lastJie?1640:1480,c=document.createElement('canvas');c.width=W;c.height=H;
  const g=c.getContext('2d'),SERIF='"Noto Serif SC","Songti SC",serif',SANS='"Noto Sans SC","PingFang SC",sans-serif',BRUSH='"Ma Shan Zheng","Noto Serif SC",serif';
  const RED='#a8221a',INK='#1b1715',MUTE='#6b625c',BLUE='#1d5d78';
  g.fillStyle='#fff';g.fillRect(0,0,W,H);g.fillStyle=RED;g.fillRect(0,0,W,250);
  g.fillStyle='#fff7f2';g.font=`84px ${BRUSH}`;g.textBaseline='alphabetic';g.fillText('奇门遁甲',80,130);
  g.font=`32px ${SANS}`;const q=withJie&&lastJie?($('q').value.trim()||lastJie.topic.name):`${r.term}${r.yuan} · ${r.yang?'阳':'阴'}遁${NUM[r.ju]}局`;
  g.fillText(q.slice(0,26),80,190);g.font=`26px ${SANS}`;g.globalAlpha=.85;g.fillText(`${$('dt').value.replace('T',' ')} · ${r.pillars.year} ${r.pillars.month} ${r.pillars.day} ${r.pillars.hour}`,80,230);g.globalAlpha=1;
  const X=90,Y=300,S3=300;
  g.strokeStyle=INK;g.lineWidth=4;g.strokeRect(X,Y,S3*3,S3*3);g.lineWidth=1.5;g.strokeStyle='#d9d1ca';
  for(let i=1;i<3;i++){g.beginPath();g.moveTo(X+i*S3,Y);g.lineTo(X+i*S3,Y+S3*3);g.moveTo(X,Y+i*S3);g.lineTo(X+S3*3,Y+i*S3);g.stroke()}
  const yong=withJie&&lastJie?new Set(lastJie.ys.map(y=>y.p)):new Set();
  LAYOUT.forEach((n,i)=>{
    const cx=X+(i%3)*S3,cy=Y+Math.floor(i/3)*S3,cc=r.palaces[n];
    if(n===5){g.fillStyle='#f6f2ee';g.fillRect(cx+1,cy+1,S3-2,S3-2);g.fillStyle=RED;g.font=`44px ${BRUSH}`;g.textAlign='center';g.fillText(`${r.yang?'阳':'阴'}遁${NUM[r.ju]}局`,cx+S3/2,cy+140);g.fillStyle=INK;g.font=`900 56px ${SERIF}`;g.fillText(cc.di,cx+S3/2,cy+215);g.textAlign='left';return}
    if(yong.has(n)){g.strokeStyle='#9a6b12';g.lineWidth=8;g.strokeRect(cx+5,cy+5,S3-10,S3-10);g.lineWidth=1.5}
    g.fillStyle=cc.god==='值符'?'#9a6b12':MUTE;g.font=`700 30px ${SERIF}`;g.fillText(cc.god,cx+22,cy+50);
    if(cc.tags.length){g.font=`700 24px ${SANS}`;g.fillStyle=BLUE;g.textAlign='right';g.fillText(cc.tags.join(' '),cx+S3-22,cy+48);g.textAlign='left'}
    g.fillStyle=INK;g.font=`700 34px ${SERIF}`;g.fillText(cc.stars.map(s=>s.slice(1)).join('·'),cx+22,cy+160);
    g.fillStyle=RED;g.font=`900 64px ${SERIF}`;g.textAlign='right';g.fillText(cc.tian.join(''),cx+S3-22,cy+170);
    const dl=DOOR_INFO[cc.door][1];g.fillStyle=dl==='吉'?BLUE:dl==='凶'?RED:INK;g.textAlign='left';g.font=`700 34px ${SERIF}`;g.fillText(cc.door,cx+22,cy+262);
    g.fillStyle=INK;g.font=`900 64px ${SERIF}`;g.textAlign='right';g.fillText(cc.di,cx+S3-22,cy+272);g.textAlign='left';
  });
  let y=Y+S3*3+70;
  const wrap=(t,x,maxW,lh)=>{let line='';for(const ch of t){if(g.measureText(line+ch).width>maxW){g.fillText(line,x,y);y+=lh;line=ch}else line+=ch}if(line){g.fillText(line,x,y);y+=lh}};
  if(withJie&&lastJie){
    const it=lastJie,col=it.level.includes('吉')?BLUE:it.level.includes('凶')?RED:MUTE;
    g.strokeStyle=col;g.lineWidth=6;g.strokeRect(X,y-10,170,170);g.fillStyle=col;g.font=`80px ${BRUSH}`;g.textAlign='center';g.fillText(it.level,X+85,y+110);g.textAlign='left';
    g.fillStyle=INK;g.font=`700 36px ${SERIF}`;g.fillText(`${it.topic.name} · 综合分 ${it.score}`,X+200,y+40);
    g.font=`30px ${SANS}`;const yy=y;y+=95;wrap(it.summary.replace(/^[^。]+。/,''),X+200,700,44);y=Math.max(y,yy+200)+30;
    g.fillStyle=MUTE;g.font=`28px ${SANS}`;wrap(`方位：${it.seek}；宜往 ${it.best.map(d=>d.dir).join('、')||'—'}`,X,900,40);
  }else{
    g.fillStyle=INK;g.font=`700 34px ${SERIF}`;g.fillText(`值符 ${r.zhifu} · 值使 ${r.zhishi} · 旬空 ${r.kong.join('')} · 驿马 ${r.ma}`,X,y);y+=56;
    g.fillStyle=MUTE;g.font=`28px ${SANS}`;wrap(`格局：${r.patterns.map(p=>p.name).slice(0,6).join('、')||'无特殊格局'}`,X,900,40);
  }
  g.fillStyle=MUTE;g.font=`24px ${SANS}`;g.fillText(`奇门遁甲排盘${location.protocol.startsWith('http')&&!/claude/.test(location.hostname)?' · '+location.host:''} · 仅供文化学习与娱乐参考`,X,H-50);
  const url=c.toDataURL('image/png');$('shareImg').src=url;shareImage.canvas=c;
  const dlg=$('shareDlg');if(dlg.showModal)dlg.showModal();else dlg.setAttribute('open','');
}
async function shareGo(){
  const c=shareImage.canvas;if(!c)return;
  try{
    const blob=await new Promise(res=>c.toBlob(res,'image/png'));const file=new File([blob],'qimen.png',{type:'image/png'});
    if(navigator.canShare&&navigator.canShare({files:[file]})){await navigator.share({files:[file],title:'奇门遁甲'});return}
    const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='qimen.png';document.body.appendChild(a);a.click();a.remove();toast('已开始下载；若没有反应，请长按图片保存');
  }catch(e){toast('请长按或右键图片保存')}
}

// ---------- 记录 ----------
function hist(){return store.get('hist',[])}
function saveHist(h){store.set('hist',h)}
function renderHist(){
  const kw=$('hs').value.trim();
  const h=hist().filter(x=>!kw||(x.q+x.topicName+(x.outcome||'')).includes(kw));
  $('hist').innerHTML=h.length?h.map(x=>`<div class="hi" data-id="${x.id}"><div><h4>${esc(x.q||x.topicName)} <span class="lv ${x.level}">${x.level}</span></h4><div class="note">${esc(x.topicName)} · 起局 ${esc(x.dt.replace('T',' '))} · ${esc(x.ju)} · 分 ${x.score}</div></div>
    <div class="acts"><button type="button" data-a="open">打开</button><button type="button" data-a="del" aria-label="删除">删除</button></div>
    <label class="field" style="grid-column:1/-1">实际结果<textarea data-a="out" rows="2" placeholder="事后写下实际发生了什么，用来复盘">${esc(x.outcome||'')}</textarea></label></div>`).join(''):`<div class="empty">${kw?'没有匹配的记录。':'还没有记录。去“解盘”页问一件事，点“保存记录”即可。'}</div>`;
}

// ---------- 学习 ----------
function renderLearn(){
  const row=(k,a)=>`<tr><td>${k}</td>${a.map((v,i)=>`<td class="${i<a.length-1?'n':''}">${v}</td>`).join('')}</tr>`;
  $('tStar').innerHTML='<tr><th>星</th><th>五行</th><th>性</th><th>取象</th></tr>'+Object.entries(STAR_INFO).map(([k,v])=>row(k,[v[0],`<span class="${cls(v[1])}">${v[1]}</span>`,v[2]])).join('');
  $('tDoor').innerHTML='<tr><th>门</th><th>五行</th><th>性</th><th>宜</th></tr>'+Object.entries(DOOR_INFO).map(([k,v])=>row(k,[v[0],`<span class="${cls(v[1])}">${v[1]}</span>`,v[2]])).join('');
  $('tGod').innerHTML='<tr><th>神</th><th>性</th><th>取象</th></tr>'+Object.entries(GOD_INFO).map(([k,v])=>row(k,[`<span class="${cls(v[0])}">${v[0]}</span>`,v[1]])).join('');
  $('sCity').innerHTML=CITIES.map(([v,n])=>`<option value="${v}"${v===S.city?' selected':''}>${n}</option>`).join('');
  $('sBirth').value=S.birth||'';$('sGender').value=S.gender||'';renderMingNote();
  $('sZi').value=S.zi;$('sLon').value=S.lon;$('sLon').disabled=S.city!=='custom';
}

// ---------- 路由 ----------
const VIEWS=['jin','pan','jie','ze','wo'];
function route(){
  let v=location.hash.slice(1);if(v==='ji'||v==='xue')v='wo';if(!VIEWS.includes(v))v='jin';
  VIEWS.forEach(x=>{$('v-'+x).classList.toggle('on',x===v)});
  document.body.dataset.v=v;
  document.querySelectorAll('#tabs a').forEach(a=>{a.classList.toggle('on',a.dataset.v===v);if(a.dataset.v===v)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
  if(v==='wo')renderHist();
  if(v==='jin')renderToday();
  if(v==='ze'&&!$('cal').innerHTML)runZe();
}

// ---------- 事件 ----------
function pick(e){
  const el=e.target.closest('[data-p]');if(!el)return;
  if(e.type==='keydown'&&e.key!=='Enter'&&e.key!==' ')return;
  if(e.type==='keydown')e.preventDefault();
  sel=+el.dataset.p;renderPan();
  if(!el.closest('#board'))location.hash='pan';
  $('board').scrollIntoView({behavior:'smooth',block:'start'});
}
['board','pats','board2'].forEach(id=>{$(id).addEventListener('click',pick);$(id).addEventListener('keydown',pick)});
$('f').addEventListener('submit',e=>{e.preventDefault();run();const a=parse($('dt').value);if(a){zeY=a[0];zeM=a[1];zeDay=a[2]}$('cal').innerHTML='';if(location.hash==='#ze')runZe();else if(!['#pan','#jie'].includes(location.hash))location.hash='pan'});
$('now').addEventListener('click',()=>{$('dt').value=localValue(beijingNow());run()});
$('prev').addEventListener('click',()=>shift(-2));
$('next').addEventListener('click',()=>shift(2));
$('topics').addEventListener('click',e=>{const b=e.target.closest('[data-t]');if(!b)return;topic=b.dataset.t;store.set('topic',topic);renderTopics();lastJie=null;renderJie()});
$('doJie').addEventListener('click',()=>{lastJie=null;renderJie();$('jieOut').scrollIntoView({behavior:'smooth',block:'start'})});
$('q').addEventListener('change',()=>renderJie());
$('jieOut').addEventListener('click',e=>{
  if(e.target.id==='copyJie')copy(jieText());
  if(e.target.id==='shareJie')shareImage(true);
  if(e.target.id==='save'){
    const it=lastJie,h=hist();
    h.unshift({id:Date.now().toString(36),dt:$('dt').value,topic:it.topic.id,topicName:it.topic.name,q:$('q').value.trim(),level:it.level,score:it.score,ju:`${R.term}${R.yuan} ${R.yang?'阳':'阴'}遁${NUM[R.ju]}局`,outcome:''});
    saveHist(h.slice(0,500));toast('已保存到记录');
  }
});
$('copyPan').addEventListener('click',()=>copy(panText()));
const act=(id,fn)=>{const h=e=>{if(e.type==='keydown'&&e.key!=='Enter'&&e.key!==' ')return;if(e.type==='keydown')e.preventDefault();fn(e)};$(id).addEventListener('click',h);$(id).addEventListener('keydown',h)};
const inTime=el=>{const [y,m,d,h]=el.dataset.in.split(',').map(Number);return new Date(y,m-1,d,h,0)};
act('zeList',e=>{const el=e.target.closest('[data-in]');if(!el)return;topic=$('zeTopic').value;store.set('topic',topic);renderTopics();loadTime(inTime(el),'jie')});
act('cal',e=>{const el=e.target.closest('[data-d]');if(!el)return;zeDay=+el.dataset.d;document.querySelectorAll('#cal .cd').forEach(x=>x.classList.toggle('on',x===el));renderDay();$('dayTitle').scrollIntoView({behavior:'smooth',block:'start'})});
$('zeTopic').addEventListener('change',runZe);
$('mPrev').addEventListener('click',()=>{zeM--;if(zeM<1){zeM=12;zeY--}zeDay=0;$('zeList').innerHTML='';$('dayTitle').textContent='';runZe()});
$('mNext').addEventListener('click',()=>{zeM++;if(zeM>12){zeM=1;zeY++}zeDay=0;$('zeList').innerHTML='';$('dayTitle').textContent='';runZe()});
act('strip',e=>{const el=e.target.closest('[data-in]');if(el)loadTime(inTime(el),'pan')});
act('todayBest',e=>{const el=e.target.closest('[data-in]');if(!el)return;topic=el.dataset.t;store.set('topic',topic);renderTopics();loadTime(inTime(el),'jie')});
act('cmp',e=>{const el=e.target.closest('[data-p]');if(!el)return;sel=+el.dataset.p;loadTime(beijingNow(),'pan')});
$('nowOpen').addEventListener('click',()=>loadTime(beijingNow(),'pan'));
$('nowAsk').addEventListener('click',()=>{$('dt').value=localValue(beijingNow());run()});
$('sharePan').addEventListener('click',()=>shareImage(false));
$('shareGo').addEventListener('click',shareGo);
$('shareClose').addEventListener('click',()=>{const d=$('shareDlg');if(d.close)d.close();else d.removeAttribute('open')});
setInterval(()=>{if($('v-jin').classList.contains('on'))tickToday()},30000);
$('hs').addEventListener('input',renderHist);
$('hist').addEventListener('click',e=>{
  const b=e.target.closest('button[data-a]');if(!b)return;
  const id=b.closest('.hi').dataset.id,h=hist(),x=h.find(i=>i.id===id);if(!x)return;
  if(b.dataset.a==='del'){if(b.dataset.sure){saveHist(h.filter(i=>i.id!==id));renderHist();toast('已删除')}else{b.dataset.sure='1';b.textContent='确认删除';setTimeout(()=>{if(b.isConnected){delete b.dataset.sure;b.textContent='删除'}},3000)}}
  if(b.dataset.a==='open'){$('dt').value=x.dt;topic=x.topic;$('q').value=x.q;store.set('topic',topic);renderTopics();run();location.hash='jie'}
});
$('hist').addEventListener('change',e=>{if(e.target.dataset.a!=='out')return;const id=e.target.closest('.hi').dataset.id,h=hist(),x=h.find(i=>i.id===id);if(x){x.outcome=e.target.value;saveHist(h);toast('已保存结果')}});
$('hExport').addEventListener('click',()=>{const h=hist();copy(h.length?h.map(x=>`${x.dt.replace('T',' ')} [${x.topicName}] ${x.q||''} → ${x.level}(${x.score}) ${x.ju}${x.outcome?'｜结果：'+x.outcome:''}`).join('\n'):'（暂无记录）')});
const saveS=()=>{store.set('settings',S);run();$('cal').innerHTML='';renderMingNote()};
function renderMingNote(){const mg=ming();$('mingNote').textContent=mg?`你的年命：${mg.pillar}年生，年干${mg.pillar[0]}${mg.pillar[0]==='甲'?`（甲遁于${mg.gan}，以${mg.gan}为年命）`:''}。今日运势和“综合运势”解盘将以年命代表你本人。`:'未填写出生日期时，以起局时的日干代表求测人。年命以立春为界，1–2 月初出生的人按上一年算，程序已自动处理。'}
$('sBirth').addEventListener('change',e=>{S.birth=e.target.value;saveS()});
$('sGender').addEventListener('change',e=>{S.gender=e.target.value;saveS()});
$('sZi').addEventListener('change',e=>{S.zi=e.target.value;saveS()});
$('sCity').addEventListener('change',e=>{S.city=e.target.value;$('sLon').disabled=S.city!=='custom';if(S.city!=='custom'&&S.city!=='off')$('sLon').value=S.city;saveS()});
$('sLon').addEventListener('change',e=>{S.lon=+e.target.value||120;saveS()});
window.addEventListener('hashchange',route);

renderTopics();renderLearn();
$('dt').value=localValue(beijingNow());
run();route();
if('serviceWorker' in navigator&&location.protocol==='https:'&&!/claude|anthropic/.test(location.hostname)){navigator.serviceWorker.register('sw.js').catch(()=>{})}
}
