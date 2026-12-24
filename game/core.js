// 共用：绘图小工具、互动外壳、案例练习、速查表。
(function(){
'use strict';
// ---------- SVG 小工具 ----------
const W=360;
const svg=(h,inner,label)=>'<svg viewBox="0 0 '+W+' '+h+'" role="img" aria-label="'+label+'">'+inner+'</svg>';
const tx=(x,y,s,a,c)=>'<text x="'+(+x).toFixed(1)+'" y="'+(+y).toFixed(1)+'" text-anchor="'+(a||'middle')+'"'+(c?' class="'+c+'"':'')+'>'+s+'</text>';
const ln=(x1,y1,x2,y2,c)=>'<line x1="'+(+x1).toFixed(1)+'" y1="'+(+y1).toFixed(1)+'" x2="'+(+x2).toFixed(1)+'" y2="'+(+y2).toFixed(1)+'" class="'+(c||'fx')+'"/>';
const dot=(x,y,c,r)=>'<circle cx="'+(+x).toFixed(1)+'" cy="'+(+y).toFixed(1)+'" r="'+(r||3.5)+'" class="'+(c||'fa')+'"/>';
const rc=(x,y,w,h,c)=>'<rect x="'+(+x).toFixed(1)+'" y="'+(+y).toFixed(1)+'" width="'+Math.max(+w,0).toFixed(1)+'" height="'+Math.max(+h,0).toFixed(1)+'" rx="2.5" class="'+c+'"/>';
const box=(x,y,w,h,s,c)=>{const l=s.split('|');return rc(x,y,w,h,c||'fbo')+l.map((t,i)=>tx(x+w/2,y+h/2+4+(i-(l.length-1)/2)*14,t,'middle',i===0?'fk':'')).join('')};
const poly=(pts,c)=>'<polygon points="'+pts.map(p=>p[0].toFixed(1)+','+p[1].toFixed(1)).join(' ')+'" class="'+c+'"/>';
const HEAD={fl:'fa',fl2:'fb',fl3:'fc',fx:'fm'};
function arrow(x1,y1,x2,y2,c){c=c||'fx';const a=Math.atan2(y2-y1,x2-x1),h=7,w=.45;
  return ln(x1,y1,x2-Math.cos(a)*5,y2-Math.sin(a)*5,c)+poly([[x2,y2],[x2-h*Math.cos(a-w),y2-h*Math.sin(a-w)],[x2-h*Math.cos(a+w),y2-h*Math.sin(a+w)]],HEAD[c]||'fa')}
const neg=v=>v<0?'−'+Math.abs(v):String(v);
const fx=(v,d)=>neg(+v.toFixed(d==null?1:d));
const p1=v=>(v*100).toFixed(1)+'%';
// 分组柱状图，支持负数。groups:[名称,[值…]]，cls 每个系列一个样式
function gbar(o){const L=16,Rr=350,T=o.top||26,Bt=o.h-(o.leg?40:22),all=o.groups.flatMap(g=>g[1]),mx=Math.max(0,...all),m0=Math.min(0,...all),mn=m0<0?m0-(mx-m0)*.09:0,y=v=>T+(mx-v)/(mx-mn)*(Bt-T),gw=(Rr-L)/o.groups.length;let s='';
  o.groups.forEach((g,i)=>{const n=g[1].length,bw=Math.min((gw-14)/n,o.bw||34),x0=L+gw*i+(gw-bw*n)/2;g[1].forEach((v,j)=>{const x=x0+j*bw;s+=rc(x+1.5,Math.min(y(v),y(0)),bw-3,Math.abs(y(v)-y(0)),o.cls[j%o.cls.length])+tx(x+bw/2,v>=0?y(v)-4:y(v)+12,(o.f||neg)(v),'middle','fk')});s+=tx(L+gw*(i+.5),o.h-(o.leg?24:6),g[0])});
  s+=ln(L,y(0),Rr,y(0));if(o.leg){let x=L+4;o.leg.forEach((t,j)=>{s+=rc(x,o.h-13,9,9,o.cls[j])+tx(x+13,o.h-5,t,'start');x+=24+t.length*11.5})}
  return svg(o.h,(o.t?tx(L,14,o.t,'start','fk'):'')+s,o.label)}
const nf=v=>{const a=Math.abs(v);return a>=1e4?+(v/1e4).toFixed(1)+' 万':String(+v.toFixed(a<10?2:0))};
const step=v=>{const r=Math.pow(10,Math.floor(Math.log10(v))),q=v/r;return(q<1.5?1:q<3.5?2:q<7.5?5:10)*r};
let uid=0;
function plot(o){const L=o.L||38,Rr=352,T=8,Bt=o.h-(o.xt?32:18),X=x=>L+(x-o.x0)/(o.x1-o.x0)*(Rr-L),Yy=y=>Bt-(y-o.y0)/(o.y1-o.y0)*(Bt-T),id='ec'+(++uid);
  let s='<defs><clipPath id="'+id+'"><rect x="'+L+'" y="'+T+'" width="'+(Rr-L)+'" height="'+(Bt-T)+'"/></clipPath></defs>';const sx=step((o.x1-o.x0)/6),sy=step((o.y1-o.y0)/4);
  for(let k=Math.ceil(o.x0/sx-1e-9);k*sx<=o.x1+1e-9;k++)s+=tx(X(k*sx)>Rr-8?356:X(k*sx),Bt+13,(o.xf||nf)(k*sx||0),X(k*sx)>Rr-8?'end':'middle');
  for(let k=Math.ceil(o.y0/sy-1e-9);k*sy<=o.y1+1e-9;k++){const v=k*sy||0;s+=ln(L,Yy(v),Rr,Yy(v),'fgd')+tx(L-4,Yy(v)+4,(o.yf||nf)(v),'end')}
  s+=ln(L,Yy(Math.max(o.y0,0)),Rr,Yy(Math.max(o.y0,0)))+ln(L,T,L,Bt);if(o.xt)s+=tx((L+Rr)/2,o.h-3,o.xt);s+='<g clip-path="url(#'+id+')">'+(o.pre?o.pre(X,Yy,Bt):'');
  (o.fs||[]).forEach(p=>{let d='',pen=false,last=0;const n=o.n||300;for(let i=0;i<=n;i++){const x=o.x0+(o.x1-o.x0)*i/n,y=p[0](x);if(!isFinite(y)){pen=false;continue}const py=Math.max(-2000,Math.min(3000,Yy(y)));if(pen&&Math.abs(py-last)>(Bt-T)*1.4)pen=false;d+=(pen?'L':'M')+X(x).toFixed(1)+' '+py.toFixed(1);pen=true;last=py}s+='<path d="'+d+'" class="'+(p[1]||'fl')+'"/>'});
  return svg(o.h,s+(o.post?o.post(X,Yy,Bt):'')+'</g>',o.label||'图')}


const nm=(v,d)=>Number(v).toLocaleString('en-US',{maximumFractionDigits:d==null?0:d});
const rm=(v,d)=>'RM'+nm(v,d==null?2:d);
const kv=a=>'<dl class="kv">'+a.map(x=>'<div><dt>'+x[0]+'</dt><dd>'+x[1]+'</dd></div>').join('')+'</dl>';
const say=s=>'<p class="say">'+s+'</p>',err=s=>'<p class="err">'+s+'</p>';
const LAB=window.LAB={};window.FIG={};window.CASES={};
// 竖排步骤图：[[标题, 说明, 样式]…]
function steps(items,o){o=o||{};const h=o.h||44,g=o.g||18,x=o.x||20,w=W-2*x;let s='',y=6;items.forEach((t,i)=>{s+=rc(x,y,w,h,t[2]||'fbo')+tx(x+12,y+(t[1]?18:h/2+4),t[0],'start','fk')+(t[1]?tx(x+12,y+34,t[1],'start'):'');if(i<items.length-1)s+=arrow(W/2,y+h+2,W/2,y+h+g-1);y+=h+g});return svg(y-g+8,s,o.label||'步骤图')}
// 横条：[[名称, 数值, 右侧文字, 样式]…]
function hbar(items,o){const L=o.L||96,R=o.R||300,mx=o.max||Math.max(...items.map(i=>i[1])),rh=o.rh||26;let s=o.t?tx(8,14,o.t,'start','fk'):'',y=o.t?24:8;items.forEach(i=>{const w=(R-L)*i[1]/mx;s+=tx(L-6,y+rh/2+2,i[0],'end','fk')+rc(L,y+3,w,rh-9,i[3]||'fpl')+tx(L+w+5,y+rh/2+2,i[2],'start');y+=rh});return svg(y+6,s,o.label||'横条图')}
// 两列对照：标题 + 若干行
function twocol(a,b,rows,label){const h=30+rows.length*30;let s=rc(6,4,170,24,'fbx')+tx(91,20,a,'middle','fk')+rc(184,4,170,24,'fbh')+tx(269,20,b,'middle','fk');rows.forEach((r,i)=>{const y=52+i*30;s+=tx(91,y,r[0])+tx(269,y,r[1])+ln(6,y+10,354,y+10,'fgd')});s+=ln(180,4,180,h+2,'fgd');return svg(h+8,s,label)}

// 曲线、坐标轴、斜体字
const path=(d,c)=>'<path d="'+d+'" class="'+(c||'cv')+'"/>';
const ax=(x,y,w,h)=>ln(x,y,x+w,y,'fx')+ln(x,y,x,y-h,'fx');
const it=(x,y,s,a,c,z)=>'<text x="'+(+x).toFixed(1)+'" y="'+(+y).toFixed(1)+'" text-anchor="'+(a||'middle')+'" class="'+(c||'fk')+' ma"'+(z?' style="font-size:'+z+'px"':'')+'>'+s+'</text>';
const cu=(f,a,b,ox,oy,sx,sy,c,n)=>{n=n||80;let d='';for(let i=0;i<=n;i++){const x=a+(b-a)*i/n;d+=(i?'L':'M')+(ox+x*sx).toFixed(1)+' '+(oy-f(x)*sy).toFixed(1)}return path(d,c)};
const ar=(f,a,b,ox,oy,sx,sy,c,n)=>{n=n||60;let d='M'+(ox+a*sx).toFixed(1)+' '+oy;for(let i=0;i<=n;i++){const x=a+(b-a)*i/n;d+='L'+(ox+x*sx).toFixed(1)+' '+(oy-f(x)*sy).toFixed(1)}return path(d+'L'+(ox+b*sx).toFixed(1)+' '+oy+'Z',c||'fsa')};
// 方块和箭头图。n:{id:[中心x,中心y,宽,高,'标题|说明','样式']}，e:[[从,到,'字','样式',字偏移x,字偏移y]…]
function net(h,n,e,label){let s='';const edge=(A,B)=>{const dx=B[0]-A[0],dy=B[1]-A[1],w=A[2]/2+3,q=A[3]/2+3,k=Math.min(dx?w/Math.abs(dx):1e9,dy?q/Math.abs(dy):1e9);return[A[0]+dx*k,A[1]+dy*k]};
  (e||[]).forEach(x=>{const A=n[x[0]],B=n[x[1]],p=edge(A,B),q=edge(B,A);s+=arrow(p[0],p[1],q[0],q[1],x[3]||'fx');if(x[2])s+=tx((p[0]+q[0])/2+(x[4]||0),(p[1]+q[1])/2+4+(x[5]||0),x[2],'middle',x[3]==='fl'?'ftp':x[3]==='fl2'?'fto':'')});
  for(const k in n){const v=n[k];s+=box(v[0]-v[2]/2,v[1]-v[3]/2,v[2],v[3],v[4],v[5])}return svg(h,s,label||'关系图')}
// 时间线：[[年份, 文字]…]
function tline(l,label){let s=ln(80,8,80,l.length*26+2,'fl');l.forEach((q,i)=>{const y=18+i*26;s+=dot(80,y,q[2]?'fb':'fa',4)+tx(70,y+4,q[0],'end','fk')+tx(94,y+4,q[1],'start')});return svg(l.length*26+10,s,label||'时间线')}
// 人点图：总数 n，前 k 个用样式 a
function people(n,parts,o){o=o||{};const cols=o.cols||25,z=o.z||13.6,x0=(W-cols*z)/2;let s='',i=0;parts.forEach(p=>{for(let j=0;j<p[0];j++,i++)s+=dot(x0+(i%cols+.5)*z,8+Math.floor(i/cols)*z+z/2,p[1],z*.36)});for(;i<n;i++)s+=dot(x0+(i%cols+.5)*z,8+Math.floor(i/cols)*z+z/2,'fgl',z*.36);return svg(16+Math.ceil(n/cols)*z+(o.pad||0),s+(o.more||''),o.label||'人数图')}
function shell(el,ctl,draw,over){const st={};ctl.forEach(c=>st[c.k]=over&&over[c.k]!=null?over[c.k]:c.v);
  el.innerHTML='<div class="ctl">'+ctl.map(c=>c.opt?'<div class="seg" role="group" aria-label="'+c.l+'">'+c.opt.map(o=>'<button type="button" data-k="'+c.k+'" data-v="'+o[0]+'">'+o[1]+'</button>').join('')+'</div>':c.n?'<label class="nl">'+c.l+'<input type="number" step="any" data-k="'+c.k+'" value="'+st[c.k]+'"></label>':'<label class="rl" data-for="'+c.k+'"><span>'+c.l+'</span><output></output><input type="range" min="'+c.min+'" max="'+c.max+'" step="'+c.st+'" data-k="'+c.k+'" value="'+st[c.k]+'"></label>').join('')+'</div><div class="lv" aria-live="polite"></div>';
  const lv=el.querySelector('.lv'),go=()=>{ctl.forEach(c=>{if(c.opt)el.querySelectorAll('button[data-k="'+c.k+'"]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===String(st[c.k])));else if(!c.n){const w=el.querySelector('[data-for="'+c.k+'"]');w.querySelector('output').textContent=(c.f||nm)(st[c.k]);w.hidden=!!(c.hide&&c.hide(st))}});try{lv.innerHTML=TEX(draw(st))}catch(e){lv.innerHTML=err('这组数字算不出结果，换一组试试。')}};
  el.addEventListener('input',e=>{const k=e.target.dataset.k;if(k){st[k]=e.target.value===''?NaN:+e.target.value;go()}});
  el.addEventListener('click',e=>{const b=e.target.closest('button[data-k]');if(b){st[b.dataset.k]=b.dataset.v;go()}});go()}

// ---------- 案例练习：一步一步判断 ----------
LAB.case=(el,o)=>{const c=window.CASES[o.k];if(!c){el.hidden=true;return}
  const st=[];
  const draw=()=>{let h='<div class="cs"><div class="cst">'+(c.t)+'</div><p class="csf">'+c.s+'</p>';
    for(let i=0;i<=Math.min(st.length,c.q.length-1);i++){const q=c.q[i],sel=st[i];h+='<div class="csq"><p class="qt">'+(c.q.length>1?'<span class="n">'+(i+1)+'/'+c.q.length+'</span>':'')+q.q+'</p><div class="opts">'+q.o.map((x,j)=>'<button type="button" data-i="'+i+'" data-j="'+j+'"'+(sel==null?'':' disabled')+' class="'+(sel==null?'':x[1]?'ok':j===sel?'no':'')+'">'+x[0]+'</button>').join('')+'</div>'+(sel==null?'':'<div class="exp"><b>'+(q.o[sel][1]?'对。':'不太对。')+'</b>'+(q.o[sel][2]||q.e||'')+(q.o[sel][2]&&!q.o[sel][1]&&q.e?' '+q.e:'')+'</div>')+'</div>';if(sel==null)break}
    if(st.length>=c.q.length)h+='<div class="say">'+c.end+'</div><p><button type="button" class="btn ghost" data-re="1">再做一次</button></p>';
    el.innerHTML=TEX(h+'</div>')};
  el.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.re){st.length=0;draw();return}if(b.dataset.i!=null&&+b.dataset.i===st.length){st.push(+b.dataset.j);draw()}});draw()};
// ---------- 逐项追问，走到结论 ----------
// 数据：{start, n:{id:{q, o:[[文字, 下一个 id]], r:结论 html}}}
LAB.walk=(el,o)=>{const T=window.WALKS[o.k];let path=[T.start];
  const draw=()=>{let h='';path.forEach((id,i)=>{const n=T.n[id],nx=path[i+1];if(n.r){h+='<div class="say">'+n.r+'</div>';return}h+='<div class="csq"><p class="qt">'+n.q+'</p>'+(n.h&&!nx?'<p class="hint">'+n.h+'</p>':'')+'<div class="seg">'+n.o.map(x=>'<button type="button" data-l="'+i+'" data-to="'+x[1]+'" aria-pressed="'+(nx===x[1]&&T.n[id].sel===x[0])+'">'+x[0]+'</button>').join('')+'</div></div>'});
    if(path.length>1)h+='<p><button type="button" class="btn ghost" data-re="1">从头开始</button></p>';el.innerHTML=TEX(h)};
  el.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.re){path=[T.start];draw();return}const i=+b.dataset.l;path=path.slice(0,i+1);T.n[path[i]].sel=b.textContent;path.push(b.dataset.to);draw()});draw()};
