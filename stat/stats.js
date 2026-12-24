// 统计函数、正文示意图（FIG）和计算工具。图一律按 360 宽的坐标画，手机上字不会太小。
(function(){
'use strict';
const S=window.S={};
S.ncdf=z=>{const t=1/(1+0.2316419*Math.abs(z)),d=0.3989422804014327*Math.exp(-z*z/2);
  const p=d*t*(0.31938153+t*(-0.356563782+t*(1.781477937+t*(-1.821255978+t*1.330274429))));return z>0?1-p:p};
S.lg=x=>{const c=[76.18009172947146,-86.50532032941677,24.01409824083091,-1.231739572450155,0.1208650973866179e-2,-0.5395239384953e-5];
  let y=x,t=x+5.5;t-=(x+0.5)*Math.log(t);let s=1.000000000190015;for(const v of c)s+=v/++y;return -t+Math.log(2.5066282746310005*s/x)};
function bcf(a,b,x){const F=1e-300;let qab=a+b,qap=a+1,qam=a-1,c=1,d=1-qab*x/qap;if(Math.abs(d)<F)d=F;d=1/d;let h=d;
  for(let m=1;m<=300;m++){const m2=2*m;let aa=m*(b-m)*x/((qam+m2)*(a+m2));d=1+aa*d;if(Math.abs(d)<F)d=F;c=1+aa/c;if(Math.abs(c)<F)c=F;d=1/d;h*=d*c;
    aa=-(a+m)*(qab+m)*x/((a+m2)*(qap+m2));d=1+aa*d;if(Math.abs(d)<F)d=F;c=1+aa/c;if(Math.abs(c)<F)c=F;d=1/d;const del=d*c;h*=del;if(Math.abs(del-1)<3e-13)break}
  return h}
S.ibeta=(a,b,x)=>{if(x<=0)return 0;if(x>=1)return 1;const bt=Math.exp(S.lg(a+b)-S.lg(a)-S.lg(b)+a*Math.log(x)+b*Math.log(1-x));
  return x<(a+1)/(a+b+2)?bt*bcf(a,b,x)/a:1-bt*bcf(b,a,1-x)/b};
S.tcdf=(t,df)=>{const p=0.5*S.ibeta(df/2,0.5,df/(df+t*t));return t>0?1-p:p};
const inv=(f,p,lo,hi)=>{for(let i=0;i<90;i++){const m=(lo+hi)/2;if(f(m)<p)lo=m;else hi=m}return(lo+hi)/2};
S.ninv=p=>inv(S.ncdf,p,-9,9);
S.tinv=(p,df)=>inv(t=>S.tcdf(t,df),p,-1000,1000);

function rng(seed){let a=seed>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const gauss=r=>Math.sqrt(-2*Math.log(1-r()))*Math.cos(6.283185307*r());
const sum=a=>a.reduce((s,v)=>s+v,0),mean=a=>sum(a)/a.length;
const sd=a=>{const m=mean(a);return Math.sqrt(sum(a.map(v=>(v-m)*(v-m)))/(a.length-1))};
const quant=(a,q)=>{const s=[...a].sort((x,y)=>x-y),p=(s.length-1)*q,i=Math.floor(p);return s[i]+(s[Math.min(i+1,s.length-1)]-s[i])*(p-i)};
const parse=t=>(t.match(/-?\d+(\.\d+)?(e-?\d+)?/gi)||[]).map(Number);
const f=(v,d)=>isFinite(v)?(+v.toFixed(d==null?2:d)).toLocaleString('en-US',{maximumFractionDigits:d==null?2:d}):'—';
const pf=p=>p<0.0001?'小于 0.0001':p.toFixed(4);
const pct=(v,d)=>(v*100).toFixed(d==null?1:d)+'%';
function linreg(x,y){const n=x.length,mx=mean(x),my=mean(y);let sxx=0,sxy=0,syy=0;for(let i=0;i<n;i++){sxx+=(x[i]-mx)**2;sxy+=(x[i]-mx)*(y[i]-my);syy+=(y[i]-my)**2}
  const b=sxy/sxx,a=my-b*mx,r=sxy/Math.sqrt(sxx*syy),rss=Math.max(syy-b*sxy,0),se=Math.sqrt(rss/(n-2)/sxx),t=b/se;
  return{a,b,r,se,t,p:n>2&&se>0?2*(1-S.tcdf(Math.abs(t),n-2)):NaN}}
S.linreg=linreg;

// ---------- SVG 小工具 ----------
const W=360;
const svg=(h,inner,label)=>'<svg viewBox="0 0 '+W+' '+h+'" role="img" aria-label="'+label+'">'+inner+'</svg>';
const tx=(x,y,s,a,c)=>'<text x="'+x+'" y="'+y+'" text-anchor="'+(a||'middle')+'"'+(c?' class="'+c+'"':'')+'>'+s+'</text>';
const ln=(x1,y1,x2,y2,c)=>'<line x1="'+(+x1).toFixed(1)+'" y1="'+(+y1).toFixed(1)+'" x2="'+(+x2).toFixed(1)+'" y2="'+(+y2).toFixed(1)+'" class="'+(c||'fx')+'"/>';
const dot=(x,y,c,r)=>'<circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="'+(r||3)+'" class="'+(c||'fa')+'"/>';
const box=(x,y,w,h,c,s)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="4" class="'+c+'"/>'+(s?tx(x+w/2,y+h/2+4,s,'middle','fk'):'');
function hist(v,lo,hi,bins,x0,x1,y0,y1,cls){const c=Array(bins).fill(0);v.forEach(q=>{const b=Math.floor((q-lo)/(hi-lo)*bins);if(b>=0&&b<bins)c[b]++});
  const mx=Math.max.apply(null,c.concat(1)),bw=(x1-x0)/bins;
  return c.map((n,i)=>'<rect x="'+(x0+i*bw+.5).toFixed(1)+'" y="'+(y1-(y1-y0)*n/mx).toFixed(1)+'" width="'+Math.max(bw-1,1).toFixed(1)+'" height="'+((y1-y0)*n/mx).toFixed(1)+'" class="'+(cls||'fa')+'"/>').join('')}
const curve=(fn,a,b,X,Y,cls)=>{let d='';for(let i=0;i<=120;i++){const v=a+(b-a)*i/120;d+=(i?'L':'M')+X(v).toFixed(1)+' '+Y(fn(v)).toFixed(1)}return'<path d="'+d+'" class="'+(cls||'fl')+'"/>'};
const area=(fn,a,b,X,Y,base,cls)=>{if(!(b>a))return'';let d='M'+X(a).toFixed(1)+' '+base;for(let i=0;i<=80;i++){const v=a+(b-a)*i/80;d+='L'+X(v).toFixed(1)+' '+Y(fn(v)).toFixed(1)}return'<path d="'+d+'L'+X(b).toFixed(1)+' '+base+'Z" class="'+(cls||'fs')+'"/>'};
const phi=z=>Math.exp(-z*z/2)/2.5066282746;

// ---------- 正文示意图 ----------
const FIG=window.FIG={};
FIG.skew=()=>{const r=rng(7),v=Array.from({length:800},()=>Math.exp(8.5+0.6*gauss(r))),hi=20000,m=mean(v),md=quant(v,.5),X=x=>20+x/hi*320;
  return svg(190,hist(v,0,hi,32,20,340,30,150)+ln(20,150,340,150)+ln(X(md),20,X(md),150,'fo')+ln(X(m),20,X(m),150,'fr')+
    tx(X(md)-4,16,'中位数 '+f(md,0),'end','fto')+tx(X(m)+4,16,'平均数 '+f(m,0),'start','ftr')+tx(20,166,'0','start')+tx(340,166,'2 万','end')+tx(180,184,'月收入（元）：右边的长尾把平均数拉高'),'右偏的收入分布，平均数高于中位数')};
FIG.box=()=>svg(130,ln(40,60,110,60)+ln(40,50,40,70)+box(110,40,110,40,'fbx')+ln(150,40,150,80,'fo')+ln(220,60,290,60)+ln(290,50,290,70)+dot(330,60,'fb',4)+
  tx(165,28,'箱子：中间 50% 的数据','middle','fk')+tx(40,96,'下须')+tx(110,96,'Q1')+tx(150,96,'中位数','middle','fto')+tx(220,96,'Q3')+tx(290,96,'上须')+tx(330,96,'离群值')+
  tx(180,120,'须最远伸到离箱子 1.5 倍箱长的地方，再远的单独画点'),'箱线图各部分的名称');
FIG.trunc=()=>{const bar=(x,hgt,c)=>'<rect x="'+x+'" y="'+(140-hgt)+'" width="36" height="'+hgt+'" class="'+c+'"/>';
  return svg(185,tx(90,16,'纵轴从 94 开始','middle','fk')+ln(30,140,150,140)+bar(50,40,'fa')+bar(100,80,'fb')+tx(68,154,'甲 96')+tx(118,154,'乙 98')+tx(26,144,'94','end')+tx(26,44,'99','end')+ln(30,40,30,140)+
    tx(270,16,'纵轴从 0 开始','middle','fk')+ln(210,140,330,140)+bar(230,96,'fa')+bar(280,98,'fb')+tx(248,154,'甲 96')+tx(298,154,'乙 98')+tx(206,144,'0','end')+tx(206,44,'100','end')+ln(210,40,210,140)+
    tx(180,176,'同样的两个数：左图看着差一倍，右图几乎一样高'),'同一组数据用截断纵轴和从零开始的纵轴画出来的对比')};
FIG.normal=()=>{const X=z=>180+z*45,Y=v=>128-v*245;let s=area(phi,-3,3,X,Y,128)+area(phi,-2,2,X,Y,128)+area(phi,-1,1,X,Y,128)+curve(phi,-3.5,3.5,X,Y)+ln(22,128,338,128);
  ['−3σ','−2σ','−σ','μ','+σ','+2σ','+3σ'].forEach((t,i)=>{s+=tx(X(i-3),142,t)});
  [[1,'68%'],[2,'95%'],[3,'99.7%']].forEach((b,i)=>{const y=160+i*20;s+=ln(X(-b[0]),y,X(b[0]),y,'fo')+ln(X(-b[0]),y-4,X(-b[0]),y+4,'fo')+ln(X(b[0]),y-4,X(b[0]),y+4,'fo')+tx(180,y-3,b[1],'middle','fk')});
  return svg(210,s,'正态分布曲线：一、二、三个标准差以内分别包含约 68%、95%、99.7% 的数据')};
FIG.bayes=()=>svg(200,box(135,8,90,26,'fbo','10 000 人')+ln(160,34,90,62)+ln(200,34,270,62)+box(50,62,80,26,'fbo','有病 100')+box(225,62,90,26,'fbo','没病 9 900')+
  ln(75,88,45,118)+ln(105,88,135,118)+ln(255,88,225,118)+ln(285,88,315,118)+box(8,118,74,26,'fbh','阳性 90')+box(98,118,74,26,'fbo','阴性 10')+box(186,118,78,26,'fbh','阳性 891')+box(276,118,78,26,'fbo','阴性 9 009')+
  tx(180,170,'拿到阳性的共 90 + 891 = 981 人','middle','fk')+tx(180,188,'其中真有病的只有 90 人，约 9%','middle','fto'),'一万人做检测的频数树');
FIG.clt=()=>{const r=rng(11),pop=Array.from({length:4000},()=>-Math.log(1-r())),ms=[];for(let i=0;i<2000;i++){let s=0;for(let j=0;j<30;j++)s-=Math.log(1-r());ms.push(s/30)}
  return svg(215,tx(20,14,'总体：单个数值的分布（严重右偏）','start','fk')+hist(pop,0,4,40,20,340,22,88)+ln(20,88,340,88)+
    tx(20,118,'每次抽 30 个取平均，重复 2000 次','start','fk')+hist(ms,0,4,80,20,340,126,192,'fb')+ln(20,192,340,192)+tx(20,206,'0','start')+tx(100,206,'1')+tx(180,206,'2')+tx(260,206,'3')+tx(340,206,'4','end'),'偏态总体与其样本均值分布的对比')};
FIG.ci=()=>{const r=rng(5),X=v=>180+v*150;let s=ln(180,14,180,180,'fo'),miss=0;
  for(let i=0;i<20;i++){const a=Array.from({length:25},()=>gauss(r)),m=mean(a),h=2.064*sd(a)/5,bad=m-h>0||m+h<0;if(bad)miss++;const y=22+i*8;s+=ln(X(m-h),y,X(m+h),y,bad?'fr':'fl')+dot(X(m),y,bad?'fsr':'fa',2.2)}
  return svg(208,s+tx(180,10,'真实值','middle','fto')+tx(180,200,'20 次抽样得到 20 个 95% 置信区间，其中 '+miss+' 个没套中真实值（红色虚线）'),'二十个置信区间与真实值')};
FIG.corr=()=>{let s='';[0.9,0.5,0,-0.8].forEach((rho,k)=>{const r=rng(20+k),x=[],y=[];for(let i=0;i<40;i++){const a=gauss(r),b=gauss(r);x.push(a);y.push(rho*a+Math.sqrt(1-rho*rho)*b)}
    const x0=8+k*88;s+='<rect x="'+x0+'" y="8" width="80" height="80" class="fbo"/>';for(let i=0;i<40;i++){const px=x0+40+x[i]*13,py=48-y[i]*13;if(px>x0+3&&px<x0+77&&py>11&&py<85)s+=dot(px,py,'fa',2)}
    s+=tx(x0+40,104,'r = '+linreg(x,y).r.toFixed(2),'middle','fk')});
  return svg(112,s,'四张散点图，相关系数从强正相关到强负相关')};
FIG.simpson=()=>{const r=rng(5),X=x=>30+x*30,Y=y=>165-y*14;let s=ln(30,165,340,165)+ln(30,20,30,165),ax=[],ay=[];
  [[2.5,8,'fa'],[7.5,3.5,'fb']].forEach(g=>{const x=[],y=[];for(let i=0;i<18;i++){const a=g[0]+(r()-.5)*4;x.push(a);y.push(g[1]+0.6*(a-g[0])+gauss(r)*.5)}
    const m=linreg(x,y);x.forEach((v,i)=>{s+=dot(X(v),Y(y[i]),g[2],2.5)});s+=ln(X(g[0]-2.3),Y(m.a+m.b*(g[0]-2.3)),X(g[0]+2.3),Y(m.a+m.b*(g[0]+2.3)),g[2]==='fa'?'fl':'fo');ax=ax.concat(x);ay=ay.concat(y)});
  const m=linreg(ax,ay);s+=ln(X(.3),Y(m.a+m.b*.3),X(9.7),Y(m.a+m.b*9.7),'fr');
  return svg(185,s+tx(60,34,'第一组','start','ftp')+tx(290,150,'第二组','middle','fto')+tx(200,60,'合起来看：反而下降','start','ftr')+tx(185,180,'每组内部都是上升，合并后的趋势线却向下'),'辛普森悖论示意图')};
FIG.reg=()=>{const xs=[1,2,3,4,5],ys=[3,5,4,7,8],X=x=>40+x*48,Y=y=>165-y*14;let s=ln(40,165,340,165)+ln(40,20,40,165);
  for(let i=0;i<=6;i++)s+=tx(X(i),179,i);[0,5,10].forEach(v=>{s+=tx(34,Y(v)+4,v,'end')});
  s+=ln(X(0),Y(1.8),X(6),Y(9),'fl');xs.forEach((x,i)=>{s+=ln(X(x),Y(ys[i]),X(x),Y(1.8+1.2*x),'fr')+dot(X(x),Y(ys[i]),'fb',4)});
  return svg(198,s+tx(190,194,'广告费（千元）')+tx(46,16,'销售额（万元）','start')+tx(300,48,'y = 1.8 + 1.2x','middle','ftp'),'五个数据点、回归直线和残差')};
FIG.pval=()=>{const X=z=>180+z*45,Y=v=>120-v*230;return svg(165,area(phi,-3.5,-2.2,X,Y,120,'fsr')+area(phi,2.2,3.5,X,Y,120,'fsr')+curve(phi,-3.5,3.5,X,Y)+ln(22,120,338,120)+ln(X(2.2),40,X(2.2),120,'fo')+
    tx(X(2.2),34,'实际结果 z = 2.2','middle','fto')+tx(180,134,'0')+tx(X(-2.2),134,'−2.2')+tx(X(2.2),134,'2.2')+tx(180,156,'如果硬币公平，结果会落在这条曲线上；两端红色面积合计约 2.8%'),'原假设下的分布和 p 值对应的两端面积')};
FIG.overfit=()=>{const r=rng(9),X=x=>30+x*31,Y=y=>150-y*12,tr=x=>2+0.9*x-0.02*x*x;let d='',s=ln(30,150,340,150)+ln(30,15,30,150),pts='';
  for(let i=0;i<=10;i++){const y=tr(i)+gauss(r)*1.4;d+=(i?'L':'M')+X(i).toFixed(1)+' '+Y(y).toFixed(1);pts+=dot(X(i),Y(y),'fb',3.5)}
  return svg(180,s+'<path d="'+d+'" class="fr"/>'+curve(tr,0,10,X,Y)+pts+tx(250,170,'蓝线：抓住大趋势　红线：把噪声也背下来了'),'简单模型与过拟合模型的对比')};
FIG.ts=()=>{const r=rng(4),X=t=>30+t*8.8,Y=v=>165-(v-70)*1.25;let d='',s=ln(30,165,340,165)+ln(30,15,30,165);
  for(let t=0;t<36;t++){const v=100+1.8*t+14*Math.sin(t/12*6.2832)+gauss(r)*4;d+=(t?'L':'M')+X(t).toFixed(1)+' '+Y(v).toFixed(1)}
  return svg(190,s+ln(X(0),Y(100),X(35),Y(163),'fr')+'<path d="'+d+'" class="fl"/>'+tx(X(6),179,'第 1 年')+tx(X(18),179,'第 2 年')+tx(X(30),179,'第 3 年')+tx(300,150,'红线：长期趋势','middle','ftr')+tx(120,30,'每年重复一次的起伏是季节性','middle','ftp'),'带趋势和季节性的三年月度销售额')};

// ---------- 计算工具 ----------
const el=id=>document.getElementById(id),num=id=>parseFloat(el(id).value);
const out=(id,h)=>{el(id).innerHTML=h};
const kv=rows=>'<dl class="kv">'+rows.map(r=>'<div><dt>'+r[0]+'</dt><dd>'+r[1]+'</dd></div>').join('')+'</dl>';
const err=s=>'<p class="err">'+s+'</p>';

function t1(){const a=parse(el('t1-data').value);if(a.length<2)return out('t1-out',err('请至少输入两个数字，用空格、逗号或换行隔开。'));
  const n=a.length,m=mean(a),s=sd(a),se=s/Math.sqrt(n),t=S.tinv(.975,n-1),lo=Math.min.apply(null,a),hi=Math.max.apply(null,a);
  out('t1-out',kv([['个数 n',n],['平均数',f(m)],['中位数',f(quant(a,.5))],['标准差（除以 n−1）',f(s)],['最小 / 最大',f(lo)+' / '+f(hi)],['Q1 / Q3',f(quant(a,.25))+' / '+f(quant(a,.75))],['标准误',f(se)],['均值的 95% 置信区间',f(m-t*se)+' ～ '+f(m+t*se)]])+
    (hi>lo?svg(118,hist(a,lo,hi+(hi-lo)*1e-9,Math.min(14,Math.max(4,Math.round(Math.sqrt(n))+1)),20,340,8,92)+ln(20,92,340,92)+tx(20,108,f(lo),'start')+tx(340,108,f(hi),'end')+tx(180,108,'直方图'),'这组数据的直方图'):''))}
function t2(){const mu=num('t2-mu'),s=num('t2-sd'),a=num('t2-a'),b=num('t2-b');if(isNaN(mu)||!(s>0))return out('t2-out',err('请填写均值，以及一个大于 0 的标准差。'));
  const za=isNaN(a)?-Infinity:(a-mu)/s,zb=isNaN(b)?Infinity:(b-mu)/s;if(za>=zb)return out('t2-out',err('下限要小于上限。'));
  const p=(zb===Infinity?1:S.ncdf(zb))-(za===-Infinity?0:S.ncdf(za)),X=z=>180+z*45,Y=v=>98-v*215;
  out('t2-out',kv([['落在这个范围的概率',pct(p,2)],['下限的 z 分数',za===-Infinity?'不设限':f(za)],['上限的 z 分数',zb===Infinity?'不设限':f(zb)]])+
    svg(120,area(phi,Math.max(za,-3.5),Math.min(zb,3.5),X,Y,98)+curve(phi,-3.5,3.5,X,Y)+ln(22,98,338,98)+tx(X(-2),113,f(mu-2*s))+tx(X(0),113,f(mu))+tx(X(2),113,f(mu+2*s)),'正态曲线和所求范围的面积'))}
let seed=1;
function t3(){const k=el('t3-pop').value,n=+el('t3-n').value,r=rng(seed++),draw={u:()=>r(),e:()=>-Math.log(1-r()),b:()=>(r()<.5?-1.5:1.5)+.5*gauss(r)}[k];
  el('t3-nv').textContent=n;const pop=Array.from({length:4000},draw),ms=[];for(let i=0;i<2000;i++){let s=0;for(let j=0;j<n;j++)s+=draw();ms.push(s/n)}
  const rg={u:[0,1],e:[0,4],b:[-3,3]}[k],sg=sd(pop);
  out('t3-out',svg(212,tx(20,14,'总体：单个数值的分布','start','fk')+hist(pop,rg[0],rg[1],40,20,340,22,88)+ln(20,88,340,88)+tx(20,116,'样本平均数的分布（每次抽 '+n+' 个）','start','fk')+hist(ms,rg[0],rg[1],80,20,340,124,190,'fb')+ln(20,190,340,190)+tx(20,205,rg[0],'start')+tx(340,205,rg[1],'end'),'总体分布和样本均值分布')+
    kv([['总体标准差 σ',f(sg,3)],['理论标准误 σ/√n',f(sg/Math.sqrt(n),3)],['模拟出的均值标准差',f(sd(ms),3)]])+'<p class="say">把“每次抽多少个”往右拖：下面的橙色分布越来越像钟形，也越来越窄。抽 4 倍的量，宽度减半。</p>')}
function t4(){const n=num('t4-n'),x=num('t4-x'),c=+el('t4-c').value;if(!(n>0)||!(x>=0)||x>n)return out('t4-out',err('人数要大于 0，“是”的人数不能超过样本人数。'));
  const p=x/n,z=S.ninv(1-(1-c)/2),se=Math.sqrt(p*(1-p)/n),e=z*se;
  out('t4-out',kv([['样本比例',pct(p)],['标准误',pct(se,2)],['误差范围','± '+(e*100).toFixed(1)+' 个百分点'],[Math.round(c*100)+'% 置信区间',pct(Math.max(p-e,0))+' ～ '+pct(Math.min(p+e,1))]])+
    (n*p<10||n*(1-p)<10?'<p class="say">提醒：“是”或“否”的人数少于 10，这个近似公式不太准，区间只能当粗略参考。</p>':''))}
function t4b(){const e=num('t4-e')/100,p=num('t4-p')/100;if(!(e>0)||!(p>0&&p<1))return out('t4-out2',err('误差要大于 0，预计比例在 1 到 99 之间。'));
  out('t4-out2',kv([['95% 置信水平下需要的样本',f(Math.ceil(1.959964**2*p*(1-p)/(e*e)),0)+' 人'],['误差减半需要',f(Math.ceil(1.959964**2*p*(1-p)/(e*e/4)),0)+' 人']]))}
function t5(){const na=num('t5-na'),xa=num('t5-xa'),nb=num('t5-nb'),xb=num('t5-xb');if(!(na>0&&nb>0)||!(xa>=0&&xb>=0)||xa>na||xb>nb)return out('t5-out',err('人数要大于 0，成交数不能超过人数。'));
  const pa=xa/na,pb=xb/nb,pp=(xa+xb)/(na+nb),se0=Math.sqrt(pp*(1-pp)*(1/na+1/nb)),z=(pb-pa)/se0,p=se0>0?2*(1-S.ncdf(Math.abs(z))):NaN,se=Math.sqrt(pa*(1-pa)/na+pb*(1-pb)/nb),d=pb-pa;
  out('t5-out',kv([['A 的转化率',pct(pa,2)],['B 的转化率',pct(pb,2)],['差距（B − A）',(d*100).toFixed(2)+' 个百分点'],['相对变化',pa>0?(d/pa*100).toFixed(1)+'%':'—'],['z 值',f(z)],['p 值（双侧）',isNaN(p)?'—':pf(p)],['差距的 95% 置信区间',((d-1.96*se)*100).toFixed(2)+' ～ '+((d+1.96*se)*100).toFixed(2)+' 个百分点']])+
    '<p class="say">'+(isNaN(p)?'两组完全一样，无法比较。':p<0.05?'p 小于 0.05：如果两组其实没有差别，很难碰巧出现这么大的差距。再看置信区间，判断这个差距在生意上值不值得。':'p 大于 0.05：这点差距用运气就解释得通，现有数据还不足以判断谁更好。这不等于“两组一样”。')+'</p>')}
function t5b(){const a=parse(el('t5-da').value),b=parse(el('t5-db').value);if(a.length<2||b.length<2)return out('t5-out2',err('每组至少需要两个数字。'));
  const ma=mean(a),mb=mean(b),va=sd(a)**2/a.length,vb=sd(b)**2/b.length,se=Math.sqrt(va+vb);if(!(se>0))return out('t5-out2',err('两组数据都没有波动，无法检验。'));
  const t=(ma-mb)/se,df=(va+vb)**2/(va*va/(a.length-1)+vb*vb/(b.length-1)),p=2*(1-S.tcdf(Math.abs(t),df)),tc=S.tinv(.975,df),sp=Math.sqrt((sd(a)**2+sd(b)**2)/2);
  out('t5-out2',kv([['A 平均数（n='+a.length+'）',f(ma)],['B 平均数（n='+b.length+'）',f(mb)],['差距（A − B）',f(ma-mb)],['t 值（Welch）',f(t)],['自由度',f(df,1)],['p 值（双侧）',pf(p)],['差距的 95% 置信区间',f(ma-mb-tc*se)+' ～ '+f(ma-mb+tc*se)],['效应量 d',f((ma-mb)/sp)]]))}
function t6(){const pr=num('t6-prev')/100,se=num('t6-sens')/100,sp=num('t6-spec')/100;if(![pr,se,sp].every(v=>v>=0&&v<=1))return out('t6-out',err('三个数都要在 0 到 100 之间。'));
  const N=10000,sick=N*pr,tp=sick*se,fn=sick-tp,fp=(N-sick)*(1-sp),tn=N-sick-fp,ppv=tp/(tp+fp),npv=tn/(tn+fn);
  out('t6-out','<div class="tw"><table><tr><th>每 10 000 人</th><th class="r">检测阳性</th><th class="r">检测阴性</th></tr><tr><td>真的有病</td><td class="r">'+f(tp,0)+'</td><td class="r">'+f(fn,0)+'</td></tr><tr><td>其实没病</td><td class="r">'+f(fp,0)+'</td><td class="r">'+f(tn,0)+'</td></tr></table></div>'+
    kv([['阳性的人里真有病的比例',isFinite(ppv)?pct(ppv):'—'],['阴性的人里真没病的比例',isFinite(npv)?pct(npv,2):'—']])+'<p class="say">把患病率改成 0.1 和 20 各试一次：同一个检测，用在不同人群，阳性结果的可信度差别很大。</p>')}
function t7(){const v=parse(el('t7-data').value);if(v.length<6||v.length%2)return out('t7-out',err('需要至少三对数字，而且数字的个数必须是偶数（每行先 x 后 y）。'));
  const x=v.filter((_,i)=>i%2===0),y=v.filter((_,i)=>i%2===1),x0=Math.min.apply(null,x),x1=Math.max.apply(null,x),y0=Math.min.apply(null,y),y1=Math.max.apply(null,y);
  if(x0===x1||y0===y1)return out('t7-out',err('x 或 y 全都一样，算不出相关。'));
  const m=linreg(x,y),X=q=>40+(q-x0)/(x1-x0)*290,Y=q=>150-(q-y0)/(y1-y0)*130;
  out('t7-out',kv([['数据对数',x.length],['相关系数 r',f(m.r,3)],['R²',f(m.r*m.r,3)],['斜率 b',f(m.b,3)],['截距 a',f(m.a,3)],['斜率的 p 值',isNaN(m.p)?'—':pf(m.p)]])+
    svg(178,ln(30,160,340,160)+ln(30,10,30,160)+ln(X(x0),Y(m.a+m.b*x0),X(x1),Y(m.a+m.b*x1),'fl')+x.map((q,i)=>dot(X(q),Y(y[i]),'fb',3.5)).join('')+tx(40,174,f(x0),'start')+tx(330,174,f(x1),'end')+tx(26,154,f(y0),'end')+tx(26,24,f(y1),'end'),'散点图和回归直线')+
    '<p class="say">回归直线：y = '+f(m.a,3)+' + '+f(m.b,3)+' × x。x 每增加 1，y 平均'+(m.b>=0?'增加 ':'减少 ')+f(Math.abs(m.b),3)+'。</p>')}

function init(){if(!el('t1-data'))return;
  [['t1-data',t1],['t2-mu',t2],['t2-sd',t2],['t2-a',t2],['t2-b',t2],['t3-pop',t3],['t3-n',t3],['t4-n',t4],['t4-x',t4],['t4-c',t4],['t4-e',t4b],['t4-p',t4b],['t5-na',t5],['t5-xa',t5],['t5-nb',t5],['t5-xb',t5],['t5-da',t5b],['t5-db',t5b],['t6-prev',t6],['t6-sens',t6],['t6-spec',t6],['t7-data',t7]]
    .forEach(p=>{el(p[0]).addEventListener('input',p[1]);el(p[0]).addEventListener('change',p[1])});
  el('t3-go').addEventListener('click',t3);
  [t1,t2,t3,t4,t4b,t5,t5b,t6,t7].forEach(fn=>{try{fn()}catch(e){}});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
