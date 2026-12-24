// 入口页：书架、分类清单、搜索、接着上次看。课程清单在 courses.js，章节名称在 toc.json。
{
'use strict';
const $=s=>document.querySelector(s),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const LS={get(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}}};
const CS=COURSES.slice(),by=s=>CS.find(c=>c.s===s);

// ---------- 网址指定了哪一门 ----------
// #c-chem 直接进化学；读到一半重新整理时，网址只剩章节名，就回到刚才那一门。
const goHash=()=>{
  const h=location.hash.slice(1);if(!h)return false;
  if(h.startsWith('c-')&&by(h.slice(2))){location.replace(h.slice(2)+'/index.html');return true}
  const l=LS.get('tsk:last');
  if(l&&l.h===h&&by(l.c)&&!document.getElementById(h)){location.replace(l.c+'/index.html#'+h);return true}
  return false;
};
const leaving=goHash();
if(!leaving)addEventListener('hashchange',goHash);

// ---------- 颜色：浅色书用深字 ----------
const lum=h=>{const v=[1,3,5].map(i=>parseInt(h.substr(i,2),16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);return .2126*v[0]+.7152*v[1]+.0722*v[2]};
const st=c=>{const d=lum(c.col)>.19;return '--c:'+c.col+';--t:'+(d?'#231d17':'#fdf8ee')+';--bd:'+(d?'rgb(50 38 22/.5)':'rgb(240 214 160/.7)')};
const href=c=>c.u||c.s+(window.CLEAN?'/':'/index.html');
const meta=c=>[c.ch?(c.s==='malay'?'':c.ch+' 章'):'',c.x||'',c.q?c.q+' 道自测题':''].filter(Boolean).join('，');

// ---------- 读到哪里 ----------
let cloud={};
const at=c=>{const a=LS.get('mark:'+c.k),b=cloud[c.k];return !a||(b&&(b.ts||0)>(a.ts||0))?b:a};
const read=c=>{const m=at(c);return m&&m.name&&m.p?m:null};
const done=c=>{const b=cloud[c.k];return b&&b.d&&b.d.done?Object.values(b.d.done).filter(Boolean).length:0};

// ---------- 书架 ----------
const H=[104,112,98,118,107,114,101,109];
// 摆在书中间的小东西：插着干枝的花瓶、陶碗和小画框
const THING={
 shuli:[40,104,'<svg viewBox="0 0 44 104"><path d="M22 60Q18 34 9 14M22 60Q23 30 24 6M22 60Q28 36 36 18" stroke="var(--twig)" stroke-width="1.8" fill="none"/><g fill="var(--lf2)"><ellipse cx="9" cy="13" rx="4" ry="8"/><ellipse cx="24" cy="8" rx="4" ry="8"/><ellipse cx="36" cy="17" rx="4" ry="8"/><ellipse cx="14" cy="30" rx="3" ry="6"/><ellipse cx="31" cy="33" rx="3" ry="6"/></g><path d="M16 58h12q-1 8 6 16 6 8 3 20-2 10-9 10H16q-7 0-9-10-3-12 3-20 7-8 6-16z" fill="var(--pot)"/><path d="M25 58h3q-1 8 6 16 6 8 3 20-2 10-9 10h-4q9-16 2-30-3-8-1-16z" fill="var(--pot2)"/></svg>'],
 qian:[56,74,'<svg viewBox="0 0 60 74"><path d="M2 0h56v74H2z" fill="var(--oak1)"/><path d="M7 5h46v64H7z" fill="var(--note)"/><path d="M13 47q9-16 18-8t16-6v22H13z" fill="var(--lf2)"/><circle cx="37" cy="22" r="7" fill="var(--b2)"/></svg>'],
 yixue:[52,46,'<svg viewBox="0 0 56 46"><path d="M4 12h48q-2 26-17 34H21Q6 38 4 12z" fill="var(--b1)"/><path d="M36 12h16q-2 26-17 34h-6q9-14 7-34z" fill="rgb(0 0 0/.16)"/><path d="M2 8h52v5H2z" fill="var(--b1)"/></svg>']};
const POT='<i class="end" aria-hidden="true" style="--h:112px;--w:80px"><svg viewBox="0 0 120 112"><g fill="none" stroke="var(--twig)" stroke-width="2"><path d="M60 70Q40 40 14 44M60 70Q56 34 40 14M60 70Q66 34 84 12M60 70Q82 44 108 50"/></g><g fill="var(--lf1)"><path d="M12 45q10-16 26-3-12 12-26 3zM36 13q16 0 16 20-16-2-16-20zM88 9q2 16-15 24-3-16 15-24zM110 51q-8-16-26-6 10 14 26 6z"/></g><g fill="var(--lf2)"><path d="M34 52q14-10 24 8-16 6-24-8zM58 36q10 10 2 26-12-12-2-26zM86 40q-2 16-20 22 0-18 20-22z"/></g><path d="M38 70h44l-5 36q-1 6-7 6H50q-6 0-7-6z" fill="var(--thr)"/><path d="M66 70h16l-5 36q-1 6-7 6h-8z" fill="var(--thr2)"/></svg></i>';
const drawCase=()=>{$('#case').innerHTML=CS.map((c,i)=>{
  const t=THING[c.c],last=!CS[i+1]||CS[i+1].c!==c.c;
  return '<a href="'+href(c)+'" title="'+esc(c.n)+'" style="'+st(c)+';--h:'+H[(i*3+c.b.length)%8]+'px;--w:'+(33+(i*5)%4*2)+'px"><span>'+esc(c.b)+'</span></a>'+(last&&t?'<i aria-hidden="true" style="--w:'+t[0]+'px;--h:'+t[1]+'px">'+t[2]+'</i>':'')}).join('')+POT};

// ---------- 分类清单 ----------
const row=c=>{const m=read(c),d=done(c);
  return '<a class="bk" href="'+href(c)+'" style="'+st(c)+'"><span class="cv" aria-hidden="true">'+c.z+'</span><span><span class="nm">'+esc(c.n)+'</span><span class="hk">'+esc(c.h)+'</span><span class="mt">'+esc(meta(c))+'</span>'+(m?'<span class="at">上次看到：'+esc(m.name)+'</span>':'')+(d&&c.ch?'<span class="mt">学完 '+d+' 章</span><span class="pg"><i style="width:'+Math.min(100,100*d/c.ch)+'%"></i></span>':'')+'</span></a>'};
const drawCats=()=>{$('#cats').innerHTML=CATS.map(k=>'<section class="cat-s" id="k-'+k.id+'"><div class="wrap"><div><h2>'+esc(k.n)+'</h2><p class="d">'+esc(k.d)+'</p></div><div class="list">'+CS.filter(c=>c.c===k.id).map(row).join('')+'</div></div></section>').join('')};
const drawAgain=()=>{
  const r=CS.map(c=>[c,read(c)]).filter(x=>x[1]).sort((a,b)=>(b[1].ts||0)-(a[1].ts||0))[0],e=$('#again');
  e.hidden=!r;if(r)e.innerHTML='<a href="'+href(r[0])+'">接着看：'+esc(r[0].n)+'<span>'+esc(r[1].name)+'</span></a>';
};
$('#jump').innerHTML=CATS.map(k=>'<a href="#k-'+k.id+'">'+esc(k.n.replace('马来西亚',''))+'</a>').join('')+'<a href="#k-luxian">先读哪一门</a>';
$('#paths').innerHTML=PATHS.map(p=>'<div class="route"><h3>'+esc(p[0])+'</h3><p>'+p[1].map(s=>{const c=by(s);return '<a href="'+href(c)+'" style="'+st(c)+'">'+esc(c.b)+'</a>'}).join('')+'</p></div>').join('');
const draw=()=>{const sum=k=>CS.reduce((a,c)=>a+(c[k]||0),0).toLocaleString('en');$('#n').textContent=CS.filter(c=>!c.tool).length;$('#nc').textContent=sum('ch');$('#nq').textContent=sum('q');drawCase();drawCats();drawAgain()};
if(!leaving)draw();

// ---------- 搜索 ----------
let toc=null,busy=false;const q=$('#q');
const load=()=>{if(toc||busy)return;busy=true;fetch('toc.json').then(r=>r.json()).then(j=>{toc=j;find()}).catch(()=>{toc={};find()})};
const hl=(s,ws)=>{const re=new RegExp(ws.map(w=>w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|'),'gi');let o='',i=0;for(const m of s.matchAll(re)){o+=esc(s.slice(i,m.index))+'<mark>'+esc(m[0])+'</mark>';i=m.index+m[0].length}return o+esc(s.slice(i))};
const find=()=>{
  const t=q.value.trim();try{sessionStorage.setItem('tsk:q',t)}catch(e){}
  $('#all').hidden=!!t;$('#hits').hidden=!t;document.body.classList.toggle('busy',!!t);if(!t)return;
  load();
  const ws=t.split(/\s+/).filter(Boolean),ok=s=>ws.every(w=>s.toLowerCase().includes(w.toLowerCase()));
  const a=CS.filter(c=>ok(c.n+' '+c.h+' '+c.w+' '+CATS.find(k=>k.id===c.c).n)),b=[];
  if(toc)for(const c of CS)for(const [id,n] of toc[c.s]||[])if(ok(n))b.push([c,id,n]);
  $('#hits').innerHTML='<div class="wrap"><h2>“'+esc(t)+'”</h2>'+
    (a.length?'<h3>课程（'+a.length+'）</h3><div class="list">'+a.map(row).join('')+'</div>':'')+
    (b.length?'<h3>章节（'+b.length+'）</h3>'+b.slice(0,60).map(x=>'<a class="ch" href="'+href(x[0])+'#'+encodeURIComponent(x[1])+'" style="'+st(x[0])+'"><em>'+esc(x[0].b)+'</em><b>'+hl(x[2],ws)+'</b></a>').join('')+(b.length>60?'<p class="d">只列出前 60 个，再多打一个字会更准。</p>':''):'')+
    (!a.length&&!b.length?(toc?'<p class="d">没有找到。换一个短一点的词试试，例如“合约”“血糖”“电费”。</p>':'<p class="d">正在找…</p>'):'')+'</div>';
};
q.addEventListener('input',find);q.addEventListener('focus',load);
q.addEventListener('keydown',e=>{if(e.key==='Escape'){q.value='';find()}else if(e.key==='Enter')q.blur()});
$('#jump').addEventListener('click',()=>{q.value='';find()});
try{const s=sessionStorage.getItem('tsk:q');if(s){q.value=s;find()}}catch(e){}

// ---------- 复制链接 ----------
if(HOME_URL){$('#copyrow').hidden=false;const b=$('#copy'),t=b.textContent;b.onclick=async()=>{let ok=true;try{await navigator.clipboard.writeText(HOME_URL)}catch(e){ok=false}b.textContent=ok?'已复制':HOME_URL;setTimeout(()=>b.textContent=t,ok?2500:15000)}}
}
