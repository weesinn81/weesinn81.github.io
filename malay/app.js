(()=>{
const BM=window.BM,L=BM.L,LV=['beginner','intermediate','advanced'];
const $=s=>document.querySelector(s),main=$('#main');
const store={get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
let known=store.get('bm-known',{}),scores=store.get('bm-scores',{}),ubest=store.get('bm-unit',{}),srs=store.get('bm-srs',{}),day=store.get('bm-day',{last:0,streak:0}),place=store.get('bm-place',null);
for(const w of['boleh','perlu'])if(known['intermediate:'+w])known['beginner:'+w]=1;
let S={view:'home',sub:null,tab:'vocab',hide:false,ses:null,fc:null,q:'',tool:{n:'',r:'',t:''},scope:'all',dir:0};

/* ---------- 基础 ---------- */
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const today=()=>Math.floor((Date.now()-new Date().getTimezoneOffset()*6e4)/864e5);
function touch(){const t=today();if(day.last===t)return;day.streak=day.last===t-1?day.streak+1:1;day.last=t;store.set('bm-day',day)}
const streak=()=>day.last>=today()-1?day.streak:0;
const IDX={},ALL=[];
for(const lv of LV)for(const u of L[lv].units)for(const w of u.w){const o={id:lv+':'+w[0],lv,u,w};IDX[o.id]=o;ALL.push(o)}
const lvWords=lv=>ALL.filter(o=>o.lv===lv);
const kc=list=>list.filter(o=>known[o.id]).length;
const unitById=id=>{for(const lv of LV){const u=L[lv].units.find(u=>u.id===id);if(u)return{lv,u}}};
const done=id=>(ubest[id]||0)>=80;

let voice=null;
function pickVoice(){try{const v=speechSynthesis.getVoices();voice=v.find(x=>/^ms/i.test(x.lang))||v.find(x=>/^id/i.test(x.lang))||null;document.body.classList.toggle('has-voice',!!voice)}catch(e){}}
if('speechSynthesis' in window){pickVoice();try{speechSynthesis.addEventListener('voiceschanged',pickVoice)}catch(e){}}
function say(t){if(!voice)return;try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t.replace(/\s*\/\s*/g,', ').replace(/—/g,','));u.voice=voice;u.lang=voice.lang;u.rate=.85;speechSynthesis.speak(u)}catch(e){}}
const sayBtn=t=>`<button class="chip say" data-say="${esc(t)}" aria-label="听发音">听</button>`;
const meter=(a,b)=>`<span class="meter"><i style="width:${b?a/b*100:0}%"></i></span>`;

/* ---------- 工具函数：数字、时间、meN- ---------- */
const U=['','satu','dua','tiga','empat','lima','enam','tujuh','lapan','sembilan'];
function num(n){if(n===0)return'sifar';
 const t=n=>{const s=[],h=Math.floor(n/100),r=n%100;if(h)s.push(h===1?'seratus':U[h]+' ratus');
  if(r>=20){s.push(U[Math.floor(r/10)]+' puluh');if(r%10)s.push(U[r%10])}else if(r>=12)s.push(U[r-10]+' belas');else if(r===11)s.push('sebelas');else if(r===10)s.push('sepuluh');else if(r)s.push(U[r]);return s.join(' ')};
 const o=[],j=Math.floor(n/1e6),k=Math.floor(n%1e6/1e3),r=n%1e3;
 if(j)o.push(t(j)+' juta');if(k)o.push(k===1?'seribu':t(k)+' ribu');if(r)o.push(t(r));return o.join(' ')}
function jam(h,m){const p=h===0?'tengah malam':h<12?'pagi':h<14?'tengah hari':h<19?'petang':'malam';let s='pukul '+num(h%12||12);
 if(m===15)s+=' suku';else if(m===30)s+=' setengah';else if(m)s+=' '+num(m)+' minit';return s+' '+p}
function meN(r){const V=x=>/[aeiou]/.test(x||''),c=r[0],d=r[1];
 if((r.match(/[aeiou]/g)||[]).length===1)return'menge'+r;
 if(/[lmnrwy]/.test(c))return'me'+r;
 if(c==='p')return'mem'+(V(d)?r.slice(1):r);
 if(/[bfv]/.test(c))return'mem'+r;
 if(c==='t')return'men'+(V(d)?r.slice(1):r);
 if(/[cdjz]/.test(c))return'men'+r;
 if(c==='s')return V(d)?'meny'+r.slice(1):'men'+r;
 if(c==='k')return'meng'+(V(d)?r.slice(1):r);
 return'meng'+r}
function toolOut(k){const T=S.tool;
 if(k==='n'){const v=T.n.replace(/[,\s]/g,'');if(!v)return'输入一个数字，例如 2026';if(!/^\d{1,9}$/.test(v))return'请输入 0 到 999,999,999 之间的整数';return`<span class="ms big">${num(+v)}</span>`}
 if(k==='t'){const m=/^(\d{1,2}):(\d{2})/.exec(T.t);if(!m)return'选择一个时间';return`<span class="ms big">${jam(+m[1]%24,+m[2]%60)}</span>`}
 const r=T.r.trim().toLowerCase();if(!r)return'输入一个词根，例如 tulis、sapu、ambil';if(!/^[a-z]{2,}$/.test(r))return'请只输入字母（一个词根）';
 return`<span class="ms big">${meN(r)}</span><br>被动：<span class="ms">di${r}</span>　做这件事的人／工具：<span class="ms">${meN(r).replace(/^me/,'pe')}</span>`}

/* ---------- 出题 ---------- */
const tok=s=>s.replace(/[.?!,]/g,'').split(/\s+/).filter(Boolean);
const norm=s=>s.toLowerCase().replace(/[.?!,]/g,'').replace(/\s+/g,' ').trim();
function autoQs(words,extra){const W=shuffle(words),qs=[];
 const ds=(w,k)=>shuffle(words.filter(x=>x[k]!==w[k])).slice(0,3).map(x=>x[k]);
 const mc=(p,c,o,y,om)=>{o=shuffle([c,...o]);return{ty:'mc',p,o,a:o.indexOf(c),y,om}};
 const why=w=>`<span class="ms">${w[0]}</span> = ${w[1]}`+(w[3]?`。例：<span class="ms">${w[2]}</span>（${w[3]}）`:'');
 W.slice(0,4).forEach(w=>qs.push(mc(`<span class="ms big">${w[0]}</span><br>是什么意思？`,w[1],ds(w,1),why(w))));
 W.slice(4,6).forEach(w=>qs.push(mc(`“${w[1]}” 的马来文是？`,w[0],ds(w,0),why(w),1)));
 const ty=W.slice(6).filter(w=>!/[,\/.?]/.test(w[0])&&w[0].split(' ').length<=3).slice(0,2);
 ty.forEach(w=>qs.push({ty:'type',p:`请输入马来文：<b>${w[1]}</b>`,ans:w[0],y:why(w)}));
 const st=shuffle(words.filter(w=>w[3]&&!/—/.test(w[2])&&tok(w[2]).length>=4&&tok(w[2]).length<=9)).slice(0,2);
 st.forEach(w=>{const t=tok(w[2]);let pool=shuffle(t);if(pool.join(' ')===t.join(' '))pool=pool.reverse();qs.push({ty:'order',p:`把词排成正确的句子：<b>${w[3]}</b>`,toks:t,pool,pick:[],y:`<span class="ms">${w[2]}</span>`})});
 if(voice){const w=W[W.length-1];const q=mc('听发音，选出听到的词：',w[0],ds(w,0),why(w),1);q.ty='listen';q.say=w[0];qs.push(q)}
 shuffle(extra||[]).slice(0,4).forEach(x=>qs.push({ty:'mc',p:x.q,o:x.o,a:x.a,y:x.y,om:/^[\x00-\x7f]+$/.test(x.o.join(''))}));
 return shuffle(qs)}
const fixed=(list,lv)=>list.map(x=>({ty:'mc',p:x.q,o:x.o,a:x.a,y:x.y,lv,om:/^[\x00-\x7f]+$/.test(x.o.join(''))}));
function build(sp){let qs,title,top='';
 if(sp.k==='unit'){const{u}=unitById(sp.id);qs=autoQs(u.w,u.x);title=u.t+' · 练习'}
 else if(sp.k==='quiz'){qs=fixed(L[sp.lv].quiz);title=L[sp.lv].zh+'综合测验'}
 else if(sp.k==='read'){const r=L[sp.lv].read[sp.i];qs=fixed(r.q);title='阅读 · '+r.t;top=passage(r)}
 else if(sp.k==='pack'){const p=BM.packs.find(p=>p.id===sp.id);qs=autoQs(p.w,[]);title=p.t+' · 练习'}
 else{qs=[];for(const[lv,ix]of BM.place)qs.push(...fixed(ix.map(i=>L[lv].quiz[i]),lv));title='程度测试'}
 S.ses={spec:sp,title,top,qs,i:0,fin:0}}
const passage=r=>`<section class="card read"><h3>${r.t} <span class="ms sub">${r.ms}</span></h3>${r.note?`<p class="note">${r.note}</p>`:''}<p class="ms para">${r.p} ${sayBtn(r.p)}</p><details><summary>显示中文译文</summary><p>${r.zh}</p></details></section>`;
function finish(){const s=S.ses,n=s.qs.length,ok=s.qs.filter(q=>q.ok).length,pct=Math.round(ok/n*100),sp=s.spec,up=k=>ubest[k]=Math.max(ubest[k]||0,pct);
 if(sp.k==='unit')up(sp.id);else if(sp.k==='read')up('r:'+sp.lv+sp.i);else if(sp.k==='pack')up('p:'+sp.id);
 else if(sp.k==='quiz'){scores[sp.lv]=Math.max(scores[sp.lv]||0,ok);store.set('bm-scores',scores)}
 else{const c=LV.map(l=>s.qs.filter(q=>q.lv===l&&q.ok).length);place={lv:c[0]<4?'beginner':c[1]<4?'intermediate':'advanced',c};store.set('bm-place',place)}
 store.set('bm-unit',ubest);touch();s.fin=1}

/* ---------- 练习界面 ---------- */
function session(){const s=S.ses,n=s.qs.length;let h=`<div class="seshead"><button class="btn" data-act="quit">退出</button><b>${s.title}</b><span class="num">${Math.min(s.i+1,n)} / ${n}</span></div><div class="bar">${meter(s.i,n)}</div>`;
 if(s.i>=n){const ok=s.qs.filter(q=>q.ok).length,pct=Math.round(ok/n*100);
  h+=`<section class="card result"><div class="bignum">${pct}<small> 分</small></div><p>答对 ${ok} / ${n} 题。`;
  if(s.spec.k==='place')h+=`</p><p>建议从 <b>${L[place.lv].zh}</b> 开始。各程度答对：初级 ${place.c[0]}/5，中级 ${place.c[1]}/5，高级 ${place.c[2]}/5。</p><p><a class="btn primary" href="#${place.lv}">进入${L[place.lv].zh}课程</a>`;
  else h+=pct>=80?'已达到 80 分，可以进入下一部分。':'建议复习后再试一次，目标是 80 分。';
  h+=`</p><p><button class="btn" data-act="again">再来一次</button> <button class="btn" data-act="quit">返回</button></p></section>`;
  const bad=s.qs.filter(q=>!q.ok);if(bad.length){h+='<h3 class="sec">答错的题</h3>';for(const q of bad)h+=`<section class="card"><p>${q.p}</p><p class="why"><b class="ok">正确答案：</b><span class="ms">${q.ty==='type'?q.ans:q.ty==='order'?q.toks.join(' '):q.o[q.a]}</span></p><p class="why">${q.y}</p></section>`}
  main.innerHTML=h;return}
 const q=s.qs[s.i];h+=s.top+`<section class="card q"><p class="prompt">${q.p}</p>`;
 if(q.ty==='listen')h+=`<p><button class="btn primary" data-say="${esc(q.say)}">▶ 播放发音</button></p>`;
 if(q.ty==='mc'||q.ty==='listen'){h+='<div class="opts">';q.o.forEach((o,j)=>{let c=q.om?'ms':'';if(q.done){if(j===q.a)c+=' right';else if(j===q.r)c+=' wrong'}h+=`<button class="${c}" data-o="${j}" ${q.done?'disabled':''}>${o}</button>`});h+='</div>'}
 else if(q.ty==='type'){h+=q.done?`<p class="typed ${q.ok?'right':'wrong'}">你的答案：<span class="ms">${esc(q.r)||'（空）'}</span></p>`:`<form id="tf" class="tf"><input id="ans" class="ms" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="输入马来文" value="${esc(S.draft||'')}"><button class="btn primary">提交</button></form>`}
 else{h+=`<div class="built ${q.done?(q.ok?'right':'wrong'):''}">`+(q.pick.length?q.pick.map((i,k)=>`<button class="tile ms" data-un="${k}" ${q.done?'disabled':''}>${q.pool[i]}</button>`).join(''):'<span class="hint">点下面的词，按顺序组成句子</span>')+'</div>';
  if(!q.done){h+='<div class="pool">'+q.pool.map((t,i)=>`<button class="tile ms" data-tile="${i}" ${q.pick.includes(i)?'disabled':''}>${t}</button>`).join('')+'</div>';h+=`<p><button class="btn primary" data-act="check" ${q.pick.length===q.pool.length?'':'disabled'}>检查</button></p>`}}
 if(q.done){h+=`<p class="why"><b class="${q.ok?'ok':'no'}">${q.ok?'答对了。':'答错了。'}</b> `;if(!q.ok&&q.ty==='type')h+=`正确答案：<span class="ms">${q.ans}</span>。`;if(!q.ok&&q.ty==='order')h+='正确顺序：';h+=q.y+`</p><p><button class="btn primary" data-act="next">${s.i+1<n?'下一题':'看结果'}</button></p>`}
 main.innerHTML=h+'</section>';const a=$('#ans');if(a)a.focus({preventScroll:true})}
function answer(q){q.done=1;S.draft='';render()}

/* ---------- 首页 ---------- */
function searchHtml(){const q=S.q.trim().toLowerCase();if(!q)return'';const out=[];
 for(const o of ALL)if(o.w[0].toLowerCase().includes(q)||o.w[1].includes(q))out.push([o.w[0],o.w[1],L[o.lv].zh+' · '+o.u.t]);
 for(const p of BM.packs)for(const w of p.w)if(w[0].toLowerCase().includes(q)||w[1].includes(q))out.push([w[0],w[1],'专题 · '+p.t]);
 if(!out.length)return'<p class="hint">找不到。试试换一个词，或只输入词的一部分。</p>';
 return`<p class="hint">找到 ${out.length} 条${out.length>40?'，显示前 40 条':''}</p>`+out.slice(0,40).map(r=>`<div class="row"><span><span class="ms">${r[0]}</span> ${sayBtn(r[0])}<br><small>${r[2]}</small></span><span>${r[1]}</span></div>`).join('')}
function dueIds(scope){const t=today();return ALL.filter(o=>(scope==='all'||o.lv===scope)&&srs[o.id]&&srs[o.id][1]<=t).map(o=>o.id)}
function nextUnit(){const lv=place?place.lv:(LV.find(l=>L[l].units.some(u=>!done(u.id)))||'beginner');const u=L[lv].units.find(u=>!done(u.id))||L[lv].units[0];return{lv,u}}
function home(){const nu=nextUnit(),d=dueIds('all').length;
 let h=`<div class="stats"><div><b class="num">${streak()}</b><span>连续学习天数</span></div><div><b class="num">${kc(ALL)}<small> / ${ALL.length}</small></b><span>已掌握词汇</span></div><div><b class="num">${d}</b><span>今日待复习</span></div></div>`;
 h+=`<section class="card next"><div><small>接下来学</small><h3>${L[nu.lv].zh} · ${nu.u.t}</h3><span class="ms sub">${nu.u.ms}</span></div><button class="btn primary" data-go="${nu.lv}" data-sub="u:${nu.u.id}">开始</button></section>`;
 h+=`<section class="card"><label for="search"><b>查词</b>　<small>输入马来文或中文，搜索全部课程和专题词库</small></label><input id="search" type="search" placeholder="例如 harga、合同、demam" value="${esc(S.q)}"><div id="results">${searchHtml()}</div></section>`;
 h+='<h2 class="sec">三个程度</h2><div class="lvgrid">';
 for(const lv of LV){const W=lvWords(lv),us=L[lv].units;h+=`<a class="card lv" href="#${lv}"><h3>${L[lv].zh} <span class="ms sub">${L[lv].ms}</span></h3><p>${L[lv].intro}</p><div class="bar"><span>单元 ${us.filter(u=>done(u.id)).length}/${us.length}</span>${meter(kc(W),W.length)}<span>词 ${kc(W)}/${W.length}</span></div></a>`}
 h+='</div><h2 class="sec">更多</h2><div class="more">';
 h+=`<button class="card" data-act="place"><b>程度测试</b><span>15 题，测出该从哪个程度开始${place?`。上次结果：${L[place.lv].zh}`:''}</span></button>`;
 h+=`<a class="card" href="#review"><b>记忆卡复习</b><span>间隔重复，到期的词自动出现</span></a><a class="card" href="#topics"><b>行业专题词库</b><span>${BM.packs.map(p=>p.t).join('、')}</span></a><a class="card" href="#tools"><b>工具与速查</b><span>数字、时间、meN- 变化、发音、词缀表、常见错误</span></a></div>`;
 main.innerHTML=h}

/* ---------- 程度与单元 ---------- */
function level(){const lv=S.view,D=L[lv];if(S.sub&&S.sub[0]==='u')return unit(lv,D.units.find(u=>u.id===S.sub.slice(2)));
 let h=`<h2 class="pt">${D.zh} <span class="ms sub">${D.ms}</span></h2><p class="lead">${D.intro}</p><h3 class="sec">单元</h3>`;
 D.units.forEach((u,i)=>{const k=u.w.filter(w=>known[lv+':'+w[0]]).length,b=ubest[u.id];
  h+=`<button class="unit" data-sub="u:${u.id}"><span class="no num">${String(i+1).padStart(2,'0')}</span><span class="ut"><b>${u.t}</b><span class="ms sub">${u.ms}</span></span><span class="up">词 ${k}/${u.w.length}<br>${b!=null?`练习 ${b} 分`:'未练习'}</span>${done(u.id)?'<span class="pill ok">完成</span>':''}</button>`});
 h+='<h3 class="sec">阅读理解</h3>';
 D.read.forEach((r,i)=>{const b=ubest['r:'+lv+i];h+=`<button class="unit" data-act="read" data-i="${i}"><span class="no">读</span><span class="ut"><b>${r.t}</b><span class="ms sub">${r.ms}</span></span><span class="up">${b!=null?b+' 分':'未读'}</span></button>`});
 h+=`<h3 class="sec">综合测验</h3><button class="unit" data-act="quiz"><span class="no">测</span><span class="ut"><b>${D.zh}综合测验</b><span class="sub">${D.quiz.length} 题，覆盖本程度全部单元</span></span><span class="up">${scores[lv]!=null?`最高 ${scores[lv]}/${D.quiz.length}`:'未测'}</span></button>`;
 main.innerHTML=h}
function unit(lv,u){const T=[['vocab','词汇'],['dialog','对话'],['grammar','语法'],['practice','练习']];
 let h=`<p><button class="btn" data-act="back">← ${L[lv].zh}单元列表</button></p><h2 class="pt">${u.t} <span class="ms sub">${u.ms}</span></h2><div class="tabs" role="tablist">${T.map(t=>`<button role="tab" data-tab="${t[0]}" aria-selected="${S.tab===t[0]}">${t[1]}</button>`).join('')}</div>`;
 if(S.tab==='vocab'){const k=u.w.filter(w=>known[lv+':'+w[0]]).length;
  h+=`<div class="bar"><span>已掌握 <b>${k}</b> / ${u.w.length}</span>${meter(k,u.w.length)}<button class="btn" data-act="hide">${S.hide?'显示中文':'遮住中文自测'}</button></div><div class="${S.hide?'hide-zh':''}">`;
  for(const w of u.w){const id=lv+':'+w[0],on=!!known[id];h+=`<div class="word"><div><div class="ms">${w[0]}</div><div class="zh">${w[1]}</div></div><div class="acts">${sayBtn(w[0])}<button class="chip" data-known="${esc(id)}" aria-pressed="${on}">${on?'已掌握':'标记掌握'}</button></div><div class="ex">${w[3]?`<span class="ms">${w[2]}</span> ${sayBtn(w[2])}<br><span class="t">${w[3]}</span>`:`<span class="t">${w[2]}</span>`}</div></div>`}
  h+='</div>'}
 else if(S.tab==='dialog'){const d=u.d;h+=`<section class="card"><h3>${d.t}</h3><p class="note">${d.s}</p>`+d.l.map(l=>`<div class="line"><b>${l[0]}</b><span class="ms">${l[1]} ${sayBtn(l[1])}</span><span class="t">${l[2]}</span></div>`).join('')+'</section>'}
 else if(S.tab==='grammar'){for(const g of u.g){h+=`<section class="card gram"><h3>${g.t}</h3>${g.lead?`<p class="note">${g.lead}</p>`:''}${g.h}`;if(g.e.length)h+='<div class="egs">'+g.e.map(e=>`<div><span class="ms">${e[0]}</span><span class="t">${e[1]}</span></div>`).join('')+'</div>';h+='</section>'}}
 else{const b=ubest[u.id];h+=`<section class="card"><h3>单元练习</h3><p>每次随机出题，题型包括：选词义、选马来文、拼写输入、排列句子${voice?'、听音辨词':''}，以及本单元的语法题。</p><p>${b!=null?`最高分：<b>${b}</b> 分。`:'还没有练习记录。'}达到 80 分算完成本单元。</p><p><button class="btn primary" data-act="practice">开始练习</button></p></section>`}
 main.innerHTML=h}

/* ---------- 记忆卡 ---------- */
const IV=[0,1,2,4,8,16];
function review(){const f=S.fc;
 if(!f){const sc=S.scope,pool=ALL.filter(o=>sc==='all'||o.lv===sc),due=dueIds(sc).length,fresh=pool.filter(o=>!srs[o.id]&&!known[o.id]).length;
  const box=[0,0,0,0,0,0];for(const o of pool)if(srs[o.id])box[srs[o.id][0]]++;
  let h=`<h2 class="pt">记忆卡复习</h2><p class="lead">看到词先自己回想，再翻开答案，按记得的程度打分。记得越牢，下次出现隔得越久（1、2、4、8、16 天）。</p><section class="card"><div class="seg">`+[['all','全部'],...LV.map(l=>[l,L[l].zh])].map(x=>`<button data-scope="${x[0]}" aria-pressed="${sc===x[0]}">${x[1]}</button>`).join('')+`</div><div class="seg"><button data-dir="0" aria-pressed="${S.dir===0}">看马来文想中文</button><button data-dir="1" aria-pressed="${S.dir===1}">看中文想马来文</button></div>`;
  h+=`<p>到期复习 <b>${due}</b> 张，还没学过的新词 <b>${fresh}</b> 个（每次加入 10 个）。</p><p><button class="btn primary" data-act="fcstart" ${due+fresh?'':'disabled'}>开始</button></p></section>`;
  h+=`<section class="card"><h3>记忆阶段分布</h3><div class="boxes">${[1,2,3,4,5].map(b=>`<div><b class="num">${box[b]}</b><span>第 ${b} 阶</span></div>`).join('')}</div><p class="note">第 4 阶以上的词会自动标记为“已掌握”。</p></section>`;
  main.innerHTML=h;return}
 if(f.i>=f.q.length){main.innerHTML=`<h2 class="pt">记忆卡复习</h2><section class="card result"><div class="bignum">${f.n[2]}<small> 张记得</small></div><p>模糊 ${f.n[1]} 张，忘了 ${f.n[0]} 次。忘了的词今天还会再出现。</p><p><button class="btn primary" data-act="fcend">完成</button></p></section>`;return}
 const o=IDX[f.q[f.i]],w=o.w,front=S.dir?w[1]:w[0],fm=S.dir?'':'ms';
 let h=`<div class="seshead"><button class="btn" data-act="fcend">结束</button><b>记忆卡</b><span class="num">${f.i+1} / ${f.q.length}</span></div><div class="bar">${meter(f.i,f.q.length)}</div><section class="card fc"><small>${L[o.lv].zh} · ${o.u.t}</small><div class="front ${fm}">${front}</div>`;
 if(!f.show)h+=`<p><button class="btn primary wide" data-act="fcshow">显示答案</button></p>`;
 else h+=`<div class="back"><div class="${S.dir?'ms front2':''}">${S.dir?w[0]:w[1]} ${sayBtn(w[0])}</div>${w[3]?`<p class="ex"><span class="ms">${w[2]}</span><br><span class="t">${w[3]}</span></p>`:`<p class="ex t">${w[2]||''}</p>`}</div><div class="grade"><button class="btn bad" data-g="0">忘了</button><button class="btn" data-g="1">模糊</button><button class="btn good" data-g="2">记得</button></div>`;
 main.innerHTML=h+'</section>'}
function grade(g){const f=S.fc,id=f.q[f.i],t=today(),b=(srs[id]||[0])[0];f.n[g]++;
 if(g===0){srs[id]=[1,t];if(f.q.length<120)f.q.push(id)}
 else if(g===1)srs[id]=[Math.max(1,b),t+1];
 else{const nb=Math.min(5,b+1);srs[id]=[nb,t+IV[nb]];if(nb>=4){known[id]=1;store.set('bm-known',known)}}
 store.set('bm-srs',srs);touch();f.i++;f.show=false;render()}

/* ---------- 专题与工具 ---------- */
function topics(){let h='<h2 class="pt">行业专题词库</h2><p class="lead">按行业整理的专业词汇。点开查看，或直接做练习。</p>';
 for(const p of BM.packs){const b=ubest['p:'+p.id];h+=`<details class="card pack"><summary><b>${p.t}</b> <span class="ms sub">${p.ms}</span><span class="up">${p.w.length} 词${b!=null?` · ${b} 分`:''}</span></summary><p><button class="btn primary" data-act="pack" data-id="${p.id}">练习这个词库</button></p>`+p.w.map(w=>`<div class="row"><span><span class="ms">${w[0]}</span> ${sayBtn(w[0])}</span><span>${w[1]}</span></div>`).join('')+'</details>'}
 main.innerHTML=h}
function tools(){const T=S.tool;
 let h=`<h2 class="pt">工具与速查</h2><section class="card"><h3>数字转马来文</h3><input id="t-n" type="text" inputmode="numeric" placeholder="例如 1,250" value="${esc(T.n)}"><p class="out" id="o-n">${toolOut('n')}</p></section>`;
 h+=`<section class="card"><h3>时间怎么说</h3><input id="t-t" type="time" value="${esc(T.t)}"><p class="out" id="o-t">${toolOut('t')}</p></section>`;
 h+=`<section class="card"><h3>meN- 变化器</h3><input id="t-r" class="ms" type="text" autocapitalize="off" autocomplete="off" spellcheck="false" placeholder="输入词根" value="${esc(T.r)}"><p class="out" id="o-r">${toolOut('r')}</p><p class="note">按规则推算，适用于大多数词根。少数外来词和例外（如 kaji → mengkaji、punya → mempunyai）不脱落首字母，请以词典为准。</p></section>`;
 h+='<h3 class="sec">速查表</h3>'+BM.ref.map(r=>`<details class="card gram"><summary><b>${r.t}</b></summary>${r.h}</details>`).join('');
 main.innerHTML=h}

/* ---------- 渲染与事件 ---------- */
const VIEWS={home,beginner:level,intermediate:level,advanced:level,review,topics,tools};
function render(){document.querySelectorAll('#nav a').forEach(a=>a.setAttribute('aria-current',a.getAttribute('href')==='#'+S.view));
 if(S.ses)return session();(VIEWS[S.view]||home)()}
const top=()=>scrollTo(0,0);
main.addEventListener('click',e=>{const t=e.target.closest('button,[data-say],.word');if(!t)return;const d=t.dataset,a=d.act,s=S.ses;
 if(d.say){say(d.say);return}
 if(d.known){if(known[d.known])delete known[d.known];else known[d.known]=1;store.set('bm-known',known);const y=scrollY;render();scrollTo(0,y);return}
 if(d.go){location.hash=d.go;S.view=d.go;S.sub=d.sub;S.tab='vocab';render();top();return}
 if(d.sub){S.sub=d.sub;S.tab='vocab';render();top();return}
 if(d.tab){S.tab=d.tab;render();return}
 if(d.scope){S.scope=d.scope;render();return}
 if(d.dir){S.dir=+d.dir;render();return}
 if(d.g){grade(+d.g);return}
 if(s&&d.o!=null){const q=s.qs[s.i];q.r=+d.o;q.ok=q.r===q.a;answer(q);return}
 if(s&&d.tile!=null){s.qs[s.i].pick.push(+d.tile);render();return}
 if(s&&d.un!=null){s.qs[s.i].pick.splice(+d.un,1);render();return}
 if(a==='check'){const q=s.qs[s.i];q.ok=q.pick.map(i=>q.pool[i]).join(' ').toLowerCase()===q.toks.join(' ').toLowerCase();answer(q)}
 else if(a==='next'){s.i++;if(s.i>=s.qs.length&&!s.fin)finish();render();top()}
 else if(a==='quit'){S.ses=null;render();top()}
 else if(a==='again'){build(s.spec);render();top()}
 else if(a==='back'){S.sub=null;render();top()}
 else if(a==='hide'){S.hide=!S.hide;render()}
 else if(a==='practice'){build({k:'unit',id:S.sub.slice(2)});render();top()}
 else if(a==='quiz'){build({k:'quiz',lv:S.view});render();top()}
 else if(a==='read'){build({k:'read',lv:S.view,i:+d.i});render();top()}
 else if(a==='pack'){build({k:'pack',id:d.id});render();top()}
 else if(a==='place'){build({k:'place'});render();top()}
 else if(a==='fcstart'){const sc=S.scope,due=shuffle(dueIds(sc)).slice(0,40),fresh=ALL.filter(o=>(sc==='all'||o.lv===sc)&&!srs[o.id]&&!known[o.id]).slice(0,10).map(o=>o.id);S.fc={q:due.concat(fresh),i:0,show:false,n:[0,0,0]};render();top()}
 else if(a==='fcshow'){S.fc.show=true;render()}
 else if(a==='fcend'){S.fc=null;render();top()}
 else if(t.classList.contains('word')&&S.hide)t.classList.toggle('show')});
main.addEventListener('submit',e=>{e.preventDefault();const s=S.ses;if(!s||e.target.id!=='tf')return;const q=s.qs[s.i];q.r=$('#ans').value;q.ok=norm(q.r)===norm(q.ans);answer(q)});
main.addEventListener('input',e=>{const id=e.target.id,v=e.target.value;
 if(id==='search'){S.q=v;$('#results').innerHTML=searchHtml()}
 else if(id==='ans')S.draft=v;
 else if(id&&id.startsWith('t-')){const k=id.slice(2);S.tool[k]=v;$('#o-'+k).innerHTML=toolOut(k)}});
function fromHash(){const h=location.hash.slice(1)||'home';if(!VIEWS[h]||(h===S.view&&!S.ses&&!S.sub))return;if(h!==S.view||S.ses){S.view=h;S.sub=null;S.ses=null;S.fc=null;render();top()}}
addEventListener('hashchange',fromHash);
$('#nav').addEventListener('click',e=>{const a=e.target.closest('a');if(a&&a.getAttribute('href')==='#'+S.view){S.sub=null;S.ses=null;S.fc=null;render();top()}});
function start(d){if(d&&VIEWS[d.view])S=Object.assign(S,d);const h=location.hash.slice(1);if(VIEWS[h]&&h!==S.view){S.view=h;S.sub=null;S.ses=null;S.fc=null}render()}
// 给 mark.js 用：记住看到哪一级、哪一课、哪一栏
window.MARK_VIEW={get:()=>S.ses||S.fc?null:{v:S.view,s:S.sub,t:S.tab},set:x=>{if(!VIEWS[x.v]||S.ses||S.fc)return;if(S.view===x.v&&S.sub===x.s&&S.tab===x.t)return;S.view=x.v;S.sub=x.s||null;S.tab=x.t||'vocab';render()}};
const hot=window.claude?.hot;hot?.snapshot?.(()=>S);
hot?.ready?hot.ready(start):start(hot?.data??{});
})();
