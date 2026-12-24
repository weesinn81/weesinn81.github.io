// 记住看到哪里：读到的章节和那一段，存在这台机器，也存进读者自己的帐号；
// 下次打开（换手机、换电脑也一样）自动回到那里，并在旁边标出“上次看到这里”。
(function(){
'use strict';
const me=document.currentScript,KEY='mark:'+((me&&me.dataset.k)||location.pathname);
const PAGE=!!me&&me.dataset.mode==='page';           // 整个网站只有一页、不换页的
const SKIP=/^(|home|start|glossary|tools|search|help|sources|contents|contents-top|full)$/;
const LINE=76;                                        // 屏幕顶端往下多少算“正在读”
const GAP=34;                                         // 回来时多露出一点上文
const hash=()=>{try{return decodeURIComponent(location.hash.slice(1))}catch(e){return ''}};
const asked=hash();                                   // 打开时网址有没有指定章节
let best=null,data='',dts=0;
try{best=JSON.parse(localStorage.getItem(KEY))}catch(e){}
try{dts=+localStorage.getItem(KEY+':d')||0}catch(e){}
let touched=false,busy=false,run=0,doc=null,ready=false,dirty=false,writing=false,t1,t2,t3;

// ---------- 找到正在读的那一段 ----------
const SEL='h1,h2,h3,h4,p,li,dt,dd,tr,figure,pre,blockquote,summary,.fig,.q,.word,.row';
const root=()=>document.querySelector('main')||document.body;
const blocks=()=>[...root().querySelectorAll(SEL)].filter(e=>e.offsetParent&&!e.closest('nav,.mk'));
const txt=e=>e.textContent.replace(/\s+/g,' ').trim().slice(0,40);
function where(){
  const b=blocks();
  for(let i=0;i<b.length;i++){
    const r=b[i].getBoundingClientRect();
    if(r.bottom>LINE+2&&r.height>0)return{i,n:b.length,t:txt(b[i]),f:r.top<LINE?Math.round(1000*(LINE-r.top)/r.height)/1000:0,g:r.top>LINE?Math.round(Math.min(r.top-LINE,260)):0};
  }
  return null;
}
function find(p){
  const b=blocks();if(!b.length)return null;
  if(b[p.i]&&txt(b[p.i])===p.t)return b[p.i];
  let hit=null,d=1e9;
  b.forEach((e,i)=>{if(p.t&&txt(e)===p.t&&Math.abs(i-p.i)<d){hit=e;d=Math.abs(i-p.i)}});
  return hit||b[Math.min(b.length-1,Math.round(p.i*b.length/(p.n||b.length)))];
}
function title(){
  const seen=e=>e.offsetParent;
  const hs=[...root().querySelectorAll('h1,h2')].filter(seen),k=[...root().querySelectorAll('.kicker')].find(seen);
  const h=PAGE?hs.filter(e=>e.getBoundingClientRect().top<=LINE+140).pop()||hs[0]:hs[0];
  const n=k&&/第\s*\d+\s*[章课]/.exec(k.textContent);
  return((n?n[0]+'　':'')+(h?h.textContent.trim():document.title)).slice(0,40);
}

// ---------- 记下来 ----------
function save(){
  if(!touched||busy)return;
  const h=hash(),v=window.MARK_VIEW?window.MARK_VIEW.get():null;
  if(PAGE||!SKIP.test(h)||(v&&v.s)){
    const p=where();
    if(p){
      const m={h,p,v,name:title()};
      if(!best||JSON.stringify([best.h,best.p,best.v])!==JSON.stringify([m.h,m.p,m.v])){m.ts=Date.now();best=m;try{localStorage.setItem(KEY,JSON.stringify(m))}catch(e){}dirty=true}
    }
  }
  if(window.MARK_DATA){
    const s=JSON.stringify(window.MARK_DATA.get());
    if(s!==data){data=s;dts=Date.now();try{localStorage.setItem(KEY+':d',dts)}catch(e){}dirty=true}
  }
  if(dirty){clearTimeout(t2);t2=setTimeout(push,2000)}
}
function push(){
  if(!doc||!ready||!dirty||writing)return;
  dirty=false;writing=true;
  const o={ts:0,dts,...(best||{})};if(window.MARK_DATA&&data)o.d=JSON.parse(data);
  doc.set(JSON.parse(JSON.stringify(o))).catch(()=>{}).then(()=>{writing=false;if(dirty){clearTimeout(t2);t2=setTimeout(push,2000)}});
}
const soon=ms=>{clearTimeout(t1);t1=setTimeout(save,ms)};
addEventListener('scroll',()=>soon(350),{passive:true});
addEventListener('hashchange',()=>soon(900));
document.addEventListener('click',()=>soon(600));
const leave=()=>{save();clearTimeout(t2);push()};
document.addEventListener('visibilitychange',()=>{if(document.hidden)leave()});
addEventListener('pagehide',leave);
for(const x of['pointerdown','touchstart','wheel','keydown'])addEventListener(x,e=>{if(e.isTrusted&&!(e.target.closest&&e.target.closest('.mk'))){touched=true;if(busy){run++;busy=false}}},{capture:true,passive:true});

// ---------- 回到那里 ----------
function go(m){
  const id=++run;busy=true;
  if(!PAGE&&m.h!==hash())location.hash=m.h;
  if(m.v&&window.MARK_VIEW)window.MARK_VIEW.set(m.v);
  [60,320,700,1300].forEach((t,k)=>setTimeout(()=>{
    if(id!==run)return;
    const e=find(m.p);if(!e)return;
    const r=e.getBoundingClientRect(),y=r.top+scrollY+m.p.f*r.height-LINE-GAP-m.p.g;
    if(Math.abs(y-scrollY)>3)window.scrollTo({top:Math.max(0,y),behavior:'instant'});
    if(k===3)busy=false;
    if(k&&y>60)flag(Math.max(0,r.top+scrollY-y>0?r.top+scrollY:y+LINE+GAP));
  },t));
  if(m.p.i>1||m.h)tell('接着上次看：'+m.name,[[PAGE?'回到最上面':'从头看这一章',()=>{run++;busy=false;touched=true;window.scrollTo({top:0,behavior:'instant'});unflag()}],PAGE?null:['回目录',()=>{run++;busy=false;touched=true;unflag();location.hash='home'}]]);
}
function css(){
  if(document.getElementById('mk-css'))return;
  const s=document.createElement('style');s.id='mk-css';
  s.textContent='.mk{font:15px/1.45 system-ui,-apple-system,"PingFang SC","Microsoft YaHei",sans-serif}'+
  '.mk-t{position:fixed;left:12px;right:12px;bottom:calc(14px + env(safe-area-inset-bottom,0px));max-width:520px;margin:auto;z-index:2147483000;background:#1b2026;color:#fff;border:1px solid #58616c;border-radius:10px;padding:10px 8px 8px 14px;display:flex;flex-wrap:wrap;align-items:center;gap:4px 8px}'+
  '.mk-t span{flex:1 1 60%;min-width:0;overflow-wrap:anywhere}.mk-t .x{order:1;flex:none}.mk-t .r{order:2;flex-basis:100%;display:flex;flex-wrap:wrap;gap:8px;padding-right:6px}'+
  '.mk-t button{font:inherit;min-height:44px;padding:6px 14px;border-radius:8px;border:1px solid #8b95a1;background:transparent;color:#fff;cursor:pointer}.mk-t .x{border:0;padding:6px 12px;font-size:20px;line-height:1}.mk-t button:focus-visible{outline:3px solid #ffd24a;outline-offset:2px}'+
  '.mk-f{position:absolute;left:0;right:0;height:0;border-top:2px dashed #d08700;z-index:50;pointer-events:none;transition:opacity 1.2s}.mk-f b{position:absolute;right:8px;bottom:2px;background:#d08700;color:#1b1200;font-size:13px;font-weight:600;border-radius:4px;padding:1px 8px}'+
  '@media(prefers-reduced-motion:reduce){.mk-f{transition:none}}@media print{.mk{display:none!important}}';
  document.head.appendChild(s);
}
let flagEl=null,toast=null;
function unflag(){if(flagEl){flagEl.remove();flagEl=null}}
function flag(y){
  css();
  if(!flagEl){flagEl=document.createElement('div');flagEl.className='mk mk-f';flagEl.setAttribute('aria-hidden','true');const b=document.createElement('b');b.textContent='上次看到这里';flagEl.appendChild(b);document.body.appendChild(flagEl)}
  const o=flagEl.offsetParent&&flagEl.offsetParent!==document.body?0:(getComputedStyle(document.body).position!=='static'?document.body.getBoundingClientRect().top+scrollY:0);
  flagEl.style.top=(y-4-o)+'px';flagEl.style.opacity=1;
  clearTimeout(t3);t3=setTimeout(()=>{if(flagEl)flagEl.style.opacity=0;setTimeout(unflag,1300)},9000);
}
function tell(text,acts){
  css();if(toast)toast.remove();
  const d=toast=document.createElement('div');d.className='mk mk-t';d.setAttribute('role','status');
  const s=document.createElement('span');s.textContent=text;d.appendChild(s);
  const shut=()=>{d.remove();if(toast===d)toast=null};
  const x=document.createElement('button');x.type='button';x.className='x';x.textContent='×';x.setAttribute('aria-label','关闭');x.onclick=shut;d.appendChild(x);
  const r=document.createElement('div');r.className='r';
  acts.filter(Boolean).forEach(a=>{const b=document.createElement('button');b.type='button';b.textContent=a[0];b.onclick=()=>{shut();a[1]()};r.appendChild(b)});
  d.appendChild(r);document.body.appendChild(d);
  setTimeout(shut,9000);
}
const free=m=>SKIP.test(asked)||asked===m.h||PAGE;     // 网址没有指定别的章节
function use(m){
  if(free(m)&&!touched)go(m);
  else if(m.h!==hash())tell('上次看到：'+m.name,[['去那里',()=>go(m)]]);
}

// ---------- 帐号里的那一份 ----------
async function cloud(){
  for(let i=0;i<40&&!(window.claude&&window.claude.use);i++)await new Promise(r=>setTimeout(r,250));
  if(!(window.claude&&window.claude.use))return;
  const db=await window.claude.use('db'),user=await window.claude.use('user');
  if(!db||!user)return;
  const id=await user.id();if(!id)return;
  doc=db.doc('data/users/'+id+'/'+((me&&me.dataset.k)||'mark'));
  const s=await doc.get(),m=s.exists?JSON.parse(JSON.stringify(s.data())):null;
  ready=true;
  if(m&&m.d&&window.MARK_DATA&&(m.dts||0)>dts){
    window.MARK_DATA.set(m.d);data=JSON.stringify(window.MARK_DATA.get());dts=m.dts;
    try{localStorage.setItem(KEY+':d',dts)}catch(e){}
  }
  if(m&&m.p&&m.ts>((best&&best.ts)||0)){
    const was=best;best={h:m.h,p:m.p,v:m.v||null,name:m.name,ts:m.ts};
    if(!touched||!was){try{localStorage.setItem(KEY,JSON.stringify(best))}catch(e){}}
    use(best);
  }else if((best&&best.ts>((m&&m.ts)||0))||dts>((m&&m.dts)||0)){dirty=true;push()}   // 这台机器比较新，补存上去
}
function start(){
  if(window.MARK_DATA){data=JSON.stringify(window.MARK_DATA.get());if(!dts&&data.length>22){dts=1}}
  if(best&&best.p)use(best);
  cloud().catch(()=>{});
}
if(document.readyState==='complete')setTimeout(start,30);else addEventListener('load',()=>setTimeout(start,30));
})();
