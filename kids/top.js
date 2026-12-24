// 每个网站最上面的返回条。赛车游戏画面要留高度，所以改放进游戏自己的标题栏。
(()=>{const me=document.currentScript,race=me.dataset.race==='1',name=me.dataset.n;
try{localStorage.setItem('kids-last',me.dataset.c)}catch(e){}
const css=document.createElement('style');css.textContent=`
#kidstop{display:flex;align-items:center;justify-content:space-between;gap:12px;flex:none;box-sizing:border-box;width:100%;min-height:46px;padding:env(safe-area-inset-top,0px) 14px 0;background:#5b4b88;color:#fff;font:18px/1.2 "ZCOOL KuaiLe","PingFang SC","Noto Sans SC","Microsoft YaHei",sans-serif;position:relative;z-index:1}
#kidstop a,#kidstop button{all:unset;box-sizing:border-box;cursor:pointer;color:#fff;min-height:46px;display:inline-flex;align-items:center;-webkit-tap-highlight-color:transparent}
#kidstop button{font-size:16px;text-decoration:underline;text-underline-offset:4px}
#kidstop :focus-visible,.kidsback:focus-visible{outline:3px solid #ffd21f;outline-offset:-3px}
a.kidsback{text-decoration:none;color:inherit;white-space:nowrap}
.kidsrow{display:flex;justify-content:space-between;gap:12px;margin:-6px 0 10px}
.kidsrow a,.kidsrow button{all:unset;box-sizing:border-box;cursor:pointer;min-height:44px;display:inline-flex;align-items:center;font-size:18px;color:inherit}
.kidsrow button{font-size:16px;text-decoration:underline;text-underline-offset:4px}
@media(max-width:760px){header.kidsrace h1{display:none}header.kidsrace{gap:10px!important;justify-content:space-between}header.kidsrace .pill{padding-left:14px;padding-right:14px}}`;
document.head.append(css);
const link=()=>{const u=location.href.split(/[?#]/)[0];return u.endsWith('index.html')?u.slice(0,-10):u};
const copy=b=>{b.addEventListener('click',async()=>{const u=link();let ok=true;try{await navigator.clipboard.writeText(u)}catch(e){ok=false}
  if(!ok){const t=document.createElement('textarea');t.value=u;document.body.append(t);t.select();try{ok=document.execCommand('copy')}catch(e){}t.remove()}
  b.textContent=ok?'复制好了':'复制不了';setTimeout(()=>b.textContent='复制链接',2200)});return b};
const mk=(t,x,c)=>{const e=document.createElement(t);e.textContent=x;if(c)e.className=c;if(t==='a')e.href='../';else e.type='button';return e};
function go(){
  if(race){const h=document.querySelector('header');h.classList.add('kidsrace');h.prepend(mk('a','‹ 乐园','pill kidsback'));
    const r=document.createElement('div');r.className='kidsrow';r.append(mk('a','‹ 回乐园'),copy(mk('button','复制链接')));document.querySelector('#start .panel').prepend(r);
    const e=mk('a','回乐园','go alt kidsback');document.querySelector('#end .row').append(e);return}
  const d=document.createElement('div');d.id='kidstop';d.append(mk('a','‹ 回乐园'),copy(mk('button','复制链接')));const b=getComputedStyle(document.body);d.style.margin=`-${b.paddingTop} -${b.paddingRight} ${parseFloat(b.paddingTop)?'14px':'0'} -${b.paddingLeft}`;if(parseFloat(b.paddingLeft))d.style.width='auto';document.body.prepend(d)}
document.readyState==='loading'?document.addEventListener('DOMContentLoaded',go):go()})();
