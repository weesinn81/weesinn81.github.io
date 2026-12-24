// 正文示意图。图一律按 360 宽的坐标画，手机上字不会太小。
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
function plot(o){const L=o.L||38,Rr=352,T=8,Bt=o.h-(o.xt?32:18),X=x=>L+(x-o.x0)/(o.x1-o.x0)*(Rr-L),Yy=y=>Bt-(y-o.y0)/(o.y1-o.y0)*(Bt-T),id='cd'+(++uid);
  let s='<defs><clipPath id="'+id+'"><rect x="'+L+'" y="'+T+'" width="'+(Rr-L)+'" height="'+(Bt-T)+'"/></clipPath></defs>';const sx=step((o.x1-o.x0)/6),sy=step((o.y1-o.y0)/4);
  for(let k=Math.ceil(o.x0/sx-1e-9);k*sx<=o.x1+1e-9;k++)s+=tx(X(k*sx)>Rr-8?356:X(k*sx),Bt+13,(o.xf||nf)(k*sx),X(k*sx)>Rr-8?'end':'middle');
  for(let k=Math.ceil(o.y0/sy-1e-9);k*sy<=o.y1+1e-9;k++){const v=k*sy;s+=ln(L,Yy(v),Rr,Yy(v),'fgd')+tx(L-4,Yy(v)+4,(o.yf||nf)(v),'end')}
  s+=ln(L,Yy(Math.max(o.y0,0)),Rr,Yy(Math.max(o.y0,0)))+ln(L,T,L,Bt);if(o.xt)s+=tx((L+Rr)/2,o.h-3,o.xt);s+='<g clip-path="url(#'+id+')">'+(o.pre?o.pre(X,Yy,Bt):'');
  (o.fs||[]).forEach(p=>{let d='',pen=false;for(let i=0;i<=240;i++){const x=o.x0+(o.x1-o.x0)*i/240,y=p[0](x);if(!isFinite(y)){pen=false;continue}d+=(pen?'L':'M')+X(x).toFixed(1)+' '+Yy(y).toFixed(1);pen=true}s+='<path d="'+d+'" class="'+(p[1]||'fl')+'"/>'});
  return svg(o.h,s+(o.post?o.post(X,Yy,Bt):'')+'</g>',o.label||'图')}


