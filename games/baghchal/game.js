// 바그찰: 전통판(baghchal)과 두 판 동시(baghchal-double)
(()=>{
/*ENGINE*/
// 규칙 설정: 여기 숫자만 바꾸면 변형 규칙이 됩니다
const RULE={goats:20,winCap:5,repeat:3};
const DIRS=[[0,1],[1,0],[0,-1],[-1,0],[1,1],[1,-1],[-1,1],[-1,-1]];
const step=(i,[dr,dc])=>{const r=(i/5|0)+dr,c=i%5+dc;if(r<0||c<0||r>4||c>4)return -1;return dr&&dc&&((i/5|0)+i%5)%2?-1:r*5+c};
const start=(max=700)=>{const b=Array(25).fill('.');for(const i of[0,4,20,24])b[i]='T';return{max,b,turn:'G',placed:0,cap:0,n:0,win:null,last:null,seen:{}}};
function targets(s,i){ // i에 있는 말이 갈 수 있는 곳 → [{to,over}]
  const p=s.b[i],out=[];if(p==='.')return out;
  for(const d of DIRS){const a=step(i,d);if(a<0)continue;
    if(s.b[a]==='.')out.push({to:a,over:-1});
    else if(p==='T'&&s.b[a]==='G'){const j=step(a,d);if(j>=0&&s.b[j]==='.')out.push({to:j,over:a})}}
  return out}
const stuck=s=>s.b.reduce((n,p,i)=>n+(p==='T'&&!targets(s,i).length),0);
function play(s,from,to){ // from=-1 은 염소 놓기. 불법이면 null
  if(s.win||!(to>=0&&to<25)||s.b[to]!=='.')return null;
  const b=[...s.b];let{placed,cap}=s,over=-1;
  if(from<0){if(s.turn!=='G'||placed>=RULE.goats)return null;b[to]='G';placed++}
  else{if(b[from]!==s.turn||(s.turn==='G'&&placed<RULE.goats))return null;
    const t=targets(s,from).find(x=>x.to===to);if(!t)return null;
    b[to]=b[from];b[from]='.';over=t.over;if(over>=0){b[over]='.';cap++}}
  const x={max:s.max,b,turn:s.turn==='G'?'T':'G',placed,cap,n:s.n+1,win:null,last:{from,to,over},seen:s.seen};
  if(cap>=RULE.winCap)x.win='T';
  else if(x.turn==='T'&&stuck(x)===4)x.win='G';
  else if(x.turn==='G'&&placed>=RULE.goats&&!b.some((p,i)=>p==='G'&&targets(x,i).length))x.win='T';
  else{if(placed>=RULE.goats){const k=b.join('')+x.turn;x.seen={...s.seen,[k]:(s.seen[k]||0)+1};if(x.seen[k]>=RULE.repeat)x.win='D'}
    if(x.n>=x.max)x.win='D'}
  return x}
const enc=(f,t)=>(f<0?'z':String.fromCharCode(97+f))+String.fromCharCode(97+t);
function replay(m,max){let s=start(max);for(let i=0;i<m.length;i+=2){const f=m.charCodeAt(i)-97;s=play(s,f===25?-1:f,m.charCodeAt(i+1)-97);if(!s)return null}return s}

const SECS=[0,10,20,30]; // 고를 수 있는 한 수 제한 시간(초). 0은 카운트다운 없음
// 두 판 동시에서 지금 둘 판. 한 판에서 염소·호랑이가 한 수씩 둔 뒤 다른 판으로 넘어가고, 한 판이 끝나면 남은 판만 이어 간다
const active=ps=>ps.length===1||ps[1].win?0:ps[0].win?1:ps[0].n%2?0:ps[1].n%2?1:ps[0].n<=ps[1].n?0:1;
const anyMove=s=>{const o=[];s.b.forEach((p,i)=>{if(s.turn==='G'&&s.placed<RULE.goats)p==='.'&&o.push([-1,i]);else if(p===s.turn)for(const x of targets(s,i))o.push([i,x.to])});return o[Math.random()*o.length|0]};
// 대국 상태: A,B 두 사람 + 판 1개(전통) 또는 2개(동시). 1번 판은 A가 호랑이, 2번 판은 B가 호랑이
const TYPE={c:{n:1,max:700,sec:0,doc:'game/table'},d:{n:2,max:300,sec:20,doc:'game/double'}};
const board=g=>({g,rev:0,m:'',ask:null,auto:false});
const blank=t=>({rev:0,g:0,A:null,B:null,res:null,sec:TYPE[t].sec,bs:Array.from({length:TYPE[t].n},()=>board(0))});
const side=(p,k)=>(p==='A')===(k===0)?'T':'G', owner=(s,k)=>side('A',k)===s?'A':'B';
function norm(x,t){ // 받은 데이터 검사와 정리. 이상하면 null
  try{
    if(x&&typeof x.m==='string')x={rev:x.rev,g:0,A:x.T,B:x.G,res:x.res&&(x.res==='T'?'A':'B'),bs:[{g:0,rev:x.rev,m:x.m,ask:x.ask}]};
    const int=v=>Number.isSafeInteger(v)&&v>=0,seat=s=>{if(s===null)return null;if(typeof s.id!=='string'||s.id.length>99||typeof s.n!=='string'||s.n.length>12)throw 0;return{id:s.id,n:s.n}};
    if(!int(x.rev)||!int(x.g)||![null,'A','B'].includes(x.res)||x.bs.length!==TYPE[t].n)return null;
    return{rev:x.rev,g:x.g,A:seat(x.A),B:seat(x.B),res:x.res,sec:SECS.includes(x.sec)?x.sec:TYPE[t].sec,bs:x.bs.map(b=>{
      if(!int(b.g)||!int(b.rev)||typeof b.m!=='string'||b.m.length%2||b.m.length>TYPE[t].max*2||![null,'T','G'].includes(b.ask)||!replay(b.m,TYPE[t].max))throw 0;
      return{g:b.g,rev:b.rev,m:b.m,ask:b.ask,auto:b.auto===true}})}
  }catch{return null}}
const J=JSON.stringify;
const later=(a,b)=>a.g!==b.g?a.g>b.g:a.rev!==b.rev?a.rev>b.rev:a.m.length!==b.m.length?a.m.length>b.m.length:J(a)>J(b);
const meta=x=>J([x.A,x.B,x.g,x.res,x.sec]);
// 저장이 겹쳐도 판마다 최신 수를 살려 합친다
const merge=(a,b)=>({...((a.rev!==b.rev?a.rev>b.rev:meta(a)>=meta(b))?a:b),bs:a.bs.map((x,k)=>later(b.bs[k],x)?b.bs[k]:x)});
const boardOf=(x,k)=>x.bs[k].g===x.g?x.bs[k]:board(x.g);
function outcome(ps,res){ // {w:'A'|'B'|'D',a,b,tie} 또는 null
  if(res)return{w:res,quit:true};if(ps.some(p=>!p.win))return null;
  let a=0,b=0;const n={};ps.forEach((p,k)=>{if(p.win==='D')return;const o=owner(p.win,k);o==='A'?a++:b++;n[o]=p.n});
  if(a!==b)return{w:a>b?'A':'B',a,b};
  return a&&n.A!==n.B?{w:n.A<n.B?'A':'B',a,b,tie:true}:{w:'D',a,b}}
/*END*/
const HTML=`<style>
:root{color-scheme:light dark;--bg:light-dark(#a11d33,#4d0d1b);--deep:light-dark(#7c1226,#36070f);--ink:#fff3dc;--board:light-dark(#f6b93b,#d99a22);--line:#6b1022;--snow:light-dark(#ffe9d2,#d9b9b0);--go:#fff3dc;--goink:#5c0c1c}
:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}
*{box-sizing:border-box;min-width:0}
body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.55 "IBM Plex Sans KR",sans-serif;overflow-x:clip;word-break:keep-all}
h1,h2{font-family:"Do Hyeon","IBM Plex Sans KR",sans-serif;font-weight:400;line-height:1.1;margin:0}
button,input{font:inherit;color:inherit}
button{min-height:44px;border:0;border-radius:10px;padding:8px 16px;background:var(--deep);cursor:pointer}
button.go{background:var(--go);color:var(--goink);font-weight:600}
button:focus-visible,input:focus-visible,.pt:focus-visible circle{outline:3px solid #fff;outline-offset:2px}
[hidden]{display:none!important}
@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}
</style><svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<radialGradient id="wood" cx=".3" cy=".2" r="1"><stop offset="0" stop-color="#fff" stop-opacity=".28"/><stop offset="1" stop-color="#8a3b00" stop-opacity=".22"/></radialGradient>
<symbol id="tiger" viewBox="0 0 80 80"><ellipse cx="42" cy="45" rx="35" ry="34" fill="#000" opacity=".28"/><circle cx="40" cy="40" r="35" fill="#4a0a18"/><circle cx="18" cy="21" r="10" fill="#ef6a1a"/><circle cx="62" cy="21" r="10" fill="#ef6a1a"/><circle cx="18" cy="21" r="5" fill="#4a0a18"/><circle cx="62" cy="21" r="5" fill="#4a0a18"/><path d="M40 13C58 13 67 26 66 41C65 58 53 68 40 68S15 58 14 41C13 26 22 13 40 13Z" fill="#f47b20"/><path d="M40 13C58 13 67 26 66 41C65 58 53 68 40 68Z" fill="#c9500c" opacity=".35"/><path d="M36 13h8l-4 15zM26 16l6 0 1 10zM54 16l-6 0-1 10zM14 38l11 3-10 4zM66 38l-11 3 10 4zM17 51l11-1-8 7zM63 51l-11-1 8 7z" fill="#33060f"/><ellipse cx="33" cy="54" rx="9" ry="8" fill="#fff3dc"/><ellipse cx="47" cy="54" rx="9" ry="8" fill="#fff3dc"/><path d="M34 45h12l-6 7z" fill="#33060f"/><path d="M40 52v4M40 56q-4 4-8 1M40 56q4 4 8 1" stroke="#33060f" stroke-width="2" fill="none" stroke-linecap="round"/><ellipse cx="29" cy="37" rx="5" ry="4.5" fill="#ffe14d"/><ellipse cx="51" cy="37" rx="5" ry="4.5" fill="#ffe14d"/><circle cx="30" cy="37" r="2.4" fill="#1d0308"/><circle cx="50" cy="37" r="2.4" fill="#1d0308"/></symbol>
<symbol id="goat" viewBox="5 5 70 70"><ellipse cx="42" cy="44" rx="29" ry="28" fill="#000" opacity=".25"/><circle cx="40" cy="40" r="29" fill="#2b6f77"/><path d="M33 26C30 14 22 11 15 15C23 16 25 22 27 30ZM47 26C50 14 58 11 65 15C57 16 55 22 53 30Z" fill="#5b4634"/><path d="M28 32Q17 30 13 38Q22 43 30 38ZM52 32Q63 30 67 38Q58 43 50 38Z" fill="#e9dccb"/><path d="M40 21C51 21 54 29 52 39C51 48 47 57 40 57S29 48 28 39C26 29 29 21 40 21Z" fill="#fffaf0"/><path d="M40 21C51 21 54 29 52 39C51 48 47 57 40 57Z" fill="#cdbfae" opacity=".45"/><path d="M36 56h8l-4 11z" fill="#e9dccb"/><circle cx="34" cy="37" r="2.6" fill="#23171a"/><circle cx="46" cy="37" r="2.6" fill="#23171a"/><path d="M36 49h8l-4 4z" fill="#c26a68"/></symbol>
</defs></svg>
<style>
header{position:relative;padding:14px max(16px,4vw) 28px;isolation:isolate}
header>svg{position:absolute;inset:0;width:100%;height:100%;z-index:-1}
.top{max-width:1080px;margin:auto;display:flex;flex-wrap:wrap;gap:10px 14px;align-items:center}
h1{font-size:clamp(32px,7vw,46px);margin-right:auto}
#back{min-height:44px;display:flex;align-items:center;gap:8px;padding:0 14px 0 10px;border-radius:10px;background:var(--deep);color:var(--ink);text-decoration:none}
#back::before{content:"";width:10px;height:10px;border:solid;border-width:0 0 3px 3px;transform:rotate(45deg)}
#back:focus-visible{outline:3px solid #fff}
.tabs{display:flex;background:var(--deep);border-radius:12px;padding:3px}
.tabs button{background:none;padding:6px 10px;font-size:15px;white-space:nowrap}
.tabs button[aria-pressed=true]{background:var(--go);color:var(--goink);font-weight:600}
</style>
<header><svg viewBox="0 0 1200 150" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path d="M0 150V92Q90 66 170 88T330 50T470 84T640 28T790 82T940 48T1070 86T1200 62V150Z" fill="var(--deep)" opacity=".55"/><path d="M0 150V122Q160 96 330 122T660 116T960 124T1200 108V150Z" fill="var(--deep)"/></svg>
<div class="top"><a id="back" href="#list">게임 목록</a><h1>바그찰</h1><button id="help">룰 설명</button><claude-header></claude-header>
<div class="tabs"><button id="tabC">전통판</button><button id="tabD">두 판 동시</button></div>
<div class="tabs"><button id="tabOn">온라인</button><button id="tabLo">한 기기</button></div></div>
</header>
<style>
main{background:var(--deep);padding:4px max(16px,4vw) 36px}
.wrap{max-width:1080px;margin:auto;display:grid;gap:14px 28px;grid-template-columns:minmax(0,1fr)}
#say{font:400 clamp(22px,5vw,30px)/1.2 "Do Hyeon","IBM Plex Sans KR",sans-serif;margin:0;min-height:1.2em;flex:1}
.bar{position:sticky;top:0;z-index:2;max-width:1080px;margin:0 auto 10px;padding:8px 0;background:var(--deep);display:flex;flex-wrap:wrap;align-items:center;gap:4px 12px}
#sec{font:400 38px/1 "Do Hyeon","IBM Plex Sans KR",sans-serif;font-variant-numeric:tabular-nums;min-width:1.3em;text-align:right}
#time{width:100%;height:8px;border-radius:4px;background:var(--bg);overflow:hidden}#time i{display:block;height:100%;background:var(--go);transform-origin:left}
.hurry #sec{color:#ffd23f}.hurry #time i{background:#ffd23f}
#boards{display:grid;gap:18px}
figure{margin:0 auto;width:100%;max-width:min(100%,calc(100vh - 190px),600px)}
figcaption{display:flex;flex-wrap:wrap;gap:2px 12px;justify-content:space-between;font-size:15px;margin-bottom:6px}
figcaption b{font-size:16px}
.bd{display:block;width:100%;min-width:250px;border-radius:18px;touch-action:manipulation;user-select:none;-webkit-user-select:none;border:4px solid transparent}
.act .bd{border-color:#ffffff70}.my .bd{border-color:#fff}
figure{scroll-margin:84px 0 8px}
.pt{outline:none}.pt.on{cursor:pointer}
.pips{display:flex;flex-wrap:wrap;gap:2px 16px;font-size:14px;margin-top:6px}
.pips span{display:flex;gap:4px;align-items:center}
.pips i{width:11px;height:11px;border-radius:50%;border:2px solid currentColor}.pips i.f{background:currentColor}
.dbl figure{max-width:min(100%,460px)}
.lobby aside{order:-1}
@media(max-width:679px){.dbl #boards{gap:8px}.dbl .pips{font-size:13px;gap:2px 10px}.dbl .pips i{width:9px;height:9px}.dbl figure{max-width:min(100%,max(240px,30vh))}}
@media(min-width:680px){.wrap{grid-template-columns:minmax(0,1.5fr) minmax(250px,1fr)}.lobby aside{order:0}
.wrap.dbl{grid-template-columns:minmax(0,1fr)}.dbl #boards{grid-template-columns:repeat(2,minmax(0,1fr))}.dbl aside{grid-template-columns:repeat(2,minmax(0,1fr))}.dbl aside>:not(.seat){grid-column:1/-1}}
</style>
<main><div class="bar"><p id="say" role="status">준비하는 중…</p><b id="sec" hidden></b><div id="time" hidden><i></i></div></div><div class="wrap" id="wrap">
<section id="boards"></section>
<style>
aside{display:grid;gap:12px;align-content:start}
.seat{display:flex;gap:12px;align-items:center;padding:10px 12px;border-radius:14px;background:var(--bg)}
.seat.turn{background:var(--go);color:var(--goink)}
.seat div{flex:1}.seat svg{width:46px;height:46px;flex:none}.seat svg+svg{margin-left:-20px}
.seat>span{display:flex;align-items:center;flex:none}.bfa~svg{width:27px;height:27px;margin:20px 0 0 -15px}.bfa~svg+svg{margin-left:-12px}
.seat b{display:block;font-size:17px;overflow-wrap:anywhere;line-height:1.3}.seat small{font-size:14px;display:block}
.seat button{flex:none}
.row{display:flex;flex-wrap:wrap;gap:8px}.row button{background:var(--bg)}.row button.go{background:var(--go)}
#tm{display:flex;flex-wrap:wrap;align-items:center;gap:6px 12px}#tm .tabs{background:var(--bg)}#tm small{font-size:14px;flex-basis:100%}#tm button:disabled{opacity:.55;cursor:default}#tm button[aria-pressed=true]:disabled{opacity:1}
#nickL{display:flex;align-items:center;gap:10px}#nickL b{flex:1;font-size:18px;overflow-wrap:anywhere}#nickL button{background:var(--bg)}
#net{margin:0;font-size:14px}
#askBox{background:var(--go);color:var(--goink);border-radius:14px;padding:12px}#askBox p{margin:0 0 8px}#askBox .row button{background:var(--goink);color:var(--go)}
</style>
<aside>
<div id="nickL">내 닉네임 <b id="nick"></b><button id="nickE">바꾸기</button></div>
<div class="seat" id="seatA"><span></span><div><b></b><small></small></div><button class="go">앉기</button></div>
<div class="seat" id="seatB"><span></span><div><b></b><small></small></div><button class="go">앉기</button></div>
<div id="tm"><span id="tmL">카운트다운</span><div class="tabs" role="group" aria-labelledby="tmL"></div><small></small></div>
<div id="askBox" hidden><p>상대가 한 수 무르기를 요청했어요.</p><div class="row"><button id="yes">받아주기</button><button id="no">거절</button></div></div>
<div class="row" id="acts"></div>
<p id="net"></p>
</aside></div></main>
<style>
#rules{padding:36px max(16px,4vw) 48px}#rules>div{max-width:1080px;margin:auto}
#rules h2{font-size:30px;margin-bottom:16px}
.two{display:grid;gap:22px 36px;grid-template-columns:repeat(auto-fit,minmax(min(100%,270px),1fr))}
.two h3{margin:0 0 4px;font-size:18px}.two p{margin:0}
</style>
<section id="rules"><div><h2>룰 요약</h2><div class="two">
<div><h3>염소 (먼저 시작)</h3><p>한 번에 한 마리씩 빈 점에 놓습니다. 20마리를 모두 놓은 뒤부터 선을 따라 한 칸씩 움직일 수 있어요. 호랑이는 잡을 수 없습니다.</p></div>
<div><h3>호랑이</h3><p>선을 따라 한 칸 움직입니다. 바로 옆 염소의 뒤쪽 점이 비어 있으면 직선으로 뛰어넘어 잡아요. 한 차례에 한 마리만 잡습니다.</p></div>
<div><h3>승패</h3><p>호랑이는 염소 5마리를 잡으면, 염소는 호랑이 4마리를 모두 가두면 이깁니다. 배치가 끝난 뒤 같은 상황이 세 번 나오면 무승부입니다.</p></div>
<div><h3>두 판 동시</h3><p>한 판은 호랑이, 다른 판은 염소를 맡습니다. 한 판에서 염소와 호랑이가 한 수씩 두면 다른 판으로 넘어가고, 거기서도 한 수씩 두면 다시 돌아옵니다. 더 많은 판을 이긴 사람이 승리하고, 1 대 1이면 더 적은 수로 이긴 사람이 승리합니다. 무르기는 없습니다.</p></div>
<div><h3>카운트다운 (선택)</h3><p>없음, 10초, 20초, 30초 중에 고릅니다. 켜면 한 수마다 시간을 재고, 시간이 지나면 둘 수 있는 수 하나가 무작위로 두어져요. 판이 시작되기 전이나 끝난 뒤에 바꿀 수 있습니다.</p></div>
</div></div></section>
<style>
dialog{width:min(100% - 24px,480px);max-height:calc(100% - 24px);overflow:auto;border:0;border-radius:20px;padding:20px;background:#fff3dc;color:#3d0813}
dialog::backdrop{background:#1d0308cc}
dialog h2{font-size:30px;margin:0 0 10px;outline:none}dialog p{margin:12px 0 16px;min-height:6.2em}
#pic{display:flex;gap:10px;justify-content:center}#pic svg{width:100%;max-width:min(300px,42vh);border-radius:14px}
#pic div{flex:1;text-align:center;font-weight:600;font-size:15px}
.nav{display:flex;flex-wrap:wrap;gap:8px;justify-content:space-between;align-items:center}
.nav button{background:#ecd3b4;color:#3d0813}.nav button.go{background:#a11d33;color:#fff3dc}
dialog button:focus-visible{outline-color:#3d0813}
</style>
<dialog id="tut" aria-labelledby="tH"><h2 id="tH" tabindex="-1"></h2><div id="pic"></div><p id="tP"></p><div class="nav" id="tN"></div></dialog>`;
window.BOARD_GAMES.baghchal=(root,api)=>{
root.innerHTML=HTML;

const $=i=>document.getElementById(i),ID={c:'baghchal',d:'baghchal-double'},offs=[],NAME={T:'호랑이',G:'염소'},foe=p=>p==='A'?'B':'A';
const store={get(k){try{return localStorage.getItem(k)}catch{return null}},set(k,v){try{localStorage.setItem(k,v)}catch{}}};
let shown='',t=api.mode==='baghchal-double'?'d':'c',online=true,S={c:blank('c'),d:blank('d')},L={c:[''],d:['','']},Lsec={c:0,d:20},P=[],sel=[-1,-1],prev=[null,null],uid=null,db=null,room=null,peers=[],ready=false,got=new Set,canWrite=false,dbKey={c:J(blank('c')),d:J(blank('d'))},busy={},again={},timer={},sure='',netMsg='서버에 연결하는 중…',tstep=-1;

/* 판 */
const X=i=>50+i%5*100,Y=i=>50+(i/5|0)*100;
let ln='';for(let i=0;i<25;i++)for(const d of DIRS){const j=step(i,d);if(j>i)ln+=`<path d="M${X(i)} ${Y(i)}L${X(j)} ${Y(j)}"/>`}
const BASE=`<rect width="500" height="500" rx="16" fill="var(--board)"/><rect width="500" height="500" rx="16" fill="url(#wood)"/><rect x="8" y="8" width="484" height="484" rx="11" fill="none" stroke="#6b1022" stroke-width="3" opacity=".6"/><g stroke="#6b1022" stroke-width="4" stroke-linecap="round">${ln}</g>`;
const men=b=>[...b].map((p,i)=>p==='.'?'':`<use data-p="${i}" href="#${p==='T'?'tiger':'goat'}" x="${X(i)-42}" y="${Y(i)-42}" width="84" height="84"/>`).join('');
$('boards').innerHTML=[0,1].map(k=>`<figure data-k="${k}"><figcaption><b></b><span></span></figcaption><svg class="bd" viewBox="0 0 500 500" role="group" aria-label="${k+1}번 게임판">${BASE}<g class="mk"></g><g class="pc" pointer-events="none"></g><g class="ht">${Array.from({length:25},(_,i)=>`<g class="pt" data-i="${i}" role="button" tabindex="0"><circle cx="${X(i)}" cy="${Y(i)}" r="46" fill="transparent"/></g>`).join('')}</g></svg><div class="pips"></div></figure>`).join('');
const F=[...$('boards').children].map(f=>({f,cap:f.querySelector('b'),st:f.querySelector('figcaption span'),mk:f.querySelector('.mk'),pc:f.querySelector('.pc'),pts:[...f.querySelectorAll('.pt')],pips:f.querySelector('.pips')}));

const secs=()=>online?S[t].sec:Lsec[t];
// 한 판이 진행되는 동안에는 바꿀 수 없다. 아무도 앉지 않았으면 누구나, 앉은 사람이 있으면 앉은 사람이 정한다
const canSec=()=>!online||(ready&&(!!mine()||(!S[t].A&&!S[t].B))&&(!moves()||!!end()));
const ks=()=>[...Array(TYPE[t].n).keys()];
const cur=k=>online?boardOf(S[t],k).m:L[t][k];
const mine=()=>uid&&S[t].A?.id===uid?'A':uid&&S[t].B?.id===uid?'B':null;
const end=()=>outcome(P,online?S[t].res:null);
const both=()=>!online||!!(S[t].A&&S[t].B);
const myTurn=k=>k===active(P)&&!P[k].win&&!end()&&both()&&(!online||(ready&&!!mine()&&side(mine(),k)===P[k].turn));
const here=id=>peers.some(p=>(p.by===id||p.presence?.uid===id)&&atOf(p)[0].startsWith('baghchal')&&+(atOf(p)[1]||1)===TB);
const TB=api.table||1,atOf=p=>String(p.presence?.at||'').split('--'),docOf=y=>TYPE[y].doc+(TB>1?'~'+TB:'');
const moves=()=>P.reduce((n,p)=>n+p.n,0);

function legal(k){
  const o={},s=P[k];if(!myTurn(k))return o;
  if(s.turn==='G'&&s.placed<RULE.goats){s.b.forEach((p,i)=>p==='.'&&(o[i]='place'));return o}
  s.b.forEach((p,i)=>p===s.turn&&targets(s,i).length&&(o[i]='own'));
  if(sel[k]>=0)for(const x of targets(s,sel[k]))o[x.to]=x.over>=0?'take':'move';
  return o}

function draw(){
  P=ks().map(k=>replay(cur(k),TYPE[t].max)||start(TYPE[t].max));
  F[1].f.hidden=t==='c';$('wrap').classList.toggle('dbl',t==='d');$('wrap').classList.toggle('lobby',online&&!both());
  ks().forEach(drawBoard);panel()}
function drawBoard(k){
  const s=P[k],e=F[k];if(!myTurn(k)||s.b[sel[k]]!==s.turn)sel[k]=-1;
  const lg=legal(k),l=s.last,q=sel[k];let mk='';
  if(l)mk+=[l.from,l.to].filter(i=>i>=0).map(i=>`<circle cx="${X(i)}" cy="${Y(i)}" r="43" fill="#fff" opacity=".38"/>`).join('');
  if(l&&l.over>=0)mk+=`<path d="M${X(l.over)-13} ${Y(l.over)-13}l26 26m0-26l-26 26" stroke="#b3122e" stroke-width="7" stroke-linecap="round"/>`;
  for(const i in lg){if(lg[i]==='move')mk+=`<circle cx="${X(i)}" cy="${Y(i)}" r="15" fill="#fff" stroke="#6b1022" stroke-width="4"/>`;
    if(lg[i]==='take')mk+=`<circle cx="${X(i)}" cy="${Y(i)}" r="25" fill="#b3122e" stroke="#fff" stroke-width="5"/>`;
    if(lg[i]==='place')mk+=`<circle cx="${X(i)}" cy="${Y(i)}" r="8" fill="#6b1022"/>`}
  if(q>=0)mk+=`<circle cx="${X(q)}" cy="${Y(q)}" r="44" fill="#fff" stroke="#b3122e" stroke-width="5"/>`;
  e.mk.innerHTML=mk;e.pc.innerHTML=men(s.b);
  const m=cur(k),o=prev[k];
  if(l&&o!==null&&m.length===o.length+2&&m.startsWith(o))window.FX?.play(l.over>=0?'take':'wood');
  if(l&&o!==null&&m.length===o.length+2&&m.startsWith(o)&&!matchMedia('(prefers-reduced-motion:reduce)').matches){
    const u=e.pc.querySelector(`[data-p="${l.to}"]`);
    if(l.from>=0)u?.animate([{transform:`translate(${X(l.from)-X(l.to)}px,${Y(l.from)-Y(l.to)}px)`},{transform:'none'}],{duration:240,easing:'ease-out'});
    else u?.animate([{opacity:0},{opacity:1}],{duration:200})}
  prev[k]=m;
  e.pts.forEach((g,i)=>{const z=lg[i];g.classList.toggle('on',!!z);g.setAttribute('aria-disabled',!z);
    g.setAttribute('aria-label',`${(i/5|0)+1}행 ${i%5+1}열, ${s.b[i]==='.'?'빈 점':NAME[s.b[i]]}${{place:', 놓을 수 있음',move:', 이동 가능',take:', 염소를 잡고 이동',own:', 선택 가능'}[z]||''}`)});
  const me=online&&mine(),my=myTurn(k);
  const live=t==='d'&&both()&&!end()&&(!online||ready),now=live&&k===active(P);
  e.f.classList.toggle('my',my&&live);e.f.classList.toggle('act',now);
  if(online&&my&&live&&turnKey()!==shown){shown=turnKey();e.f.scrollIntoView({block:'nearest'})}
  e.cap.textContent=(t==='d'?`${k+1}번 판`:'전통판')+(me?` · 나는 ${NAME[side(me,k)]}`:'');
  e.st.textContent=t==='c'&&online&&!s.win&&!end()&&both()&&boardOf(S.c,0).auto?`방금 시간 초과 · ${my?'내':NAME[s.turn]} 차례`:s.win?(s.win==='D'?'무승부':`${NAME[s.win]} 승리`):!both()||end()?'':live&&!now?(online&&boardOf(S.d,k).auto?'시간 초과 · 무작위 수':'대기'):online&&my?'내 차례':`${NAME[s.turn]} 차례`;
  const pip=(n,f)=>Array.from({length:n},(_,i)=>`<i class="${i<f?'f':''}"></i>`).join('');
  e.pips.innerHTML=`<span role="img" aria-label="잡힌 염소 ${s.cap}, 목표 ${RULE.winCap}">잡힌 염소 ${pip(RULE.winCap,s.cap)}</span><span role="img" aria-label="갇힌 호랑이 ${stuck(s)}, 목표 4">갇힌 호랑이 ${pip(4,stuck(s))}</span><span>놓을 염소 ${RULE.goats-s.placed}</span>`}

const who=p=>online?(S[t][p]?.n||(p==='A'?'플레이어 1':'플레이어 2')):t==='c'?NAME[side(p,0)]:p==='A'?'플레이어 1':'플레이어 2';
function headline(){
  const me=mine(),o=end();
  if(online&&!ready)return netMsg.includes('연결하는')?'게임판에 연결하는 중…':'온라인 대전에 연결할 수 없어요';
  if(o){if(o.w==='D')return t==='d'?`${o.a} 대 ${o.b}, 무승부입니다`:'무승부입니다';
    const sc=t==='d'&&!o.quit?` (${o.a} 대 ${o.b}${o.tie?', 더 적은 수로 이김':''})`:o.quit?' (기권)':'';
    return(online&&me?(o.w===me?'이겼어요!':'아쉽게 졌어요'):`${who(o.w)} 승리!`)+sc}
  if(!both())return me?'상대가 앉기를 기다리는 중':'원하는 자리에 앉으세요';
  const todo=s=>s.turn==='T'?'호랑이를 움직이세요':s.placed<RULE.goats?'염소를 놓으세요':'염소를 움직이세요';
  if(t==='c')return(online?(myTurn(0)?'내 차례 · ':''):NAME[P[0].turn]+' 차례 · ')+(online&&!myTurn(0)?`${NAME[P[0].turn]} 차례`:todo(P[0]));
  const k=active(P),tn=P[k].turn;
  return !online?`${k+1}번 판 · ${NAME[tn]} 차례`:!me?`${k+1}번 판 · ${who(owner(tn,k))} 차례`:myTurn(k)?`내 차례 · ${k+1}번 판 ${NAME[tn]}`:`상대 차례 · ${k+1}번 판`}

const snd={};
function panel(){
  const me=mine(),o=end(),s=S[t];
  $('say').textContent=headline();
  for(const p of['A','B']){const e=$('seat'+p),x=s[p],[b,sm]=e.children[1].children,btn=e.children[2];
    e.children[0].innerHTML=ks().map(k=>`<svg aria-hidden="true"><use href="#${side(p,k)==='T'?'tiger':'goat'}"/></svg>`).join('');
    {const fa=online&&x&&api.face?.(x.id)||'';if(fa)e.children[0].insertAdjacentHTML('afterbegin',`<i class="bfa">${fa}</i>`);e.children[0].onclick=()=>{if(online&&S[t][p]?.id===uid)api.editFace?.()}}
    e.classList.toggle('turn',!o&&both()&&(online?owner(P[active(P)].turn,active(P))===p:t==='c'?P[0].turn===side(p,0):owner(P[active(P)].turn,active(P))===p));
    b.textContent=online&&!x?'빈자리':who(p);
    sm.textContent=(t==='c'?NAME[side(p,0)]:ks().map(k=>`${k+1}번 판 ${NAME[side(p,k)]}`).join(' · '))+(online&&x?(x.id===uid?' · 나':room&&peers.length?(here(x.id)?' · 접속 중':' · 자리 비움'):''):'');
    btn.hidden=!online||!ready||!!x||(!!me&&moves()>0);btn.textContent=me?'이쪽으로':'앉기'}
  if(!online||ready)window.FX?.state(snd,t+(online?'o':'l'),!o?online&&both()&&ks().some(myTurn)?'me':'':o.w==='D'?'even':!online||!me?'done':o.w===me?'win':'lose');
  $('nickL').hidden=!online||!!me;
  const ok=canSec(),tb=$('tm').children[1];
  if(!tb.children.length)tb.innerHTML=SECS.map(v=>`<button data-s="${v}">${v?v+'초':'없음'}</button>`).join('');
  for(const b of tb.children){b.setAttribute('aria-pressed',+b.dataset.s===secs());b.disabled=!ok}
  $('tm').children[2].textContent=(secs()?`한 수에 ${secs()}초. 시간이 지나면 무작위로 두어져요.`:'시간 제한 없이 천천히 둡니다.')+(ok||!ready?'':me?' 이번 판이 끝나면 바꿀 수 있어요.':' 자리에 앉은 사람이 정해요.');
  const ask=boardOf(s,0).ask;
  $('askBox').hidden=!(t==='c'&&online&&me&&ask&&ask!==side(me,0)&&!o);
  const a=[];
  if(!online){if(moves()){if(t==='c')a.push(['undo','한 수 무르기']);a.push(['fresh',sure==='fresh'?'정말 새로 시작할까요?':'새 게임'])}}
  else if(ready&&me){const f=s[foe(me)];
    if(o){if(t==='c')a.push(['swap','편 바꿔 한 판 더',1],['same','그대로 한 판 더']);else a.push(['swap','다시 대결하기',1])}
    else if(f){if(t==='c'&&canUndo(side(me,0)))a.push(['ask',ask===side(me,0)?'무르기 요청함':'무르기 요청']);
      a.push(['resign',sure==='resign'?'정말 기권할까요?':'기권']);
      if(room&&peers.length&&!here(f.id))a.push(['kick',sure==='kick'?'정말 비울까요?':'상대 자리 비우기'])}
    else if(moves())a.push(['same','처음부터 새 게임']);
    if(!f||o)a.push(['leave','자리에서 일어나기'])}
  $('acts').innerHTML=a.map(([k,x,g])=>`<button id="a-${k}" data-a="${k}" class="${g?'go':''}">${x}</button>`).join('');
  const away=online&&me&&s[foe(me)]&&peers.find(p=>(p.presence?.uid??p.by)===s[foe(me)].id);
  const else_=away&&!(atOf(away)[0]===ID[t]&&+(atOf(away)[1]||1)===TB)?`상대는 지금 ${atOf(away)[0]===ID.c?"'전통판'":atOf(away)[0]===ID.d?"'두 판 동시'":'다른'} 화면을 보고 있어요. `:'';
  $('net').textContent=online?else_+netMsg:'이 화면에서 두 사람이 함께 둡니다. 온라인 대국과는 따로 저장돼요.'}
const canUndo=sd=>P[0].n>=(P[0].turn===sd?2:1);

/* 저장과 동기화 */
function put(x){S[t]=x;sure='';share();save(t);draw()}
const setMeta=p=>put({...S[t],...p,rev:S[t].rev+1});
const setBoard=(k,p)=>{const b=boardOf(S[t],k);put({...S[t],bs:S[t].bs.map((x,i)=>i===k?{...b,...p,rev:b.rev+1}:x)})};
const newGame=p=>{const g=S[t].g+1;put({...S[t],res:null,...p,g,rev:S[t].rev+1,bs:S[t].bs.map(()=>board(g))})};
// 겹친 저장에서 밀린 앉기·일어나기는 4초 동안 최신 기록 위에 다시 한다
let redo=null;const insist=f=>{redo={t:Date.now()+4000,f};f()},again_=()=>{if(redo)Date.now()>redo.t?redo=null:redo.f()};
function share(){api.presence({st:{game:'baghchal',tb:TB,c:S.c,d:S.d}})}
function take(raw,y,fromDb){
  const x=norm(raw,y);if(!x)return;if(fromDb)dbKey[y]=J(x);
  const n=fromDb&&x.rev===S[y].rev?{...x,bs:x.bs.map((b,k)=>later(S[y].bs[k],b)?S[y].bs[k]:b)}:merge(S[y],x);if(J(n)!==J(S[y])){S[y]=n;share();draw()}
  if(y===t)again_();
  if(J(S[y])!==dbKey[y]&&canWrite&&ready){clearTimeout(timer[y]);timer[y]=setTimeout(()=>J(S[y])!==dbKey[y]&&save(y),700+Math.random()*900)}}
async function save(y){
  if(!db||!canWrite||!ready)return;if(busy[y]){again[y]=true;return}
  busy[y]=true;const x=S[y];
  const oc=outcome(x.bs.map((_,k)=>replay(boardOf(x,k).m,TYPE[y].max)),x.res);
  try{await db.doc(docOf(y)).set({...x,over:!!oc,w:!oc?null:oc.w==='D'?[0,1]:[oc.w==='A'?0:1],q:!!x.res,mv:x.bs.reduce((n,_,k)=>n+boardOf(x,k).m.length/2,0)});dbKey[y]=J(x);if(netMsg.startsWith('저장'))netMsg=''}
  catch(e){if(e?.code==='invalid_argument'){canWrite=false;netMsg=room?'이 계정은 저장 권한이 없어요. 상대가 함께 접속해 있는 동안 둘 수 있습니다.':'이 계정은 관전만 할 수 있어요. 게임 주인에게 편집자로 초대해 달라고 하세요.'}
    else{netMsg='저장이 늦어지고 있어요. 다시 시도합니다.';setTimeout(()=>save(y),2500)}}
  busy[y]=false;panel();if(again[y]){again[y]=false;save(y)}}
const keep=()=>{store.set('bagh-local',L.c[0]);store.set('bagh-local2',L.d.join(','));store.set('bagh-sec',Lsec.c+','+Lsec.d)};

function tap(k,i){
  const z=legal(k)[i];if(!z){if(sel[k]>=0){sel[k]=-1;draw()}return}
  if(z==='own'){sel[k]=sel[k]===i?-1:i;draw();return}
  const mv=enc(z==='place'?-1:sel[k],i);sel[k]=-1;
  if(online)setBoard(k,{m:cur(k)+mv,ask:null,auto:false});else{L[t][k]+=mv;sure='';keep();draw()}}
F.forEach((e,k)=>{
  e.f.addEventListener('click',v=>{const g=v.target.closest('.pt');g&&tap(k,+g.dataset.i)});
  e.f.addEventListener('keydown',v=>{const g=v.target.closest('.pt');if(!g)return;const i=+g.dataset.i;
    const d={ArrowUp:-5,ArrowDown:5,ArrowLeft:i%5?-1:0,ArrowRight:i%5<4?1:0}[v.key];
    if(d!==undefined){v.preventDefault();e.pts[i+d]?.focus()}else if(v.key==='Enter'||v.key===' '){v.preventDefault();tap(k,i)}})});
for(const p of['A','B'])$('seat'+p).children[2].onclick=()=>{if(S[t][p]||!uid||!ready)return;insist(()=>{const me=mine(),s=S[t],x={id:uid,n:api.nick};if(me===p||s[p])return;
  !s.A&&!s.B&&(moves()||s.res)?newGame({[p]:x}):setMeta({[p]:x,...(me?{[me]:null}:{})})})};
$('tm').children[1].onclick=e=>{const v=e.target.closest('button')?.dataset.s;if(v===undefined||!canSec()||+v===secs())return;
  if(online)setMeta({sec:+v});else{Lsec[t]=+v;keep();draw()}};
$('nickE').onclick=()=>api.editNick();
function rename(){ // 닉네임이 바뀌면 이미 앉은 자리의 이름도 바꾼다
  $('nick').textContent=api.nick;if(!ready||!api.nick)return;let ch=false;
  for(const y of['c','d'])for(const p of['A','B'])if(S[y][p]?.id===uid&&S[y][p].n!==api.nick){S[y]={...S[y],[p]:{id:uid,n:api.nick},rev:S[y].rev+1};ch=true;save(y)}
  if(ch){share();draw()}}
$('yes').onclick=()=>{const q=boardOf(S.c,0).ask;if(q&&canUndo(q))setBoard(0,{m:cur(0).slice(0,P[0].turn===q?-4:-2),ask:null,auto:false})};
$('no').onclick=()=>setBoard(0,{ask:null});
$('acts').onclick=e=>{const a=e.target.closest('button')?.dataset.a,me=mine();if(!a)return;
  if(['fresh','resign','kick'].includes(a)&&sure!==a){sure=a;panel();$('a-'+a)?.focus();return}
  sure='';
  if(a==='undo'||a==='fresh'){L[t]=L[t].map(m=>a==='undo'?m.slice(0,-2):'');sel=[-1,-1];keep();draw();return}
  if(!me)return;
  if(a==='ask'&&boardOf(S.c,0).ask!==side(me,0))setBoard(0,{ask:side(me,0)});
  if(a==='resign')setMeta({res:foe(me)});
  if(a==='kick')setMeta({[foe(me)]:null});
  if(a==='leave')insist(()=>{const me=mine();if(!me)return;S[t][foe(me)]?setMeta({[me]:null}):newGame({[me]:null})});
  if(a==='same')newGame({});
  if(a==='swap')newGame({A:S[t].B,B:S[t].A})};
function mode(y,on){t=y;online=on;sel=[-1,-1];prev=[null,null];sure='';api.at(ID[y]);
  for(const[i,v]of[['tabC',y==='c'],['tabD',y==='d'],['tabOn',on],['tabLo',!on]])$(i).setAttribute('aria-pressed',v);
  if(ready)share();draw()}
$('tabC').onclick=()=>mode('c',online);$('tabD').onclick=()=>mode('d',online);$('tabOn').onclick=()=>mode(t,true);$('tabLo').onclick=()=>mode(t,false);

/* 카운트다운: 각자 화면에서 새 수를 본 순간부터 잰다. 두는 사람 쪽에서 시간이 끝나면 무작위 수를 두고,
   그 사람 화면이 멈춰 있으면 3초 뒤 상대 쪽에서 대신 처리한다. 한 명이라도 나가 있으면 멈춘다 */
const ck={key:'',left:0,at:Date.now()};
function turnKey(){return[t,online,secs(),S[t].g,S[t].A?.id,S[t].B?.id,P[0]?.n,P[1]?.n].join('|')}
function tick(){
  const now=Date.now(),dt=Math.min(now-ck.at,1000)/1000;ck.at=now;
  const run=secs()>0&&P.length===TYPE[t].n&&both()&&!end()&&(!online||ready);
  $('sec').hidden=$('time').hidden=!run;if(!run){ck.key='';return}
  const k=active(P),me=mine(),key=turnKey();if(key!==ck.key){ck.key=key;ck.left=secs()}
  const stop=online?!!room&&!(here(S[t].A.id)&&here(S[t].B.id)):$('tut').open;
  if(!stop)ck.left-=dt;
  const left=Math.max(0,ck.left);
  $('sec').textContent=stop&&online?'멈춤':Math.ceil(left);$('time').firstChild.style.transform=`scaleX(${left/secs()})`;
  $('sec').parentNode.classList.toggle('hurry',left<=5);
  const lim=!online||me===owner(P[k].turn,k)?0:me?-3:-Infinity;
  if(!stop&&ck.left<=lim){const v=anyMove(P[k]);if(!v)return;const m=cur(k)+enc(v[0],v[1]);sel[k]=-1;
    if(online)setBoard(k,{m,ask:null,auto:true});else{L[t][k]=m;keep();draw()}}}

/* 룰 설명 */
const mini=(b,x='')=>`<svg viewBox="0 0 500 500" aria-hidden="true">${BASE}${men(b)}${x}</svg>`;
const E0='T...T...............T...T',dot=i=>`<circle cx="${X(i)}" cy="${Y(i)}" r="20" fill="#fff" stroke="#6b1022" stroke-width="5"/>`;
const TUT=[
 ['호랑이와 염소의 싸움',mini(E0),'바그찰은 네팔의 2인용 보드게임이에요. 한 사람은 호랑이 4마리, 다른 사람은 염소 20마리를 맡습니다. 호랑이는 네 모서리에서 시작하고 염소는 판 밖에서 기다려요.'],
 ['염소가 먼저 둡니다',mini('T...T...G...G.......T...T',dot(7)+dot(16)),'염소는 한 번에 한 마리씩 아무 빈 점에 놓아요. 20마리를 모두 놓을 때까지는 움직일 수 없고, 그 뒤부터 선을 따라 한 칸씩 움직입니다. 염소는 호랑이를 잡을 수 없어요.'],
 ['호랑이는 뛰어넘어 잡아요',mini('T......G....T.......T...T',`<circle cx="250" cy="50" r="27" fill="#b3122e" stroke="#fff" stroke-width="6"/><path d="M288 225Q365 150 292 72" fill="none" stroke="#b3122e" stroke-width="9" stroke-linecap="round"/><path d="M316 74L284 64 289 98" fill="none" stroke="#b3122e" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>`+dot(13)+dot(11)),'호랑이는 선을 따라 한 칸 움직여요. 바로 옆에 염소가 있고 그 뒤쪽 점이 비어 있으면 뛰어넘어 잡습니다. 한 차례에 한 마리만 잡을 수 있어요.'],
 ['이기는 방법',mini('TGG.TGG...G.G.......T...T'),'호랑이는 염소 5마리를 잡으면 이겨요. 염소는 호랑이 4마리를 모두 못 움직이게 하면 이깁니다. 그림의 왼쪽 위 호랑이는 옆과 그 뒤가 모두 막혀 갇힌 상태예요.'],
 ['두 판 동시',`<div>1번 판: 호랑이${mini('T.G.T.......G.......T...T')}</div><div>2번 판: 염소${mini('T...T..G....T...G..T.....')}</div>`,'한 판은 호랑이, 다른 판은 염소를 맡아요. 한 판에서 염소와 호랑이가 한 수씩 두면 다른 판으로 넘어갑니다. 많이 이긴 사람이 승리하고, 1 대 1이면 더 적은 수로 이긴 쪽이 승리합니다. 두 방식 모두 카운트다운을 켜거나 끌 수 있어요.']];
function tut(i){tstep=i;const[h,p,x]=TUT[i],last=i===TUT.length-1;
  $('tH').textContent=h;$('pic').innerHTML=p;$('tP').textContent=x;
  $('tN').innerHTML=(i?'<button data-n="-1">이전</button>':'<button data-n="x">건너뛰기</button>')+(last?'<button class="go" data-n="c">전통판</button><button class="go" data-n="d">두 판 동시</button>':`<span>${i+1} / ${TUT.length}</span><button class="go" data-n="1">다음</button>`);
  if(!$('tut').open)$('tut').showModal();$('tut').scrollTop=0;$('tH').focus()}
$('tN').onclick=e=>{const n=e.target.closest('button')?.dataset.n;if(!n)return;
  if(n==='1'||n==='-1')return tut(tstep+ +n);$('tut').close();if(n!=='x')mode(n,online)};
$('tut').addEventListener('close',()=>{tstep=-1;store.set('bagh-rule','1')});
$('help').onclick=()=>tut(0);

async function connect(){
  const n=await api.net;if(dead)return;
  if(!n){netMsg='이 화면에서는 온라인 기능을 쓸 수 없어요. 한 기기에서는 둘 수 있습니다.';panel();return}
  uid=n.uid;canWrite=n.canWrite;db=n.db;
  const slow=setTimeout(()=>{if(!ready&&!dead){netMsg='아직 연결되지 않았어요. claude.ai에 로그인했는지 확인해 주세요.';panel()}},10000);
  const go=()=>{if(ready||dead)return;ready=true;clearTimeout(slow);
    netMsg=db&&canWrite?'':'이 계정은 저장 권한이 없어요. 상대가 함께 접속해 있는 동안 둘 수 있습니다.';share();draw();rename()};
  offs.push(()=>clearTimeout(slow),api.peers((r,ps)=>{room=r;peers=ps;
    for(const p of ps){const st=p.presence?.st;if(!p.sameTab&&st?.game==='baghchal'&&(st.tb||1)===TB)for(const y of['c','d'])if(st[y])take(st[y],y,false)}panel()}));
  if(db)for(const y of['c','d'])offs.push(db.doc(docOf(y)).onSnapshot(s=>{if(s.exists)take(s.data(),y,true);if(!s.metadata.fromCache){got.add(y);if(got.size===2)go()}},
    ()=>{db=null;if(room)go();else{ready=false;netMsg='서버 연결이 끊겼어요. 페이지를 다시 열어 주세요.'}draw()}));
  else{const r=await api.room;if(r)go();else{clearTimeout(slow);if(dead)return;netMsg='온라인 대전은 초대받은 계정으로 로그인해야 할 수 있어요.';draw()}}}

function boot(d){
  const ok=(m,y)=>typeof m==='string'&&replay(m,TYPE[y].max)?m:'',l2=(store.get('bagh-local2')||',').split(',');
  L={c:[ok(d?.L?.c?.[0]??store.get('bagh-local'),'c')],d:[0,1].map(k=>ok(d?.L?.d?.[k]??l2[k],'d'))};
  const sv=d?.Lsec??Object.fromEntries((store.get('bagh-sec')||'').split(',').map((v,i)=>['cd'[i],v===''?NaN:+v]));
  for(const y of['c','d'])if(SECS.includes(sv[y]))Lsec[y]=sv[y];
  $('nick').textContent=api.nick;
  mode(t,d?.online??true);
  if(d?.tstep>=0&&TUT[d.tstep])tut(d.tstep);else if(!store.get('bagh-rule')&&d?.t===undefined)tut(0);
  const iv=setInterval(tick,200);offs.push(()=>clearInterval(iv));connect()}
let dead=false;boot(api.saved);
return{ // 로비가 쓰는 약속: 화면 전환, 새 버전 때 상태 보관, 나가기
  mode:id=>{const y=id===ID.d?'d':'c';if(y!==t)mode(y,online)},
  snap:()=>({L,Lsec,online,t,tstep}),
  nick:rename,face:panel,
  leave(){dead=true;for(const y in timer)clearTimeout(timer[y]);offs.forEach(f=>f())}}
};
})();
