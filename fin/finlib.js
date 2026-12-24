// 正文示意图（FIG）、示例财报页、计算工具。图一律按 360 宽的坐标画，手机上字不会太小。数字取自 data.js。
(function(){
'use strict';
const D=window.FD,Y=D.v,Q=Y[2],B=D.b,R=Y.map(D.ratio),RB=D.ratio(B);
const F=window.F={};
F.beneish=(a,p)=>{const x={DSRI:(a.ar/a.rev)/(p.ar/p.rev),GMI:((p.rev-p.cogs)/p.rev)/((a.rev-a.cogs)/a.rev),AQI:(1-(a.ca+a.ppe)/a.ta)/(1-(p.ca+p.ppe)/p.ta),SGI:a.rev/p.rev,DEPI:(p.da/(p.da+p.ppe))/(a.da/(a.da+a.ppe)),SGAI:(a.sga/a.rev)/(p.sga/p.rev),TATA:(a.ni-a.cfo)/a.ta,LVGI:((a.cl+a.ltd)/a.ta)/((p.cl+p.ltd)/p.ta)};
  x.M=-4.84+.92*x.DSRI+.528*x.GMI+.404*x.AQI+.892*x.SGI+.115*x.DEPI-.172*x.SGAI+4.679*x.TATA-.327*x.LVGI;return x};
F.dcf=(f0,g,r,gt,n)=>{let f=f0,pv=0;const rows=[];for(let t=1;t<=n;t++){f*=1+g;const p=f/Math.pow(1+r,t);pv+=p;rows.push([t,f,p])}const tv=f*(1+gt)/(r-gt),ptv=tv/Math.pow(1+r,n);return{rows,pv,tv,ptv,ev:pv+ptv}};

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
function plot(o){const L=o.L||38,Rr=352,T=8,Bt=o.h-(o.xt?32:18),X=x=>L+(x-o.x0)/(o.x1-o.x0)*(Rr-L),Yy=y=>Bt-(y-o.y0)/(o.y1-o.y0)*(Bt-T),id='fn'+(++uid);
  let s='<defs><clipPath id="'+id+'"><rect x="'+L+'" y="'+T+'" width="'+(Rr-L)+'" height="'+(Bt-T)+'"/></clipPath></defs>';const sx=step((o.x1-o.x0)/6),sy=step((o.y1-o.y0)/4);
  for(let k=Math.ceil(o.x0/sx-1e-9);k*sx<=o.x1+1e-9;k++)s+=tx(X(k*sx)>Rr-8?356:X(k*sx),Bt+13,(o.xf||nf)(k*sx),X(k*sx)>Rr-8?'end':'middle');
  for(let k=Math.ceil(o.y0/sy-1e-9);k*sy<=o.y1+1e-9;k++){const v=k*sy;s+=ln(L,Yy(v),Rr,Yy(v),'fgd')+tx(L-4,Yy(v)+4,(o.yf||nf)(v),'end')}
  s+=ln(L,Yy(Math.max(o.y0,0)),Rr,Yy(Math.max(o.y0,0)))+ln(L,T,L,Bt);if(o.xt)s+=tx((L+Rr)/2,o.h-3,o.xt);s+='<g clip-path="url(#'+id+')">'+(o.pre?o.pre(X,Yy,Bt):'');
  (o.fs||[]).forEach(p=>{let d='',pen=false;for(let i=0;i<=240;i++){const x=o.x0+(o.x1-o.x0)*i/240,y=p[0](x);if(!isFinite(y)){pen=false;continue}d+=(pen?'L':'M')+X(x).toFixed(1)+' '+Yy(y).toFixed(1);pen=true}s+='<path d="'+d+'" class="'+(p[1]||'fl')+'"/>'});
  return svg(o.h,s+(o.post?o.post(X,Yy,Bt):'')+'</g>',o.label||'图')}
function column(x,y,w,h,parts,tot){let s='',c=y;parts.forEach(p=>{const hh=h*p[1]/tot;s+=rc(x,c+.5,w,hh-1,p[2]);if(!p[0]);else if(hh>13)s+=tx(x+w/2,c+hh/2+4,p[0]+' '+p[1],'middle',p[2]==='fgl'?'fk':'fw');else s+=tx(x+w+4,c+hh/2+4,p[0]+' '+p[1],'start');c+=hh});return s}

// ---------- 正文示意图 ----------
const FIG=window.FIG={};
FIG.report=()=>{const r=[['主席报告、业务回顾',70,'管理层写，偏乐观','fgl'],['公司治理、薪酬',90,'有格式要求','fgl'],['审计报告',26,'独立审计师写','fbl'],['三张主表',20,'经过审计','fpl'],['附注',150,'经过审计','fpl']];let s='';r.forEach((q,i)=>{const y=10+i*30;s+=tx(108,y+16,q[0],'end','fk')+rc(114,y+2,q[1],20,q[3])+tx(118+q[1],y+16,q[2],'start')});
  return svg(176,s+tx(180,170,'条的长短代表大约的页数（示意）'),'年报各部分的篇幅和由谁负责')};
FIG.accrual=()=>{const m=['10 月','11 月','12 月','1 月','2 月'],x=i=>70+i*62;let s='';m.forEach((t,i)=>{s+=tx(x(i),16,t,'middle','fk')+ln(x(i),22,x(i),142,'fgd')});s+=ln(x(2)+31,6,x(2)+31,146,'fl3')+tx(x(2)+31,158,'年结日','middle','ftr');
  s+=tx(8,52,'进货付款','start')+dot(x(0),48,'fc',6)+tx(x(0),70,'付 60')+tx(8,92,'交货','start')+dot(x(2),88,'fa',7)+tx(x(2)-10,110,'收入 100、成本 60','middle','ftp')+tx(8,132,'客户付款','start')+dot(x(4),128,'fb',6)+tx(x(4)-10,146,'收 100','middle','fto');
  return svg(180,s+tx(180,175,'利润记在 12 月，现金却是 10 月出、2 月进'),'权责发生制下收入与现金的时间差')};
FIG.income=()=>{const t=Q.rev,it=[['营业收入',100,0,'fpl',1],['营业成本',-Q.cogs/t*100,0,'fgl'],['毛利',Q.gp/t*100,0,'fpl',1],['销售、管理、减值',-(Q.sell+Q.admin+Q.impair)/t*100,0,'fgl'],['其他收益',Q.other/t*100,0,'fbl'],['营业利润',Q.op/t*100,0,'fpl',1],['利息',-Q.int/t*100,0,'fgl'],['所得税',-Q.tax/t*100,0,'fgl'],['净利润',Q.ni/t*100,0,'fpl',1]];let s='',run=0;const X=v=>112+v*2.05;
  it.forEach((r,i)=>{const y=6+i*21,a=r[4]?0:Math.min(run,run+r[1]),b=r[4]?r[1]:Math.max(run,run+r[1]);if(r[4])run=r[1];else run+=r[1];s+=tx(106,y+13,r[0],'end',r[4]?'fk':'')+rc(X(a),y+2,X(b)-X(a),15,r[3])+tx(X(b)+4,y+14,(r[1]>0&&!r[4]?'+':'')+fx(r[1]),'start','fk')});
  return svg(212,s+tx(180,207,'青禾家电第 3 年：每 100 元收入最后剩 8.2 元'),'从收入到净利润逐层扣减')};
FIG.balance=()=>{const a=[['现金',Q.cash,'fbl'],['应收账款',Q.ar,'fbl'],['存货',Q.inv,'fbl'],['',Q.prep,'fbl'],['固定资产',Q.ppe,'fpl'],['商誉等',Q.gw,'frl']],l=[['短期借款',150,'frl'],['应付等',158,'fbl'],['长期借款',190,'frl'],['股东权益',360,'fpl']];
  return svg(262,tx(85,14,'钱用在哪里（858）','middle','fk')+tx(265,14,'钱从哪里来（858）','middle','fk')+column(25,20,118,220,a,858)+column(205,20,118,220,l,858)+tx(180,256,'两边永远相等'),'青禾家电第 3 年资产负债表')};
FIG.cash=()=>{const st=[['年初',79,1],['经营',-19],['投资',-124],['筹资',125],['年末',61,1]];let run=0,s='';const T=16,Bt=150,mx=90,mn=-75,y=v=>T+(mx-v)/(mx-mn)*(Bt-T);st.forEach((q,i)=>{const x=22+i*66,a=q[2]?0:run,b=q[2]?q[1]:run+q[1];run=b;s+=rc(x,Math.min(y(a),y(b)),46,Math.abs(y(a)-y(b)),q[2]?'fpl':q[1]<0?'frl':'fbl')+tx(x+23,Math.min(y(a),y(b))-4,(q[1]>0&&!q[2]?'+':'')+neg(q[1]),'middle','fk')+tx(x+23,170,q[0]);if(i<4)s+=ln(x+46,y(b),x+66,y(b),'fld')});
  return svg(190,s+ln(14,y(0),346,y(0))+tx(180,186,'没有那 125 的借款，现金早已用光'),'青禾家电第 3 年现金的来龙去脉')};
FIG.link=()=>svg(222,box(10,10,100,96,'利润表|…|净利润 91','fbx')+box(130,60,104,100,'现金流量表|净利润 91|经营 −19|现金净减 18')+box(254,10,98,196,'资产负债表|现金 61|…|…|…|留存收益 240','fbx')+arrow(100,92,130,100,'fl')+arrow(234,140,262,86,'fl2')+arrow(80,106,254,188,'fl3')+tx(118,186,'91 − 股利 45','middle','ftr')+tx(118,200,'＝ 留存收益 +46','middle','ftr')+tx(250,150,'79 − 18','end','fto'),'净利润、现金和留存收益把三张表连在一起');
FIG.opinion=()=>{const r=[['无保留意见','在重大方面公允。正常情况','fbl'],['保留意见','除某件事以外，其余公允','fgl'],['否定意见','整份报表不可信','frl'],['无法表示意见','查不到足够证据，不敢说','frl']];let s='';r.forEach((q,i)=>{const y=8+i*36;s+=rc(10+i*8,y,112,28,q[2])+tx(66+i*8,y+18,q[0],'middle',q[2]==='fgl'?'fk':'fw')+tx(130+i*8,y+18,q[1],'start')});return svg(168,s+tx(180,163,'越往下越严重。后三种都值得停下来查清楚'),'四种审计意见')};
FIG.common=()=>{const mk=(o,y,n)=>{const p=[['成本',o.cogs,'fgl'],['销售',o.sell,'fbl'],['管理等',o.admin+o.impair-o.other,'fbl'],['利息',o.int,'frl'],['税',o.tax,'fgl'],['净利',o.ni,'fpl']];let x=14,s=tx(14,y-6,n,'start','fk');p.forEach(q=>{const w=q[1]/o.rev*332;s+=rc(x,y,w-1,30,q[2]);if(w>26)s+=tx(x+w/2,y+19,q[0]+(w>54?' '+(q[1]/o.rev*100).toFixed(1):''),'middle',q[2]==='fgl'?'fk':'fw');x+=w});return s};
  return svg(136,mk(Q,24,'青禾家电（收入 1104）')+mk(B,82,'蓝杉家电（收入 1500）')+tx(180,131,'两家都换算成每 100 元收入，就能直接比较'),'两家公司的共同比利润表')};
FIG.margin=()=>gbar({h:196,groups:[['毛利率',[30,30,29,33]],['营业利润率',[13,13.2,12.7,14]],['净利率',[9,9,8.2,10]]],cls:['fgl','fbl','fpl','frl'],leg:['第 1 年','第 2 年','第 3 年','蓝杉'],bw:27,f:v=>fx(v),label:'青禾三年的利润率与蓝杉对比'});
FIG.dupont=()=>{const c=(y,n,r,k)=>tx(14,y+4,n,'start','fk')+box(14,y+12,70,38,p1(r.roe)+'|ROE',k)+tx(96,y+36,'＝')+box(108,y+12,70,38,p1(r.nm)+'|净利率')+tx(189,y+36,'×')+box(200,y+12,64,38,r.at.toFixed(2)+' 次|资产周转')+tx(275,y+36,'×')+box(286,y+12,66,38,r.em.toFixed(2)+' 倍|权益乘数',n==='青禾家电'?'fbh':'fbo');
  return svg(148,c(8,'青禾家电',R[2],'fbx')+c(74,'蓝杉家电',RB,'fbx')+tx(180,143,'青禾的 ROE 较高，靠的是借得多，不是赚得多'),'两家公司的杜邦分解')};
FIG.cycle=()=>{const k=1.9,x=d=>22+d*k,r=R[2],a=r.dio,b=r.dso,c=r.dpo;return svg(168,rc(x(0),30,a*k,26,'fbl')+tx(x(a/2),47,'存货放在仓库 95 天','middle','fw')+rc(x(a)+1,30,b*k-1,26,'fpl')+tx(x(a+b/2),47,'等客户付款 65 天','middle','fw')+rc(x(0),70,c*k,26,'fgl')+tx(x(c/2),87,'供应商 48 天','middle')+rc(x(c)+1,70,(a+b-c)*k-1,26,'frl')+tx(x(c+(a+b-c)/2),87,'自己垫钱 111 天','middle','fw')+ln(x(0),24,x(0),112)+ln(x(c),62,x(c),112)+ln(x(a+b),24,x(a+b),112)+tx(x(0),126,'进货','start')+tx(x(c),126,'付款给供应商')+tx(x(a+b),126,'收到货款','end')+tx(180,154,'第 1 年只要垫 65 天，第 3 年要垫 111 天'),'现金循环周期')};
FIG.liquid=()=>svg(246,tx(85,14,'一年内能变现的','middle','fk')+tx(265,14,'一年内要付的','middle','fk')+column(28,20,112,204,[['现金',61,'fbl'],['应收账款',196,'fbl'],['存货',204,'fgl'],['',17,'fgl']],478)+column(208,20+204*(1-308/478),112,204*308/478,[['短期借款',150,'frl'],['应付账款',104,'fbl'],['其他',54,'fgl']],308)+tx(180,240,'能动用的现金 61，要还银行的短债 150'),'青禾家电第 3 年的流动资产与流动负债');
FIG.cover=()=>gbar({h:186,t:'利息保障倍数（营业利润 ÷ 利息）',top:34,groups:[['第 1 年',[13]],['第 2 年',[12.1]],['第 3 年',[7.4]],['蓝杉',[21]]],cls:['fpl'],bw:44,f:v=>fx(v)+' 倍',label:'利息保障倍数'});
FIG.threecash=()=>gbar({h:212,top:18,groups:[['第 1 年',[72,92,47]],['第 2 年',[83,92,22]],['第 3 年',[91,-19,-118]]],cls:['fpl','fbl','frl'],leg:['净利润','经营现金流','自由现金流'],bw:30,label:'三年净利润、经营现金流和自由现金流'});
FIG.revrec=()=>plot({x0:0,x1:12,y0:0,y1:110,h:190,L:34,xt:'工程第几个月',yf:v=>v+'%',label:'按进度确认与完工一次确认的收入',fs:[[x=>100/(1+Math.exp(-(x-6)*.8)),'fl'],[x=>x<11.95?0:100,'fl2']],post:(X,Yy)=>tx(X(5.2),Yy(72),'按完工进度确认','end','ftp')+tx(X(11.7),Yy(30),'完工才一次确认','end','fto')});
FIG.capex=()=>gbar({h:200,top:20,groups:[1,2,3,4,5].map(i=>['第 '+i+' 年',[i===1?50:150,130]]),cls:['fgl','fpl'],leg:['当年全部列为费用','资本化，分 5 年摊销'],bw:28,label:'同一笔 100 的支出，费用化与资本化对利润的影响'});
FIG.iceberg=()=>svg(208,poly([[180,14],[128,62],[232,62]],'fbx')+poly([[128,64],[232,64],[318,168],[42,168]],'fs')+ln(8,63,352,63,'fl2')+tx(180,52,'银行借款','middle','fk')+tx(350,57,'一眼看得到','end','fto')+tx(180,86,'租赁负债','middle','fk')+tx(180,106,'替别人做的担保','middle','fk')+tx(180,126,'未了结的诉讼、产品保修','middle','fk')+tx(180,146,'已签约的采购和投资承诺','middle','fk')+tx(180,163,'供应链融资','middle','fk')+tx(180,190,'水面以下的，要到附注里找')+tx(180,204,'（部分已列入报表，部分只在附注披露）'),'看得见和看不见的债务');
FIG.goodwill=()=>svg(168,box(10,54,84,52,'青禾家电|付出现金 45','fbx')+arrow(94,80,128,80,'fl')+rc(130,24,100,96,'frl')+tx(180,70,'商誉 40','middle','fw')+tx(180,86,'多付的部分','middle','fw')+rc(130,121,100,16,'fbl')+tx(180,133,'净资产 5','middle','fw')+arrow(230,72,262,72,'fl3')+box(264,44,88,58,'将来赚不到钱|就要减值|直接冲减利润')+tx(180,158,'收购价 45 ＝ 对方净资产 5 ＋ 商誉 40'),'收购价格拆成净资产和商誉');
FIG.quality=()=>gbar({h:196,t:'三年累计',top:34,groups:[['净利润',[246]],['经营现金流',[165]],['自由现金流',[-49]],['已付股利',[108]]],cls:['fpl'],bw:46,label:'三年累计的利润、现金流与股利'});
FIG.triangle=()=>svg(196,poly([[180,30],[70,160],[290,160]],'fbx')+dot(180,30,'fa',5)+dot(70,160,'fa',5)+dot(290,160,'fa',5)+tx(180,18,'压力','middle','fk')+tx(196,34,'业绩承诺、贷款条款、奖金','start')+tx(70,178,'机会','middle','fk')+tx(70,192,'内控弱、老板说了算')+tx(290,178,'借口','middle','fk')+tx(290,192,'“下季度就补回来”')+tx(180,118,'三样同时出现','middle','fk')+tx(180,134,'风险最高'),'舞弊三角');
FIG.breakeven=()=>plot({x0:0,x1:2000,y0:0,y1:200000,h:210,xf:v=>v%400?'':v,L:44,xt:'销量（台）',label:'保本点',fs:[[x=>100*x,'fl'],[x=>40000+60*x,'fl2'],[()=>40000,'fld']],post:(X,Yy)=>dot(X(1000),Yy(100000),'fc',4.5)+tx(X(1040),Yy(88000),'保本点 1000 台','start','ftr')+tx(X(1500),Yy(168000),'收入','end','ftp')+tx(X(1960),Yy(128000),'总成本','end','fto')+tx(X(1960),Yy(20000),'固定成本 4 万','end')});
FIG.uses=()=>svg(262,tx(76,14,'钱用到哪里（353）','middle','fk')+tx(236,14,'钱从哪里来（353）','middle','fk')+column(20,20,112,220,[['应收、存货等',158,'frl'],['买设备',99,'fbl'],['收购',45,'fgl'],['股利',45,'fpl'],['',6,'fgl']],353)+column(184,20,104,220,[['新增借款',170,'frl'],['利润及非现金',126,'fpl'],['供应商等',19,'fbl'],['卖仓库',20,'fgl'],['动用存款',18,'fgl']],353)+tx(180,256,'左边最下面的 6 是预收款减少'),'青禾家电第 3 年资金的来源与运用');
FIG.multiple=()=>gbar({h:196,groups:[['市盈率',[12,16]],['市净率',[3,3.9]],['EV/EBITDA',[7.6,9.3]]],cls:['fpl','fbl'],leg:['青禾家电','蓝杉家电'],bw:40,f:v=>fx(v),label:'两家公司的估值倍数'});
FIG.dcf=()=>{const r=F.dcf(100,.06,.1,.025,5);return gbar({h:212,top:20,groups:r.rows.map(q=>['第 '+q[0]+' 年',[Math.round(q[1]),Math.round(q[2])]]),cls:['fgl','fpl'],leg:['当年的现金流','折现到今天的价值'],bw:28,label:'未来现金流折现到今天'})};
FIG.industry=()=>{const r=[['超市',[6,2,38,54,0]],['软件',[42,18,0,12,28]],['银行',[8,72,18,2,0]],['地产',[8,10,68,14,0]],['电力',[5,7,3,82,3]]],n=['现金','应收／贷款','存货／证券','固定资产','无形资产'],c=['fbl','fpl','frl','fgl','fbh'];let s='';r.forEach((q,i)=>{let x=48;s+=tx(42,24+i*30,q[0],'end','fk');q[1].forEach((v,j)=>{const w=v/100*300;if(w>0){s+=rc(x,8+i*30,w-1,24,c[j]);if(w>20)s+=tx(x+w/2,24+i*30,v,'middle',c[j]==='fgl'||c[j]==='fbh'?'fk':'fw')}x+=w})});let x=12;n.forEach((t,j)=>{s+=rc(x,166,9,9,c[j])+tx(x+12,174,t,'start');x+=20+t.length*11.5});return svg(196,s+tx(180,192,'每 100 元资产的构成（示意，非真实公司）'),'五种行业的资产构成')};
FIG.aging=()=>gbar({h:200,t:'应收账款账龄（占比 %）',top:34,groups:[['未到期',[70,45]],['1–30 天',[18,22]],['31–90 天',[8,18]],['90 天以上',[4,15]]],cls:['fbl','frl'],leg:['健康的客户群','该警惕的客户群'],bw:30,label:'应收账款账龄分布对比'});
FIG.score=()=>{const r=[['收入增长',1,1,1],['毛利率',1,1,2],['收款和存货天数',1,1,3],['经营现金流',1,1,3],['自由现金流',1,2,3],['偿债能力',1,1,3],['资本回报率',1,1,2]],nm=['','好','留意','警告'],cl=['','fbl','fgl','frl'];let s=tx(174,14,'第 1 年','middle','fk')+tx(244,14,'第 2 年','middle','fk')+tx(314,14,'第 3 年','middle','fk');r.forEach((q,i)=>{const y=22+i*25;s+=tx(128,y+15,q[0],'end','fk');[1,2,3].forEach(k=>{s+=rc(75+k*70,y,58,20,cl[q[k]])+tx(104+k*70,y+14,nm[q[k]],'middle',q[k]===2?'fk':'fw')})});return svg(204,s,'青禾家电三年评分表')};

// ---------- 示例财报页 ----------
const el=id=>document.getElementById(id);
let mode='amt';const open={};
const par=v=>v<0?'('+Math.abs(v).toLocaleString('en-US')+')':v===0?'–':v.toLocaleString('en-US');
function cell(k,r,i){const v=r[2+i];if(mode==='amt')return par(v);
  if(mode==='pct'){const base=k==='balance'?Y[i].ta:Y[i].rev;const x=v/base*100;return v===0?'–':(x<0?'('+Math.abs(x).toFixed(1)+')':x.toFixed(1))}
  if(i===0)return'';const p=r[1+i];if(!p||p<0!==v<0)return'—';const g=(Math.abs(v)/Math.abs(p)-1)*100;return(g>=0?'+':'−')+Math.abs(g).toFixed(0)+'%'}
function stTable(k,t,note){return'<h2>'+t+'</h2><div class="tw"><table class="st"><tr><th>'+note+'</th><th class="r">第 1 年</th><th class="r">第 2 年</th><th class="r">第 3 年</th></tr>'+D[k].map(r=>'<tr class="'+r[5]+'"><td><button type="button" class="sb" data-r="'+r[0]+'" aria-expanded="'+!!open[r[0]]+'">'+r[1]+'</button></td>'+[0,1,2].map(i=>'<td class="r">'+cell(k,r,i)+'</td>').join('')+'</tr>'+(open[r[0]]?'<tr class="sx"><td colspan="4">'+r[6]+'</td></tr>':'')).join('')+'</table></div>'}
function renderSt(){if(!el('st-out'))return;const u=mode==='amt'?['百万元','百万元','百万元']:mode==='pct'?['占收入 %','占总资产 %','占收入 %']:['比上年','比上年','比上年'];
  el('st-out').innerHTML=stTable('income','利润表',u[0])+stTable('balance','资产负债表',u[1])+stTable('flow','现金流量表',u[2]);
  document.querySelectorAll('#st-mode button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===mode));
  const f=(v,d)=>fx(v,d),row=(n,fn)=>'<tr><td>'+n+'</td>'+R.concat(RB).map(r=>'<td class="r">'+fn(r)+'</td>').join('')+'</tr>';
  el('st-ratio').innerHTML='<div class="tw"><table class="st"><tr><th>比率</th><th class="r">第 1 年</th><th class="r">第 2 年</th><th class="r">第 3 年</th><th class="r">蓝杉</th></tr>'+[['毛利率',r=>p1(r.gm)],['营业利润率',r=>p1(r.om)],['净利率',r=>p1(r.nm)],['总资产回报率 ROA',r=>p1(r.roa)],['股本回报率 ROE',r=>p1(r.roe)],['投入资本回报率 ROIC',r=>p1(r.roic)],['应收账款天数',r=>f(r.dso,0)],['存货天数',r=>f(r.dio,0)],['应付账款天数',r=>f(r.dpo,0)],['现金循环周期（天）',r=>f(r.ccc,0)],['流动比率',r=>f(r.cur,2)],['速动比率',r=>f(r.quick,2)],['负债 ÷ 资产',r=>p1(r.lev)],['利息保障倍数',r=>f(r.cov)],['净负债 ÷ EBITDA',r=>r.nd<0?'净现金':f(r.ndE,2)],['自由现金流',r=>f(r.fcf,0)],['经营现金流 ÷ 净利润',r=>f(r.conv,2)]].map(q=>row(q[0],q[1])).join('')+'</table></div><p class="cap">比率一律用年末余额计算，方便对着报表验算。专业分析常用年初年末的平均数，结果会略有不同。</p>'}
document.addEventListener('click',e=>{const b=e.target.closest('.sb'),m=e.target.closest('#st-mode button');if(b){const k=b.dataset.r;open[k]=!open[k];renderSt();const n=document.querySelector('.sb[data-r="'+k+'"]');if(n)n.focus({preventScroll:true})}else if(m){mode=m.dataset.m;renderSt()}});

// ---------- 计算工具 ----------
const num=id=>parseFloat(el(id).value),out=(id,h)=>{el(id).innerHTML=h};
const kv=rows=>'<dl class="kv">'+rows.map(r=>'<div><dt>'+r[0]+'</dt><dd>'+r[1]+'</dd></div>').join('')+'</dl>';
const err=s=>'<p class="err">'+s+'</p>',say=s=>'<p class="say">'+s+'</p>',mo=(v,d)=>isFinite(v)?(v<0?'−':'')+Math.abs(+v.toFixed(d==null?0:d)).toLocaleString('en-US',{maximumFractionDigits:d==null?0:d}):'—';
const T1=['rev','cogs','op','int','ni','da','cash','ar','inv','ca','ta','ap','cl','debt','eq','cfo','capex'];
const src=n=>{const o=n==='b'?B:Y[+n];return Object.assign({},o,{debt:o.std+o.ltd,sga:o.sell+o.admin})};
function load(pre,keys,o){keys.forEach(k=>{const e=el(pre+k);if(e){e.value=o[k];e.dispatchEvent(new Event('input',{bubbles:true}))}})}
function t1(){const o={};T1.forEach(k=>o[k]=num('t1-'+k));if(T1.some(k=>isNaN(o[k])))return out('t1-out',err('请把所有格子填上数字，没有的填 0。'));if(!(o.rev>0&&o.ta>0&&o.cl>0&&o.cogs>0))return out('t1-out',err('收入、成本、总资产和流动负债要大于 0。'));
  const nd=o.debt-o.cash,eb=o.op+o.da,dso=o.ar/o.rev*365,dio=o.inv/o.cogs*365,dpo=o.ap/o.cogs*365,cov=o.int>0?o.op/o.int:Infinity,fcf=o.cfo-o.capex,w=[],g=[];
  const roe=o.eq>0?o.ni/o.eq:NaN,q=(o.cash+o.ar)/o.cl;
  if(o.eq<=0)w.push('股东权益是负数，资不抵债。');if(o.ni>0&&o.cfo<0)w.push('有利润，经营现金流却是负数。先查应收账款和存货。');else if(o.ni>0&&o.cfo<o.ni*.6)w.push('经营现金流不到净利润的六成，利润的含金量偏低。');else if(o.ni>0)g.push('经营现金流能跟上利润。');
  if(cov<3)w.push('营业利润不到利息的 3 倍，利率上升或生意转差时会很吃力。');else g.push(isFinite(cov)?'营业利润是利息的 '+fx(cov)+' 倍。':'没有利息负担。');if(q<.8)w.push('速动比率低于 0.8，短期付款要靠卖掉存货或继续借钱。');if(o.debt>0&&eb>0&&nd/eb>4)w.push('净负债超过 4 年的 EBITDA，负担偏重。');if(fcf<0)w.push('自由现金流为负，差额要靠借款、增资或存款来补。要分清是在扩张还是在失血。');
  out('t1-out','<h3>盈利</h3>'+kv([['毛利率',p1(1-o.cogs/o.rev)],['营业利润率',p1(o.op/o.rev)],['净利率',p1(o.ni/o.rev)],['ROA',p1(o.ni/o.ta)],['ROE',isNaN(roe)?'—':p1(roe)]])+'<h3>效率</h3>'+kv([['应收账款天数',fx(dso,0)],['存货天数',fx(dio,0)],['应付账款天数',fx(dpo,0)],['现金循环周期',fx(dso+dio-dpo,0)+' 天'],['资产周转',(o.rev/o.ta).toFixed(2)+' 次']])+'<h3>偿债</h3>'+kv([['流动比率',(o.ca/o.cl).toFixed(2)],['速动比率',q.toFixed(2)],['有息债务 ÷ 权益',o.eq>0?(o.debt/o.eq).toFixed(2):'—'],['利息保障倍数',isFinite(cov)?fx(cov)+' 倍':'无利息'],['净负债 ÷ EBITDA',nd<0?'净现金':eb>0?(nd/eb).toFixed(2):'—']])+'<h3>现金</h3>'+kv([['自由现金流',mo(fcf)],['经营现金流 ÷ 净利润',o.ni?(o.cfo/o.ni).toFixed(2):'—']])+
   (g.length?say('<b>还不错：</b>'+g.join('')):'')+(w.length?'<div class="warn"><b>值得追问</b>'+w.map(s=>'<p>'+s+'</p>').join('')+'</div>':'')+'<p class="hint">这些界线是一般制造和贸易业的经验值。银行、地产、零售各有不同的正常水平（第 25 章）。</p>')}
function t2(){const g=p=>({n:num('t2-n'+p)/100,a:num('t2-a'+p),e:num('t2-e'+p)}),A=g(1),C=g(2);if([A,C].some(o=>[o.n,o.a,o.e].some(isNaN))||A.a<=0||A.e<=0||C.a<=0||C.e<=0)return out('t2-out',err('六个数都要填，周转和乘数要大于 0。'));
  const r=o=>o.n*o.a*o.e,d1=(C.n-A.n)*A.a*A.e,d2=C.n*(C.a-A.a)*A.e,d3=C.n*C.a*(C.e-A.e);out('t2-out',kv([['甲的 ROE',p1(r(A))],['乙的 ROE',p1(r(C))],['差距',((r(C)-r(A))*100).toFixed(1)+' 个百分点']])+kv([['来自净利率',(d1*100).toFixed(1)],['来自资产周转',(d2*100).toFixed(1)],['来自杠杆',(d3*100).toFixed(1)]])+say('差距按“先换净利率、再换周转、最后换杠杆”的顺序拆开，三项相加等于总差距。'+(Math.abs(d3)>Math.abs(d1)+Math.abs(d2)?'这里主要是杠杆造成的，回报高不代表经营更好。':'')))}
function t3(){const rv=num('t3-rev'),c=num('t3-cogs'),a=num('t3-ar'),i=num('t3-inv'),p=num('t3-ap'),k=num('t3-k'),r=num('t3-r')/100;if(!(rv>0&&c>0)||[a,i,p,k,r].some(isNaN))return out('t3-out',err('收入和成本要大于 0，其余格子也要填。'));
  const s=a/rv*365,n=i/c*365,q=p/c*365,free=rv/365*k;out('t3-out',kv([['应收账款天数',fx(s,0)],['存货天数',fx(n,0)],['应付账款天数',fx(q,0)],['现金循环周期',fx(s+n-q,0)+' 天'],['目前垫着的营运资金',mo(a+i-p,1)],['收款快 '+fx(k,0)+' 天，释放现金',mo(free,1)],['每年省下利息',mo(free*r,2)]])+say('把“收款快几天”改成你觉得做得到的数字。这笔钱不用借，也不用付利息，只要把账收回来。'))}
const BK=['rev','cogs','ar','ca','ppe','ta','da','sga','cl','ltd'];
function t4(){const a={},p={};BK.forEach(k=>{a[k]=num('t4-a-'+k);p[k]=num('t4-p-'+k)});a.ni=num('t4-ni');a.cfo=num('t4-cfo');if(BK.some(k=>!(a[k]>=0)||!(p[k]>=0))||isNaN(a.ni)||isNaN(a.cfo)||!(a.rev>0&&p.rev>0&&a.ta>0&&p.ta>0&&p.ar>0&&p.sga>0&&a.rev>a.cogs))return out('t4-out',err('请把两年的数字填齐，收入要大于成本，应收账款和费用不能是 0。'));
  const x=F.beneish(a,p),n={DSRI:['应收账款相对收入','升高：可能提前或虚增收入'],GMI:['毛利率恶化','大于 1：毛利率变差，有美化的动机'],AQI:['其他资产占比','升高：可能把费用藏进资产，收购也会造成'],SGI:['收入增长','高增长的公司压力较大'],DEPI:['折旧放慢','大于 1：可能拉长了折旧年限'],SGAI:['费用占比','大于 1：费用控制变差'],TATA:['应计利润占资产','越高，利润里没有现金支撑的部分越多'],LVGI:['负债比率上升','大于 1：借得更多']};
  if(!isFinite(x.M))return out('t4-out',err('有一项的分母是 0，算不出来。通常是上一年没有“其他资产”，请检查总资产是否大于流动资产加固定资产。'));
  out('t4-out',kv([['M 分数',fx(x.M,2)],['常用界线','−1.78'],['结果',x.M>-1.78?'超过界线，值得细查':'没有超过界线']])+'<div class="tw"><table><tr><th>指标</th><th class="r">数值</th><th>怎么看</th></tr>'+Object.keys(n).map(k=>'<tr><td>'+n[k][0]+'</td><td class="r">'+x[k].toFixed(2)+'</td><td>'+n[k][1]+'</td></tr>').join('')+'</table></div>'+say('超过界线不等于造假。高速增长或刚做过收购的正常公司也常常超过。它的用处是告诉你先从哪里查起。'))}
function t5(){const m=el('t5-m').value,g=k=>num('t5-'+k),ca=g('ca'),cl=g('cl'),ta=g('ta'),re=g('re'),eb=g('ebit'),tl=g('tl'),rv=g('rev'),eq=g('eq'),mv=g('mv');if([ca,cl,ta,re,eb,tl,rv,eq,mv].some(isNaN)||!(ta>0&&tl>0))return out('t5-out',err('请把格子填齐，总资产和总负债要大于 0。'));
  const x=[(ca-cl)/ta,re/ta,eb/ta];let z,hi,lo;if(m==='1'){z=1.2*x[0]+1.4*x[1]+3.3*x[2]+.6*mv/tl+rv/ta;hi=2.99;lo=1.81}else if(m==='2'){z=.717*x[0]+.847*x[1]+3.107*x[2]+.42*eq/tl+.998*rv/ta;hi=2.9;lo=1.23}else{z=6.56*x[0]+3.26*x[1]+6.72*x[2]+1.05*eq/tl;hi=2.6;lo=1.1}
  out('t5-out',kv([['Z 分数',z.toFixed(2)],['安全区','高于 '+hi],['危险区','低于 '+lo],['落在',z>hi?'安全区':z<lo?'危险区':'灰色地带']])+say('这是根据历史上破产公司的特征总结出来的统计公式，只反映已公布的数字。它更适合用来看趋势：同一家公司的分数连年下降，比某一年的高低更值得注意。'))}
function t6(){const p=num('t6-p'),v=num('t6-v'),fxd=num('t6-f'),q=num('t6-q'),t=num('t6-t')||0;if(!(p>v)||!(v>=0)||!(fxd>=0)||!(q>=0))return out('t6-out',err('售价要高于单位变动成本，否则卖得越多亏得越多，没有保本点。'));
  const c=p-v,be=fxd/c,pr=q*c-fxd,dol=pr>0?q*c/pr:NaN,mx=Math.max(q,be)*1.4||10;out('t6-out',kv([['每件边际贡献',mo(c,2)+'（'+p1(c/p)+'）'],['保本销量',mo(Math.ceil(be-1e-9))+' 件'],['保本收入',mo(be*p)],['目前利润',mo(pr)],['安全边际',q>0?p1((q-be)/q):'—'],['要赚到目标利润',mo(Math.ceil((fxd+t)/c-1e-9))+' 件'],['经营杠杆',isNaN(dol)?'—':dol.toFixed(1)+' 倍']])+plot({x0:0,x1:mx,y0:0,y1:mx*p,h:200,L:48,xt:'销量',label:'收入与成本',fs:[[x=>p*x,'fl'],[x=>fxd+v*x,'fl2']],post:(X,Yy)=>dot(X(be),Yy(be*p),'fc',4)})+(isNaN(dol)?'':say('经营杠杆 '+dol.toFixed(1)+' 倍的意思：销量变动 1%，利润变动约 '+dol.toFixed(1)+'%，上升和下跌都一样。')))}
function t7(){const g=k=>num('t7-'+k),rv=g('rev'),gr=g('g')/100,wc=g('wc'),ppe=g('ppe'),nm=g('nm')/100,po=g('po')/100,eq=g('eq');if([rv,gr,wc,ppe,nm,po,eq].some(isNaN)||!(rv>0)||!(eq>0))return out('t7-out',err('请把格子填齐，收入和股东权益要大于 0。'));
  const need=(wc+ppe)*gr,keep=rv*(1+gr)*nm*(1-po),gap=need-keep,roe=rv*nm/eq,sg=roe*(1-po)/(1-roe*(1-po));out('t7-out',kv([['增长后的收入',mo(rv*(1+gr))],['要多投入的资金',mo(need,1)],['利润留下来的',mo(keep,1)],[gap>0?'缺口，要另外找钱':'有余，不用借钱',mo(Math.abs(gap),1)],['不提高负债比率的最高增长',p1(sg)]])+say(gr>sg?'计划的增长快过可持续增长率，差额只能靠多借、增资、少分红，或者把周转做快来补。':'计划的增长在自己供得起的范围内。')+'<p class="hint">假设营运资金和固定资产都随收入同比例增加。</p>')}
function t8(){const f0=num('t8-f'),g=num('t8-g')/100,r=num('t8-r')/100,gt=num('t8-gt')/100,n=Math.round(num('t8-n')),nd=num('t8-nd'),sh=num('t8-sh');if([f0,g,r,gt,nd].some(isNaN)||!(n>=1&&n<=15)||!(sh>0))return out('t8-out',err('请填齐，预测年数在 1 到 15 之间，股数要大于 0。'));if(r-gt<.01)return out('t8-out',err('折现率至少要比永续增长率高 1 个百分点，否则终值会大得没有意义。'));
  const d=F.dcf(f0,g,r,gt,n),rs=[r-.01,r,r+.01],gs=[gt-.005,gt,gt+.005];out('t8-out',kv([['前 '+n+' 年现金流的现值',mo(d.pv)],['终值的现值',mo(d.ptv)],['企业价值',mo(d.ev)],['减净负债后的股权价值',mo(d.ev-nd)],['每股价值',mo((d.ev-nd)/sh,2)],['终值占企业价值',p1(d.ptv/d.ev)]])+'<div class="tw"><table><tr><th>每股价值</th>'+rs.map(x=>'<th class="r">折现率 '+(x*100).toFixed(1)+'%</th>').join('')+'</tr>'+gs.map(q=>'<tr><td>永续增长 '+(q*100).toFixed(1)+'%</td>'+rs.map(x=>'<td class="r">'+(x-q>=.01?mo((F.dcf(f0,g,x,q,n).ev-nd)/sh,2):'—')+'</td>').join('')+'</tr>').join('')+'</table></div>'+say('看看表格里最高和最低差多少。只把两个假设各动一点点，结果就差这么多，所以估值应该说一个范围，不是一个数。'))}

function init(){renderSt();if(!el('t1-rev'))return;
  const on=(ids,f)=>{ids.forEach(id=>{const e=el(id);if(e){e.addEventListener('input',f);e.addEventListener('change',f)}});try{f()}catch(e){}};
  on(T1.map(k=>'t1-'+k),t1);on(['t2-n1','t2-a1','t2-e1','t2-n2','t2-a2','t2-e2'],t2);on(['t3-rev','t3-cogs','t3-ar','t3-inv','t3-ap','t3-k','t3-r'],t3);on(BK.flatMap(k=>['t4-a-'+k,'t4-p-'+k]).concat('t4-ni','t4-cfo'),t4);
  on(['m','ca','cl','ta','re','ebit','tl','rev','eq','mv'].map(k=>'t5-'+k),t5);on(['p','v','f','q','t'].map(k=>'t6-'+k),t6);on(['rev','g','wc','ppe','nm','po','eq'].map(k=>'t7-'+k),t7);on(['f','g','r','gt','n','nd','sh'].map(k=>'t8-'+k),t8);
  document.querySelectorAll('[data-load]').forEach(b=>b.addEventListener('click',()=>load('t1-',T1,src(b.dataset.load))));
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
