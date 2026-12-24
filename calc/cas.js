// 迷你代数系统：解析、求值、求导（记录用了哪条法则）、化简、输出成公式。
(function(){
'use strict';
const FN={asin:Math.asin,acos:Math.acos,atan:Math.atan,sinh:Math.sinh,cosh:Math.cosh,sqrt:Math.sqrt,sin:Math.sin,cos:Math.cos,tan:Math.tan,exp:Math.exp,abs:Math.abs,ln:Math.log,log:Math.log};
const FK=Object.keys(FN).sort((a,b)=>b.length-a.length);
const N=v=>({t:'n',v}),X={t:'x'},E={t:'c',c:'e'},PI={t:'c',c:'π'};
const B=(t,a,b)=>({t,a,b}),G=(f,a)=>({t:'f',f,a});
function parse(src){const s=String(src).replace(/\s+/g,'').replace(/（/g,'(').replace(/）/g,')').replace(/[×·]/g,'*').replace(/÷/g,'/').replace(/−/g,'-').replace(/π/g,'pi').replace(/\*\*/g,'^').replace(/²/g,'^2').replace(/³/g,'^3').replace(/arc(sin|cos|tan)/g,'a$1').toLowerCase();let i=0;if(!s)throw Error('空');
  const expr=()=>{let a=term();while(s[i]==='+'||s[i]==='-'){const o=s[i++];a=B(o,a,term())}return a};
  const term=()=>{let a=un();for(;;){if(s[i]==='*'||s[i]==='/'){const o=s[i++];a=B(o,a,un())}else if(i<s.length&&/[a-z0-9.(]/.test(s[i]))a=B('*',a,pw());else return a}};
  const un=()=>{if(s[i]==='-'){i++;return B('*',N(-1),un())}if(s[i]==='+'){i++;return un()}return pw()};
  const pw=()=>{const a=at();if(s[i]==='^'){i++;return B('^',a,un())}return a};
  const at=()=>{if(s[i]==='('){i++;const a=expr();if(s[i]!==')')throw Error('括号没有配对');i++;return a}
    const m=/^(\d+\.?\d*|\.\d+)/.exec(s.slice(i));if(m){i+=m[0].length;return N(+m[0])}
    for(const k of FK)if(s.startsWith(k,i)){i+=k.length;if(s[i]!=='(')throw Error(k+' 后面要有括号');i++;const a=expr();if(s[i]!==')')throw Error('括号没有配对');i++;return k==='sqrt'?B('^',a,B('/',N(1),N(2))):k==='exp'?B('^',E,a):G(k==='log'?'ln':k,a)}
    if(s.startsWith('pi',i)){i+=2;return PI}if(s[i]==='x'){i++;return X}if(s[i]==='e'){i++;return E}throw Error('看不懂“'+(s[i]||'结尾')+'”')};
  const r=expr();if(i<s.length)throw Error('看不懂“'+s[i]+'”');return r}
const ev=(n,x)=>{switch(n.t){case'n':return n.v;case'x':return x;case'c':return n.c==='e'?Math.E:Math.PI;case'+':return ev(n.a,x)+ev(n.b,x);case'-':return ev(n.a,x)-ev(n.b,x);case'*':return ev(n.a,x)*ev(n.b,x);case'/':return ev(n.a,x)/ev(n.b,x);case'^':{const a=ev(n.a,x),b=ev(n.b,x);if(a<0&&n.b.t==='/'&&n.b.b.t==='n'&&n.b.b.v%2===1&&n.b.a.t==='n')return(n.b.a.v%2?-1:1)*Math.pow(-a,b);return Math.pow(a,b)}case'f':return FN[n.f](ev(n.a,x))}};
const has=n=>n.t==='x'||(n.a&&has(n.a))||(n.b&&has(n.b))||false;
// ---- 有理数 ----
const gcd=(a,b)=>{a=Math.abs(a);b=Math.abs(b);while(b){[a,b]=[b,a%b]}return a||1};
const Q=(p,q)=>{q=q||1;if(q<0){p=-p;q=-q}if(!Number.isInteger(p)||!Number.isInteger(q)){for(let k=1;k<=1000;k*=10)if(Math.abs(p*k-Math.round(p*k))<1e-9&&Math.abs(q*k-Math.round(q*k))<1e-9){p=Math.round(p*k);q=Math.round(q*k);break}}const g=Number.isInteger(p)&&Number.isInteger(q)?gcd(p,q):1;return[p/g,q/g]};
const qa=(a,b)=>Q(a[0]*b[1]+b[0]*a[1],a[1]*b[1]),qm=(a,b)=>Q(a[0]*b[0],a[1]*b[1]);
const qn=q=>q[1]===1?N(q[0]):B('/',N(q[0]),N(q[1]));
const asQ=n=>n.t==='n'?Q(n.v):n.t==='/'&&n.a.t==='n'&&n.b.t==='n'&&n.b.v?Q(n.a.v,n.b.v):null;
// ---- 化简：和 = Σ 系数×Π 底^指数 ----
const key=n=>n.t==='n'?String(n.v):n.t==='x'?'x':n.t==='c'?n.c:n.t==='f'?n.f+'('+key(n.a)+')':'('+key(n.a)+n.t+key(n.b)+')';
function prod(n){ // {c:有理系数, m:Map key->[底,指数节点]}
  const r={c:[1,1],m:new Map()};const put=(b,e)=>{const k=key(b),o=r.m.get(k);const ne=o?simp(B('+',o[1],e)):e;const q=asQ(ne);if(q&&q[0]===0)r.m.delete(k);else r.m.set(k,[b,ne])};
  const go=(n,e)=>{const eq=asQ(e);if(n.t==='*'){go(n.a,e);go(n.b,e)}else if(n.t==='/'){const q=asQ(n);if(q){go(N(q[0]),e);if(q[1]!==1)go(N(q[1]),simp(B('*',N(-1),e)))}else{go(n.a,e);go(n.b,simp(B('*',N(-1),e)))}}
    else if(n.t==='n'){if(eq&&eq[1]===1&&Math.abs(eq[0])<20&&n.v!==0){let v=[1,1],b=Q(n.v);for(let i=0;i<Math.abs(eq[0]);i++)v=qm(v,b);r.c=qm(r.c,eq[0]<0?Q(v[1],v[0]):v)}else if(n.v===0)r.c=[0,1];else if(n.v!==1)put(n,e)}
    else if(n.t==='^'){const iq=asQ(n.b);if(iq||!eq||eq[1]===1)go(n.a,simp(B('*',n.b,e)));else put(n,e)}
    else put(n,e)};
  go(n,N(1));return r}
function build(c,m){const nu=[],de=[];m.forEach(([b,e])=>{const q=asQ(e);if(q&&q[0]<0)de.push(pwr(b,qn([-q[0],q[1]])));else nu.push(pwr(b,e))});
  const rank=n=>n.t==='c'?0:n.t==='x'||n.t==='^'&&n.a.t==='x'?1:n.t==='^'&&n.a.t==='c'?3:n.t==='f'||n.t==='^'&&n.a.t==='f'?4:2;nu.sort((a,b)=>rank(a)-rank(b));de.sort((a,b)=>rank(a)-rank(b));
  let a=nu.reduce((x,y)=>x?B('*',x,y):y,null),d=de.reduce((x,y)=>x?B('*',x,y):y,null);const p=c[0],q=c[1];
  if(d){let top=a?(p===1?a:p===-1?a:B('*',N(Math.abs(p)),a)):N(Math.abs(p));let r=B('/',top,q===1?d:B('*',N(q),d));return p<0?B('*',N(-1),r):r}
  if(!a)return qn(c);if(q!==1)return B('*',qn(c),a);return p===1?a:B('*',N(p),a)}
const pwr=(b,e)=>{const q=asQ(e);return q&&q[0]===1&&q[1]===1?b:B('^',b,e)};
function terms(n,sg,out){if(n.t==='+'){terms(n.a,sg,out);terms(n.b,sg,out)}else if(n.t==='-'){terms(n.a,sg,out);terms(n.b,-sg,out)}else{const r=prod(n);
    // 系数乘一个和：展开成项（只在底是和、指数为 1、且没有其他因子时）
    const v=[...r.m.values()];if(v.length===1&&(v[0][0].t==='+'||v[0][0].t==='-')&&key(v[0][1])==='1'){const sub=[];terms(v[0][0],1,sub);sub.forEach(t=>out.push({c:qm(t.c,qm(r.c,[sg,1])),m:t.m}))}else out.push({c:qm(r.c,[sg,1]),m:r.m})}}
function simp(n){
  if(n.t==='n'||n.t==='x'||n.t==='c')return n;
  if(n.t==='f'){const a=simp(n.a);if(n.f==='ln'){if(a.t==='c'&&a.c==='e')return N(1);if(a.t==='n'&&a.v===1)return N(0);if(a.t==='^'&&a.a.t==='c'&&a.a.c==='e')return a.b}if(a.t==='n'&&a.v===0&&(n.f==='sin'||n.f==='tan'||n.f==='atan'))return N(0);if(a.t==='n'&&a.v===0&&n.f==='cos')return N(1);return G(n.f,a)}
  const a=simp(n.a),b=simp(n.b);let m=B(n.t,a,b);
  if(n.t==='^'){const q=asQ(b);if(q&&q[0]===0)return N(1);if(q&&q[0]===1&&q[1]===1)return a;const aq=asQ(a);if(aq&&aq[0]===1&&aq[1]===1)return N(1);if(aq&&aq[0]===0)return N(0)}
  const out=[];terms(m,1,out);const g=new Map();out.forEach(t=>{if(t.c[0]===0)return;const k=[...t.m.entries()].map(([k,v])=>k+'^'+key(v[1])).sort().join('*');const o=g.get(k);if(o)o.c=qa(o.c,t.c);else g.set(k,{c:t.c,m:t.m})});
  // sin²u＋cos²u＝1
  const sc=(t,f)=>{const v=[...t.m.values()];return v.length===1&&v[0][0].t==='f'&&v[0][0].f===f&&key(v[0][1])==='2'?key(v[0][0].a):null};const G0=[...g.values()];for(const s1 of G0){const u=sc(s1,'sin');if(u!=null){const c1=G0.find(t=>sc(t,'cos')===u&&t.c[0]===s1.c[0]&&t.c[1]===s1.c[1]);if(c1&&s1.c[0]!==0){const c=s1.c.slice();s1.c=[0,1];c1.c=[0,1];const o=g.get('');if(o)o.c=qa(o.c,c);else g.set('',{c,m:new Map()})}}}
  const l=[...g.values()].filter(t=>t.c[0]!==0);if(!l.length)return N(0);
  const deg=t=>{let d=0;t.m.forEach(([b,e])=>{const q=asQ(e);if(b.t==='x'&&q)d+=q[0]/q[1]});return d};const poly=l.every(t=>[...t.m.values()].every(([b,e])=>b.t==='x'&&asQ(e)));if(poly){l.sort((a,b)=>deg(b)-deg(a));if(l[0].c[0]<0&&l[l.length-1].c[0]>0)l.reverse()}else l.sort((a,b)=>(b.c[0]>0)-(a.c[0]>0));
  return l.map((t,i)=>i&&t.c[0]<0?[-1,build([-t.c[0],t.c[1]],t.m)]:[1,build(t.c,t.m)]).reduce((x,y)=>x?B(y[0]<0?'-':'+',x,y[1]):y[1],null)}
// ---- 求导，附法则 ----
const RULE={c:'常数的导数是 0',x:'x 的导数是 1',p:'幂法则',s:'一项一项求',k:'常数倍可以提出来',m:'乘积法则',q:'商法则',e:'指数函数',f:'基本公式',ch:'链式法则'};
function D(n,log){log=log||[];const L=(r,a,b)=>log.push([r,a,b]);
  if(!has(n))return N(0);if(n.t==='x')return N(1);
  if(n.t==='+'||n.t==='-'){const r=B(n.t,D(n.a,log),D(n.b,log));L('s',n,r);return r}
  if(n.t==='*'){if(!has(n.a)){const r=B('*',n.a,D(n.b,log));return r}if(!has(n.b)){const r=B('*',n.b,D(n.a,log));return r}const r=B('+',B('*',D(n.a,log),n.b),B('*',n.a,D(n.b,log)));L('m',n,r);return r}
  if(n.t==='/'){if(!has(n.b))return B('/',D(n.a,log),n.b);if(!has(n.a)){const r=B('/',B('*',B('*',N(-1),n.a),D(n.b,log)),B('^',n.b,N(2)));L(n.b.t==='x'?'p':'ch',n,r);return r}const r=B('/',B('-',B('*',D(n.a,log),n.b),B('*',n.a,D(n.b,log))),B('^',n.b,N(2)));L('q',n,r);return r}
  if(n.t==='^'){if(!has(n.b)){const o=B('*',n.b,B('^',n.a,simp(B('-',n.b,N(1)))));if(n.a.t==='x'){L('p',n,o);return o}const r=B('*',o,D(n.a,log));L('ch',n,r);return r}
    if(!has(n.a)){const o=n.a.t==='c'&&n.a.c==='e'?n:B('*',n,G('ln',n.a));if(n.b.t==='x'){L('e',n,o);return o}const r=B('*',o,D(n.b,log));L('ch',n,r);return r}
    const r=B('*',n,D(B('*',n.b,G('ln',n.a)),log));L('ch',n,r);return r}
  const u=n.a,sq=B('^',u,N(2)),T={sin:()=>G('cos',u),cos:()=>B('*',N(-1),G('sin',u)),tan:()=>B('/',N(1),B('^',G('cos',u),N(2))),ln:()=>B('/',N(1),u),asin:()=>B('/',N(1),B('^',B('-',N(1),sq),B('/',N(1),N(2)))),acos:()=>B('/',N(-1),B('^',B('-',N(1),sq),B('/',N(1),N(2)))),atan:()=>B('/',N(1),B('+',N(1),sq)),sinh:()=>G('cosh',u),cosh:()=>G('sinh',u),abs:()=>B('/',u,G('abs',u))};
  const o=T[n.f]();if(u.t==='x'){L('f',n,o);return o}const r=B('*',o,D(u,log));L('ch',n,r);return r}
// ---- 输出成公式 ----
const pr=n=>n.t==='+'||n.t==='-'?1:n.t==='*'?2:n.t==='/'?3:n.t==='^'?4:5;
const num=v=>v<0?'-'+num(-v):Number.isInteger(v)?String(v):String(+v.toPrecision(8));
function out(n){const W=(m,p)=>{const s=out(m);return pr(m)<p||m.t==='n'&&m.v<0?'('+s+')':s};switch(n.t){
  case'n':return num(n.v);case'x':return'x';case'c':return n.c;
  case'+':return out(n.a)+'+'+(n.b.t==='*'&&n.b.a.t==='n'&&n.b.a.v<0||n.b.t==='n'&&n.b.v<0?'('+out(n.b)+')':out(n.b));
  case'-':return out(n.a)+'-'+(pr(n.b)<2||n.b.t==='*'&&n.b.a.t==='n'&&n.b.a.v<0||n.b.t==='n'&&n.b.v<0?'('+out(n.b)+')':out(n.b));
  case'*':{if(n.a.t==='n'&&n.a.v<0)return'-'+(n.a.v===-1?W(n.b,2):out(B('*',N(-n.a.v),n.b)));if(n.a.t==='/'&&n.a.a.t==='n'&&n.a.a.v<0)return'-'+out(B('*',B('/',N(-n.a.a.v),n.a.b),n.b));const a=W(n.a,2),b=W(n.b,2);return a+(/^[\d-]/.test(b)&&/[\d}]$/.test(a)?'·':'')+b}
  case'/':if(n.a.t==='n'&&n.a.v<0)return'-@f{'+num(-n.a.v)+'}{'+out(n.b)+'}';return'@f{'+out(n.a)+'}{'+out(n.b)+'}';
  case'^':{const q=asQ(n.b);if(q&&q[0]===1&&q[1]===2)return'@r{'+out(n.a)+'}';const e=out(n.b).replace(/@f\{([^{}]*)\}\{([^{}]*)\}/g,'$1/$2');if(n.a.t==='f'&&q&&q[0]>0&&q[1]===1)return NAME[n.a.f]+'^{'+e+'}('+out(n.a.a)+')';return(pr(n.a)<5||n.a.t==='f'?'('+out(n.a)+')':W(n.a,5))+'^{'+e+'}'}
  case'f':return n.f==='abs'?'|'+out(n.a)+'|':NAME[n.f]+'('+out(n.a)+')'}}
const NAME={sin:'sin',cos:'cos',tan:'tan',ln:'ln',asin:'arcsin',acos:'arccos',atan:'arctan',sinh:'sinh',cosh:'cosh'};
window.CAS={parse,ev,D,simp,out,RULE,key,has,
  fn:s=>{const n=parse(s);return x=>ev(n,x)},
  diff:s=>{const n=parse(s),log=[],raw=D(n,log);return{f:n,raw,log,d:simp(raw)}}};
})();
