// 小型公式排版：$行内$、$$独立一行$$。只用 HTML 和 CSS，不依赖数学字体，每台手机看到的一样。
// @f{a}{b} 分数　@r{a} 根号　@i{下}{上} 定积分　@s{下}{上} 求和　@l{x→0} 极限　@p{} 大括弧　@b{} 大方括弧
// @e{式}{下}{上} 代入　@v{F} 向量　@t{字} 正体　@o{} 斜率色　@a{} 面积色　^{} _{} 上下标
(function(){
'use strict';
const FNS=['arcsin','arccos','arctan','sinh','cosh','sin','cos','tan','sec','csc','cot','ln','log','exp','max','min','erf','curl','div'];
const BIN='+-−=≈≤≥≠<>→×·±⇒≪≫∈∝',BR={L:'<svg class="pn0" viewBox="0 0 10 100" preserveAspectRatio="none" aria-hidden="true"><path d="M9 2Q1 25 1 50T9 98"/></svg>',R:'<svg class="pn0" viewBox="0 0 10 100" preserveAspectRatio="none" aria-hidden="true"><path d="M1 2Q9 25 9 50T1 98"/></svg>',l:'<svg class="pn0" viewBox="0 0 10 100" preserveAspectRatio="none" aria-hidden="true"><path d="M9 2H2V98H9"/></svg>',r:'<svg class="pn0" viewBox="0 0 10 100" preserveAspectRatio="none" aria-hidden="true"><path d="M1 2H8V98H1"/></svg>'};
const esc=c=>c==='<'?'&lt;':c==='>'?'&gt;':c==='-'?'−':c;
function P(src){let i=0;const s=src;
  const arg=()=>{while(s[i]===' ')i++;if(s[i]==='{'){i++;const r=seq('}');i++;return r}return atom().h};
  function atom(){const c=s[i];
    if(c==='@'){const k=s[i+1];i+=2;switch(k){
      case'f':{const a=arg(),b=arg();return{h:'<span class="fr"><span>'+a+'</span><span>'+b+'</span></span>'}}
      case'r':return{h:'<span class="rt"><svg viewBox="0 0 12 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 62L3 56L6.5 97L11.5 1"/></svg><span>'+arg()+'</span></span>'};
      case'i':{const a=arg(),b=arg();return{h:'<span class="io"><span class="ig">∫</span><span class="il"><span>'+b+'</span><span>'+a+'</span></span></span>',op:2}}
      case'j':{const a=arg();return{h:'<span class="ig">∬</span>'+(a?'<sub class="is">'+a+'</sub>':''),op:2}}
      case'k':{const a=arg();return{h:'<span class="ig">∮</span>'+(a?'<sub class="is">'+a+'</sub>':''),op:2}}
      case's':{const a=arg(),b=arg();return{h:'<span class="so"><small>'+b+'</small><span>Σ</span><small>'+a+'</small></span>',op:2}}
      case'l':return{h:'<span class="so lm"><span>lim</span><small>'+arg()+'</small></span>',op:2};
      case'p':return{h:'<span class="pr">'+BR.L+'<span>'+arg()+'</span>'+BR.R+'</span>'};
      case'b':return{h:'<span class="pr">'+BR.l+'<span>'+arg()+'</span>'+BR.r+'</span>'};
      case'e':{const x=arg(),a=arg(),b=arg();const n=Math.max(a.replace(/<[^>]*>/g,'').length,b.replace(/<[^>]*>/g,'').length);return{h:'<span class="pr ev" style="margin-right:'+(.45+n*.42).toFixed(2)+'em">'+BR.l+'<span>'+x+'</span><span class="il"><span>'+b+'</span><span>'+a+'</span></span>'+BR.r+'</span>'}}
      case'v':return{h:'<b class="vc">'+arg()+'</b>'};
      case't':{while(s[i]!=='{')i++;const e=s.indexOf('}',i),t=s.slice(i+1,e);i=e+1;return{h:'<span class="mt">'+t+'</span>'}}
      case'o':return{h:'<span class="co">'+arg()+'</span>'};
      case'a':return{h:'<span class="ca">'+arg()+'</span>'};
      default:return{h:'@'+k}}}
    if(c==='{'){i++;const r=seq('}');i++;return{h:r}}
    if(c==='&'){const e=s.indexOf(';',i),t=s.slice(i,e+1);i=e+1;return{h:t,op:/lt|gt|le|ge/.test(t)?1:0}}
    const m=/^\d{1,3}(,\d{3})+(?!\d)(\.\d+)?|^\d+(\.\d+)?/.exec(s.slice(i));if(m){i+=m[0].length;return{h:'<span class="mn">'+m[0]+'</span>'}}
    if(/[a-z]/.test(c)){for(const f of FNS)if(s.startsWith(f,i)){i+=f.length;return{h:'<span class="mt">'+f+'</span>',fn:1}}}
    i++;
    if(/[A-Za-z]/.test(c))return{h:'<i>'+c+'</i>'};
    if(c==="'")return{h:'<span class="pm">′</span>',pm:1};
    if(BIN.includes(c))return{h:esc(c),op:1};
    if('∫∬∮'.includes(c))return{h:'<span class="ig">'+c+'</span>',op:2};
    if(c===' ')return{h:'<span class="th"></span>',sp:1};
    if(c==='　')return{h:'',op:3,gap:1};
    if(c===',')return{h:',<span class="th"></span>',op:3};
    if(/[αβγδεζηθικλμνξρστφχψω]/.test(c))return{h:'<i>'+c+'</i>'};
    return{h:esc(c),open:'([|'.includes(c)}}
  function seq(end){const top=end===''&&s.length>18,long=s.length>42;let h='',prev=null;while(i<s.length&&s[i]!==end){const a=atom();let x=a.h;
      let up='',dn='',had=false;while(s[i]==='^'||s[i]==='_'){const k=s[i];i++;const g=arg();if(k==='^')up=g;else dn=g;had=true}
      if(up&&dn)x+='<span class="ss"><span>'+up+'</span><span>'+dn+'</span></span>';else if(up)x+='<sup>'+up+'</sup>';else if(dn)x+='<sub>'+dn+'</sub>';
      if(a.op===1){const un=(!prev||prev.op||prev.open)&&/^[+−±]$/.test(a.h);x=un?x:'<span class="mo">'+x+'</span>'}
      if(a.fn&&!'(^_'.includes(s[i]||'')||a.fn&&had&&s[i]!=='(')x+='<span class="th"></span>';
      if(a.fn&&prev&&!prev.op&&!prev.open&&!prev.sp)x='<span class="th"></span>'+x;
      if(top&&h&&(a.op===1&&(/[=≈⇒→]/.test(a.h)||long&&/[+−]/.test(a.h)&&prev&&!prev.op&&!prev.open)))h+='<wbr>';
      if(a.gap)x=top?'<span class="gp"></span><wbr>':'<span class="gp"></span>';
      h+=x;if(!a.sp)prev=a}return h}
  return seq('')}
const read=s=>s.replace(/@f\{([^{}]*)\}\{([^{}]*)\}/g,'($1)/($2)').replace(/@r\{([^{}]*)\}/g,'√($1)').replace(/@i\{([^{}]*)\}\{([^{}]*)\}/g,'从$1到$2的积分 ').replace(/@s\{([^{}]*)\}\{([^{}]*)\}/g,'从$1到$2求和 ').replace(/@l\{([^{}]*)\}/g,'当$1时的极限 ').replace(/@[a-z]/g,'').replace(/[{}]/g,'').replace(/"/g,'');
const one=x=>'<span class="tx" role="math" aria-label="'+read(x)+'">'+P(x.trim())+'</span>';
// 短公式后面的标点不可以掉到下一行开头
const glue=(a,m,b)=>(a||b)&&!m.includes('<wbr>')?'<span class="nb">'+(a||'')+m+(b||'')+'</span>':(a||'')+m+(b||'');
window.TEX=h=>String(h).replace(/\$\$([^$]+)\$\$|([（“]?)\$([^$]+)\$([。，、；：）”？！]*)/g,(_,d,a,n,b)=>{if(d==null)return glue(a,one(n),b);const L=d.trim().split(/　{2,}/);return'<span class="dm'+(L.length>1?' mu':'')+'" tabindex="0">'+L.map(one).join('')+'</span>'});
})();