window.WALKS={};
// ---------- 速查表 ----------
LAB.lookup=(el,o)=>{const T=window.TABLE;el.innerHTML='<input type="search" placeholder="'+(o.ph||'输入关键字，例如：偷、恐吓、420')+'" aria-label="查找"><div class="lk"></div>';const out=el.querySelector('.lk'),inp=el.querySelector('input');
  const go=()=>{const k=inp.value.trim().toLowerCase(),l=T.rows.filter(r=>!k||r.join(' ').toLowerCase().includes(k));out.innerHTML=l.length?'<table><tr>'+T.head.map(x=>'<th>'+x+'</th>').join('')+'</tr>'+l.map(r=>'<tr>'+r.map((x,i)=>'<td'+(i===0?' class="sec"':'')+'>'+x+'</td>').join('')+'</tr>').join('')+'</table>':err('没有找到。换一个词，或者清空看全部。')};inp.addEventListener('input',go);go()};
LAB.mount=root=>root.querySelectorAll('[data-lab]').forEach(el=>{if(el.dataset.on)return;el.dataset.on=1;const f=LAB[el.dataset.lab];if(f){let o={};try{o=JSON.parse(el.dataset.opt||'{}')}catch(e){}f(el,o)}});
// ---------- 分类快练：看一句，选一类 ----------
// PICKS[k]={q:问题, o:[选项], n:[[题目, 正确选项序号, 解析]…]}
window.PICKS={};
LAB.pick=(el,o)=>{const D=window.PICKS[o.k];let od=[],i=0,sel=null,ok=0,all=0;const mix=()=>{od=D.n.map((_,k)=>k);for(let j=od.length-1;j>0;j--){const k=Math.floor(Math.random()*(j+1));[od[j],od[k]]=[od[k],od[j]]}i=0};mix();
  const draw=()=>{const it=D.n[od[i]];el.innerHTML=TEX('<p class="qt" style="font-weight:400;color:var(--muted);font-size:.92rem">'+D.q+'</p><p class="pk">'+it[0]+'</p><div class="opts'+(D.o.length>4?' oc':'')+'">'+D.o.map((x,j)=>'<button type="button" data-j="'+j+'"'+(sel==null?'':' disabled')+' class="'+(sel==null?'':j===it[1]?'ok':j===sel?'no':'')+'">'+x+'</button>').join('')+'</div>'+(sel==null?'':'<div class="exp"><b>'+(sel===it[1]?'对。':'不是这个。')+'</b>'+it[2]+'</div>')+'<p><button type="button" class="btn'+(sel==null?' ghost':'')+'" data-nx="1">'+(sel==null?'跳过':'下一题')+'</button></p><p class="hint">共 '+D.n.length+' 题，次序每次不同。'+(all?'已答 '+all+'，答对 '+ok+'。':'')+'</p>')};
  el.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.nx){sel=null;if(++i>=od.length)mix();draw();return}if(b.dataset.j!=null&&sel==null){sel=+b.dataset.j;all++;if(sel===D.n[od[i]][1])ok++;draw()}});draw()};
