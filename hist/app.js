// 目录、路由、续读、学习进度、自测题、术语表。
// 正文里 <m>…</m> 内用 _{} 和 ^{} 写上下标。
(function(){
'use strict';
const CH=window.CH||[],QZ=window.QUIZ||[],GL=window.GLOSS||[];
const $=(s,r)=>(r||document).querySelector(s),$$=(s,r)=>[...(r||document).querySelectorAll(s)];
const store={
  get(k,d){try{const v=localStorage.getItem('lishi.'+k);return v==null?d:JSON.parse(v)}catch(e){return d}},
  set(k,v){try{localStorage.setItem('lishi.'+k,JSON.stringify(v))}catch(e){}}
};
let done=store.get('done',{}),ans=store.get('ans',{}),pos=store.get('pos',{});
const ids=CH.map(c=>c.id),STATIC=['home','tools','quiz','glossary'];
const fmt=h=>h.replace(/<m>([\s\S]*?)<\/m>/g,(_,t)=>'<span class="m">'+t.replace(/_\{([^}]*)\}/g,'<sub>$1</sub>').replace(/\^\{([^}]*)\}/g,'<sup>$1</sup>')+'</span>');
const PARTS={
  '一 怎样读历史':'历史是什么，怎样判断史料，年份和地图怎样看。',
  '二 从石器到帝国':'走出非洲、农业、最早的城市、商周、诸子、秦汉与罗马、三大宗教。',
  '三 相连的世界（500–1500）':'唐宋、伊斯兰世界、中世纪欧洲、蒙古、非洲美洲、季风王国、马六甲。',
  '四 海洋把世界连起来（1400–1800）':'明清、大航海与奴隶贸易、科学革命、三场革命、工业革命。',
  '五 帝国与冲击（1800–1914）':'殖民主义、英国人在马来亚、下南洋、清朝倒下、明治日本。',
  '六 两次大战（1914–1945）':'一战、大萧条与法西斯、民国与抗战、二战、三年八个月。',
  '七 重新划分的世界（1945 至今）':'冷战、亚非独立、马来西亚成立、当代中国、五一三之后。',
  '八 我们身处的历史':'全球化与新的战争、两百年长线、怎样好好争论历史。'
};
const PATHS=[
  ['想了解马来西亚从哪里来',['monsoon','melaka','malaya','nanyang','jpmalaya','merdeka','may13']],
  ['想看懂中国',['shang','empires','tang','mingqing','opium','minguo','prc']],
  ['想看懂今天的国际新闻',['ww1','coldwar','decol','global']],
  ['想知道自己的家族故事',['source','nanyang','jpmalaya']],
  ['只有半小时',['why','source','longrun']],
  ['想系统学一遍',null]
];
const num=id=>ids.indexOf(id)+1;

// ---------- 目录 ----------
let part='',nh='';
CH.forEach((c,i)=>{
  if(c.part!==part){part=c.part;nh+='<div class="grp">'+part+'</div>'}
  nh+='<a href="#'+c.id+'" data-v="'+c.id+'"><span class="n">'+(i+1)+'</span>'+c.title+'<i class="ck" aria-hidden="true"></i></a>';
});
$('#navch').innerHTML=nh;
const closeNav=()=>{document.body.classList.remove('nav-open');$('#menuBtn').setAttribute('aria-expanded','false')};
$('#menuBtn').addEventListener('click',()=>{const o=document.body.classList.toggle('nav-open');$('#menuBtn').setAttribute('aria-expanded',o)});
$('#shade').addEventListener('click',closeNav);

function marks(){
  $$('#nav a[data-v]').forEach(a=>a.classList.toggle('done',!!done[a.dataset.v]));
}

