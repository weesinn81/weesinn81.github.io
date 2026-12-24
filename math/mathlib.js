// 表达式解析、画图、正文示意图（FIG）和计算工具。图一律按 360 宽的坐标画，手机上字不会太小。
(function(){
'use strict';
const M=window.M={};

// ---------- 表达式解析：支持 + - * / ^、括号、省略乘号（2x）、sin cos tan exp ln log sqrt abs、pi、e ----------
const FN={asin:Math.asin,acos:Math.acos,atan:Math.atan,sqrt:Math.sqrt,sin:Math.sin,cos:Math.cos,tan:Math.tan,exp:Math.exp,abs:Math.abs,log:Math.log10,ln:Math.log};
const FNK=Object.keys(FN);
M.compile=function(src){
  const s=String(src).replace(/\s+/g,'').replace(/（/g,'(').replace(/）/g,')').replace(/[×·]/g,'*').replace(/÷/g,'/').replace(/−/g,'-').replace(/π/g,'pi').replace(/\*\*/g,'^').toLowerCase();
  let i=0;
  if(!s)throw new Error('empty');
  function expr(){let a=term();while(s[i]==='+'||s[i]==='-'){const op=s[i++],b=term(),l=a;a=op==='+'?x=>l(x)+b(x):x=>l(x)-b(x)}return a}
  function term(){let a=unary();for(;;){
    if(s[i]==='*'||s[i]==='/'){const op=s[i++],b=unary(),l=a;a=op==='*'?x=>l(x)*b(x):x=>l(x)/b(x)}
    else if(i<s.length&&/[a-z0-9.(]/.test(s[i])){const b=power(),l=a;a=x=>l(x)*b(x)}
    else return a}}
  function unary(){if(s[i]==='-'){i++;const a=unary();return x=>-a(x)}if(s[i]==='+'){i++;return unary()}return power()}
  function power(){const a=atom();if(s[i]==='^'){i++;const b=unary();return x=>Math.pow(a(x),b(x))}return a}
  function atom(){
    if(s[i]==='('){i++;const a=expr();if(s[i]!==')')throw new Error('paren');i++;return a}
    let m=/^(\d+\.?\d*|\.\d+)/.exec(s.slice(i));
    if(m){i+=m[0].length;const v=+m[0];return()=>v}
    const r=s.slice(i);
    for(const k of FNK)if(r.startsWith(k)){i+=k.length;if(s[i]!=='(')throw new Error('fn');const a=atom(),g=FN[k];return x=>g(a(x))}
    if(r.startsWith('pi')){i+=2;return()=>Math.PI}
    if(r[0]==='x'){i++;return x=>x}
    if(r[0]==='e'){i++;return()=>Math.E}
    throw new Error('token');
  }
  const f=expr();if(i<s.length)throw new Error('trailing');return f;
};

// ---------- SVG 小工具 ----------
const W=360;
const svg=(h,inner,label)=>'<svg viewBox="0 0 '+W+' '+h+'" role="img" aria-label="'+label+'">'+inner+'</svg>';
const tx=(x,y,s,a,c)=>'<text x="'+(+x).toFixed(1)+'" y="'+(+y).toFixed(1)+'" text-anchor="'+(a||'middle')+'"'+(c?' class="'+c+'"':'')+'>'+s+'</text>';
const ln=(x1,y1,x2,y2,c)=>'<line x1="'+(+x1).toFixed(1)+'" y1="'+(+y1).toFixed(1)+'" x2="'+(+x2).toFixed(1)+'" y2="'+(+y2).toFixed(1)+'" class="'+(c||'fx')+'"/>';
const dot=(x,y,c,r)=>'<circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="'+(r||3.5)+'" class="'+(c||'fa')+'"/>';
const poly=(pts,c)=>'<polygon points="'+pts.map(p=>p[0].toFixed(1)+','+p[1].toFixed(1)).join(' ')+'" class="'+c+'"/>';
const HEAD={fl:'fa',fl2:'fb',fl3:'fc',fx:'fm'};
function arrow(x1,y1,x2,y2,c){c=c||'fl';const a=Math.atan2(y2-y1,x2-x1),h=8,w=.42;
  return ln(x1,y1,x2-Math.cos(a)*5,y2-Math.sin(a)*5,c)+poly([[x2,y2],[x2-h*Math.cos(a-w),y2-h*Math.sin(a-w)],[x2-h*Math.cos(a+w),y2-h*Math.sin(a+w)]],HEAD[c]||'fa')}
const nf=v=>{if(Math.abs(v)<1e-9)return'0';const a=Math.abs(v);return String(+(a>=1e5||a<1e-3?v.toExponential(1):v.toPrecision(4)))};
const f=(v,d)=>isFinite(v)?String(+v.toFixed(d==null?4:d)):'—';
const step=v=>{const r=Math.pow(10,Math.floor(Math.log10(v))),q=v/r;return(q<1.5?1:q<3.5?2:q<7.5?5:10)*r};
let uid=0;
function plot(o){
  const L=32,R=352,T=8,B=o.h-18,X=x=>L+(x-o.x0)/(o.x1-o.x0)*(R-L),Y=y=>B-(y-o.y0)/(o.y1-o.y0)*(B-T),id='clip'+(++uid);
  let s='<defs><clipPath id="'+id+'"><rect x="'+L+'" y="'+T+'" width="'+(R-L)+'" height="'+(B-T)+'"/></clipPath></defs>';
  const sx=step((o.x1-o.x0)/6),sy=step((o.y1-o.y0)/5);
  for(let k=Math.ceil(o.x0/sx-1e-9);k*sx<=o.x1+1e-9;k++){const v=k*sx;s+=ln(X(v),T,X(v),B,k===0?'fx':'fgd')+tx(X(v),B+13,nf(v))}
  for(let k=Math.ceil(o.y0/sy-1e-9);k*sy<=o.y1+1e-9;k++){const v=k*sy;s+=ln(L,Y(v),R,Y(v),k===0?'fx':'fgd')+tx(L-4,Y(v)+4,nf(v),'end')}
  s+='<g clip-path="url(#'+id+')">'+(o.pre?o.pre(X,Y):'');
  (o.fs||[]).forEach(p=>{let d='',pen=false,last=0;for(let i=0;i<=320;i++){const x=o.x0+(o.x1-o.x0)*i/320,y=p[0](x);
      if(!isFinite(y)){pen=false;continue}const py=Math.max(-3000,Math.min(3000,Y(y)));if(pen&&Math.abs(py-last)>(B-T)*1.5)pen=false;
      d+=(pen?'L':'M')+X(x).toFixed(1)+' '+py.toFixed(1);pen=true;last=py}
    s+='<path d="'+d+'" class="'+(p[1]||'fl')+'"/>'});
  s+=(o.post?o.post(X,Y):'')+'</g>'+(o.out?o.out(X,Y):'');
  return svg(o.h,s,o.label||'函数图像');
}
function autoY(fn,x0,x1){const v=[];for(let i=0;i<=240;i++){const y=fn(x0+(x1-x0)*i/240);if(isFinite(y))v.push(y)}
  if(!v.length)return[-1,1];v.sort((a,b)=>a-b);let lo=v[Math.floor(v.length*.03)],hi=v[Math.ceil(v.length*.97)-1];
  if(hi-lo<1e-9){lo-=1;hi+=1}const p=(hi-lo)*.1;return[lo-p,hi+p]}
const deriv=(fn,x)=>{const h=1e-5*Math.max(1,Math.abs(x));return(fn(x+h)-fn(x-h))/(2*h)};
function simpson(fn,a,b){const n=2000,h=(b-a)/n;let s=fn(a)+fn(b);for(let i=1;i<n;i++)s+=fn(a+i*h)*(i%2?4:2);return s*h/3}

// ---------- 正文示意图 ----------
const FIG=window.FIG={};
FIG.numsets=()=>{let s='';[['复数：2 + 3i，i','fbo'],['实数：√2，π，e','fbo'],['有理数：1/2，−0.75，0.333…','fbo'],['整数：−3，0，−1','fbo'],['自然数：1，2，3，…','fbx']].forEach((r,k)=>{
    s+='<rect x="'+(8+k*14)+'" y="'+(6+k*26)+'" width="'+(344-k*28)+'" height="'+(158-k*26-(k?6*k:0))+'" rx="6" class="'+r[1]+'"/>'+tx(18+k*14,23+k*26,r[0],'start','fk')});
  return svg(170,s,'数的家族：自然数、整数、有理数、实数、复数一层套一层')};
FIG.parabola=()=>plot({x0:-1,x1:5,y0:-2,y1:6,h:200,fs:[[x=>x*x-4*x+3]],label:'抛物线 y = x² − 4x + 3',
  post:(X,Y)=>dot(X(1),Y(0),'fb')+dot(X(3),Y(0),'fb')+dot(X(2),Y(-1),'fc')+tx(X(1)-6,Y(0)-8,'根 x = 1','end','fto')+tx(X(3)+6,Y(0)-8,'根 x = 3','start','fto')+tx(X(2),Y(-1)+16,'顶点 (2, −1)','middle','ftr')+ln(X(2),Y(-2),X(2),Y(6),'fld')+tx(X(2)+5,Y(5.2),'对称轴','start')});
FIG.explog=()=>plot({x0:-3,x1:5,y0:-2,y1:3.07,h:230,fs:[[x=>x,'fld'],[Math.exp,'fl'],[x=>x>0?Math.log(x):NaN,'fl2']],label:'指数函数和对数函数关于直线 y = x 对称',
  post:(X,Y)=>tx(X(0.75),Y(2.75),'y = eˣ','end','ftp')+tx(X(4.2),Y(1.05),'y = ln x','middle','fto')+tx(X(2.75),Y(2.45),'y = x','start')});
FIG.unitcircle=()=>{const cx=88,cy=92,r=66,a=40*Math.PI/180,px=cx+r*Math.cos(a),py=cy-r*Math.sin(a);
  let s=ln(10,cy,170,cy)+ln(cx,10,cx,174)+'<circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" class="fx"/>'+ln(cx,cy,px,py,'fl')+ln(cx,cy,px,cy,'fl2')+ln(px,cy,px,py,'fl3')+dot(px,py,'fa')+
    tx(cx+26,cy-7,'θ')+tx((cx+px)/2,cy+14,'cos θ','middle','fto')+tx(px+5,(cy+py)/2+4,'sin θ','start','ftr')+tx(cx+r/2-14,cy-r/2+2,'1','end','ftp');
  const X=t=>190+t/(2*Math.PI)*160,Y=v=>92-v*50;let d='';for(let i=0;i<=80;i++){const t=i/80*2*Math.PI;d+=(i?'L':'M')+X(t).toFixed(1)+' '+Y(Math.sin(t)).toFixed(1)}
  s+=ln(190,92,352,92)+ln(190,36,190,148)+'<path d="'+d+'" class="fl3"/>'+ln(X(a),92,X(a),Y(Math.sin(a)),'fl3')+tx(X(Math.PI),106,'π')+tx(X(2*Math.PI)-4,106,'2π')+tx(186,46,'1','end')+tx(186,146,'−1','end')+tx(270,170,'θ 转一圈，sin θ 画出一个波');
  return svg(180,s,'单位圆上的正弦和余弦，以及正弦波')};
FIG.secant=()=>plot({x0:0,x1:3,y0:-1,y1:8,h:210,fs:[[x=>x*x],[x=>1+3.5*(x-1),'fld'],[x=>1+2.5*(x-1),'fld'],[x=>2*x-1,'fl2']],label:'割线逐渐变成切线',
  post:(X,Y)=>dot(X(1),Y(1),'fb')+dot(X(2.5),Y(6.25),'fm',3)+dot(X(1.5),Y(2.25),'fm',3)+tx(X(2.42),Y(6.4),'割线','end')+tx(X(2.7),Y(3.6),'切线：斜率 2','middle','fto')+tx(X(0.9),Y(1.5),'(1, 1)','end','fk')});
FIG.riemann=()=>plot({x0:0,x1:3.3,y0:0,y1:7,h:200,label:'用六个矩形逼近直线下方的面积',
  pre:(X,Y)=>{let s='';for(let i=0;i<6;i++){const a=i*.5;s+='<rect x="'+X(a).toFixed(1)+'" y="'+Y(2*a).toFixed(1)+'" width="'+(X(.5)-X(0)-1).toFixed(1)+'" height="'+(Y(0)-Y(2*a)).toFixed(1)+'" class="fsa"/>'}return s},
  fs:[[x=>x<=3?2*x:NaN]],post:(X,Y)=>ln(X(3),Y(0),X(3),Y(6),'fld')+tx(X(1.2),Y(5.6),'速度 v = 2t','middle','ftp')+tx(X(2.25),Y(.5),'矩形面积之和 = 7.5','middle','fto')});
FIG.taylor=()=>plot({x0:-7,x1:7,y0:-2.2,y1:2.2,h:200,fs:[[x=>x,'fld'],[x=>x-x*x*x/6,'fl2'],[x=>x-x*x*x/6+Math.pow(x,5)/120,'fl3'],[Math.sin,'fl']],label:'正弦函数和它的一、三、五次泰勒多项式',
  post:(X,Y)=>tx(X(1.75),Y(1.9),'1 次','end')+tx(X(-3.9),Y(1.75),'3 次','middle','fto')+tx(X(4.9),Y(1.75),'5 次','middle','ftr')+tx(X(-5.2),Y(-1.5),'sin x','middle','ftp')});
FIG.contour=()=>{const X=x=>180+x*52,Y=y=>88-y*52;let s='';[.4,1.3,2.8,5,8].forEach(c=>{s+='<ellipse cx="180" cy="88" rx="'+(Math.sqrt(c)*52).toFixed(1)+'" ry="'+(Math.sqrt(c/3)*52).toFixed(1)+'" class="fgd"/>'});
  let x=-2.7,y=1.05;for(let i=0;i<9;i++){const nx=x-.13*2*x,ny=y-.13*6*y;s+=(i?ln(X(x),Y(y),X(nx),Y(ny),'fl2'):arrow(X(x),Y(y),X(nx),Y(ny),'fl2'))+dot(X(x),Y(y),'fb',2.5);x=nx;y=ny}
  return svg(178,'<g>'+s+'</g>'+dot(180,88,'fc',4)+tx(180,106,'最低点','middle','ftr')+tx(60,22,'起点','middle','fto')+tx(180,172,'灰线是等高线；每一步都垂直于等高线往下走'),'等高线图上的梯度下降路径')};
FIG.logistic=()=>plot({x0:0,x1:12,y0:0,y1:12,h:200,fs:[[()=>10,'fld'],[t=>.5*Math.exp(.8*t),'fl3'],[t=>10/(1+19*Math.exp(-.8*t)),'fl']],label:'指数增长与有上限的 S 形增长',
  post:(X,Y)=>tx(X(3.1),Y(9),'指数增长','end','ftr')+tx(X(8.5),Y(8.4),'S 形增长','middle','ftp')+tx(X(11.8),Y(10.5),'环境容量','end')});
FIG.vecadd=()=>{const X=x=>40+x*62,Y=y=>170-y*46;return svg(188,ln(20,170,340,170)+ln(40,10,40,182)+ln(X(3),Y(1),X(4),Y(3),'fld')+ln(X(1),Y(2),X(4),Y(3),'fld')+
  arrow(X(0),Y(0),X(3),Y(1),'fl')+arrow(X(0),Y(0),X(1),Y(2),'fl2')+arrow(X(0),Y(0),X(4),Y(3),'fl3')+
  tx(X(2.1),Y(.3),'a = (3, 1)','middle','ftp')+tx(X(.3),Y(1.75),'b = (1, 2)','end','fto')+tx(X(2.2),Y(2.35),'a + b = (4, 3)','end','ftr'),'两个向量相加的平行四边形法则')};
FIG.transform=()=>{const k=38,T=(ox,pts)=>pts.map(p=>[ox+p[0]*k,140-p[1]*k]);
  const sq=[[0,0],[1,0],[1,1],[0,1]],pg=[[0,0],[2,0],[3,1],[1,1]];
  return svg(180,ln(20,140,120,140)+ln(40,40,40,155)+poly(T(40,sq),'fbx')+arrow(40,140,40+k,140,'fl2')+arrow(40,140,40,140-k,'fl3')+tx(60,155,'(1, 0)','middle','fto')+tx(36,96,'(0, 1)','end','ftr')+
    arrow(108,90,150,90,'fx')+tx(129,82,'乘以矩阵')+
    ln(170,140,345,140)+ln(190,40,190,155)+poly(T(190,pg),'fbx')+arrow(190,140,190+2*k,140,'fl2')+arrow(190,140,190+k,140-k,'fl3')+tx(190+2*k,155,'(2, 0)','middle','fto')+tx(190+k-4,96,'(1, 1)','middle','ftr')+tx(180,174,'面积从 1 变成 2，正好是行列式的值'),'单位正方形经过矩阵变换成为平行四边形')};
FIG.cplane=()=>{const X=x=>180+x*38,Y=y=>95-y*34;return svg(190,ln(60,95,300,95)+ln(180,10,180,180)+tx(304,99,'实轴','start')+tx(180,9,'虚轴')+
  '<path d="M'+X(.9)+' '+Y(.45)+'A38 34 0 0 0 '+X(-.45)+' '+Y(.9)+'" class="fld"/>'+
  arrow(180,95,X(2),Y(1),'fl')+arrow(180,95,X(-1),Y(2),'fl2')+arrow(180,95,X(-2),Y(-1),'fl3')+tx(X(2)+4,Y(1)-4,'z = 2 + i','start','ftp')+tx(X(-1)-4,Y(2)-4,'i·z = −1 + 2i','end','fto')+tx(X(-2)-2,Y(-1)+14,'i·i·z = −2 − i','middle','ftr')+tx(X(.4),Y(1.15),'转 90°','start'),'复平面上乘以 i 等于逆时针旋转九十度')};
FIG.bridges=()=>{const P={A:[180,22],B:[180,150],C:[110,86],D:[270,86]},q=(a,b,dx,dy)=>'<path d="M'+P[a][0]+' '+P[a][1]+'Q'+((P[a][0]+P[b][0])/2+dx)+' '+((P[a][1]+P[b][1])/2+dy)+' '+P[b][0]+' '+P[b][1]+'" class="fl"/>';
  let s=q('A','C',-22,-12)+q('A','C',14,10)+q('B','C',-22,12)+q('B','C',14,-10)+q('A','D',0,0)+q('B','D',0,0)+q('C','D',0,0);
  [['A','北岸：3 座桥',0,-8],['B','南岸：3 座桥',0,22],['C','小岛：5 座桥',-12,4],['D','东岛：3 座桥',12,4]].forEach(r=>{const p=P[r[0]];s+=dot(p[0],p[1],'fb',7)+tx(p[0]+r[2],p[1]+r[3],r[1],r[2]<0?'end':r[2]>0?'start':'middle','fk')});
  return svg(180,s,'哥尼斯堡七桥问题画成的图：四个点，七条边')};
FIG.gd=()=>plot({x0:-1,x1:7,y0:-1,y1:11,h:200,fs:[[x=>(x-3)*(x-3)]],label:'在抛物线上做梯度下降',
  post:(X,Y)=>{let s='',x=0;for(let i=0;i<10;i++){const n=x-.1*2*(x-3);s+=ln(X(x),Y((x-3)**2),X(n),Y((n-3)**2),'fl2')+dot(X(x),Y((x-3)**2),'fb',3);x=n}return s+dot(X(3),Y(0),'fc',4)+tx(X(3),Y(-.55),'最低点 x = 3','middle','ftr')+tx(X(.2),Y(9.6),'起点 x = 0','start','fto')}});
FIG.lp=()=>plot({x0:0,x1:45,y0:0,y1:30,h:210,label:'线性规划的可行区域和最优顶点',
  pre:(X,Y)=>poly([[X(0),Y(0)],[X(25),Y(0)],[X(20),Y(10)],[X(0),Y(20)]],'fs'),
  fs:[[x=>(40-x)/2],[x=>50-2*x,'fl2'],[x=>(1000-30*x)/40,'fld']],
  post:(X,Y)=>dot(X(20),Y(10),'fc',4.5)+tx(X(21),Y(11.5),'最优点 (20, 10)','start','ftr')+tx(X(8),Y(5),'可行区域','middle','ftp')+tx(X(36),Y(4.5),'工时','middle','ftp')+tx(X(17),Y(22),'原料','start','fto')+tx(X(31),Y(2.8),'')});

// ---------- 计算工具 ----------
const el=id=>document.getElementById(id),num=id=>parseFloat(el(id).value);
const out=(id,h)=>{el(id).innerHTML=h};
const kv=rows=>'<dl class="kv">'+rows.map(r=>'<div><dt>'+r[0]+'</dt><dd>'+r[1]+'</dd></div>').join('')+'</dl>';
const err=s=>'<p class="err">'+s+'</p>';
const BADF='这个式子读不懂。乘方用 ^，函数要带括号，例如 x^2 - 3x + 1、sin(2x)、e^(-x)、sqrt(x)、ln(x)。';
function getf(id,o){try{return M.compile(el(id).value)}catch(e){out(o,err(BADF));return null}}

function t1(){const fn=getf('t1-f','t1-out');if(!fn)return;const a=num('t1-a'),b=num('t1-b');if(!(b>a))return out('t1-out',err('右端要大于左端。'));
  const r=autoY(fn,a,b);out('t1-out',plot({x0:a,x1:b,y0:r[0],y1:r[1],h:230,fs:[[fn]]}))}
function t2(){const fn=getf('t2-f','t2-out');if(!fn)return;const x0=num('t2-x');if(isNaN(x0))return out('t2-out',err('请填写一个 x 的值。'));
  const y0=fn(x0),k=deriv(fn,x0);if(!isFinite(y0)||!isFinite(k))return out('t2-out',err('函数在这一点没有定义，换一个 x 试试。'));
  const a=x0-3,b=x0+3,r=autoY(fn,a,b),lo=Math.min(r[0],y0-1),hi=Math.max(r[1],y0+1);
  out('t2-out',kv([['函数值 f(x₀)',f(y0)],['导数 f′(x₀)',f(k)],['切线方程','y = '+f(k,3)+'·(x − '+f(x0,3)+') + '+f(y0,3)]])+
    plot({x0:a,x1:b,y0:lo,y1:hi,h:220,fs:[[fn],[x=>y0+k*(x-x0),'fl2']],post:(X,Y)=>dot(X(x0),Y(y0),'fc',4)})+
    '<p class="say">导数 '+f(k,3)+' 的意思：在 x = '+f(x0,3)+' 附近，x 每增加一点点，f(x) 大约'+(k>=0?'增加':'减少')+'它的 '+f(Math.abs(k),3)+' 倍。绿线是切线。</p>')}
function t3(){const fn=getf('t3-f','t3-out');if(!fn)return;const a=num('t3-a'),b=num('t3-b'),n=+el('t3-n').value;el('t3-nv').textContent=n;if(!(b>a))return out('t3-out',err('上限要大于下限。'));
  const h=(b-a)/n;let sum=0;for(let i=0;i<n;i++)sum+=fn(a+(i+.5)*h)*h;const ex=simpson(fn,a,b);if(!isFinite(ex))return out('t3-out',err('函数在这个区间里有没定义的地方，换一个区间试试。'));
  const p=(b-a)*.12,r=autoY(fn,a-p,b+p),lo=Math.min(r[0],0),hi=Math.max(r[1],0);
  out('t3-out',kv([['用 '+n+' 个矩形算出的和',f(sum)],['积分的精确值（数值计算）',f(ex)],['差距',f(Math.abs(sum-ex))]])+
    plot({x0:a-p,x1:b+p,y0:lo-(hi-lo)*.05,y1:hi+(hi-lo)*.05,h:220,fs:[[fn]],pre:(X,Y)=>{let s='';const w=Math.max(X(a+h)-X(a)-(n>60?0:1),.5);for(let i=0;i<n;i++){const v=fn(a+(i+.5)*h),y1=Y(Math.max(v,0)),y2=Y(Math.min(v,0));s+='<rect x="'+X(a+i*h).toFixed(1)+'" y="'+y1.toFixed(1)+'" width="'+w.toFixed(1)+'" height="'+(y2-y1).toFixed(1)+'" class="fsa"/>'}return s}})+
    '<p class="say">把矩形个数往右拖：矩形越多越细，它们的总面积就越接近曲线下方的真实面积。这就是定积分的定义。</p>')}
function t4(){const a=num('t4-a'),b=num('t4-b'),c=num('t4-c');if(!a||isNaN(b)||isNaN(c))return out('t4-out',err('三个系数都要填，而且 a 不能是 0（否则就不是二次方程了）。'));
  const D=b*b-4*a*c,vx=-b/(2*a),vy=c-b*b/(4*a);let roots;
  if(D>0){const r=Math.sqrt(D);roots='x₁ = '+f((-b-r)/(2*a))+'，x₂ = '+f((-b+r)/(2*a))}else if(D===0)roots='x = '+f(vx)+'（两个根重合）';else{const im=Math.sqrt(-D)/(2*Math.abs(a));roots=f(vx)+' ± '+f(im)+' i（一对复数根）'}
  const w=Math.max(Math.sqrt(Math.abs(D))/(2*Math.abs(a))*1.8,2),fn=x=>a*x*x+b*x+c,r=autoY(fn,vx-w,vx+w);
  out('t4-out',kv([['判别式 b² − 4ac',f(D)],['根',roots],['顶点','('+f(vx,3)+', '+f(vy,3)+')'],['开口',a>0?'向上，顶点是最低点':'向下，顶点是最高点']])+
    plot({x0:vx-w,x1:vx+w,y0:Math.min(r[0],-.5),y1:Math.max(r[1],.5),h:200,fs:[[fn]],post:(X,Y)=>dot(X(vx),Y(vy),'fc',4)})+
    (D<0?'<p class="say">判别式小于 0：抛物线没有碰到横轴，所以没有实数根，但有一对复数根（第 21 章）。</p>':''))}
function t5(){const P=num('t5-p'),r=num('t5-r')/100,y=num('t5-y'),n=+el('t5-n').value;if(!(P>0)||isNaN(r)||!(y>=0)||r<=-1)return out('t5-out',err('请填写大于 0 的本金、利率和年数。'));
  const A=P*Math.pow(1+r/n,n*y),C=P*Math.exp(r*y),S=P*(1+r*y),m=v=>(+v.toFixed(2)).toLocaleString('en-US');
  out('t5-out',kv([['到期金额（复利）',m(A)],['其中利息',m(A-P)],['如果是单利',m(S)],['如果连续复利（极限）',m(C)],['翻倍所需时间',r>0?f(Math.log(2)/(n*Math.log(1+r/n)),1)+' 年':'—'],['“72 法则”估算',r>0?f(72/(r*100),1)+' 年':'—']])+
    plot({x0:0,x1:Math.max(y,1),y0:0,y1:Math.max(A,S,P)*1.08,h:190,fs:[[t=>P*(1+r*t),'fl2'],[t=>P*Math.pow(1+r/n,n*t)]]})+'<p class="hint">紫线是复利，绿线是单利。时间越长，两条线分得越开。</p>')}
function t6(){const a=num('t6-a'),b=num('t6-b'),c=num('t6-c'),d=num('t6-d');if([a,b,c,d].some(isNaN))return out('t6-out',err('四个数都要填。'));
  const det=a*d-b*c,tr=a+d,D=tr*tr-4*det;let ev;
  if(D>=0){const s=Math.sqrt(D);ev=f((tr+s)/2,3)+' 和 '+f((tr-s)/2,3)}else ev=f(tr/2,3)+' ± '+f(Math.sqrt(-D)/2,3)+' i（含旋转，没有实特征值）';
  const pts=[[0,0],[a,c],[a+b,c+d],[b,d]],m=Math.max(1.5,...pts.map(p=>Math.max(Math.abs(p[0]),Math.abs(p[1]))))*1.15,k=82/m,X=x=>180+x*k,Y=y=>95-y*k;
  out('t6-out',kv([['行列式',f(det)],['迹（对角线之和）',f(tr)],['逆矩阵',Math.abs(det)<1e-12?'不存在（行列式为 0）':'['+f(d/det,3)+', '+f(-b/det,3)+'；'+f(-c/det,3)+', '+f(a/det,3)+']'],['特征值',ev]])+
    svg(190,ln(60,95,300,95)+ln(180,8,180,182)+poly([[X(0),Y(0)],[X(1),Y(0)],[X(1),Y(1)],[X(0),Y(1)]],'fbo')+poly(pts.map(p=>[X(p[0]),Y(p[1])]),'fbx')+arrow(X(0),Y(0),X(a),Y(c),'fl2')+arrow(X(0),Y(0),X(b),Y(d),'fl3'),'单位正方形被这个矩阵变换后的形状')+
    '<p class="say">灰框是原来的单位正方形，紫色是变换后的样子，面积是原来的 '+f(Math.abs(det),3)+' 倍'+(det<0?'，并且翻了个面（行列式为负）':'')+'。绿色和橙色箭头是矩阵的第一列和第二列。</p>')}
const TAY={sin:[Math.sin,k=>k%2?(((k-1)/2)%2?-1:1)/fact(k):0,-8,8,-3,3,'sin x'],cos:[Math.cos,k=>k%2?0:((k/2)%2?-1:1)/fact(k),-8,8,-3,3,'cos x'],exp:[Math.exp,k=>1/fact(k),-3,3,-2,12,'eˣ'],
  ln:[x=>x>-1?Math.log(1+x):NaN,k=>k?(k%2?1:-1)/k:0,-1.5,3,-3,3,'ln(1 + x)'],geo:[x=>1/(1-x),()=>1,-2,2,-4,6,'1 / (1 − x)']};
function fact(n){let r=1;for(let i=2;i<=n;i++)r*=i;return r}
function t7(){const T=TAY[el('t7-f').value],n=+el('t7-n').value;el('t7-nv').textContent=n;const c=[];for(let k=0;k<=n;k++)c.push(T[1](k));
  const p=x=>{let s=0;for(let k=n;k>=0;k--)s=s*x+c[k];return s};
  out('t7-out',plot({x0:T[2],x1:T[3],y0:T[4],y1:T[5],h:220,fs:[[T[0]],[p,'fl2']]})+'<p class="say">紫线是 '+T[6]+'，绿线是它到 '+n+' 次为止的泰勒多项式。次数越高，贴合的范围越宽。'+(el('t7-f').value==='ln'||el('t7-f').value==='geo'?'注意这个函数：超出 −1 到 1 的范围后，次数再高也贴不上，反而越来越离谱。':'')+'</p>')}
function t8(){const n=Math.round(num('t8-n'));if(!(n>=2)||n>1e12)return out('t8-out',err('请输入 2 到 1 000 000 000 000 之间的整数。'));
  let m=n;const fs=[];for(let p=2;p*p<=m;p+=p===2?1:2){let e=0;while(m%p===0){m/=p;e++}if(e)fs.push([p,e])}if(m>1)fs.push([m,1]);
  const prime=fs.length===1&&fs[0][1]===1;let divs=1;fs.forEach(q=>{divs*=q[1]+1});
  out('t8-out',kv([['是不是素数',prime?'是':'不是'],['质因数分解',prime?n+' 本身':fs.map(q=>q[0]+(q[1]>1?'<sup>'+q[1]+'</sup>':'')).join(' × ')],['约数的个数',divs]]))}
function t8b(){let a=Math.round(Math.abs(num('t8-a'))),b=Math.round(Math.abs(num('t8-b')));if(!(a>0&&b>0)||a>1e15||b>1e15)return out('t8-out2',err('请输入两个正整数。'));
  const A=a,B=b;if(a<b){const t=a;a=b;b=t}const st=[];while(b){st.push(a+' = '+Math.floor(a/b)+' × '+b+' + '+(a%b));const t=a%b;a=b;b=t}
  out('t8-out2',kv([['最大公约数',a],['最小公倍数',(A/a*B).toLocaleString('en-US')]])+'<p class="hint">辗转相除的过程：</p><p class="fx">'+st.slice(0,12).join('<br>')+(st.length>12?'<br>……':'')+'</p>')}

function init(){if(!el('t1-f'))return;
  [['t1-f',t1],['t1-a',t1],['t1-b',t1],['t2-f',t2],['t2-x',t2],['t3-f',t3],['t3-a',t3],['t3-b',t3],['t3-n',t3],['t4-a',t4],['t4-b',t4],['t4-c',t4],['t5-p',t5],['t5-r',t5],['t5-y',t5],['t5-n',t5],
   ['t6-a',t6],['t6-b',t6],['t6-c',t6],['t6-d',t6],['t7-f',t7],['t7-n',t7],['t8-n',t8],['t8-a',t8b],['t8-b',t8b]]
    .forEach(p=>{el(p[0]).addEventListener('input',p[1]);el(p[0]).addEventListener('change',p[1])});
  [t1,t2,t3,t4,t5,t6,t7,t8,t8b].forEach(fn=>{try{fn()}catch(e){}});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