const mono=(x,y,s,a,c)=>tx(x,y,s,a,c).replace('<text ','<text style="font-family:var(--mono)" ');
const cells=(x,y,w,a,c)=>a.map((t,i)=>rc(x+i*w,y,w-3,34,(c&&c(i))||'fbo')+mono(x+i*w+(w-3)/2,y+22,t,'middle','fk')).join('');
const FIG=window.FIG={};
FIG.flow=()=>svg(232,box(105,6,150,30,'总额 = 0','fbx')+arrow(180,36,180,54)+poly([[180,54],[262,80],[180,106],[98,80]],'fbh')+tx(180,84,'还有单吗？','middle','fk')+arrow(180,106,180,128,'fl')+tx(188,120,'有','start','ftp')+box(105,128,150,32,'总额 = 总额 + 金额')+'<path d="M105 144H40V80H92" class="fl"/>'+poly([[98,80],[90,76],[90,84]],'fa')+'<path d="M262 80H320V190H262" class="fl2"/>'+poly([[256,190],[264,186],[264,194]],'fb')+tx(290,74,'没有','middle','fto')+box(105,174,150,32,'减开支，印出结果','fbx')+tx(180,226,'同一件事重复做，直到没有单为止'),'算账程序的流程图');
FIG.index=()=>svg(150,cells(22,40,53,'PYTHON'.split(''),i=>i<3?'fbx':'fbo')+'012345'.split('').map((t,i)=>mono(47+i*53,30,t,'middle','ftp')).join('')+[-6,-5,-4,-3,-2,-1].map((t,i)=>mono(47+i*53,92,String(t).replace('-','−'),'middle','fto')).join('')+ln(22,102,178,102,'fl')+tx(100,120,'s[0:3] 取到 PYT，不包括编号 3','middle','ftp').replace('x="100.0"','x="118.0"')+tx(180,142,'上面从头数，下面从尾数'),'字符串的编号');
FIG.branch=()=>svg(206,box(130,4,100,28,'score = 72','fbx')+arrow(180,32,180,46)+poly([[180,46],[250,70],[180,94],[110,70]],'fbh')+tx(180,74,'≥ 80 ？','middle','fk')+arrow(250,70,284,70,'fl')+tx(266,62,'是','middle','ftp')+box(284,55,70,30,'优秀')+arrow(180,94,180,110,'fl2')+tx(188,106,'否','start','fto')+poly([[180,110],[250,134],[180,158],[110,134]],'fbh')+tx(180,138,'≥ 60 ？','middle','fk')+arrow(250,134,284,134,'fl')+tx(266,126,'是','middle','ftp')+box(284,119,70,30,'及格','fbx')+arrow(110,134,76,134,'fl2')+tx(92,126,'否','middle','fto')+box(6,119,70,30,'再努力')+tx(180,190,'第一个成立的就执行，其余全部跳过'),'条件判断的流程');
FIG.loop=()=>{const a=[120,85,230,40,195];let t=0,s='';a.forEach((v,i)=>{t+=v;const y=34+i*24;s+=mono(40,y,'第 '+(i+1)+' 圈','middle')+mono(108,y,v,'middle','ftp')+arrow(134,y-4,166,y-4,'fx')+mono(210,y,(t-v)+' + '+v,'middle')+arrow(252,y-4,280,y-4,'fx')+mono(312,y,t,'middle','fk')});return svg(168,tx(40,14,'圈','middle','fk')+tx(108,14,'s','middle','fk')+tx(210,14,'total + s','middle','fk')+tx(312,14,'新的 total','middle','fk')+s+tx(180,160,'每一圈都把新的一笔加进去'),'累计变量每一圈的变化')};
FIG.func=()=>svg(120,box(8,30,92,48,'100|0.08')+arrow(100,54,132,54,'fl')+box(134,22,104,64,'with_tax|price, rate','fbx')+arrow(238,54,270,54,'fl2')+box(272,30,80,48,'108.0','fbh')+tx(54,98,'参数进去')+tx(186,106,'中间怎样做，外面不用管')+tx(312,98,'返回值出来'),'函数是一台机器');
FIG.dict=()=>{const r=[['"茶"','20'],['"咖啡"','5'],['"糖"','0']];return svg(150,tx(80,16,'键（不能重复）','middle','fk')+tx(262,16,'值（什么都可以）','middle','fk')+r.map((q,i)=>rc(20,26+i*34,120,28,'fbx')+mono(80,45+i*34,q[0],'middle','fk')+arrow(140,40+i*34,202,40+i*34,'fl')+rc(204,26+i*34,116,28,'fbo')+mono(262,45+i*34,q[1],'middle','fk')).join('')+tx(180,146,'给我键，直接找到值，不用从头翻'),'字典的键和值')};
FIG.nest=()=>{const h=['no','client','amount','paid'],d=[['A001','明记','1200','True'],['A002','大华','850','False'],['A003','明记','430','False']];return svg(166,h.map((t,i)=>mono(72+i*76,18,t,'middle','ftp')).join('')+d.map((r,j)=>mono(16,45+j*36,'['+j+']','middle','fto')+rc(32,26+j*36,320,30,j===1?'fbh':'fbo')+r.map((t,i)=>mono(72+i*76,46+j*36,t,'middle',j===1&&i===1?'fk':'')).join('')).join('')+mono(180,158,'invoices[1]["client"] → "大华"','middle','fk'),'列表里放字典，就是一张表')};
FIG.comp=()=>svg(112,rc(12,30,96,34,'fbx')+rc(114,30,124,34,'fbo')+rc(244,30,104,34,'fbh')+mono(60,52,'n * 2','middle','fk')+mono(176,52,'for n in nums','middle','fk')+mono(296,52,'if n > 4','middle','fk')+tx(60,84,'③ 要什么','middle','ftp')+tx(176,84,'① 从哪里来')+tx(296,84,'② 什么条件','middle','fto')+tx(180,106,'写的次序和执行的次序不同'),'推导式的三个部分');
FIG.tdd=()=>svg(150,box(124,6,112,40,'① 写测试|先失败','fbh')+box(236,92,112,40,'② 写代码|刚好通过','fbx')+box(12,92,112,40,'③ 整理|保持通过')+arrow(236,36,290,90,'fl2')+arrow(236,112,128,112,'fl')+arrow(70,92,124,38,'fx'),'先写测试的循环');
FIG.cls=()=>svg(176,box(110,6,140,62,'类 Account|owner, balance|deposit(), withdraw()','fbx')+arrow(150,68,90,100,'fl')+arrow(210,68,270,100,'fl')+box(20,102,130,46,'a|Ali，120')+box(210,102,130,46,'b|Mei，20')+tx(180,170,'一张蓝图，两个对象，各有各的余额'),'类与对象');
FIG.refs=()=>svg(156,box(16,14,50,30,'a','fbx')+box(16,58,50,30,'b','fbx')+box(16,102,50,30,'c','fbh')+arrow(66,29,140,42,'fl')+arrow(66,73,140,54,'fl')+arrow(66,117,140,117,'fl2')+cells(144,32,48,['1','2','3','4'])+cells(144,100,42,['1','2','3','4','5'])+tx(238,86,'a 和 b 是同一个列表','middle','ftp')+tx(248,152,'c 是另一份','middle','fto'),'两个名字指向同一个列表');
FIG.binary=()=>{const b='11001101'.split(''),p=[128,64,32,16,8,4,2,1];return svg(126,b.map((t,i)=>mono(38+i*41,18,p[i],'middle')+rc(20+i*41,26,37,36,t==='1'?'fpl':'fbo')+mono(38+i*41,50,t,'middle',t==='1'?'fw':'')).join('')+mono(180,90,'128 + 64 + 8 + 4 + 1 = 205','middle','fk')+tx(180,116,'是 1 的位置才加进来'),'205 的二进制表示')};
FIG.bigo=()=>plot({x0:0,x1:50,y0:0,y1:600,h:230,L:34,xt:'数据量 n',label:'不同复杂度的增长',fs:[[x=>x*x,'fl3'],[x=>x>1?x*Math.log2(x):0,'fl2'],[x=>x,'fl'],[()=>6,'fld']],post:(X,Y)=>tx(X(21),Y(540),'O(n²)','end','ftr')+tx(X(48),Y(330),'O(n log n)','end','fto')+tx(X(48),Y(75),'O(n)','end','ftp')+tx(X(20),Y(-1)-14,'','middle')+tx(X(8),Y(28),'O(1)','start')});
FIG.bsearch=()=>{const a=[2,5,8,12,16,23,38,56,72,91],w=33,x=16,row=(y,lo,hi,m)=>a.map((v,i)=>rc(x+i*w,y,w-3,28,i===m?'fpl':i>=lo&&i<=hi?'fbx':'fgd')+mono(x+i*w+15,y+19,v,'middle',i===m?'fw':i>=lo&&i<=hi?'fk':'')).join('');return svg(172,tx(16,14,'找 23','start','fk')+row(22,0,9,4)+tx(16,66,'中间是 16，太小，丢掉左半边','start')+row(74,5,9,7)+tx(16,118,'中间是 56，太大，丢掉右半边','start')+row(126,5,6,5)+tx(16,170,'找到了，只看了三次','start','ftp'),'二分查找的三步')};
FIG.recur=()=>svg(166,[['factorial(4)','4 × 6 = 24'],['factorial(3)','3 × 2 = 6'],['factorial(2)','2 × 1 = 2'],['factorial(1)','1']].map((q,i)=>rc(20+i*22,8+i*34,150,28,i===3?'fbh':'fbx')+mono(95+i*22,27+i*34,q[0],'middle','fk')+mono(302,27+i*34,q[1],'middle','fto')).join('')+arrow(14,14,58,136,'fl')+arrow(352,136,352,16,'fl2')+tx(180,162,'一层一层进去，碰到最小的，再一层一层回来'),'递归的展开与返回');
FIG.http=()=>svg(166,box(8,36,96,92,'浏览器|HTML 内容|CSS 样子|JS 动作','fbx')+box(256,36,96,46,'服务器|规则、权限','fbh')+box(256,104,96,34,'数据库')+arrow(104,54,256,54,'fl')+arrow(256,74,104,74,'fl2')+arrow(304,82,304,104,'fx')+tx(180,46,'请求 GET /menu','middle','ftp')+tx(180,92,'回应 200 + HTML','middle','fto')+tx(180,158,'每一张图片、每一个文件，都是另一次请求'),'浏览器与服务器的往返');
FIG.tables=()=>{const t=(x,y,n,h,r,w)=>tx(x,y,n,'start','fk')+h.map((q,i)=>mono(x+w[i],y+20,q,'start','ftp')).join('')+r.map((l,j)=>rc(x-4,y+27+j*24,w[w.length-1],21,'fbo')+l.map((q,i)=>mono(x+w[i],y+42+j*24,q,'start')).join('')).join('');return svg(162,t(14,16,'clients',['id','name'],[['1','明记'],['2','大华'],['3','福记']],[0,40,112])+t(160,16,'orders',['no','client_id','amount'],[['A1','1','300'],['A2','2','80'],['A3','1','950']],[0,36,116,192])+'<path d="M154 54H124" class="fl2"/>'+'<path d="M154 102C136 102 142 58 124 56" class="fl2"/>'+tx(180,154,'订单只记客户编号，客户资料只存一次'),'两张表用编号连接')};
FIG.git=()=>svg(130,ln(24,50,336,50,'fl')+[40,110,250,320].map(x=>dot(x,50,'fa',7)).join('')+'<path d="M110 50C130 50 130 96 150 96H210C232 96 230 50 250 50" class="fl2"/>'+dot(155,96,'fb',7)+dot(205,96,'fb',7)+tx(40,34,'第一版')+tx(110,34,'修正')+tx(250,34,'合并')+tx(320,34,'发布')+tx(180,118,'分支：试新功能，不影响主线','middle','fto')+tx(24,72,'主线','start','ftp'),'提交、分支与合并');
FIG.pipe=()=>svg(132,box(6,30,100,56,'读取|文字 → 干净数据|坏的挑出来','fbx')+arrow(106,58,128,58,'fl')+box(130,30,100,56,'计算|不碰文件|不印东西','fbh')+arrow(230,58,252,58,'fl')+box(254,30,100,56,'输出|报表、信息','fbx')+tx(56,106,'换成 Excel，只改这里')+tx(180,122,'最值得测试','middle','fk')+tx(304,106,'换成电邮，只改这里'),'程序分成读取、计算、输出三段');
})();
