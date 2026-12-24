// 正文示意图（FIG）和计算工具。图一律按 360 宽的坐标画，手机上字不会太小。
(function(){
'use strict';
const B=window.B={};
// ---------- 金融公式 ----------
B.pmt=(P,r,n)=>r===0?P/n:P*r/(1-Math.pow(1+r,-n));                       // 每期还款额，r 为每期利率
B.bond=(F,c,y,n)=>{let p=0;for(let t=1;t<=n;t++)p+=F*c/Math.pow(1+y,t);return p+F/Math.pow(1+y,n)};
B.dur=(F,c,y,n)=>{let p=0,w=0;for(let t=1;t<=n;t++){const v=(F*c+(t===n?F:0))/Math.pow(1+y,t);p+=v;w+=v*t}return w/p};
B.effRate=(P,m,n)=>{let lo=0,hi=.2;for(let i=0;i<100;i++){const k=(lo+hi)/2;if(B.pmt(P,k,n)>m)hi=k;else lo=k}return(lo+hi)/2*12};
B.months=(P,r,m)=>{let b=P,n=0,I=0;while(b>.005&&n<1200){const i=b*r;if(m<=i)return null;I+=i;b=b+i-m;n++}return{n,I}};

// ---------- SVG 小工具 ----------
const W=360;
const svg=(h,inner,label)=>'<svg viewBox="0 0 '+W+' '+h+'" role="img" aria-label="'+label+'">'+inner+'</svg>';
const tx=(x,y,s,a,c)=>'<text x="'+(+x).toFixed(1)+'" y="'+(+y).toFixed(1)+'" text-anchor="'+(a||'middle')+'"'+(c?' class="'+c+'"':'')+'>'+s+'</text>';
const ln=(x1,y1,x2,y2,c)=>'<line x1="'+(+x1).toFixed(1)+'" y1="'+(+y1).toFixed(1)+'" x2="'+(+x2).toFixed(1)+'" y2="'+(+y2).toFixed(1)+'" class="'+(c||'fx')+'"/>';
const dot=(x,y,c,r)=>'<circle cx="'+(+x).toFixed(1)+'" cy="'+(+y).toFixed(1)+'" r="'+(r||3.5)+'" class="'+(c||'fa')+'"/>';
const rc=(x,y,w,h,c)=>'<rect x="'+(+x).toFixed(1)+'" y="'+(+y).toFixed(1)+'" width="'+Math.max(+w,0).toFixed(1)+'" height="'+Math.max(+h,0).toFixed(1)+'" rx="3" class="'+c+'"/>';
const box=(x,y,w,h,s,c)=>{const l=s.split('|');return rc(x,y,w,h,c||'fbo')+l.map((t,i)=>tx(x+w/2,y+h/2+4+(i-(l.length-1)/2)*14,t,'middle',i===0?'fk':'')).join('')};
const poly=(pts,c)=>'<polygon points="'+pts.map(p=>p[0].toFixed(1)+','+p[1].toFixed(1)).join(' ')+'" class="'+c+'"/>';
const HEAD={fl:'fa',fl2:'fb',fl3:'fc',fx:'fm'};
function arrow(x1,y1,x2,y2,c){c=c||'fx';const a=Math.atan2(y2-y1,x2-x1),h=7,w=.45;
  return ln(x1,y1,x2-Math.cos(a)*5,y2-Math.sin(a)*5,c)+poly([[x2,y2],[x2-h*Math.cos(a-w),y2-h*Math.sin(a-w)],[x2-h*Math.cos(a+w),y2-h*Math.sin(a+w)]],HEAD[c]||'fa')}
const nf=v=>{const a=Math.abs(v);return a>=1e6?+(v/1e6).toFixed(1)+' 百万':a>=1e4?+(v/1e4).toFixed(1)+' 万':String(+v.toFixed(a<10?2:0))};
const step=v=>{const r=Math.pow(10,Math.floor(Math.log10(v))),q=v/r;return(q<1.5?1:q<3.5?2:q<7.5?5:10)*r};
let uid=0;
function plot(o){
  const L=o.L||38,R=352,T=8,Bt=o.h-(o.xt?32:18),X=x=>L+(x-o.x0)/(o.x1-o.x0)*(R-L),Y=y=>Bt-(y-o.y0)/(o.y1-o.y0)*(Bt-T),id='bk'+(++uid);
  let s='<defs><clipPath id="'+id+'"><rect x="'+L+'" y="'+T+'" width="'+(R-L)+'" height="'+(Bt-T)+'"/></clipPath></defs>';
  if(!o.bare){const sx=step((o.x1-o.x0)/6),sy=step((o.y1-o.y0)/4);
    for(let k=Math.ceil(o.x0/sx-1e-9);k*sx<=o.x1+1e-9;k++)s+=tx(X(k*sx),Bt+13,(o.xf||nf)(k*sx));
    for(let k=Math.ceil(o.y0/sy-1e-9);k*sy<=o.y1+1e-9;k++){const v=k*sy;s+=ln(L,Y(v),R,Y(v),'fgd')+tx(L-4,Y(v)+4,(o.yf||nf)(v),'end')}}
  s+=ln(L,Bt,R,Bt)+ln(L,T,L,Bt);if(o.xt)s+=tx((L+R)/2,o.h-3,o.xt);
  s+='<g clip-path="url(#'+id+')">'+(o.pre?o.pre(X,Y,Bt):'');
  (o.fs||[]).forEach(p=>{let d='',pen=false;for(let i=0;i<=240;i++){const x=o.x0+(o.x1-o.x0)*i/240,y=p[0](x);if(!isFinite(y)){pen=false;continue}d+=(pen?'L':'M')+X(x).toFixed(1)+' '+Y(y).toFixed(1);pen=true}s+='<path d="'+d+'" class="'+(p[1]||'fl')+'"/>'});
  return svg(o.h,s+(o.post?o.post(X,Y,Bt):'')+'</g>'+(o.out?o.out(X,Y,Bt):''),o.label||'图');
}

// ---------- 正文示意图 ----------
const FIG=window.FIG={};
FIG.layers=()=>{const r=[['现金',70,'fpl'],['＋ 活期存款 ＝ M1',150,'fpl'],['＋ 定期、储蓄等存款 ＝ M2 / M3',300,'fbl']];let s='';
  r.forEach((q,i)=>{s+=rc(180-q[1]/2,12+i*38,q[1],32,q[2])+tx(180,32+i*38,q[0],'middle','fw')});
  return svg(150,s+tx(180,142,'越往上越容易花掉，越往下越接近“存着”'),'货币层次示意：现金、活期存款、定期存款')};
FIG.bondprice=()=>plot({x0:0,x1:10,y0:500,y1:1500,h:210,L:38,xt:'市场利率（%）',label:'债券价格与市场利率反向变动',fs:[[y=>B.bond(1000,.04,y/100,10)]],
  post:(X,Y)=>dot(X(4),Y(1000),'fb',4)+dot(X(6),Y(B.bond(1000,.04,.06,10)),'fc',4)+tx(X(4)+8,Y(1000)-6,'利率 4%，价格 1000','start','fto')+tx(X(6)+8,Y(B.bond(1000,.04,.06,10))-6,'利率 6%，价格 853','start','ftr')});
FIG.curve=()=>plot({x0:0,x1:10,y0:0,y1:6,h:200,xt:'期限（年）',yf:v=>v+'%',label:'三种收益率曲线形状',fs:[[x=>2+2.6*(1-Math.exp(-x/3)),'fl'],[()=>3.3,'fld'],[x=>4.9-1.9*(1-Math.exp(-x/3)),'fl3']],
  post:(X,Y)=>tx(X(9.8),Y(4.75),'正常：越长越高','end','ftp')+tx(X(9.8),Y(3.5),'平坦','end')+tx(X(9.8),Y(2.5),'倒挂：短期反而更高','end','ftr')});
FIG.interm=()=>svg(150,box(6,40,92,52,'存款人|短期、要安全、随时取')+box(134,30,92,72,'银行|汇集、筛选|监督、分散','fbx')+box(262,40,92,52,'借款人|长期、有风险、一次还不清')+
  arrow(98,58,134,58,'fl2')+arrow(226,58,262,58,'fl2')+arrow(262,76,226,76,'fl')+arrow(134,76,98,76,'fl')+tx(116,50,'存款','middle','fto')+tx(244,50,'贷款','middle','fto')+tx(116,116,'存款利息','middle','ftp')+tx(244,116,'贷款利息','middle','ftp')+tx(180,142,'两份利息之间的差额，是银行的主要收入'),'银行把短期存款转化为长期贷款');
FIG.bs=()=>{const h=150,y=20;return svg(200,tx(95,14,'资产（钱用到哪里）','middle','fk')+tx(265,14,'负债与资本（钱从哪里来）','middle','fk')+
  rc(30,y,130,h*.7,'fpl')+tx(95,y+h*.35+4,'贷款 70','middle','fw')+rc(30,y+h*.7+1,130,h*.2-1,'fbl')+tx(95,y+h*.8+4,'债券 20','middle','fw')+rc(30,y+h*.9+1,130,h*.1-1,'fgl')+tx(95,y+h*.95+4,'现金与央行存款 10','middle')+
  rc(200,y,130,h*.92,'fbl')+tx(265,y+h*.46+4,'存款与借入资金 92','middle','fw')+rc(200,y+h*.92+1,130,h*.08-1,'frl')+tx(265,y+h*.96+4,'资本 8','middle','fw')+
  tx(180,190,'两边永远相等：100 ＝ 92 ＋ 8'),'一家银行的简化资产负债表')};
FIG.mult=()=>plot({x0:0,x1:12.5,y0:0,y1:10000,h:200,L:44,xt:'第几轮',label:'存款逐轮创造并递减',
  pre:(X,Y,Bt)=>{let s='',c=0;for(let i=1;i<=12;i++){const v=1000*Math.pow(.9,i-1);c+=v;s+=rc(X(i-.4),Y(c),X(.8)-X(0),Bt-Y(c),'fbl')+rc(X(i-.4),Y(v),X(.8)-X(0),Bt-Y(v),'fpl')}return s},
  post:(X,Y)=>tx(X(.7),Y(8600),'蓝：累计存款　铜：当轮新增','start')});
FIG.corridor=()=>plot({x0:0,x1:10,y0:2,y1:3.5,h:200,yf:v=>v.toFixed(1)+'%',xf:()=>'',label:'利率走廊',
  fs:[[()=>3,'fl3'],[()=>2.5,'fl2'],[()=>2.75,'fld'],[x=>2.75+.09*Math.sin(x*2.1)+.05*Math.sin(x*5.3),'fl']],
  post:(X,Y)=>tx(X(.2),Y(3.06),'上限：银行向央行借钱的利率','start','ftr')+tx(X(.2),Y(2.39),'下限：银行把钱存在央行的利率','start','fto')+tx(X(5),Y(2.18),'铜色线：市场隔夜利率在走廊里波动','middle','ftp')});
FIG.trans=()=>svg(232,box(120,6,120,30,'央行调整政策利率','fbx')+arrow(180,36,180,54)+box(110,54,140,30,'银行间隔夜利率')+
  arrow(140,84,52,106)+arrow(165,84,137,106)+arrow(195,84,223,106)+arrow(220,84,308,106)+
  box(6,106,80,40,'存贷款利率|房贷、企贷')+box(96,106,80,40,'资产价格|债、股、房')+box(186,106,80,40,'汇率|进出口价格')+box(276,106,78,40,'预期|敢不敢花')+
  arrow(46,146,130,170)+arrow(136,146,160,170)+arrow(226,146,200,170)+arrow(314,146,230,170)+box(110,170,140,28,'总需求：消费、投资')+arrow(180,198,180,210)+tx(180,224,'产出、就业与通货膨胀','middle','fk'),'货币政策从政策利率传导到通胀的路径');
FIG.quantity=()=>plot({x0:0,x1:10,y0:0,y1:12,h:180,xt:'年数',yf:v=>String(v),label:'货币增速超过产出增速时物价上升',fs:[[t=>Math.pow(1.2,t),'fl'],[t=>Math.pow(1.03,t),'fl2'],[t=>Math.pow(1.2/1.03,t),'fl3']],
  post:(X,Y)=>tx(X(8.2),Y(6.6),'货币：每年 +20%','end','ftp')+tx(X(9.8),Y(2.2),'产出：每年 +3%','end','fto')+tx(X(9.8),Y(3.1),'物价','end','ftr')});
FIG.trilemma=()=>svg(200,poly([[180,28],[60,160],[300,160]],'fbx')+dot(180,28,'fa',5)+dot(60,160,'fa',5)+dot(300,160,'fa',5)+tx(180,16,'汇率稳定','middle','fk')+tx(60,180,'资本自由流动','middle','fk')+tx(300,180,'独立的货币政策','middle','fk')+
  tx(92,84,'香港','end','fto')+tx(268,84,'资本管制的国家','start','fto')+tx(180,152,'美国、英国、日本','middle','fto')+tx(180,196,'每个国家只能站在一条边上，同时得到两端的两样'),'不可能三角');
FIG.band=()=>plot({x0:0,x1:10,y0:95,y1:112,h:200,bare:true,label:'新加坡元名义有效汇率政策区间',fs:[[x=>100+.7*x+2.2,'fl2'],[x=>100+.7*x-2.2,'fl2'],[x=>100+.7*x,'fld'],[x=>100+.7*x+1.2*Math.sin(x*1.1)+.5*Math.sin(x*3.1),'fl']],
  post:(X,Y)=>tx(X(.3),Y(103.8),'区间上沿','start','fto')+tx(X(.3),Y(96.7),'区间下沿','start','fto')+tx(X(9.8),Y(100.6),'斜率：允许升值的速度','end')+tx(X(9.8),Y(98.9),'宽度：上下沿的距离　中点：整条区间的高低','end')});
FIG.tranche=()=>svg(196,box(6,50,96,84,'一千笔房贷|每月还款|汇集到一起')+arrow(102,92,138,92)+rc(138,20,120,56,'fbl')+tx(198,44,'优先级 80%','middle','fw')+tx(198,60,'最先拿钱，最后亏','middle','fw')+rc(138,80,120,40,'fpl')+tx(198,97,'中间级 15%','middle','fw')+tx(198,112,'居中','middle','fw')+rc(138,124,120,30,'frl')+tx(198,143,'劣后级 5%：先亏','middle','fw')+
  arrow(290,24,290,150,'fx')+tx(298,50,'现金从上','start')+tx(298,64,'往下流','start')+arrow(340,150,340,84,'fl3')+tx(334,170,'亏损从下往上吃','end','ftr')+tx(180,190,'违约不超过 5%，上面两层毫发无伤'),'资产证券化的分层结构');
FIG.payflow=()=>svg(196,box(6,14,84,34,'你（付款人）')+box(270,14,84,34,'商家（收款人）')+box(6,82,84,40,'你的银行|扣你的存款')+box(270,82,84,40,'商家的银行|加商家的存款')+box(120,140,120,40,'中央银行|两家银行的账户互划','fbx')+
  arrow(48,48,48,82,'fl2')+arrow(312,82,312,48,'fl2')+arrow(90,102,270,102)+tx(180,95,'清算：谁该付谁多少')+arrow(62,122,120,154,'fl')+arrow(240,154,298,122,'fl')+tx(180,132,'结算：真正转移央行货币','middle','ftp'),'一笔转账背后的清算和结算');
FIG.amort=()=>{const P=500000,r=.04/12,n=360,m=B.pmt(P,r,n);return plot({x0:0,x1:30,y0:0,y1:2600,h:200,L:42,xt:'还款第几年',yf:v=>String(v),label:'等额还款中利息和本金的构成',
  pre:(X,Y,Bt)=>{let s='',b=P;for(let y=0;y<30;y++){const i=b*r;s+=rc(X(y+.08),Y(i),X(.84)-X(0),Bt-Y(i),'frl')+rc(X(y+.08),Y(m),X(.84)-X(0),Y(i)-Y(m),'fbl');for(let k=0;k<12;k++){b=b+b*r-m}}return s},
  post:(X,Y)=>tx(X(15),Y(2470),'红：利息　蓝：本金　每月合计 2387','middle')})};
FIG.leverage=()=>{const bar=(x,cap,t,l)=>{const h=120;return rc(x,20,70,h*(1-cap),'fbl')+rc(x,20+h*(1-cap),70,h*cap,'frl')+tx(x+35,156,t,'middle','fk')+tx(x+35,171,l)};
  return svg(196,bar(24,.2,'资本 20%','资产跌 5%，资本剩 3/4')+bar(145,.1,'资本 10%','资本剩一半')+bar(266,.05,'资本 5%','资本归零')+tx(180,190,'红色是股东自己的钱：越薄，越经不起亏'),'三种杠杆水平下的资本垫')};

// ---------- 计算工具 ----------
const el=id=>document.getElementById(id),num=id=>parseFloat(el(id).value);
const out=(id,h)=>{el(id).innerHTML=h};
const kv=rows=>'<dl class="kv">'+rows.map(r=>'<div><dt>'+r[0]+'</dt><dd>'+r[1]+'</dd></div>').join('')+'</dl>';
const err=s=>'<p class="err">'+s+'</p>',say=s=>'<p class="say">'+s+'</p>';
const mo=(v,d)=>isFinite(v)?(+v.toFixed(d==null?2:d)).toLocaleString('en-US',{minimumFractionDigits:d==null?2:d,maximumFractionDigits:d==null?2:d}):'—';
const pc=(v,d)=>(v*100).toFixed(d==null?2:d)+'%';
const ym=n=>{const y=Math.floor(n/12),m=n%12;return(y?y+' 年':'')+(m?(y?' ':'')+m+' 个月':'')||'0'};

function t1(){const P=num('t1-p'),R=num('t1-r')/100,y=num('t1-y'),x=num('t1-x')||0;if(!(P>0)||!(R>=0)||!(y>0))return out('t1-out',err('请填写大于 0 的贷款额和年数，利率不能是负数。'));
  const n=Math.round(y*12),r=R/12,m=B.pmt(P,r,n),I=m*n-P,up=B.pmt(P,(R+.0025)/12,n);let h=kv([['每月还款',mo(m)],['总利息',mo(I,0)],['利息占贷款额',pc(I/P,0)],['利率升 0.25 个百分点后的月供',mo(up)+'（+'+mo(up-m)+'）']]);
  let e=null;if(x>0){e=B.months(P,r,m+x);h+=kv([['每月多还 '+mo(x,0)+' 后还清',ym(e.n)],['提早',ym(Math.max(n-e.n,0))],['少付利息',mo(I-e.I,0)]])}
  const bal=(t,k)=>{const q=t*12,v=r===0?P-k*q:P*Math.pow(1+r,q)-k*(Math.pow(1+r,q)-1)/r;return Math.max(v,0)};
  out('t1-out',h+plot({x0:0,x1:y,y0:0,y1:P*1.03,h:190,L:46,xt:'年',label:'贷款余额变化',fs:x>0?[[t=>bal(t,m+x),'fl2'],[t=>bal(t,m)]]:[[t=>bal(t,m)]]})+'<p class="hint">铜色线是按原计划还款时的剩余本金'+(x>0?'，蓝线是每月多还之后':'')+'。</p>')}
function t2(){const P=num('t2-p'),f=num('t2-r')/100,y=num('t2-y'),k=Math.round(num('t2-k'));if(!(P>0)||!(f>0)||!(y>0))return out('t2-out',err('贷款额、平息利率和年数都要大于 0。'));
  const n=Math.round(y*12),I=P*f*y,m=(P+I)/n,e=B.effRate(P,m,n);let h=kv([['每月还款',mo(m)],['总利息',mo(I)],['平息利率',pc(f)],['实际年利率（EIR）',pc(e)]]);
  if(k>0&&k<n){const left=n-k,reb=I*left*(left+1)/(n*(n+1)),pay78=m*left-reb;let b=P;for(let i=0;i<k;i++)b=b*(1+e/12)-m;
    h+='<h3>还了 '+k+' 期后提前结清</h3>'+kv([['78 法则：还要付',mo(pay78)],['余额递减法：还要付',mo(b)],['78 法则多付',mo(pay78-b)]])}
  out('t2-out',h+say('平息利率一直按最初的本金算利息，可是你欠的钱每个月都在变少，所以真实的借钱成本接近平息数字的两倍。比较贷款时只看实际年利率。'))}
function t3(){const F=1000,c=num('t3-c')/100,y=num('t3-y')/100,n=Math.round(num('t3-n')),d=num('t3-d')/100;if(!(c>=0)||!(y>-1)||!(n>0)||n>100||isNaN(d))return out('t3-out',err('请填写票面利率、市场利率和 1 到 100 之间的年数。'));
  const p=B.bond(F,c,y,n),D=B.dur(F,c,y,n),md=D/(1+y),p2=B.bond(F,c,y+d,n);
  out('t3-out',kv([['现在的价格（面值 1000）',mo(p)],['久期',D.toFixed(2)+' 年'],['利率变动后的价格',mo(p2)],['价格变化',pc(p2/p-1)],['用久期估算的变化',pc(-md*d)]])+
    plot({x0:0,x1:12,y0:0,y1:Math.max(B.bond(F,c,0,n),1100)*1.03,h:200,L:42,xt:'市场利率（%）',label:'价格与利率',fs:[[q=>B.bond(F,c,q/100,n)]],post:(X,Y)=>dot(X(y*100),Y(p),'fb',4)+dot(X((y+d)*100),Y(p2),'fc',4)})+
    say('利率'+(d>=0?'上升':'下降')+' '+Math.abs(d*100).toFixed(2)+' 个百分点，这只债券'+(p2>=p?'涨':'跌')+'约 '+Math.abs((p2/p-1)*100).toFixed(1)+'%。把年数改大再试一次：期限越长，跌得越多。'))}
function t4(){const M0=num('t4-m'),r=num('t4-r')/100,c=num('t4-c')/100;if(!(M0>0)||!(r>0&&r<=1)||!(c>=0&&c<1))return out('t4-out',err('初始存款要大于 0，留存比例在 0 到 100% 之间且不能为 0。'));
  let dep=M0,tot=0,rows='';for(let i=1;i<=6;i++){const lend=dep*(1-r);tot+=dep;rows+='<tr><td>第 '+i+' 轮</td><td class="r">'+mo(dep,0)+'</td><td class="r">'+mo(dep*r,0)+'</td><td class="r">'+mo(lend,0)+'</td></tr>';dep=lend*(1-c)}
  const k=1/(1-(1-r)*(1-c));out('t4-out','<div class="tw"><table><tr><th>轮次</th><th class="r">新增存款</th><th class="r">银行留存</th><th class="r">新增贷款</th></tr>'+rows+'<tr><td>前 6 轮合计</td><td class="r">'+mo(tot,0)+'</td><td></td><td></td></tr></table></div>'+kv([['一直继续下去，存款总额',mo(M0*k,0)],['放大倍数',k.toFixed(2)+' 倍']])+
    say('这是教科书的简化模型。现实中银行先放贷、后找准备金，真正的限制是资本、监管、利率，以及有没有值得贷的客户（第 7 章）。'))}
function t5(){const L=num('t5-l'),S=num('t5-s'),C=num('t5-c'),D=num('t5-d'),lo=num('t5-lo')/100,dr=num('t5-dr'),du=num('t5-du'),w=num('t5-w')/100;if(![L,S,C,D].every(v=>v>=0)||![lo,dr,du,w].every(isFinite))return out('t5-out',err('请把所有格子填上数字。'));
  const A=L+S+C,E=A-D;if(!(E>0))return out('t5-out',err('存款不能超过资产总额，否则这家银行一开始就已经资不抵债。'));
  const l1=L*lo,l2=S*Math.min(du*dr/100,1),E2=E-l1-l2,need=D*w,cash=C,sell=Math.max(need-cash,0),sec=S-l2;
  const v1=E2<=0?'<b>资不抵债</b>：亏损超过了股东的钱，存款开始有损失风险。':E2/(A-l1-l2)<.03?'资本所剩无几，监管机构会要求增资或限制业务。':'资本挡住了亏损。';
  const v2=sell<=0?'现金足够应付提款。':sell<=sec?'现金不够，要卖出约 '+mo(sell,1)+' 的债券，账面上的亏损会变成真的亏损。':'卖光债券也不够付，只能向央行借钱或倒闭。';
  out('t5-out',kv([['资产总额',mo(A,1)],['原来的资本',mo(E,1)+'（'+pc(E/A,1)+'）'],['贷款亏损',mo(l1,2)],['债券跌价',mo(l2,2)],['剩余资本',mo(E2,2)],['要付出的提款',mo(need,1)]])+say(v1+' '+v2))}
function t6(){const P=num('t6-p'),i=num('t6-i')/100,g=num('t6-g')/100,y=num('t6-y');if(!(P>0)||isNaN(i)||isNaN(g)||g<=-1||!(y>0))return out('t6-out',err('请填写金额、利率、通胀率和年数。'));
  const re=(1+i)/(1+g)-1,N=P*Math.pow(1+i,y),RV=P*Math.pow(1+re,y),C=P/Math.pow(1+g,y);
  out('t6-out',kv([['实际利率',pc(re)],['简算：名义 − 通胀',pc(i-g)],[y+' 年后账面金额',mo(N,0)],['相当于今天的购买力',mo(RV,0)],['如果放现金不动，购买力剩',mo(C,0)]])+
    plot({x0:0,x1:y,y0:0,y1:Math.max(N,P)*1.06,h:190,L:46,xt:'年',label:'账面金额与购买力',fs:[[t=>P*Math.pow(1+i,t)],[t=>P*Math.pow(1+re,t),'fl2'],[t=>P/Math.pow(1+g,t),'fl3']]})+'<p class="hint">铜线是账面金额，蓝线是存款的真实购买力，红线是现金的购买力。</p>')}
function t7(){const p=num('t7-p'),t=num('t7-t'),r=num('t7-r'),g=num('t7-g');if([p,t,r,g].some(isNaN))return out('t7-out',err('四个数都要填。'));
  const i=r+p+.5*(p-t)+.5*g;out('t7-out',kv([['泰勒规则建议的利率',i.toFixed(2)+'%'],['中性水平（通胀达标、无缺口）',(r+t).toFixed(2)+'%'],['对应的实际利率',(i-p).toFixed(2)+'%']])+
    say(i>r+t+.01?'建议利率高于中性水平：经济偏热，应当收紧。':i<r+t-.01?'建议利率低于中性水平：经济偏冷，应当放松。':'建议利率正好是中性水平。')+'<p class="hint">算式：中性实际利率 + 通胀 + 0.5 ×（通胀 − 目标）+ 0.5 × 产出缺口。这只是经验公式，央行参考它，但不照着它定利率。</p>')}
function t8(){const S=num('t8-s'),d=num('t8-d')/100,fr=num('t8-f')/100,m=num('t8-m');if(!(S>0)||isNaN(d)||isNaN(fr)||!(m>0))return out('t8-out',err('请填写即期汇率、两国利率和月数。'));
  const F=S*(1+d*m/12)/(1+fr*m/12);out('t8-out',kv([['理论远期汇率',F.toFixed(4)],['与即期相比',(F>=S?'+':'')+pc(F/S-1)]])+say(F<S?'外币利率较高，所以远期的外币更便宜。多赚的利息，正好被汇率的折让抵消。':F>S?'本币利率较高，所以远期的外币更贵。':'两国利率相同，远期等于即期。'))}
function t8b(){const mid=num('t8-mid'),q=num('t8-q'),a=num('t8-a'),fee=num('t8-fee')||0;if(!(mid>0)||!(q>0)||!(a>0))return out('t8-out2',err('请填写中间价、给你的价和换汇金额。'));
  const loss=a*Math.abs(mid-q),tot=loss+fee;out('t8-out2',kv([['价差造成的隐藏成本',mo(loss)],['加上手续费，总成本',mo(tot)],['占金额',pc(tot/(a*mid))]])+say('只写“零手续费”的换汇，成本往往藏在价差里。把对方给的价和同一时刻的中间价一比就看得出来。'))}

function init(){if(!el('t1-p'))return;
  [[['t1-p','t1-r','t1-y','t1-x'],t1],[['t2-p','t2-r','t2-y','t2-k'],t2],[['t3-c','t3-y','t3-n','t3-d'],t3],[['t4-m','t4-r','t4-c'],t4],[['t5-l','t5-s','t5-c','t5-d','t5-lo','t5-dr','t5-du','t5-w'],t5],[['t6-p','t6-i','t6-g','t6-y'],t6],[['t7-p','t7-t','t7-r','t7-g'],t7],[['t8-s','t8-d','t8-f','t8-m'],t8],[['t8-mid','t8-q','t8-a','t8-fee'],t8b]]
    .forEach(g=>{g[0].forEach(id=>{el(id).addEventListener('input',g[1]);el(id).addEventListener('change',g[1])});try{g[1]()}catch(e){}});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
