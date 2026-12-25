// 朗读：把正在看的这一章读出来，用手机、电脑自带的语音。快慢可调，读到哪里标到哪里。
// iPhone、iPad 例外：苹果只给网页用很差的声音，所以那里完全不用网页的声音，改成打开一页只有正文的“听读页”，让手机自己的“朗读屏幕”（Siri 的声音）来读。
(function(){
'use strict';
const me=document.currentScript,C=me.dataset.c||'',NEXT=me.dataset.toc||'../toc.json',syn=window.speechSynthesis;
const LS={g:(k,d)=>{try{const v=localStorage.getItem('tsk:'+k);return v==null?d:v}catch(e){return d}},s:(k,v)=>{try{localStorage.setItem('tsk:'+k,v)}catch(e){}}};
const NO=/^(|home|start-page|glossary|tools|quiz|search|help|sources|contents|contents-top|full|symbols|ptable)$/,ONE=/^(jp|malay)$/.test(C);
const ELEC=/^(elec|power|solar|phys)$/.test(C),EVENT=/^(hist|psych|logic|crim)$/.test(C),MATH=/^(math|calc|stat|phys|elec|power|corp|deriv|ai|game)$/.test(C);

/* ---------- 一、念法：符号、单位、公式翻成中文 ---------- */
const GK={α:'阿尔法',β:'贝塔',γ:'伽马',δ:'德尔塔',Δ:'德尔塔','∆':'德尔塔',ε:'艾普西龙',ζ:'泽塔',η:'伊塔',θ:'西塔',κ:'卡帕',λ:'兰姆达',Λ:'兰姆达',μ:'缪',µ:'缪',ν:'纽',ξ:'克西',π:'派',ρ:'柔',σ:'西格玛',τ:'陶',φ:'斐',ϕ:'斐',Φ:'斐',χ:'凯',ψ:'普赛',Ψ:'普赛',ω:'欧米伽',Ω:'欧米伽',Γ:'伽马',Θ:'西塔'};
const UN={'kWh':'千瓦时','MWh':'兆瓦时','GWh':'吉瓦时','TWh':'太瓦时','Wh':'瓦时','kWp':'千瓦峰值','MWp':'兆瓦峰值','Wp':'瓦峰值','kW':'千瓦','MW':'兆瓦','GW':'吉瓦','mW':'毫瓦','kVA':'千伏安','MVA':'兆伏安','kV':'千伏','mV':'毫伏','kA':'千安','mA':'毫安','kHz':'千赫','MHz':'兆赫','GHz':'吉赫','Hz':'赫兹','kΩ':'千欧','MΩ':'兆欧','mΩ':'毫欧','mAh':'毫安时','Ah':'安时','kJ':'千焦','MJ':'兆焦','kPa':'千帕','MPa':'兆帕','hPa':'百帕','kcal':'千卡','kWh/m²':'千瓦时每平方米','W/m²':'瓦每平方米','km/h':'公里每小时','m/s²':'米每二次方秒','m/s':'米每秒','km/s':'公里每秒','mmol/L':'毫摩尔每升','μmol/L':'微摩尔每升','mol/L':'摩尔每升','mg/dL':'毫克每分升','g/dL':'克每分升','g/L':'克每升','mg/L':'毫克每升','kg/m²':'千克每平方米','kg/m³':'千克每立方米','g/mol':'克每摩尔','mmHg':'毫米汞柱','km²':'平方公里','cm²':'平方厘米','mm²':'平方毫米','m²':'平方米','cm³':'立方厘米','m³':'立方米','km':'公里','cm':'厘米','mm':'毫米','nm':'纳米','μm':'微米','kg':'公斤','mg':'毫克','μg':'微克','mL':'毫升','ml':'毫升','mol':'摩尔','μF':'微法','nF':'纳法','pF':'皮法','mH':'毫亨','MB':'兆','GB':'G','ms':'毫秒','μs':'微秒','ns':'纳秒','eV':'电子伏','MeV':'兆电子伏','GeV':'吉电子伏'};
const uk=Object.keys(UN).sort((a,b)=>b.length-a.length).map(x=>x.replace(/[/]/g,'\\/')).join('|');
const U1=new RegExp('(\\d|[\\d万亿千百]\\s)('+uk+')(?![A-Za-z²³])','g'),U2=/(^|[^A-Za-z])(kWh|MWh|GWh|kWp|MWp|kW|MW|GW|kVA|MVA|kV|mmHg|mmol\/L|km\/h)(?![A-Za-z])/g;
const N='\\d[\\d,]*(?:\\.\\d+)?',K='\\s?[百千万亿兆]*';
const money=(s,sym,name)=>s.replace(new RegExp(sym+'\\s?('+N+')('+K+')\\s?[–—~～-]\\s?(?:'+sym+')?\\s?('+N+')('+K+')','g'),'$1$2 到 $3$4'+name).replace(new RegExp(sym+'\\s?('+N+')('+K+')','g'),'$1$2'+name);
let EM;try{EM=new RegExp('[\\p{Extended_Pictographic}\\uFE0F\\u200D]','gu')}catch(e){EM=/[\uD83C-\uD83E][\uDC00-\uDFFF]|\uFE0F|\u200D/g}
const cir='①②③④⑤⑥⑦⑧⑨⑩⑪⑫⑬⑭⑮⑯⑰⑱⑲⑳',subd='₀₁₂₃₄₅₆₇₈₉';
function zh(s,eq){
  s=s.replace(C==='phys'?/\$\$?([^$]+)\$\$?/g:/\$\$?([^$]*[\\^_=][^$]*)\$\$?/g,(_,t)=>tex(t)).replace(/(^|\D)(\d{1,3})[ \u00a0\u2009\u202f](?=\d{3}(?!\d))/g,(_,a,b)=>a+b).replace(/(\d{3})[ \u00a0\u2009\u202f](?=\d{3}(?!\d))/g,'$1').replace(/[\u00a0\u2000-\u200b\u202f\u2060]/g,' ')
   .replace(/[＋－／＞＜＝]/g,c=>'+−/><='['＋－／＞＜＝'.indexOf(c)]).replace(/＿+|_{3,}/g,'，').replace(/µ/g,'μ').replace(/½/g,'2分之1').replace(/¼/g,'4分之1').replace(/¾/g,'4分之3').replace(/⅓/g,'3分之1').replace(/⅔/g,'3分之2');
  s=s.replace(/[⁺⁻⁰¹²³⁴-⁹ⁿ]+/g,m=>pow([...m].map(c=>'+−0123456789n'['⁺⁻⁰¹²³⁴⁵⁶⁷⁸⁹ⁿ'.indexOf(c)]).join('')));
  s=s.replace(/(\s?)−(\s?)/g,(m,a,b,o,t)=>{const q=t.slice(0,o).trimEnd().slice(-1),n=t[o+m.length]||'';
    if(!q||/[=（(，、：:；。<>≈≤≥×÷\/\[到至是为取·]/.test(q)||a&&!b&&/[\dA-Za-z(]/.test(n)||/[一-鿿]/.test(q)&&!a&&!b&&/\d/.test(n))return a+'负';return' 减 '})
   .replace(/[♀♂]/g,m=>m==='♀'?'女':'男').replace(/↑/g,'上升').replace(/↓/g,'下降').replace(/[✓✔☑]/g,' ').replace(/[✗✘]/g,' ').replace(/©|®|™/g,'').replace(/[①-⑳]/g,c=>(cir.indexOf(c)+1)+'，').replace(/[₀-₉]/g,c=>subd.indexOf(c));
  s=s.replace(/(^|[^\d-])(0\d{1,2})-(\d{3,4})[ -]?(\d{4})(?!\d)/g,(_,a,b,c,d)=>a+[...(b+c+d)].join(' ')).replace(/((?:打|拨|拨打|致电)\s?)(999|995|112|911|991)(?!\d)/g,(_,a,b)=>a+[...b].join(' '));
  s=s.replace(EM,m=>/[0-9#*]/.test(m)?m:' ');
  s=money(s,'RM','令吉');s=money(s,'S\\$','新元');s=money(s,'US\\$','美元');s=money(s,'\\$','元');s=money(s,'€','欧元');s=money(s,'£','英镑');
  s=s.replace(/(\d),(?=\d{3}(?!\d))/g,'$1').replace(/℃|°C/g,'摄氏度').replace(/°/g,'度');
  s=s.replace(U1,(_,a,b)=>a+UN[b]).replace(U2,(_,a,b)=>a+UN[b]);
  if(ELEC)s=s.replace(C==='phys'?/(\d)\s(V|A|W|Ω|F|H|J|N)(?![A-Za-z0-9\s])/g:/(\d)\s?(V|A|W|Ω|F|H|J|N)(?![A-Za-z0-9\u4e00-\u9fff]*条)(?![A-Za-z])/g,(_,a,b)=>a+{V:'伏',A:'安',W:'瓦',Ω:'欧姆',F:'法',H:'亨',J:'焦耳',N:'牛顿'}[b]);
  s=s.replace(/(\d)\s?Ω/g,'$1欧姆').replace(/(\d)\s?[–~～]\s?(?=[\d负])/g,'$1 到 ').replace(/(\d%?|[一-鿿])\s?—\s?(?=\d)/g,'$1 到 ');
  s=s.replace(/(^|[^\d.\/])(\d{1,3})\s?\/\s?(\d{1,6})(?![\d\/.])/g,(_,p,a,b)=>p+(+a<+b&&!(a==='9'&&b==='11')?b+'分之'+a:a+'，'+b)).replace(/\bd([a-zA-Z])\/d([a-zA-Z])\b/g,'d$1 d$2').replace(/∂([^\/\s]{1,3})\/∂(?=\S)/g,'偏 $1 偏 ');
  s=s.replace(/([\w)′²³\]α-ω])(\s?)\/\s?(?=[\w(√∂\[α-ωΔ])/g,(m,a,b,o,t)=>MATH&&!/[A-Za-z]/.test(a)&&!/^[A-Z]/.test(t.slice(o+m.length))||/[=≈]/.test(t)&&!/[A-Z]\/[A-Z]/.test(t.slice(o,o+m.length+1))?a+' 除以 ':m);
  if(/^(math|calc|stat)$/.test(C))s=s.replace(/lim\s*([a-z])\s?→\s?(\S+)/g,'$1 趋近 $2 的极限 ').replace(/(^|[^A-Za-z])([a-zΔ])\s?→\s?(?=[−负\d∞a-z])/g,'$1$2 趋近 ');
  if(C==='chem')s=s.replace(/([A-Z][a-z]?\d?)=(?=[A-Z])/g,'$1 双键 ').replace(/([A-Z][a-z]?\d?)≡(?=[A-Z])/g,'$1 三键 ').replace(/([A-Za-z0-9)])\s*→\s*(?=\d*\s?[A-Z])/g,'$1 生成 ');
  s=s.replace(/(^|[^A-Za-z])m\s?([²³])/g,(_,a,b)=>a+(b==='²'?'平方米':'立方米')).replace(/(mm|cm|km|公里|厘米|毫米|米)\s?([²³])/g,(_,a,b)=>(b==='²'?'平方':'立方')+({mm:'毫米',cm:'厘米',km:'公里'}[a]||a)).replace(/\s?²/g,' 的平方').replace(/\s?³/g,' 的立方');
  if(MATH)s=s.replace(/([\w)])\s-\s(?=[\w(])/g,'$1 减 ').replace(/([\dnk)])!/g,'$1 的阶乘 ');
  s=s.replace(/(^|[\s（(，、：=至到])\+(?=\d)/g,'$1正').replace(/(^|[^A-Za-z0-9])-(?=\d)/g,'$1负').replace(/(\d|岁|分|年|月|人)\s?\+(?=\s*($|[，。；、）)]))/g,'$1以上').replace(/C\+\+/g,'C 加加').replace(/\s?\+\s?/g,' 加 ');
  s=EVENT?s.replace(/(\d)·(\d)/g,'$1$2'):s;
  s=s.replace(/([\w)′])\s?·\s?(?=[\w(αβγθλπω])/g,'$1 乘 ').replace(/\s?·\s?|\s?•\s?/g,'，').replace(/(\d)\s?×(?=\s*($|[，。；、）)的]))/g,'$1倍').replace(/\s?×\s?/g,' 乘 ').replace(/\s?÷\s?/g,' 除以 ');
  s=s.replace(/\s?(?:≈|≒|≃)\s?/g,' 约等于 ').replace(/≠/g,' 不等于 ').replace(/≤|⩽/g,' 小于或等于 ').replace(/≥|⩾/g,' 大于或等于 ').replace(/\s?[=＝]+\s?/g,' 等于 ').replace(/⇔/g,'，等价于，').replace(/∪/g,' 并 ').replace(/∩/g,' 交 ').replace(/ħ/g,'h 拔').replace(/Å/g,'埃').replace(/≪/g,' 远小于 ').replace(/≫/g,' 远大于 ').replace(/±/g,' 正负 ').replace(/∓/g,' 负正 ').replace(/∞/g,'无穷大').replace(/√/g,'根号').replace(/∝/g,' 正比于 ').replace(/∈/g,' 属于 ').replace(/∂/g,'偏 ').replace(/∇/g,'那布拉 ').replace(/∬/g,'二重积分 ').replace(/∮/g,'环路积分 ').replace(/∫/g,'积分 ').replace(/[∑Σ]/g,'求和 ').replace(/′\s?′|″|''/g,'两撇 ').replace(/′/g,'撇 ').replace(/[′']/g,(m,o,a)=>/[A-Za-z)]/.test(a[o-1]||'')&&!/[A-Za-z]/.test(a[o+1]||'')?'撇 ':m).replace(/⇌|⇄/g,' 可逆生成 ').replace(/⇒/g,'，所以 ').replace(/[→⟶➔➜]/g,eq?' 生成 ':'，').replace(/[←↔]/g,'，');
  s=s.replace(/χ(?=\s?的平方)/g,'卡').replace(/卡\s?的平方/g,'卡方').replace(/[α-ωΑ-ΩϕΔ∆]/g,c=>GK[c]||c).replace(/^\s*>/,' ').replace(/\s?<\s?/g,' 小于 ').replace(/\s?>\s?/g,' 大于 ');
  s=s.replace(/(元|令吉|仙|度|次|公里|米|公斤|克|毫克|升|毫升|千瓦时|千瓦|瓦|伏|安|欧姆)\s?\/\s?/g,'$1每').replace(/([A-Za-z])\s?\/\s?([A-Za-z])/g,'$1 $2').replace(/\s?\/\s?/g,'，').replace(/\bvs\.?\b/gi,'对').replace(/\s?&\s?/g,'和');
  s=s.replace(/[（(【\[]/g,(m)=>m==='（'||m==='【'?'，':' ').replace(/[）)】\]]/g,m=>m==='）'||m==='】'?'，':' ').replace(/——|—|–|｜/g,'，').replace(/[“”‘’「」『』《》〈〉［］"*#_|@`\\^{}~▸▾▼▲►◆●○■□★☆※‹›«»]/g,' ');
  return s.replace(/\s+/g,' ').replace(/[，、：]\s*(?=[，。！？；：、])/g,'').replace(/^[\s，、。；：]+/,'').trim();
}
const TX={times:' 乘 ',cdot:' 乘 ',div:' 除以 ',approx:' 约等于 ',sim:' 约 ',propto:' 正比于 ',le:' 小于或等于 ',leq:' 小于或等于 ',ge:' 大于或等于 ',geq:' 大于或等于 ',lt:' 小于 ',gt:' 大于 ',ne:' 不等于 ',neq:' 不等于 ',ll:' 远小于 ',gg:' 远大于 ',pm:' 正负 ',mp:' 负正 ',infty:'无穷大',partial:'偏 ',nabla:'那布拉 ',int:'积分 ',oint:'环路积分 ',iint:'二重积分 ',sum:'求和 ',to:' 趋近 ',rightarrow:'，',Rightarrow:'，所以 ',uparrow:'上',downarrow:'下',hbar:' h 拔 ',ell:' l ',cdots:'，一直到，',ldots:'，一直到，',dagger:' 共轭 ',oplus:' 加 ',in:' 属于 ',quad:'，',qquad:'，',alpha:'α',beta:'β',gamma:'γ',Gamma:'Γ',delta:'δ',Delta:'Δ',epsilon:'ε',varepsilon:'ε',zeta:'ζ',eta:'η',theta:'θ',kappa:'κ',lambda:'λ',Lambda:'Λ',mu:'μ',nu:'ν',xi:'ξ',pi:'π',rho:'ρ',sigma:'σ',Sigma:'西格玛',tau:'τ',phi:'φ',varphi:'φ',Phi:'Φ',chi:'χ',psi:'ψ',Psi:'Ψ',omega:'ω',Omega:'Ω'};
function pow(t){t=t.trim();if(t==='2')return'²';if(t==='3')return'³';if(/^\d*[+−-]$/.test(t))return' '+t.replace('+','正').replace(/[−-]/,'负')+' ';if(/^(′|撇|\*|°|度|∘|共轭)$/.test(t))return t==='*'?' 星':t;return' 的 '+t.replace(/^[−-]\s?/,'负 ')+' 次方 '}
function tex(s){let i=0;
  const arg=()=>{while(s[i]===' ')i++;if(s[i]==='{'){i++;return seq('}')}if(s[i]==='\\')return cmd();return s[i++]||''};
  const raw=()=>{while(s[i]===' ')i++;if(s[i]!=='{')return s[i++]||'';const e=s.indexOf('}',i),t=s.slice(i+1,e<0?s.length:e);i=e<0?s.length:e+1;return t};
  function cmd(){i++;const m=/^[A-Za-z]+/.exec(s.slice(i));if(!m){const c=s[i++];return c==='\\'?'，':c===','||c==='!'||c===';'||c===':'?'':c==='%'?'%':' '}
    const k=m[0];i+=k.length;
    if(/^[dt]?frac$/.test(k)){const a=arg(),b=arg();return' '+b+' 分之 '+a+' '}
    if(k==='sqrt'){let n='';if(s[i]==='['){const e=s.indexOf(']',i);n=s.slice(i+1,e);i=e+1}return(n?' '+n+' 次根号 ':' 根号 ')+arg()+' '}
    if(k==='text')return' '+raw()+' ';if(k==='mathrm'||k==='operatorname')return' '+arg()+' ';
    if(k==='begin'||k==='end'){raw();return' '}
    if(/^(d?dot)$/.test(k))return arg()+(k==='ddot'?' 两点 ':' 点 ');
    if(/^(mathbf|boldsymbol|vec|hat|bar|tilde|mathcal|mathbb|overline)$/.test(k))return arg();
    if(/^(left|right|big|Big|bigg|displaystyle|langle|rangle|limits|nonumber)$/.test(k)){if(/left|right|ig/.test(k)&&s[i]==='.')i++;return' '}
    if(/^(int|sum|oint|iint)$/.test(k)){let a='',b='';for(let q=0;q<2;q++){while(s[i]===' ')i++;if(s[i]==='_'){i++;a=arg()}else if(s[i]==='^'){i++;b=arg()}}return(a&&b?' 从 '+a+' 到 '+b:a?' 对 '+a:'')+' '+TX[k]}
    return k in TX?TX[k]:' '+k+' '}
  function seq(end){let o='';while(i<s.length&&s[i]!==end){const c=s[i];if(c==='\\')o+=cmd();else if(c==='^'){i++;o+=pow(arg())}else if(c==='_'){i++;o+=' '+arg()+' '}else if(c==='{'){i++;o+=seq('}')}else{i++;o+=c==='&'||c==='~'?' ':c==='-'?'−':c}}i++;return o}
  return seq('').replace(/(\d)\s*μ\s*(?=[smg]\s)/g,'$1 μ')}

/* ---------- 二、把正文拆成一句一句 ---------- */
const SKIP='nav,script,style,svg,canvas,input,select,textarea,iframe,video,.up,.mk,.rd,.tool,.lab,.fig,.q,.qz,.qh,.exb,.kicker,.eyebrow,.endbar,.chfoot,.pn,.foot,.row-btns,.disc,.tabs,.chips,.acts,.meter,.katex-html,[hidden]'+(C==='jp'?',#quiz,#kanaGrid,#planTxt,#bar,.r':C==='malay'?',.bar':'');
const CODE='pre,.ed',HARD=/^(P|H[1-6]|LI|UL|OL|DL|TABLE|DETAILS|SUMMARY|FIGURE|ARTICLE|SECTION|BLOCKQUOTE)$/;
const root=()=>document.querySelector('main')||document.body;
const disp=e=>getComputedStyle(e).display,inl=d=>d.startsWith('inline')||d==='contents'||d.startsWith('ruby');
const skip=e=>e.nodeType!==1||e.matches(SKIP)||e.getAttribute('aria-hidden')==='true'||(e.tagName==='BUTTON'&&!(C==='jp'&&e.matches('.card.v'))&&(/\b(btn|chip|say|opt|unit|k)\b/.test(e.className)||!/^(P|LI|TD|DD|SPAN|H2|H3|B)$/.test(e.parentNode.tagName)));
function lang(n){const p=n.parentElement;
  if(C==='malay')return p.closest('.ms,[lang=ms]')?'ms':'zh';
  if(C==='jp'){if(/[\u3041-\u30ff]/.test(n.data)||p.closest('.w,.jp'))return'ja';const td=p.closest('td');if(td&&td.cellIndex<2)return'ja'}
  return'zh'}
function parse(){
  const B=[];
  const mk=(el,h)=>({el,h,s:'',m:[]});
  const put=(b,t,r)=>{for(let i=0;i<t.length;i++){b.s+=t[i];b.m.push(r.n?{n:r.n,o:i,l:r.l}:r)}};
  const flat=(b,n)=>{                                                        // 一段里面的字，公式当成一个整体
    if(n.nodeType===3){put(b,n.data.replace(/[\t\n\r\f]/g,' '),{n,l:lang(n)});return}
    if(n.nodeType!==1||skip(n)&&!(n.tagName==='BUTTON'&&b.el===n))return;
    if(n.tagName==='BR'){put(b,'\n',{e:n,b:1});return}
    const d=disp(n);if(d==='none')return;
    if(n.matches(CODE))return;
    const f=form(n);if(f!=null){put(b,f,{e:n,eq:1});if(n.matches('.dm>.tx')&&n.nextElementSibling)put(b,'，',{e:n});return}
    const blk=!inl(d)&&n!==b.el;if(blk&&b.s&&!/[，。！？；：\n]\s*$/.test(b.s))put(b,'，',{e:n});
    n.childNodes.forEach(c=>flat(b,c));
    if(blk&&!/[，。！？；：\n]\s*$/.test(b.s))put(b,'，',{e:n});
  };
  const done=b=>{if(/[\p{L}\p{N}]/u.test(b.s))B.push(b)};
  const walk=(e,pre)=>{
    if(skip(e))return;const d=disp(e);if(d==='none'||!e.getClientRects().length&&d!=='contents')return;
    if(e.matches(CODE)){const b=mk(e);put(b,'这里有一段程序，请看画面。',{e});B.push(b);return}
    if(e.tagName==='TABLE'){table(e);return}
    const h=/^H[1-6]$/.test(e.tagName);
    const kids=[...e.children].filter(c=>!skip(c)&&!inl(disp(c))&&disp(c)!=='none');
    const row=/flex|grid/.test(d)&&e.textContent.length<=90&&!e.querySelector('p,h1,h2,h3,h4,li,table,summary,details');
    if(!kids.length||h||e.matches('.dm,.katex-display,.eq,.fx,.je .row')||row){const b=mk(e,h);if(pre)put(b,pre,{e,b:1});flat(b,e);done(b);return}
    let b=null;let n=0;const st=e.tagName==='OL'?(e.start||1):0;
    e.childNodes.forEach(c=>{
      if(c.nodeType===3?!c.data.trim()&&!b:c.nodeType!==1)return;
      if(c.nodeType===3||c.nodeType===1&&!skip(c)&&inl(disp(c))&&!c.matches('.dm')){if(!b){b=mk(e);if(pre){put(b,pre,{e,b:1});pre=''}}flat(b,c)}
      else if(c.nodeType===1&&!skip(c)){if(b){done(b);b=null}
        let p='';if(st&&c.tagName==='LI')p=(st+n++)+'，';else if(pre&&!HARD.test(c.tagName)||pre&&c.tagName==='P'){p=pre;pre=''}walk(c,p)}});
    if(b)done(b)};
  const table=t=>{const R=[...t.rows].filter(r=>r.getClientRects().length);if(!R.length)return;
    if(t.caption&&!skip(t.caption))walk(t.caption);
    const H=[...R[0].cells].every(c=>c.tagName==='TH')&&R.length>1?[...R[0].cells].map(c=>c.textContent.trim()):null;
    R.forEach((r,i)=>{const c=[...r.cells];if(!i&&H&&c.length>2)return;const b=mk(r);
      c.forEach((x,j)=>{if(!x.textContent.trim())return;if(j){if(!/[，。！？；：\n]\s*$/.test(b.s))put(b,H&&c.length>2?'；':'，',{e:x,b:H&&c.length>2?1:0});if(i&&H&&c.length>2&&H[j]&&H[j].length<14)put(b,H[j]+'，',{e:x})}x.childNodes.forEach(k=>flat(b,k))});done(b)})};
  [...root().children].forEach(c=>walk(c));
  return cut(B)}
// 公式里的特别写法
function form(n){const c=n.classList,k=()=>[...n.childNodes].map(sayN).join('');
  if(c.contains('katex')){const a=n.querySelector('annotation');return a?' '+tex(a.textContent)+' ':''}
  if(c.contains('tx'))return' '+k()+' ';
  if(n.tagName==='SUP')return/^(st|nd|rd|th)$/.test(n.textContent)?n.textContent:pow(k());
  if(n.tagName==='SUB'){const t=k();return/^\d+$/.test(t.trim())?t.trim():' '+t+' '}
  if(c.contains('fr')&&n.children.length===2)return part(n);
  if(c.contains('rt'))return' 根号 '+k()+' ';
  return null}
const part=n=>{const[a,b]=[...n.children].map(x=>[...x.childNodes].map(sayN).join(''));return/^\s*[d∂]/.test(a)&&/^\s*[d∂]/.test(b)?' '+a+' '+b+' ':' '+b+' 分之 '+a+' '};
function sayN(n){
  if(n.nodeType===3)return n.data;if(n.nodeType!==1||n.tagName==='svg'||n.tagName==='WBR')return'';
  const c=n.classList,k=m=>[...m.childNodes].map(sayN).join('');
  if(c.contains('gp'))return'，';if(c.contains('th'))return' ';if(c.contains('pm'))return'′';
  if(c.contains('fr'))return part(n);
  if(c.contains('rt'))return' 根号 '+k(n)+' ';
  if(c.contains('io')){const l=n.querySelector('.il').children;return' 从 '+k(l[1])+' 到 '+k(l[0])+' 积分 '}
  if(c.contains('so')){const m=n.querySelectorAll('small');if(c.contains('lm'))return' 当 '+k(m[0]).replace('→',' 趋近 ')+' 时，极限 ';return' 从 '+k(m[1])+' 到 '+k(m[0])+' 求和 '}
  if(c.contains('ss'))return' '+k(n.children[1])+pow(k(n.children[0]));
  if(c.contains('ev')){const l=n.querySelector('.il').children;return' '+k(n.children[1])+'，从 '+k(l[1])+' 到 '+k(l[0])+' '}
  if(c.contains('vc'))return' 向量 '+k(n)+' ';
  const f=form(n);return f!=null?f:k(n)}
function cut(B){
  const L=[];let head='';
  B.forEach((b,bi)=>{if(b.h)head=b.s.replace(/\s+/g,' ').trim();
    let a=0;const S=b.s,M=b.m,push=e=>{let x=a,y=e;a=e;while(x<y&&/\s/.test(S[x]))x++;while(y>x&&/\s/.test(S[y-1]))y--;if(y<=x)return;
      let l='zh';for(let i=x;i<y;i++)if(M[i].l&&S[i].trim()){l=M[i].l;break}
      const t=S.slice(x,y),eq=C==='chem'&&!!b.el.closest('.eq');const v=l==='zh'?zh(t,eq):t.replace(EM,' ').replace(/[（()）]/g,' ').replace(/\s+/g,' ').trim();
      if(!/[\p{L}\p{N}]/u.test(v))return;
      L.push({b:bi,el:b.el,h:b.h,head,l,v,x:M[x],y:M[y-1],t})};
    for(let i=0;i<S.length;i++){const ch=S[i],r=M[i];
      if(i>a&&r.l&&S[i].trim()){let q=i-1;while(q>=a&&(!M[q].l||!S[q].trim()))q--;if(q>=a&&M[q].l!==r.l)push(i)}
      if(!(r.n||r.b))continue;
      if(/[。！？；?\n]/.test(ch)||ch==='!'&&r.l!=='zh'||ch==='.'&&r.l!=='zh'&&/\s|$/.test(S[i+1]||' ')){let e=i+1;while(e<S.length&&/[”’」』）)】》。！？]/.test(S[e]))e++;push(e);i=e-1}
      else if(i-a>95&&(/[，：、]/.test(ch)||ch===','&&!/\d/.test(S[i+1]||'')))push(i+1)}
    push(S.length)});
  // 太短的（一两个字）并到后面同一段的那一句，听起来才不会断断续续
  const O=[];L.forEach(q=>{const p=O[O.length-1];if(p&&p.b===q.b&&p.l===q.l&&!p.h&&(p.v.length<7||q.v.length<4)&&p.v.length+q.v.length<90){p.v+=(/[。！？；，：.!?]$/.test(p.v)?'':'，')+q.v;p.y=q.y;p.t+=q.t}else O.push(q)});
  return O}
window.READ={parse,zh,tex};                                                  // 检查用

/* ---------- 三、声音 ---------- */
const PRE={zh:['zh-CN','zh-SG','zh-MY','zh-TW'],ja:['ja-JP'],ms:['ms-MY','id-ID']};
const fun=/\b(Eddy|Flo|Grandma|Grandpa|Reed|Rocko|Sandy|Shelley|Bubbles|Bells|Whisper)\b/i,good=/natural|premium|enhanced|优化|高级|neural|online/i;
const norm=l=>(l||'').replace('_','-').replace(/^cmn-(Hans|Hant)?-?/i,'zh-').replace(/^zh-(Hans|Hant)-/i,'zh-');
const vs=l=>{const a=syn?syn.getVoices():[];return a.map(v=>{const g=norm(v.lang),i=PRE[l].findIndex(p=>g.toLowerCase()===p.toLowerCase());return{v,i,s:i<0?-1:100-i*20+(good.test(v.name)?30:0)-(fun.test(v.name)?60:0)+(v.default?4:0)}}).filter(x=>x.i>=0).sort((a,b)=>b.s-a.s).map(x=>x.v)};
const voice=l=>{const a=vs(l),w=LS.g('voice','');return l==='zh'&&w&&a.find(v=>v.voiceURI===w)||a[0]||null};
// iPad 的浏览器自称是 Mac，要靠触控点数来认
const IOS=/iP(hone|ad|od)/.test(navigator.userAgent)||/Macintosh/.test(navigator.userAgent)&&navigator.maxTouchPoints>0;
const RT=[.5,.6,.7,.8,.9,1,1.15,1.3,1.5,1.75,2];let rate=+LS.g('rate',1)||1;if(!RT.includes(rate))rate=1;

/* ---------- 四、画面 ---------- */
const css=document.createElement('style');css.textContent=
'.rd{--b:#f2ece1;--i:#322c26;--l:#cfc4b3;--k:#322c26;--t:#fff;--m:#6d6256;font:16px/1.4 system-ui,-apple-system,"PingFang SC","Microsoft YaHei",sans-serif;color:var(--i);box-sizing:border-box}:root[data-theme=dark] .rd{--b:#2f2a25;--i:#f1e7d8;--l:#5c5146;--k:#f1e7d8;--t:#2a241f;--m:#bfb09d}@media(prefers-color-scheme:dark){:root:not([data-theme=light]) .rd{--b:#2f2a25;--i:#f1e7d8;--l:#5c5146;--k:#f1e7d8;--t:#2a241f;--m:#bfb09d}}'+
'.rd *{box-sizing:border-box}.rd button{all:unset;box-sizing:border-box;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;font:inherit;color:inherit;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none}.rd button:focus-visible,.rd select:focus-visible,.rd input:focus-visible{outline:3px solid #c8792f;outline-offset:2px}.rd svg{width:24px;height:24px;fill:currentColor;flex:none}.rd [hidden]{display:none!important}'+
'.rd-o{position:fixed;right:14px;bottom:calc(18px + env(safe-area-inset-bottom,0px));z-index:30}.rd-o button{gap:7px;min-height:52px;padding:0 20px 0 16px;border-radius:26px;background:var(--k);color:var(--t);font-size:18px;font-weight:700;border:2px solid var(--b)}'+
'.rd-p{position:fixed;left:0;right:0;bottom:0;z-index:60;background:var(--b);border-top:1px solid var(--l);padding:4px max(12px,env(safe-area-inset-right,0px)) calc(10px + env(safe-area-inset-bottom,0px)) max(12px,env(safe-area-inset-left,0px))}.rd-p>div{max-width:640px;margin:0 auto}'+
'.rd-a{display:flex;align-items:center;gap:4px}.rd-a b{flex:1;min-width:0;font-weight:600;font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.rd-a button{min-width:44px;min-height:44px;padding:0 8px;font-size:15px}.rd-a .rd-set{text-decoration:underline;text-underline-offset:3px}'+
'.rd-c{display:flex;align-items:center;justify-content:space-between;gap:8px}.rd-c>span{display:flex;align-items:center;gap:6px}.rd-c button{width:48px;height:48px;border-radius:24px;border:1.5px solid var(--l)}.rd-c .rd-go{width:60px;height:60px;border-radius:30px;border:0;background:var(--k);color:var(--t)}.rd-c .rd-go svg{width:30px;height:30px}.rd-c .rd-z{font-size:19px;font-weight:700}.rd-c button[disabled]{opacity:.35;cursor:default}.rd-c output{min-width:58px;text-align:center;font-size:17px;font-weight:700;font-variant-numeric:tabular-nums;white-space:nowrap}'+
'.rd .rd-n{width:100%;min-height:52px;padding:8px 18px;border-radius:26px;background:var(--k);color:var(--t);font-size:18px;font-weight:700;text-align:center;margin:8px 0 2px}'+
'.rd-s{border-bottom:1px solid var(--l);padding:4px 0 12px;margin-bottom:4px!important;font-size:15px}.rd-s label{display:flex;align-items:center;gap:10px;min-height:44px}.rd-s select{flex:1;min-width:0;font:inherit;min-height:44px;padding:4px 8px;color:inherit;background:var(--b);border:1.5px solid var(--l);border-radius:8px}.rd-s input{width:22px;height:22px;accent-color:#a5632a;margin:0}.rd-s p{margin:4px 0 0;color:var(--m)}.rd-w{margin:0 0 8px!important;padding:2px 0;font-size:15px}'+
'.rd-sp{height:150px}.rd-hl{background:#ffe08a!important;color:#1d1710!important}::highlight(rd){background-color:#ffe08a;color:#1d1710}@media print{.rd,.rd-sp{display:none!important}}';
css.textContent+=
'.rd-on,.rd-on body{background:#f2ece1!important;overflow:visible!important;height:auto!important}:root.rd-on[data-theme=dark],:root.rd-on[data-theme=dark] body{background:#2f2a25!important}@media(prefers-color-scheme:dark){:root.rd-on:not([data-theme=light]),:root.rd-on:not([data-theme=light]) body{background:#2f2a25!important}}'+
'.rd-on body{display:block!important;margin:0!important;padding:0!important;max-width:none!important;width:auto!important;transform:none!important;position:static!important}.rd-on body>*:not(.rd-l){display:none!important}'+
'.rd-l{display:flex;flex-direction:column;min-height:100vh;background:var(--b);--z:19px}:root[data-big="1"] .rd-l{--z:23px}:root[data-big="2"] .rd-l{--z:28px}.rd-l.rd-lc{position:fixed;inset:0;z-index:2147483600;overflow:hidden}.rd-l.rd-lc article,.rd-l.rd-lc .rd-le{visibility:hidden}'+
'.rd-l article{width:100%;max-width:680px;margin:0 auto;padding:18px max(20px,env(safe-area-inset-right,0px)) 0 max(20px,env(safe-area-inset-left,0px));font-size:var(--z);line-height:1.75;overflow-wrap:anywhere}.rd-l h2{font:inherit;font-size:1.2em;font-weight:700;line-height:1.4;margin:1.5em 0 .5em}.rd-l h2:first-child{font-size:1.4em;margin-top:.3em}.rd-l article p{margin:0 0 .85em}'+
'.rd-l article>*{border:0!important;background:none!important;color:inherit!important;text-align:left!important;text-wrap:wrap!important;text-indent:0!important;max-width:none!important;letter-spacing:normal!important}.rd-l article>*::before,.rd-l article>*::after{content:none!important}'+
'.rd-lt{order:-1;position:sticky;top:0;z-index:2;background:var(--b);border-bottom:1px solid var(--l);padding:calc(4px + env(safe-area-inset-top,0px)) 12px 10px}.rd-lt.rd-op{position:static}.rd-lt>*{max-width:656px;margin:0 auto}.rd-lt>div:first-child{display:flex;justify-content:space-between}.rd-lt button{min-height:44px;padding:0 8px;font-size:16px}.rd-lt .rd-how{text-decoration:underline;text-underline-offset:3px}.rd-lt>p{font-size:18px;font-weight:700;padding:0 8px}'+
'.rd-lh{padding:2px 8px 6px;font-size:17px;line-height:1.6}.rd-lh p{margin:10px 0 4px}.rd-lh ol{margin:0;padding-left:1.5em}.rd-lh li{margin:0 0 8px}.rd .rd-lh button{width:100%;min-height:52px;border-radius:26px;background:var(--k);color:var(--t);font-size:18px;font-weight:700;margin-top:6px}'+
'.rd-le{width:100%;max-width:680px;margin:0 auto;padding:14px 20px calc(60px + env(safe-area-inset-bottom,0px))}@media print{.rd-l{display:none!important}}';
// “接着上次看”那条提示出现时，按钮让到它上面，不被盖住
css.textContent+='body:has(>.mk-t) .rd-o{bottom:calc(150px + env(safe-area-inset-bottom,0px))}';
document.head.appendChild(css);
const I={play:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.2v13.6a.8.800 0 0 0 1.200.7l10.800-6.800a.8.800 0 0 0 0-1.400L9.200 4.500a.8.800 0 0 0-1.200.7z"/></svg>',pause:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="5" width="4.500" height="14" rx="1.200"/><rect x="13.500" y="5" width="4.500" height="14" rx="1.200"/></svg>',prev:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6h2.400v12H6zM18.500 7v10a.7.700 0 0 1-1.100.6L10 12.600a.7.700 0 0 1 0-1.200l7.400-5a.7.700 0 0 1 1.100.6z"/></svg>',next:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15.600 6H18v12h-2.400zM5.500 7v10a.7.700 0 0 0 1.100.6l7.400-5a.7.700 0 0 0 0-1.200l-7.400-5a.7.700 0 0 0-1.100.6z"/></svg>',ear:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.200v5.600a1 1 0 0 0 1 1h2.800l4.400 3.700a.8.800 0 0 0 1.300-.6V5.100a.8.800 0 0 0-1.300-.6L7.800 8.200H5a1 1 0 0 0-1 1z"/><path d="M16.300 8.600a4.800 4.800 0 0 1 0 6.800M18.700 6.200a8.200 8.200 0 0 1 0 11.600" fill="none" stroke="currentColor" stroke-width="1.900" stroke-linecap="round"/></svg>'};
const el=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e};
const open=el('div','rd rd-o','<button type="button" aria-label="朗读这一章">'+I.ear+'朗读</button>');open.hidden=true;
const bar=el('div','rd rd-p');bar.hidden=true;bar.setAttribute('role','region');bar.setAttribute('aria-label','朗读');
bar.innerHTML='<div class="rd-a"><b></b><button type="button" class="rd-set" aria-expanded="false">声音</button><button type="button" class="rd-off" aria-label="关掉朗读">✕</button></div><div class="rd-s" hidden><label>用哪个声音<select></select></label><label><input type="checkbox">读完这一章，自动读下一章</label><p>点文章里任何一段，就从那一段开始读。没有声音时，先看音量和静音键。</p></div><div class="rd-w" hidden role="status"></div><div class="rd-c"><span><button type="button" class="rd-pv" aria-label="上一段">'+I.prev+'</button><button type="button" class="rd-go" aria-label="播放">'+I.play+'</button><button type="button" class="rd-nt" aria-label="下一段">'+I.next+'</button></span><span><button type="button" class="rd-z rd-sl" aria-label="读慢一点">慢</button><output></output><button type="button" class="rd-z rd-fa" aria-label="读快一点">快</button></span></div><div><button type="button" class="rd-n" hidden>读下一章</button></div>';
const sp=el('div','rd-sp');sp.hidden=true;sp.setAttribute('aria-hidden','true');
const $=q=>bar.querySelector(q),ti=$('.rd-a b'),go=$('.rd-go'),warn=$('.rd-w'),nx=$('.rd-n'),sel=$('select'),auto=$('input'),set=$('.rd-s');
document.body.append(open,bar);
auto.checked=LS.g('auto','')==='1';

/* ---------- 五、播放 ---------- */
let L=[],i=0,on=false,tk=0,U=null,t0=0,again=0,ran=false,away=0,stale=true,free=0,lock=null,T=null,moving=false,gap=0;
const hash=()=>{try{return decodeURIComponent(location.hash.slice(1))}catch(e){return''}};
const rr=q=>{const r=document.createRange();try{q.x.n?r.setStart(q.x.n,q.x.o):r.setStartBefore(q.x.e);q.y.n?r.setEnd(q.y.n,q.y.o+1):r.setEndAfter(q.y.e)}catch(e){r.selectNodeContents(q.el)}return r};
const box=q=>{const r=rr(q);let b=r.getBoundingClientRect();if(!b.height)b=q.el.getBoundingClientRect();return b};
const HL=window.Highlight&&CSS.highlights;let hot=null;
function mark(q){if(HL){q?CSS.highlights.set('rd',new Highlight(rr(q))):CSS.highlights.delete('rd')}else{if(hot)hot.classList.remove('rd-hl');hot=q?q.el:null;if(hot)hot.classList.add('rd-hl')}}
// 卷动时会黏在最上面的横条（每门课不一样），量一次它的高度
let bars=null;const top=()=>{if(!bars)bars=[...document.querySelectorAll('body *')].filter(e=>{if(/^(TH|TD|TR|THEAD|SVG|PATH)$/i.test(e.tagName)||e.closest('.rd,.mk'))return false;const c=getComputedStyle(e);return/sticky|fixed/.test(c.position)&&parseFloat(c.top)<=4&&e.offsetWidth>innerWidth*.5&&e.offsetHeight&&e.offsetHeight<innerHeight*.4});return Math.max(8,...bars.map(e=>e.offsetHeight+Math.max(0,parseFloat(getComputedStyle(e).top)||0)))};
addEventListener('resize',()=>bars=null);
function see(q,force){if(!force&&Date.now()-free<6000)return;const b=box(q),a=top()+10,z=innerHeight-bar.offsetHeight-16;if(b.top>=a&&b.bottom<=z)return;
  moving=true;window.scrollTo({top:Math.max(0,b.top+scrollY-a-Math.min(70,(z-a)*.18)),behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'});setTimeout(()=>moving=false,700)}
function ui(){go.innerHTML=on?I.pause:I.play;go.setAttribute('aria-label',on?'暂停':'播放');$('output').textContent=(rate%1?rate:rate.toFixed(1))+' 倍';$('.rd-sl').disabled=rate===RT[0];$('.rd-fa').disabled=rate===RT[RT.length-1]}
const say=t=>{warn.hidden=!t;warn.textContent=t||''};
async function wake(y){try{if(y&&navigator.wakeLock&&!lock){lock=await navigator.wakeLock.request('screen');lock.addEventListener('release',()=>lock=null)}else if(!y&&lock){const l=lock;lock=null;await l.release()}}catch(e){lock=null}}
function hush(){tk++;clearTimeout(gap);if(syn&&(syn.speaking||syn.pending))syn.cancel()}
function speak(){
  const q=L[i];if(!q)return fin();
  if(!q.el.isConnected){const t=q.t;L=parse();const j=L.findIndex(x=>x.t===t);if(j<0){stop();stale=true;return}i=j;return speak()}
  ti.textContent=q.head||document.title;mark(q);see(q);
  const id=++tk,u=U=new SpeechSynthesisUtterance(q.v),v=voice(q.l);u.lang=v?v.lang:PRE[q.l][0];if(v)u.voice=v;u.rate=rate;t0=Date.now();ran=false;u.onstart=()=>{if(id===tk)ran=true};
  u.onend=()=>{if(id!==tk||!on)return;again=0;const p=L[i++],n=L[i];gap=setTimeout(()=>{if(on&&id===tk)speak()},!n?300:p.h?380:n.b!==p.b?200:0)};
  u.onerror=e=>{if(id!==tk||!on||/interrupted|canceled/.test(e.error||''))return;if(e.error==='not-allowed'){stop();say('再按一次播放，就会开始读。');return}if(again++<1){gap=setTimeout(()=>{if(on)speak()},250);return}stop();say('这台设备读不出来。请看音量，或者换一个声音、换 Chrome 或 Safari 打开。')};
  syn.speak(u)}
function start(k){
  if(!syn){bar.hidden=false;open.hidden=true;say('这个浏览器不会朗读。请把网址复制到 Safari 或 Chrome 打开。');return}
  const was=syn.speaking||syn.pending;hush();
  if(stale||!L.length||!L[0].el.isConnected){L=parse();stale=false;if(k==null)k=here()}
  if(k!=null)i=Math.max(0,Math.min(L.length-1,k));
  if(!L.length){say('这一页没有可以读的文章。');return}
  const all=syn.getVoices();if(all.length&&!vs('zh').length&&!all.some(v=>/^(zh|cmn)/i.test(v.lang)))say('这台设备还没有中文语音，读出来会不对。请到手机设置里的“文字转语音”下载中文。');else say('');
  document.querySelectorAll('.mk-t').forEach(e=>e.remove());nx.hidden=true;on=true;again=0;ui();wake(true);
  if(was)gap=setTimeout(()=>{if(on)speak()},90);else speak()}
function stop(){on=false;hush();wake(false);ui()}
const here=()=>{const a=top()+4;let k=L.findIndex(q=>box(q).bottom>a+6);if(scrollY<220)k=0;return k<0?0:k};
function fin(){on=false;mark(null);wake(false);ui();i=0;stale=true;const n=after();ti.textContent='这一章读完了';if(!n)return;if(auto.checked)turn(n);else{nx.hidden=false;nx.textContent='读下一章：'+n[1]}}
const after=()=>{if(!T)return null;const k=T.findIndex(x=>x[0]===hash());return k>=0&&T[k+1]||null};
function turn(n){nx.hidden=true;goto=true;location.hash=n[0];let c=0;const w=()=>{if(hash()!==n[0])return;window.scrollTo({top:0,behavior:'instant'});L=parse();if(!L.length&&c++<12)return setTimeout(w,200);stale=false;goto=false;start(0)};setTimeout(w,450)}
let goto=false;
const jump=d=>{if(!L.length)return;const b=L[Math.min(i,L.length-1)].b;let k;if(d>0){k=L.findIndex(q=>q.b>b);if(k<0)return}else{const f=L.findIndex(q=>q.b===b);k=i>f?f:Math.max(0,L.findIndex(q=>q.b===(L[Math.max(0,f-1)].b)))}free=0;if(on)start(k);else{i=k;mark(L[i]);ti.textContent=L[i].head;see(L[i],1)}};
function speed(d){const k=RT.indexOf(rate)+d;if(k<0||k>=RT.length)return;rate=RT[k];LS.s('rate',rate);ui();if(on){free=0;start(i)}}
function shut(){stop();mark(null);bar.hidden=true;sp.remove();stale=true;show()}
function up(){bars=null;bar.hidden=false;open.hidden=true;sp.hidden=false;document.body.append(sp);ui();if(!T)fetch(NEXT).then(r=>r.json()).then(t=>T=t[C]||[]).catch(()=>T=[])}
function show(){if(!bar.hidden)return;open.hidden=NO.test(hash())&&!ONE}
open.firstChild.onclick=()=>{if(IOS)return listen();up();stale=true;free=0;start(null)};

/* ---------- 六、iPhone、iPad：给 Siri 读的听读页 ---------- */
let ear=null,y0=0,yo=0;
const toc=()=>T?Promise.resolve():fetch(NEXT).then(r=>r.json()).then(t=>{T=t[C]||[]}).catch(()=>{T=[]});
const hd=y=>window.scrollTo({top:Math.max(0,y),behavior:'instant'});
function page(k){                                                            // 把这一章的字放进听读页；公式、单位已经翻成中文
  const A=el('article');A.lang='zh-CN';let p=null,b=-1,at=null;
  const neat=t=>t.replace(/([。！？；：，、])\s*，/g,'$1').replace(/([一-鿿，。；：、！？])\s+(?=[一-鿿，。；：、！？])/g,'$1');
  L.forEach((q,j)=>{if(q.b!==b){b=q.b;p=el(q.h?'h2':'p');p.q=q;A.append(p)}if(j===k&&k)at=p;
    if(q.l==='zh')p.append(neat(q.v));else{const x=el('span');x.lang=q.l==='ja'?'ja':'ms';x.textContent=q.v+' ';p.append(x)}});
  if(!L.length)A.append(el('p','','这一页没有可以读的文章。请回到课文，选一章再按“朗读”。'));
  ear.querySelector('article').replaceWith(A);
  tail();
  return at}
function tail(){const e=ear.querySelector('.rd-le'),n=after();e.innerHTML='';if(n){const x=el('button','rd-n');x.type='button';x.textContent='读下一章：'+n[1];x.onclick=()=>flip(n);e.append(x)}}
const cover=y=>{ear.classList.toggle('rd-lc',!y);document.documentElement.classList.toggle('rd-on',y)};
function how(y){const t=ear.querySelector('.rd-lt'),b=ear.querySelector('.rd-how');ear.querySelector('.rd-lh').hidden=!y;t.classList.toggle('rd-op',y);b.setAttribute('aria-expanded',y);b.textContent=y?'收起':'怎么设定'}
async function listen(){
  if(ear)return;L=parse();const k=L.length?here():0;y0=scrollY;
  document.querySelectorAll('.mk-t').forEach(e=>e.remove());
  ear=el('div','rd rd-l','<article></article><div class="rd-le"></div><div class="rd-lt"><div><button type="button" class="rd-x">‹ 回到课文</button><button type="button" class="rd-how"></button></div><p aria-hidden="true">两只手指，从屏幕最上面往下滑，就开始读</p><div class="rd-lh"><p>每台 iPhone 先设定一次：</p><ol><li>打开“设置 Settings”，点“辅助功能 Accessibility”，再点“Read &amp; Speak”（旧版叫“朗读内容 Spoken Content”）。</li><li>点“朗读屏幕 Speak Screen”，把它打开。</li><li>回到上一页，点“声音 Voices”，选“中文 Chinese”，再选 Siri Voice 2。要连 Wi-Fi，等它下载完。</li><li>回到这一页，两只手指从屏幕最上面往下滑。</li></ol><p>要快要慢：读的时候，点控制条上的“…”，选“说话速度 Speaking Rate”。</p><button type="button" class="rd-ok">设定好了</button></div></div>');
  const go2=at=>{if(at)hd(at.getBoundingClientRect().top+scrollY-ear.querySelector('.rd-lt').offsetHeight-12);else hd(0);yo=scrollY};
  ear.querySelector('.rd-x').onclick=()=>leave(true);
  let at=page(k);
  ear.querySelector('.rd-how').onclick=()=>{const y=ear.querySelector('.rd-lh').hidden;how(y);if(y)hd(0)};
  ear.querySelector('.rd-ok').onclick=()=>{LS.s('ear','1');how(false);go2(at)};
  document.body.append(ear);const first=LS.g('ear','')!=='1';how(first);cover(true);if(first)hd(0);else go2(at);yo=scrollY;
  await toc();if(ear&&!goto)tail()}
function flip(n){                                                             // 翻到下一章：先让课文换好，也让它记住看到这里
  goto=true;ear.querySelector('.rd-lt>p').textContent='正在翻到下一章…';how(false);cover(false);location.hash=n[0];let c=0;
  const w=()=>{if(!ear)return;if(hash()!==n[0]){goto=false;return leave(false)}hd(0);L=parse();if(!L.length&&c++<12)return setTimeout(w,200);
    setTimeout(()=>{if(!ear)return;goto=false;y0=0;page(0);ear.querySelector('.rd-lt>p').textContent='两只手指，从屏幕最上面往下滑，就开始读';cover(true);hd(0);yo=0},620)};
  setTimeout(w,450)}
function leave(back){                                                        // 回到课文里刚才听到的地方
  if(!ear)return;let q=null;const moved=Math.abs(scrollY-yo)>40;
  if(moved){const a=ear.querySelector('.rd-lt').offsetHeight+4;const p=[...ear.querySelectorAll('article>*')].find(x=>x.getBoundingClientRect().bottom>a+6);q=p&&p.q}
  document.documentElement.classList.remove('rd-on');ear.remove();ear=null;L=[];stale=true;bars=null;
  if(back){if(q&&q.el.isConnected)hd(box(q).top+scrollY-top()-14);else hd(y0)}show()}
addEventListener('hashchange',()=>{if(ear&&!goto)leave(false)});
go.onclick=()=>{free=0;if(on)stop();else start(stale?null:i)};
$('.rd-pv').onclick=()=>jump(-1);$('.rd-nt').onclick=()=>jump(1);$('.rd-sl').onclick=()=>speed(-1);$('.rd-fa').onclick=()=>speed(1);$('.rd-off').onclick=shut;
nx.onclick=()=>{const n=after();if(n)turn(n)};
$('.rd-set').onclick=e=>{set.hidden=!set.hidden;e.currentTarget.setAttribute('aria-expanded',!set.hidden);if(!set.hidden)list()};
const nice=v=>v.name.replace(/^Microsoft\s+/,'').replace(/\s+Online \(Natural\).*/,'（自然）').replace(/\s+-\s+Chinese.*/,'').replace(/^Google\s*/,'Google ')+({'zh-TW':'（台湾）','zh-SG':'（新加坡）'}[norm(v.lang)]||'');
function list(){const a=vs('zh'),c=voice('zh');sel.innerHTML='';if(!a.length){sel.append(new Option('系统自带的声音',''));return}a.forEach(v=>{const o=new Option(nice(v),v.voiceURI);o.selected=c===v;sel.append(o)})}
sel.onchange=()=>{LS.s('voice',sel.value);if(on)start(i)};auto.onchange=()=>LS.s('auto',auto.checked?1:0);
if(syn&&syn.addEventListener)syn.addEventListener('voiceschanged',()=>{if(!set.hidden)list()});
// 点哪一段，就从哪一段读
root().addEventListener('click',e=>{if(bar.hidden||e.target.closest('a,button,summary,input,select,label,textarea,svg,canvas,[role=button],[tabindex],.tool,.lab,.q,.qz')||String(getSelection()))return;
  let k=-1;L.forEach((q,j)=>{const r=rr(q);for(const b of r.getClientRects())if(e.clientX>=b.left-6&&e.clientX<=b.right+6&&e.clientY>=b.top-3&&e.clientY<=b.bottom+3){if(k<0)k=j;break}});
  if(k<0)k=L.findIndex(q=>q.el.contains(e.target)&&q.el!==root());if(k>=0&&L[k].el.isConnected){free=0;start(k)}});
for(const x of['touchmove','wheel'])addEventListener(x,()=>{free=Date.now()},{passive:true});
addEventListener('hashchange',()=>{if(goto)return;if(on||L.length){stop();mark(null)}L=[];stale=true;nx.hidden=true;say('');if(!bar.hidden){if(NO.test(hash())&&!ONE)shut();else ti.textContent='按播放，读这一章'}setTimeout(show,60)});
addEventListener('pagehide',()=>{if(syn)syn.cancel()});
// 切出去再回来：如果停在原来那一句，就把那一句重读
document.addEventListener('visibilitychange',()=>{if(document.hidden){away=on?tk:0;return}if(!on)return;wake(true);if(away&&away===tk){hush();gap=setTimeout(()=>{if(on)speak()},300)}away=0});
// 有些手机读完一句不会通知：看着它，安静下来了就读下一句；根本没开始的，再试一次
let q0=0;setInterval(()=>{if(!on||document.hidden||!syn){q0=0;return}if(syn.speaking||syn.pending){ran=ran||syn.speaking;q0=0;return}if(Date.now()-t0<(ran?700:1800)){q0=0;return}if(++q0<3)return;q0=0;if(!ran&&again++<1)speak();else{again=0;i++;speak()}},250);
show();ui();
})();
