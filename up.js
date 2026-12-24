// 每门课最上面的一条：回入口、字放大、复制这门课的链接。也记下刚才在哪一门，重新整理时可以回来。
(function(){
'use strict';
const me=document.currentScript,c=me.dataset.c,url='https://weesinn81.github.io/',clean=true;
const note=()=>{try{localStorage.setItem('tsk:last',JSON.stringify({c,h:location.hash.slice(1),t:Date.now()}))}catch(e){}};
note();addEventListener('hashchange',note);addEventListener('scroll',(()=>{let t;return()=>{clearTimeout(t);t=setTimeout(note,800)}})(),{passive:true});
// ---------- 字放大：标准、大、特大，三段轮流，每门课都记得 ----------
// 网址后面带 ?big 的（给长辈的链接），第一次打开就是大字。
const SZ=[1,1.22,1.5],NM=['字放大','字再大','字变回标准'],px=/^(jp|malay|phys)$/.test(c),own=c==='fresh';
let lv=0;try{const v=localStorage.getItem('tsk:fs');lv=v==null?(/[?&]big\b/.test(location.search)?1:0):+v||0}catch(e){}
const base=parseFloat(getComputedStyle(document.body).fontSize)||16;
const size=()=>{const k=SZ[lv],r=document.documentElement;r.dataset.big=lv;
  if(own)return;
  if(px){const m=document.querySelector('main');if(m)m.style.zoom=k===1?'':k}
  else{r.style.fontSize=k===1?'':100*k+'%';document.body.style.fontSize=k===1?'':base*k+'px'}};
if(lv)size();
const s=document.createElement('style');
s.textContent='.up{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:0 12px;background:#e8e2d7;color:#322c26;font:16px/1.4 system-ui,-apple-system,"PingFang SC","Microsoft YaHei",sans-serif;padding:0 max(16px,env(safe-area-inset-right,0px)) 0 max(16px,env(safe-area-inset-left,0px))}.up a,.up button{all:unset;box-sizing:border-box;display:inline-flex;align-items:center;min-height:44px;cursor:pointer;color:inherit;font:inherit}.up a{font-weight:700}.up button{font-size:15px;text-decoration:underline;text-underline-offset:3px}.up span{display:flex;gap:16px}@media(max-width:600px){:root[data-big="1"] header .tl,:root[data-big="2"] header .tl,:root[data-big="1"] header a.q:not(.sos),:root[data-big="2"] header a.q:not(.sos){display:none}}.up a:focus-visible,.up button:focus-visible{outline:3px solid #8a4630;outline-offset:-3px}@media print{.up{display:none}}'+
':root[data-theme=dark] .up{background:#2f2a25;color:#f1e7d8}:root[data-theme=dark] .up :focus-visible{outline-color:#eab08e}@media(prefers-color-scheme:dark){:root:not([data-theme=light]) .up{background:#2f2a25;color:#f1e7d8}}';
document.head.appendChild(s);
const d=document.createElement('div');d.className='up';
const a=document.createElement('a');a.href=clean?'../':'../index.html';a.textContent='‹ 全部课程';d.appendChild(a);
const R=document.createElement('span');d.appendChild(R);
if(!own){
  const f=document.createElement('button');f.type='button';f.textContent=NM[lv];
  f.onclick=()=>{lv=(lv+1)%3;try{localStorage.setItem('tsk:fs',lv)}catch(e){}size();f.textContent=NM[lv]};R.appendChild(f);
}
if(url){
  const b=document.createElement('button');b.type='button';b.textContent='复制链接';b.title='复制这门课的链接';
  b.onclick=async()=>{const u=clean?url+c+'/'+(lv?'?big':''):url+'#c-'+c;let ok=true;try{await navigator.clipboard.writeText(u)}catch(e){ok=false}
    b.textContent=ok?'已复制':u;setTimeout(()=>b.textContent='复制链接',ok?2500:15000)};
  R.appendChild(b);
}
document.body.insertBefore(d,document.body.firstChild);
// 在最上面打开目录时，先把这一条卷走，目录才不会被顶栏盖住
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('header button');if(b&&/目录/.test(b.textContent+(b.getAttribute('aria-label')||''))&&scrollY<d.offsetHeight)scrollTo({top:d.offsetHeight,behavior:'instant'})},true);
// 目录里也放一个，读到一半不用拉回最上面
const n=document.querySelector('#nav');
if(n&&c!=='malay'){const x=document.createElement('a');x.href=clean?'../':'../index.html';x.textContent='‹ 全部课程';n.insertBefore(x,n.firstChild);
  const p=parseFloat(getComputedStyle(n).paddingTop)||0;x.style.cssText='position:sticky;top:'+(-p)+'px;z-index:2;background:inherit;font-weight:700;padding-top:12px;padding-bottom:12px';
  // 手机上目录是固定的抽屉：撑满顶栏以下的高度，第一行才不会被盖住
  const fit=()=>{n.style.alignSelf=getComputedStyle(n).position==='fixed'?'stretch':''};fit();addEventListener('resize',fit);
  document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('header button'))setTimeout(()=>{if(n.scrollTop<90)n.scrollTop=0},60)})}
})();