// ---------- 首页 ----------
$('#nq').textContent=QZ.length;$('#ng').textContent=GL.length;
$('#paths').innerHTML=PATHS.map(p=>'<div><b>'+p[0]+'</b>：'+(p[1]?'先读 '+p[1].map(id=>'<a href="#'+id+'">第 '+num(id)+' 章</a>').join('、')+'。':'按目录顺序读，每章大约十五分钟。前一章的概念后一章会用到。')+'</div>').join('');
function renderHome(){
  const n=ids.filter(id=>done[id]).length;
  $('#progtxt').textContent=n?'学习进度：已学完 '+n+' / '+CH.length+' 章':'学习进度：读完一章后点“标记为已学”，这里会显示进度。';
  $('#bar i').style.width=(100*n/CH.length)+'%';
  const lc=store.get('lastch',''),r=$('#resume');
  if(ids.includes(lc)){r.hidden=false;r.innerHTML='<span>上次读到：第 '+num(lc)+' 章　'+CH[num(lc)-1].title+'</span><a class="btn" href="#'+lc+'" data-resume="1">继续阅读</a>'}else r.hidden=true;
  let h='',p='';
  CH.forEach((c,i)=>{
    if(c.part!==p){if(p)h+='</ol></section>';p=c.part;h+='<section><h3>'+p.replace(' ','　')+'</h3><p>'+(PARTS[p]||'')+'</p><ol start="'+(i+1)+'">'}
    h+='<li'+(done[c.id]?' class="done"':'')+'><a href="#'+c.id+'">'+c.title+'</a></li>';
  });
  $('#route').innerHTML=h+'</ol></section>';
}

// ---------- 自测题 ----------
function order(i){let s=((i+1)*2654435761)>>>0;const a=[0,1,2,3];for(let j=3;j>0;j--){s=(Math.imul(s,1664525)+1013904223)>>>0;const k=s%(j+1);[a[j],a[k]]=[a[k],a[j]]}return a}
function qHTML(i){
  const q=QZ[i],sel=ans[i];
  return '<div class="q" data-q="'+i+'"><p class="qt">'+fmt(q.q)+'</p><div class="opts">'+
    order(i).map(o=>'<button type="button" data-o="'+o+'" class="'+(sel==null?'':(o===0?'ok':(o===sel?'no':'')))+'"'+(sel==null?'':' disabled')+'>'+fmt(q.o[o])+'</button>').join('')+
    '</div><div class="exp"'+(sel==null?' hidden':'')+'><b>'+(sel===0?'答对了。':'这题选错了。')+'</b>'+fmt(q.e)+'</div></div>';
}
function score(){
  const k=Object.keys(ans),r=k.filter(i=>ans[i]===0).length;
  $('#score').textContent='已答 '+k.length+' / '+QZ.length+'，答对 '+r;
}
function renderQuiz(){
  let h='';
  CH.forEach((c,i)=>{h+='<h3>第 '+(i+1)+' 章　'+c.title+'</h3>'+QZ.map((q,k)=>q.c===c.id?qHTML(k):'').join('')});
  $('#quizall').innerHTML=h;score();
}
document.addEventListener('click',e=>{
  const b=e.target.closest('.opts button');
  if(b&&b.closest('.q')){const box=b.closest('.q'),i=+box.dataset.q;if(ans[i]!=null)return;ans[i]=+b.dataset.o;store.set('ans',ans);box.outerHTML=qHTML(i);score();return}
  if(e.target.closest('[data-resume]'))wantResume=true;
});
$('#resetq').addEventListener('click',()=>{ans={};store.set('ans',ans);renderQuiz()});

