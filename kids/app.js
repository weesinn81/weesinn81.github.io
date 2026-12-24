// 入口页：排站点、画路、开车、筛科目、显示星星
(()=>{'use strict';
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
const map=$('#map'),road=$('#road'),car=$('#car'),stops=all('.stop'),groups=all('.group');
const get=k=>{try{return localStorage.getItem(k)}catch(e){return null}},set=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
const J=k=>{try{return JSON.parse(get(k))||{}}catch(e){return{}}};
const sum=o=>Object.values(o||{}).reduce((a,b)=>a+(typeof b==='object'?sum(b):+b||0),0);
// 每个网站自己记的星星，这里只读不写
const STAR={hero500:()=>+J('hanzi500.v1').stars||0,hanzi:()=>parseInt(get('hzxxt-stars'))||0,write:()=>sum(J('ybyh-stars')),math:()=>parseInt(get('kousuan:stars'))||0,malay:()=>sum(J('bm-stars'))};
let sub='all',path,len=0,at={},pos=0,busy=false;
const wide=()=>innerWidth>=900;

function layout(){
  const w=wide(),vis=stops.filter(s=>!s.hidden);let i=0;
  if(w){
    // 电脑版：一排三个，来回走。上一排停在哪一边，下一排就从那一边开始，牌子也挂在那一边
    let row=1,side=1;const put=l=>{for(let r=0;r<l.length;r+=3){const c=l.slice(r,r+3),cols=c.length===3?[1,2,3]:c.length===2?[1,3]:[2],dir=side===1?1:-1;if(dir<0)cols.reverse();
      c.forEach((s,k)=>{s.style.gridArea=row+'/'+cols[k];s._i=k||c.length===1?dir:0;s._o=k<c.length-1?dir:0});side=cols[cols.length-1];row++}};
    if(sub==='all')groups.forEach(g=>{g.style.gridArea=row+++'/'+side;put(vis.filter(s=>s.dataset.g===g.dataset.g))});else put(vis);
  }else{groups.forEach(g=>g.style.gridArea='');vis.forEach(s=>{s.style.gridArea='';s._i=s._o=0;s.classList.toggle('r',i++%2===1)})}
  draw(vis)
}
function draw(vis){
  const m=map.getBoundingClientRect(),W=m.width,H=m.height,P=[{x:W/2,y:14,i:0,o:0}];
  const c=(e,i,o)=>{const r=e.getBoundingClientRect();return{x:r.left-m.left+r.width/2,y:r.top-m.top+r.height/2,i,o}};
  [...map.querySelectorAll('.group,.stop')].filter(e=>!e.hidden&&e.offsetParent!==null).forEach(e=>P.push(e.classList.contains('group')?c(e,0,0):Object.assign(c(e.querySelector('.pic'),e._i,e._o),{id:e.dataset.s})));
  let d=`M${P[0].x} ${P[0].y}`;const w=wide();
  for(let k=1;k<P.length;k++){const a=P[k-1],b=P[k],dx=Math.abs(b.x-a.x),dy=Math.abs(b.y-a.y);
    const hx=Math.max(dx*.5,40),vy=Math.max(dy*.5,30);
    const a1=a.o?[a.x+a.o*hx,a.y]:[a.x,a.y+vy],b1=b.i?[b.x-b.i*hx,b.y]:[b.x,b.y-vy];
    d+=`C${a1} ${b1} ${b.x} ${b.y}`}
  road.setAttribute('width',W);road.setAttribute('height',H);road.setAttribute('viewBox',`0 0 ${W} ${H}`);
  const col=['#ff6b9d','#ffb347','#ffe066','#7be3b0','#7cc4ff','#b794f6'];
  road.innerHTML=`<path class="bed" d="${d}"/>`+col.map((k,i)=>`<path class="curb" d="${d}" style="stroke:${k};stroke-dashoffset:${-16*i}"/>`).join('')+`<path class="tar" d="${d}"/><path class="mid" d="${d}"/>`;
  path=road.querySelector('.tar');len=path.getTotalLength();
  // 找出每一站在路上的位置
  at={};let from=0;P.slice(1).forEach(p=>{let best=1e9,bl=from;for(let l=from;l<=len;l+=6){const q=path.getPointAtLength(l),t=Math.hypot(q.x-p.x,q.y-p.y);if(t<best){best=t;bl=l}else if(best<8&&t>40)break}from=bl;if(p.id)at[p.id]=bl});
  const last=get('kids-last');place(last&&at[last]!=null?Math.max(30,at[last]-(w?128:100)):46)
}
function place(l){pos=l;const a=path.getPointAtLength(l),b=path.getPointAtLength(Math.min(len,l+2)),r=Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI+90;car.style.transform=`translate(${a.x}px,${a.y}px) rotate(${r}deg)`}

stops.forEach(s=>s.addEventListener('click',e=>{
  if(e.metaKey||e.ctrlKey||e.shiftKey||e.button)return;
  set('kids-last',s.dataset.s);
  if(matchMedia('(prefers-reduced-motion:reduce)').matches||!path)return;
  e.preventDefault();if(busy)return;busy=true;
  const to=at[s.dataset.s]-(wide()?95:78),st=Math.abs(to-pos)>420?to-420:pos,t0=performance.now(),D=Math.min(620,220+Math.abs(to-st));
  const go=()=>{location.href=s.href};
  const f=t=>{const k=Math.min(1,(t-t0)/D),q=k<.5?2*k*k:1-2*(1-k)*(1-k);place(Math.max(0,st+(to-st)*q));k<1?requestAnimationFrame(f):go()};
  requestAnimationFrame(f);setTimeout(()=>{if(busy)go()},D+500)
}));
all('#chips button').forEach(b=>b.addEventListener('click',()=>{
  sub=b.dataset.k;all('#chips button').forEach(x=>x.setAttribute('aria-pressed',x===b));
  stops.forEach(s=>s.hidden=sub!=='all'&&s.dataset.k!==sub);groups.forEach(g=>g.hidden=sub!=='all');layout()
}));
function fresh(){busy=false;
  stops.forEach(s=>{const n=STAR[s.dataset.s]?STAR[s.dataset.s]():0,e=s.querySelector('.got');e.hidden=!n;e.textContent='★ '+n});
  const l=stops.find(s=>s.dataset.s===get('kids-last')),b=$('#last');b.hidden=!l;if(l){b.href=l.getAttribute('href');b.textContent='接着玩：'+l.dataset.n}
  layout()}
$('#copy').addEventListener('click',async e=>{const u=location.href.split(/[?#]/)[0],b=e.currentTarget;let ok=true;try{await navigator.clipboard.writeText(u)}catch(x){ok=false}
  if(!ok){const t=document.createElement('textarea');t.value=u;document.body.append(t);t.select();try{ok=document.execCommand('copy')}catch(x){}t.remove()}
  b.textContent=ok?'复制好了':u;setTimeout(()=>b.textContent='复制这个乐园的链接',2400)});
addEventListener('pageshow',fresh);
let rt;new ResizeObserver(()=>{clearTimeout(rt);rt=setTimeout(layout,80)}).observe(map);
fresh()
})();