// ---------- 清单：打勾后给结论 ----------
// LISTS[k]={items:[[文字, 说明]…], end:n=>html}
window.LISTS={};
LAB.list=(el,o)=>{const D=window.LISTS[o.k];el.innerHTML='<div class="ckl">'+D.items.map((x,i)=>'<label><input type="checkbox" data-i="'+i+'"><span>'+x[0]+(x[1]?'<small>'+x[1]+'</small>':'')+'</span></label>').join('')+'</div><div class="say"></div>';const go=()=>{const on=[...el.querySelectorAll('input')].map(x=>x.checked);el.querySelector('.say').innerHTML=D.end(on.filter(Boolean).length,on)};el.addEventListener('input',go);go()};
window.LX={W,svg,tx,ln,dot,rc,box,poly,arrow,gbar,plot,nm,rm,kv,say,err,shell,steps,hbar,twocol,path,ax,it,cu,ar,net,tline,people};
})();
// ---------- 正文用的小模板 ----------
window.T={
  one:s=>'<div class="one"><b>一句话</b>'+s+'</div>',
  ex:(s,t)=>'<div class="ex"><b>'+(t||'举个例子')+'</b>'+s+'</div>',
  warn:s=>'<div class="warn"><b>常见误区</b>'+s+'</div>',
  three:(...a)=>'<div class="three"><b>记住三件事</b><ol>'+a.map(x=>'<li>'+x+'</li>').join('')+'</ol></div>',
  now:(s,src)=>'<div class="now"><b>截至 2026 年 12 月</b>'+s+(src?' <span>资料：'+src.map(x=>'<a href="'+x[1]+'" target="_blank" rel="noopener">'+x[0]+'</a>').join('、')+'</span>':'')+'</div>',
  fig:(k,c)=>'<div class="fig" data-fig="'+k+'"></div>'+(c?'<p class="cap">'+c+'</p>':''),
  law:(n,t,d,p,act)=>'<div class="law"><i aria-label="'+n+'">'+n.replace(/^第\s*|\s*条$/g,'').replace(/ 至 /g,'–').split('、').join('<br>')+(act?'<small>'+act+'</small>':'')+'</i><div><b>'+t+'</b>'+d+(p?'<em>'+p+'</em>':'')+'</div></div>',
  deep:(t,s)=>'<details class="deep"><summary>想再深一点：'+t+'</summary>'+s+'</details>',
  lab:(k,o)=>"<div class=\"tool\" data-lab=\""+k+"\""+(o?" data-opt='"+JSON.stringify(o)+"'":'')+"></div>",
  tb:(h,r,c)=>'<div class="tw"><table><tr>'+h.map((x,i)=>'<th'+(c&&c[i]?' class="r"':'')+'>'+x+'</th>').join('')+'</tr>'+r.map(l=>'<tr>'+l.map((x,i)=>'<td'+(c&&c[i]?' class="r"':'')+'>'+x+'</td>').join('')+'</tr>').join('')+'</table></div>'
};
T.go=s=>'<div class="go"><b>今天就试</b>'+s+'</div>';
T.fail=s=>'<div class="fail"><b>这个模型什么时候失灵</b>'+s+'</div>';
T.def=(t,s)=>'<div class="def"><b>'+t+'</b>'+s+'</div>';
// 跟着算：[题目, [[算式, 说明]…]]，一步一步翻开
T.wk=(q,a)=>'<div class="wk"><b>跟着算</b><p>'+q+'</p><ol>'+a.map(x=>'<li hidden>'+(x[0]?'<div>'+x[0]+'</div>':'')+'<span>'+x[1]+'</span></li>').join('')+'</ol><button type="button" class="btn ghost" data-wk="'+a.length+'">先自己想，再看第 1 步</button></div>';
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-wk]');if(!b)return;const l=[...b.parentNode.querySelectorAll('li')],h=l.filter(x=>x.hidden);if(!h.length){l.forEach(x=>x.hidden=true);b.textContent='先自己想，再看第 1 步';return}h[0].hidden=false;b.textContent=h.length>1?'看第 '+(l.length-h.length+2)+' 步':'收起来，再算一次'});
T.two=(t,a)=>'<div class="two"><b>'+t+'</b>'+a.map(x=>'<div><i>'+x[0]+'</i>'+x[1]+'</div>').join('')+'</div>';
T.rec=(t,r)=>'<div class="rec"><b>'+t+'</b><dl>'+r.map(x=>'<div><dt>'+x[0]+'</dt><dd>'+x[1]+'</dd></div>').join('')+'</dl></div>';
window.CH=[];window.QUIZ=[];window.GLOSS=[];