// ---------- 章节 ----------
function renderCh(id,savedY){
  const i=ids.indexOf(id),c=CH[i];
  const qs=QZ.map((q,k)=>q.c===id?k:-1).filter(k=>k>=0);
  $('#view-ch').innerHTML='<div class="kicker">第 '+(i+1)+' 章 · '+c.part.replace(' ','　')+'</div><h1>'+c.title+'</h1><p class="lead">'+c.lead+'</p>'+
    (savedY>400?'<p><button type="button" class="btn ghost" id="jump">回到上次读到的位置</button></p>':'')+
    '<div class="prose">'+fmt(c.html)+'</div>'+
    '<h2 class="qh">本章自测</h2>'+qs.map(qHTML).join('')+
    '<div class="endbar"><button type="button" id="doneBtn" class="btn"></button></div>'+
    '<div class="pn">'+(i>0?'<a href="#'+ids[i-1]+'">← '+CH[i-1].title+'</a>':'<span></span>')+(i<CH.length-1?'<a href="#'+ids[i+1]+'">'+CH[i+1].title+' →</a>':'<a href="#home">回到首页 →</a>')+'</div>';
  $$('#view-ch .fig').forEach(el=>{const f=window.FIG&&window.FIG[el.dataset.fig];if(f){try{el.innerHTML=f()}catch(err){el.hidden=true}}});
  if(window.LAB)LAB.mount($('#view-ch'));
  const btn=$('#doneBtn'),set=()=>{btn.textContent=done[id]?'✓ 已学完（点击取消）':'标记为已学';btn.classList.toggle('ghost',!!done[id])};
  set();
  btn.addEventListener('click',()=>{if(done[id])delete done[id];else done[id]=1;store.set('done',done);set();marks()});
  const j=$('#jump');if(j)j.addEventListener('click',()=>{window.scrollTo(0,savedY);j.parentNode.remove()});
}

// ---------- 路由与续读 ----------
let first=true,cur='',wantResume=false,prev='';
function route(){
  let h=decodeURIComponent(location.hash.slice(1));
  const last=store.get('last','home');
  let resume=wantResume||(first&&(!h||h===last));
  if(!h)h=first?last:'home';
  if(!ids.includes(h)&&!STATIC.includes(h))h='home';
  // 从实验室页回到刚才那一章时，直接回到原来的位置
  if((prev==='tools')&&h===store.get('lastch',''))resume=true;
  first=false;wantResume=false;prev=h;
  const y=pos[h]||0,isCh=ids.includes(h);
  cur='';
  if(isCh)renderCh(h,resume?0:y);
  $$('.view').forEach(v=>v.hidden=v.id!==(isCh?'view-ch':'view-'+h));
  $$('#nav a').forEach(a=>a.classList.toggle('on',a.dataset.v===h));
  closeNav();marks();
  if(h==='home'){renderHome();if(window.LAB)LAB.mount($('#view-home'))}
  if(h==='quiz')renderQuiz();
  if(h==='tools'&&window.LAB)LAB.mount($('#view-tools'));
  store.set('last',h);if(isCh)store.set('lastch',h);
  requestAnimationFrame(()=>{window.scrollTo(0,resume?y:0);setTimeout(()=>{cur=h},400)});
}
let timer;
addEventListener('scroll',()=>{clearTimeout(timer);timer=setTimeout(()=>{if(cur){pos[cur]=Math.round(window.scrollY);store.set('pos',pos)}},250)},{passive:true});
addEventListener('hashchange',route);

// ---------- 术语表 ----------
function renderGloss(){
  const k=$('#gq').value.trim().toLowerCase();
  const l=GL.filter(g=>!k||(g[0]+g[1]+g[2]).toLowerCase().includes(k));
  $('#glist').innerHTML=l.length?l.map(g=>'<div class="gl"><b>'+g[0]+'</b><i>'+g[1]+'</i><p>'+g[2]+'</p></div>').join(''):'<p class="err">没有找到。换一个词试试，或者清空搜索框看全部。</p>';
}
$('#gq').addEventListener('input',renderGloss);
renderGloss();
route();
// 学习进度和答题纪录也交给 mark.js 存进帐号
window.MARK_DATA={get:()=>({done,ans}),set:x=>{
  done=x.done||{};ans=x.ans||{};store.set('done',done);store.set('ans',ans);marks();
  const h=store.get('last','home');if(h==='home')renderHome();else if(h==='quiz')renderQuiz();else if(ids.includes(h))renderCh(h,0);
}};
})();
