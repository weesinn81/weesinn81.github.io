// 兩個小遊戲共用的問卷入口。
// 網址加 ?s=1：先填問卷才能玩。沒有加：玩完看到成績時才邀請。
// 問卷在別的網站，這裡看不到對方有沒有送出，所以「填好了」是相信玩家自己說的。
{
const FORM='https://wkf.ms/4AF0pfx?from=',KEY='stock-games-survey',first=new URLSearchParams(location.search).get('s')==='1';
let state='';try{state=localStorage.getItem(KEY)||''}catch{}
const save=v=>{state=v;try{localStorage.setItem(KEY,v)}catch{}};
const css=document.createElement('style');
css.textContent=`#gate{border:4px solid #141414;background:#fff;color:#141414;padding:24px;width:min(440px,calc(100vw - 32px));max-height:calc(100dvh - 32px);border-radius:0}#gate::backdrop{background:#ffd21fe6}
#gate h2,#ask-survey h2{font-weight:900;font-size:26px;line-height:1.25;margin:0 0 8px}#gate p,#ask-survey p{margin:6px 0}
.sv{display:flex;align-items:center;justify-content:center;width:100%;min-height:56px;margin-top:14px;padding:0 16px;border:3px solid #141414;background:#141414;color:#ffd21f;font:inherit;font-weight:900;font-size:19px;text-decoration:none;cursor:pointer;border-radius:0}
.sv.alt{background:#fff;color:#141414;font-size:16px;min-height:48px}#ask-survey{background:#fff;border:3px solid #141414;padding:16px;margin-top:20px;max-width:520px}`;
document.head.append(css);
const link=(from,text)=>`<a class="sv" href="${FORM+encodeURIComponent(from)}" target="_blank" rel="noopener">${text}</a>`;
if(first&&state!=='done'){
  const g=document.createElement('dialog');g.id='gate';g.setAttribute('aria-labelledby','gate-h');
  const paint=()=>{const back=state==='open';g.innerHTML=`<h2 id="gate-h">${back?'問卷填好了嗎？':'先填問卷，再開始玩'}</h2><p>${back?'送出之後，按下面就能開始。':'10 題，用點的就好，大約 2 分鐘。問卷用 monday.com 製作，不收姓名、電話和 Email。填完回到這一頁就能玩。'}</p>`+(back?`<button class="sv" type="button">填好了，開始玩</button><a class="sv alt" href="${FORM+encodeURIComponent('玩遊戲之前先來填')}" target="_blank" rel="noopener">還沒，打開問卷</a>`:link('玩遊戲之前先來填','去填問卷')+'<button class="sv alt" type="button">我之前填過了</button>');
    g.querySelector('a').onclick=()=>{save('open');setTimeout(paint,400)};g.querySelector('button').onclick=()=>{save('done');g.close();g.remove()}};
  paint();g.addEventListener('cancel',e=>e.preventDefault());g.addEventListener('close',()=>{if(state!=='done')g.showModal()});document.body.append(g);g.showModal();
}else if(state!=='done'){
  const box=document.createElement('aside');box.id='ask-survey';box.hidden=true;
  const paint=()=>{box.innerHTML=state==='open'?'<h2>謝謝你幫忙！</h2><p>問卷送出之後，這裡就不用再理它了。</p><button class="sv alt" type="button">填好了，不用再問我</button>':'<h2>好玩嗎？幫我填個小問卷</h2><p>10 題，用點的就好，大約 2 分鐘。問卷用 monday.com 製作，不收姓名、電話和 Email，你的答案會決定我接下來做什麼。</p>'+link('玩完遊戲才來填','好，我來填')+'<button class="sv alt" type="button">我填過了</button>';
    const a=box.querySelector('a');if(a)a.onclick=()=>{save('open');setTimeout(paint,400)};box.querySelector('button').onclick=()=>{save('done');box.remove()}};
  paint();
  // guess3 的成績區是 #end，timing 的是 #res；顯示成績時一起出現
  const res=document.getElementById('end')||document.getElementById('res');res.append(box);box.hidden=false;
}
}
