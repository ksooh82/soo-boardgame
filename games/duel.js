// 두 사람이 번갈아 두는 게임의 공통 틀: 온라인 자리·저장·동기화, 한 기기 대전, 무르기·기권, 그림 룰 설명.
// 게임 파일은 규칙과 그림만 적어 window.BOARD_GAMES.<id>=duel({...}) 로 등록합니다. games/othello/game.js 가 가장 짧은 본보기입니다.
//   id,name,doc    주소 이름, 제목, 저장 위치('game/<doc>'). catalog.js 의 modes[].id, doc 과 같아야 합니다
//   len,max        한 수를 적는 글자 수, 최대 수
//   sides          먼저 두는 편부터 두 편의 이름. 자리 A 가 0번 편, B 가 1번 편
//   start()        처음 상태 {turn:0|1, n, win:null|0|1|'D', chain?}  chain>=0 이면 같은 말로 이어 두는 중
//   moves(s)       둘 수 있는 수 [{mv,to,from?,take?}]     play(s,mv)  다음 상태, 불법이면 null
//   vb, hits(flip), paint(s,o)   그림 크기, 누르는 칸 [{i,x,y,w,h}], 판 그림
//   confirm        true 면 자리를 고른 뒤 버튼으로 한 번 더 확인
//   staged         true 면 chain 이 이어지는 동안의 수를 내 화면에만 두었다가 차례가 끝날 때 한꺼번에 보냄(그 전에는 취소 가능)
//   chip(side), score(s,side), todo(s), note(s), result(s), label(s,i), rules[], tut[], frames?, anim?
(()=>{
const J=JSON.stringify;
const SECS=[0,10,20,30]; // 고를 수 있는 한 수 제한 시간(초). 0은 카운트다운 없음. 모든 duel 게임에 함께 적용
const history=(G,m)=>{const h=[G.start()];for(let i=0;i<m.length;i+=G.len){const s=G.play(h.at(-1),m.slice(i,i+G.len));if(!s)return null;h.push(s)}return h};
const later=(a,b)=>a.g!==b.g?a.g>b.g:a.rev!==b.rev?a.rev>b.rev:a.m.length!==b.m.length?a.m.length>b.m.length:J(a)>J(b);
const meta=x=>J([x.A,x.B,x.g,x.res,x.sec]);
const board=g=>({g,rev:0,m:'',ask:null,auto:false});
const blank=()=>({rev:0,g:0,A:null,B:null,res:null,sec:0,b:board(0)});
const boardOf=x=>x.b.g===x.g?x.b:board(x.g);
// 저장이 겹쳐도 자리와 수순을 따로 견줘 최신 것을 살린다
const merge=(a,b)=>({...((a.rev!==b.rev?a.rev>b.rev:meta(a)>=meta(b))?a:b),b:later(b.b,a.b)?b.b:a.b});
function norm(G,x){ // 받은 데이터 검사와 정리. 이상하면 null
  try{const int=v=>Number.isSafeInteger(v)&&v>=0,b=x.b;
    const seat=s=>{if(s===null)return null;if(typeof s.id!=='string'||s.id.length>99||typeof s.n!=='string'||s.n.length>12)throw 0;return{id:s.id,n:s.n}};
    if(!int(x.rev)||!int(x.g)||![null,'A','B'].includes(x.res)||!int(b.g)||!int(b.rev)||typeof b.m!=='string'||b.m.length%G.len||b.m.length>G.max*G.len||![null,0,1].includes(b.ask)||!history(G,b.m))return null;
    return{rev:x.rev,g:x.g,A:seat(x.A),B:seat(x.B),res:x.res,sec:SECS.includes(x.sec)?x.sec:0,b:{g:b.g,rev:b.rev,m:b.m,ask:b.ask,auto:b.auto===true}}
  }catch{return null}}
// sd 편의 마지막 수를 두기 전으로 돌아갈 자리(수 개수). 없으면 -1
function cut(h,sd){for(let i=h.length-2;i>=0;i--)if(h[i].turn===sd){while(i>0&&h[i].chain>=0)i--;return i}return -1}

const HTML=G=>`<style>
body{margin:0;background:${G.theme.bg}}
.duel{--bg:${G.theme.bg};--deep:${G.theme.deep};--ink:#fff6e6;--go:#fff6e6;--goink:${G.theme.ink};min-height:100vh;background:var(--bg);color:var(--ink);font:16px/1.55 "IBM Plex Sans KR",sans-serif;word-break:keep-all;
h1,h2{font-family:"Do Hyeon","IBM Plex Sans KR",sans-serif;font-weight:400;line-height:1.1;margin:0}
button{font:inherit;color:inherit;min-height:44px;border:0;border-radius:10px;padding:8px 16px;background:var(--deep);cursor:pointer}
button.go{background:var(--go);color:var(--goink);font-weight:600}
button:focus-visible,a:focus-visible{outline:3px solid #fff;outline-offset:2px}
.dtop{max-width:1080px;margin:auto;padding:12px max(12px,3vw);display:flex;flex-wrap:wrap;gap:8px 12px;align-items:center}
h1{font-size:clamp(30px,7vw,44px);margin-right:auto}
.dback{min-height:44px;display:flex;align-items:center;gap:8px;padding:0 14px 0 10px;border-radius:10px;background:var(--deep);color:var(--ink);text-decoration:none}
.dback::before{content:"";width:10px;height:10px;border:solid;border-width:0 0 3px 3px;transform:rotate(45deg)}
.dtabs{display:flex;background:var(--deep);border-radius:12px;padding:3px}
.dtabs button{background:none;padding:6px 12px;font-size:15px;white-space:nowrap}
.dtabs button[aria-pressed=true]{background:var(--go);color:var(--goink);font-weight:600}
.dmain{background:var(--deep);padding:0 max(8px,3vw) 32px}
.dbar{position:sticky;top:0;z-index:2;max-width:1080px;margin:auto;padding:10px 4px;background:var(--deep);min-height:62px}
.dbar p{margin:0}#d-say{font:400 clamp(22px,5.4vw,30px)/1.2 "Do Hyeon","IBM Plex Sans KR",sans-serif}#d-note{font-size:14px;min-height:1.55em}
.dbar.timed{padding:10px 62px 16px 4px}#d-sec{position:absolute;right:4px;top:12px;font:400 40px/1 "Do Hyeon",sans-serif;font-variant-numeric:tabular-nums}#d-sec.stop{font-size:24px}
#d-time{position:absolute;left:4px;right:4px;bottom:4px;height:7px;border-radius:4px;background:var(--bg);overflow:hidden}#d-time i{display:block;height:100%;background:var(--go);transform-origin:left}
.hurry #d-sec{color:#ffd23f}.hurry #d-time i{background:#ffd23f}
#d-tm{grid-column:1/-1;display:flex;flex-wrap:wrap;align-items:center;gap:4px 12px}#d-tm .dtabs{background:var(--bg)}#d-tm small{font-size:14px;flex-basis:100%}#d-tm button:disabled{opacity:.55;cursor:default}#d-tm button[aria-pressed=true]:disabled{opacity:1}
.dwrap{max-width:1080px;margin:auto;display:grid;gap:12px 28px;grid-template-columns:minmax(0,1fr)}
.dseats{display:grid;gap:8px;grid-template-columns:repeat(2,minmax(0,1fr))}
.dseat{display:grid;grid-template-columns:42px minmax(0,1fr) auto;gap:2px 8px;align-items:center;align-content:start;padding:8px 10px;border-radius:14px;background:var(--bg)}
.dseat.turn{background:var(--go);color:var(--goink)}
.dch{position:relative;width:42px;height:42px}.dch>svg{width:36px;height:36px;display:block;margin:3px}.dch span{position:absolute;inset:0}.dch span svg{width:42px;height:42px}.dch.on>svg{position:absolute;right:-5px;bottom:-4px;width:21px;height:21px;margin:0;z-index:1;border-radius:50%;background:var(--bg)}.dseat.turn .dch.on>svg{background:var(--go)}.dch.me{cursor:pointer}.dseat b{display:block;font-size:16px;line-height:1.25;overflow-wrap:anywhere}.dseat small{display:block;font-size:13px;line-height:1.35}
.dseat strong{font:400 28px/1 "Do Hyeon",sans-serif;font-variant-numeric:tabular-nums}.dseat button{grid-column:1/-1;margin-top:4px}
.dbd{display:block;width:100%;max-width:min(100%,max(300px,calc(${G.vb[0]/G.vb[1]}*(100vh - 250px))),${G.wide||620}px);margin:auto;border-radius:14px;touch-action:manipulation;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}
.dhit{outline:none;fill:transparent}.dhit.on{cursor:pointer}.dhit:focus-visible{stroke:#fff;stroke-width:5}
#d-put{display:block;width:min(100%,620px);margin:10px auto 0;min-height:52px;font-size:18px}#d-put:disabled{background:var(--bg);color:var(--ink);cursor:default;font-weight:400;font-size:16px}
.dside{display:grid;gap:12px;align-content:start}
.drow{display:flex;flex-wrap:wrap;gap:8px}.drow button{background:var(--bg)}.drow button.go{background:var(--go)}
#d-nickL{display:flex;align-items:center;gap:10px}#d-nickL b{flex:1;font-size:18px;overflow-wrap:anywhere}#d-nickL button{background:var(--bg)}
#d-net{margin:0;font-size:14px}
#d-askBox{background:var(--go);color:var(--goink);border-radius:14px;padding:12px}#d-askBox p{margin:0 0 8px}#d-askBox button{background:var(--goink);color:var(--go)}
.drules{max-width:1080px;margin:auto;padding:32px max(12px,3vw) 48px}.drules h2{font-size:28px;margin-bottom:14px}
.drules>div{display:grid;gap:18px 36px;grid-template-columns:repeat(auto-fit,minmax(min(100%,270px),1fr))}.drules h3{margin:0 0 4px;font-size:18px}.drules p{margin:0}
@media(min-width:760px){.dwrap{grid-template-columns:minmax(0,1.6fr) minmax(260px,1fr);grid-template-rows:auto 1fr}.dplay{grid-row:1/3;grid-column:1}.dseats{grid-column:2;grid-template-columns:minmax(0,1fr)}.dside{grid-column:2}}
dialog{width:min(100% - 24px,460px);max-height:calc(100% - 24px);overflow:auto;border:0;border-radius:20px;padding:20px;background:#fff6e6;color:var(--goink)}
dialog::backdrop{background:#0b0b0dcc}
dialog h2{font-size:29px;margin:0 0 10px;outline:none}dialog p{margin:12px 0 14px;min-height:6.2em}
#d-pic svg{display:block;width:100%;max-width:${G.vb[0]>G.vb[1]?'400px':'min(300px,42vh)'};margin:auto;border-radius:12px}
.dnav{display:flex;gap:8px;justify-content:space-between;align-items:center}.dnav button{background:#e6d8c2;color:var(--goink)}.dnav button.go{background:var(--goink);color:#fff6e6}
dialog button:focus-visible{outline-color:var(--goink)}
[hidden]{display:none!important}}
</style><div class="duel">
<div class="dtop"><a class="dback" href="#list">게임 목록</a><h1>${G.name}</h1><button id="d-help">룰 설명</button><claude-header></claude-header><div class="dtabs"><button id="d-on">온라인</button><button id="d-lo">한 기기</button></div></div>
<div class="dmain"><div class="dbar"><p id="d-say" role="status">준비하는 중…</p><p id="d-note"></p><b id="d-sec" hidden></b><div id="d-time" hidden><i></i></div></div><div class="dwrap">
<div class="dseats">${['A','B'].map(p=>`<div class="dseat" id="d-seat${p}"><div class="dch"><svg viewBox="0 0 80 80" aria-hidden="true">${G.chip(p==='A'?0:1)}</svg><span></span></div><div class="dnm"><b></b><small></small></div><strong></strong><button class="go">앉기</button></div>`).join('')}
<div id="d-tm"><span id="d-tmL">카운트다운</span><div class="dtabs" role="group" aria-labelledby="d-tmL">${SECS.map(v=>`<button data-s="${v}">${v?v+'초':'없음'}</button>`).join('')}</div><small></small></div></div>
<div class="dplay"><svg class="dbd" viewBox="0 0 ${G.vb.join(' ')}" role="group" aria-label="${G.name} 게임판"><g id="d-art" pointer-events="none"></g><g id="d-hits"></g></svg>${G.confirm?'<button id="d-put" class="go" disabled></button>':''}</div>
<div class="dside"><div id="d-askBox" hidden><p>상대가 한 수 무르기를 요청했어요.</p><div class="drow"><button id="d-yes">받아주기</button><button id="d-no">거절</button></div></div>
<div class="drow" id="d-acts"></div><div id="d-nickL">내 닉네임 <b id="d-nick"></b><button id="d-nickE">바꾸기</button></div><p id="d-net"></p></div></div></div>
<section class="drules"><h2>룰 요약</h2><div>${[...G.rules,['카운트다운 (선택)','없음, 10초, 20초, 30초 중에 고릅니다. 켜면 한 수마다 시간을 재고, 시간이 지나면 둘 수 있는 수 하나가 무작위로 두어져요. 판이 시작되기 전이나 끝난 뒤에 바꿀 수 있습니다.']].map(([h,p])=>`<div><h3>${h}</h3><p>${p}</p></div>`).join('')}</div></section>
<dialog id="d-tut" aria-labelledby="d-tH"><h2 id="d-tH" tabindex="-1"></h2><div id="d-pic"></div><p id="d-tP"></p><div class="dnav" id="d-tN"></div></dialog></div>`;

window.duel=G=>(root,api)=>{
root.innerHTML=HTML(G);
const $=i=>root.querySelector('#d-'+i),foe=p=>p==='A'?'B':'A',sideOf=p=>p==='A'?0:1,seatOf=s=>s?'B':'A',offs=[];
const store={get(k){try{return localStorage.getItem(k)}catch{return null}},set(k,v){try{localStorage.setItem(k,v)}catch{}}};
const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches,DOC='game/'+G.doc+(api.table>1?'~'+api.table:''),AT=G.id+(api.table>1?'--'+api.table:'');
let online=true,S=blank(),L='',H=[G.start()],P=H[0],sel=-1,pend=-1,prev=null,flip=null,hits=[],foc=0,uid=null,db=null,room=null,peers=[],ready=false,canWrite=false,dbKey=J(S),busy=false,again=false,timer=0,sure='',netMsg='서버에 연결하는 중…',tstep=-1,dead=false,film=0,draft='',base='',Lsec=0;
const ck={key:'',left:0,at:Date.now()},snd={},FX=window.FX;

const cur=()=>online?boardOf(S).m:L;
const mine=()=>uid&&S.A?.id===uid?'A':uid&&S.B?.id===uid?'B':null;
const end=()=>online&&S.res?{w:sideOf(S.res),quit:true}:P.win!==null?{w:P.win}:null;
const both=()=>!online||!!(S.A&&S.B);
const secs=()=>online?S.sec:Lsec;
// 대국 중에는 못 바꾼다. 아무도 앉지 않았으면 누구나, 앉은 사람이 있으면 앉은 사람이 정한다
const canSec=()=>!online||(ready&&(!both()||!!end())&&(!!mine()||(!S.A&&!S.B)));
const myTurn=()=>!end()&&both()&&(!online||(ready&&!!mine()&&sideOf(mine())===P.turn));
const here=id=>peers.some(p=>(p.by===id||p.presence?.uid===id)&&p.presence?.at===AT);

function legal(){ // 칸 → {kind:'own'|'go'|'take', mv}
  const o={};if(!myTurn())return o;
  for(const m of G.moves(P)){if(m.from===undefined)o[m.to]={kind:'go',mv:m.mv};
    else if(m.from===m.to){o[m.from]={kind:'own',mv:m.mv}}
    else{o[m.from]??={kind:'own'};if(m.from===sel)o[m.to]={kind:m.take?'take':'go',mv:m.mv}}}
  return o}

function draw(){
  if(draft&&(base!==cur()||!both()||online&&S.res))draft='';
  H=history(G,cur()+draft)||[G.start()];P=H.at(-1);
  const f=!!(G.flip&&online&&mine()==='B');
  if(f!==flip){flip=f;hits=G.hits(f);$('hits').innerHTML=hits.map((h,k)=>`<rect class="dhit" data-k="${k}" role="button" tabindex="${k===foc?0:-1}" x="${h.x}" y="${h.y}" width="${h.w}" height="${h.h}"/>`).join('')}
  if(!myTurn()){sel=pend=-1}else if(P.chain>=0)sel=P.chain;
  let lg=legal();if(sel>=0&&lg[sel]?.kind!=='own'){sel=-1;lg=legal()}if(pend>=0&&!lg[pend])pend=-1;
  const m=cur()+draft,o=prev,step=o===null?0:(m.length-o.length)/G.len,moved=(step===1||G.staged&&step===2)&&m.startsWith(o)&&!calm(),opt={flip,lg,sel,pend,mine:myTurn()};
  clearTimeout(film);
  if((step===1||step===2)&&m.startsWith(o)){const a=H.at(-1-step),z=m.slice(o.length);FX?.move(G.id,a,P,z,{step,chain:P.chain>=0,take:!!G.moves(a).find(x=>x.mv===z.slice(0,G.len))?.take,mine:!!draft||online&&sideOf(mine())===a.turn})}
  const final=()=>{$('art').innerHTML=G.paint(P,opt)};
  if(moved&&G.frames){const fr=G.frames(H.at(-2),m.slice(-G.len));let i=0;
    const next=()=>{if(dead)return;if(i>=fr.length)return final();$('art').innerHTML=G.paint(fr[i],{flip,lg:{},sel:-1,pend:-1});i++;film=setTimeout(next,170)};next()}
  else{final();if(moved)G.anim?.($('art'),H.at(-1-step),P,flip)}
  prev=m;
  $('hits').childNodes.forEach((e,k)=>{const i=hits[k].i,z=lg[i];e.classList.toggle('on',!!z);e.setAttribute('aria-disabled',!z);e.setAttribute('aria-label',G.label(P,i)+(z?z.kind==='own'?', 선택 가능':', 둘 수 있음':''))});
  if(G.confirm){$('put').hidden=!myTurn();$('put').disabled=pend<0;$('put').textContent=pend<0?'놓을 자리를 누르세요':'여기에 두기'}
  {const e=end(),me=mine();if(!online||ready)FX?.state(snd,online?'o':'l',!e?online&&myTurn()?'me':'':e.w==='D'?'even':!online||!me?'done':e.w===sideOf(me)?'win':'lose')}
  panel()}

const who=p=>online?(S[p]?.n||G.sides[sideOf(p)]):G.sides[sideOf(p)];
function headline(){
  const me=mine(),o=end();
  if(online&&!ready)return netMsg.includes('연결하는')?'게임판에 연결하는 중…':'온라인 대전에 연결할 수 없어요';
  if(o){if(o.w==='D')return'무승부입니다';return online&&me?(o.w===sideOf(me)?'이겼어요!':'아쉽게 졌어요'):`${who(seatOf(o.w))} 승리!`}
  if(!both())return me?'상대가 앉기를 기다리는 중':'원하는 자리에 앉으세요';
  if(!online)return`${G.sides[P.turn]} 차례`;
  return myTurn()?'내 차례':me?'상대 차례':`${who(seatOf(P.turn))} 차례`}

function panel(){
  if(dead)return;const me=mine(),o=end();
  $('say').textContent=headline();
  $('note').textContent=online&&!ready?'':o?(o.quit?'기권으로 끝났어요.':G.result(P)):!both()?(me?'친구가 이 게임에 들어와 빈자리에 앉으면 시작돼요.':`${G.sides[0]} 자리가 먼저 둡니다.`):(online&&!me?'관전 중이에요. ':'')+(online&&boardOf(S).auto?'시간 초과로 무작위 수가 두어졌어요. ':'')+G.note(P)||(myTurn()?G.todo(P,sel):'');
  for(const p of['A','B']){const e=$('seat'+p),x=S[p],btn=e.querySelector('button'),c=e.firstElementChild,fa=online&&x&&api.face?.(x.id)||'';
    if(c.fa!==fa){c.fa=fa;c.lastElementChild.innerHTML=fa}c.classList.toggle('on',!!fa);c.classList.toggle('me',!!fa&&x.id===uid);
    e.classList.toggle('turn',!o&&both()&&(!online||ready)&&seatOf(P.turn)===p);
    e.querySelector('b').textContent=online&&!x?'빈자리':who(p);
    e.querySelector('small').textContent=G.sides[sideOf(p)]+(p==='A'&&!P.n?' · 먼저':'')+(online&&x?(x.id===uid?' · 나':room&&peers.length?(here(x.id)?' · 접속 중':' · 자리 비움'):''):'');
    e.querySelector('strong').textContent=G.score(P,sideOf(p));
    btn.hidden=!online||!ready||!!x||(!!me&&P.n>0);btn.textContent=me?'이쪽으로':'앉기'}
  $('nickL').hidden=!online||!!me;$('on').setAttribute('aria-pressed',online);$('lo').setAttribute('aria-pressed',!online);
  const ok=canSec(),tm=$('tm');tm.hidden=online&&(!ready||both()&&!o);
  for(const b of tm.children[1].children){b.setAttribute('aria-pressed',+b.dataset.s===secs());b.disabled=!ok}
  tm.children[2].textContent=(secs()?`한 수에 ${secs()}초. 시간이 지나면 무작위로 두어져요.`:'시간 제한 없이 천천히 둡니다.')+(ok?'':' 자리에 앉은 사람이 정해요.');
  const ask=boardOf(S).ask;$('askBox').hidden=!(online&&me&&ask!==null&&ask!==sideOf(me)&&!o);
  const a=[];
  if(!online){if(P.n){a.push(['undo','한 수 무르기']);a.push(['fresh',sure==='fresh'?'정말 새로 시작할까요?':'새 게임',o])}}
  else if(ready&&me){const f=S[foe(me)];
    if(o){a.push(['swap','편 바꿔 한 판 더',1],['same','그대로 한 판 더'])}
    else if(f){if(cut(H,sideOf(me))>=0)a.push(['ask',ask===sideOf(me)?'무르기 요청함':'무르기 요청']);
      if(P.n)a.push(['resign',sure==='resign'?'정말 기권할까요?':'기권']);
      if(room&&peers.length&&!here(f.id))a.push(['kick',sure==='kick'?'정말 비울까요?':'상대 자리 비우기'])}
    else if(P.n)a.push(['same','처음부터 새 게임']);
    if(!f||o||!P.n)a.push(['leave','자리에서 일어나기'])}
  const html=a.map(([k,x,g])=>`<button id="d-a-${k}" data-a="${k}" class="${g?'go':''}">${x}</button>`).join('');
  if($('acts').innerHTML!==html){const was=root.contains(document.activeElement)&&document.activeElement.dataset?.a;$('acts').innerHTML=html;if(was)$('a-'+was)?.focus({preventScroll:true})}
  $('acts').hidden=!a.length;
  const f=online&&me&&S[foe(me)],pr=f&&peers.filter(p=>(p.presence?.uid??p.by)===f.id);
  $('net').textContent=online?(pr?.length&&!here(f.id)?'상대는 지금 다른 화면을 보고 있어요. ':'')+netMsg:'이 화면에서 두 사람이 함께 둡니다. 온라인 대국과는 따로 저장돼요.'}

/* 저장과 동기화 */
function put(x){S=x;sure='';share();save();draw()}
const setMeta=p=>put({...S,...p,rev:S.rev+1});
const setBoard=p=>{const b=boardOf(S);put({...S,b:{...b,...p,rev:b.rev+1}})};
const newGame=p=>{const g=S.g+1;put({...S,res:null,...p,g,rev:S.rev+1,b:board(g)})};
// 겹친 저장에서 밀린 앉기·일어나기는 4초 동안 최신 기록 위에 다시 한다
let redo=null;const insist=f=>{redo={t:Date.now()+4000,f};f()},again_=()=>{if(redo)Date.now()>redo.t?redo=null:redo.f()};
const share=()=>api.presence({st:{game:G.id,tb:api.table||1,s:S}});
function take(raw,fromDb){
  const x=norm(G,raw);if(!x)return;if(fromDb)dbKey=J(x);
  const n=fromDb&&x.rev===S.rev?{...x,b:later(S.b,x.b)?S.b:x.b}:merge(S,x);if(J(n)!==J(S)){S=n;share();draw()}
  again_();
  if(J(S)!==dbKey&&canWrite&&ready){clearTimeout(timer);timer=setTimeout(()=>J(S)!==dbKey&&save(),700+Math.random()*900)}}
async function save(){
  if(!db||!canWrite||!ready)return;if(busy){again=true;return}
  busy=true;const x=S;
  const mm=boardOf(x).m,wn=x.res?sideOf(x.res):history(G,mm)?.at(-1).win??null;
  try{await db.doc(DOC).set({...x,over:wn!==null,w:wn===null?null:wn==='D'?[0,1]:[wn],q:!!x.res,mv:mm.length/G.len});dbKey=J(x);if(netMsg.startsWith('저장'))netMsg=''}
  catch(e){if(e?.code==='invalid_argument'){canWrite=false;netMsg=room?'이 계정은 저장 권한이 없어요. 상대가 함께 접속해 있는 동안 둘 수 있습니다.':'이 계정은 관전만 할 수 있어요. 게임 주인에게 편집자로 초대해 달라고 하세요.'}
    else{netMsg='저장이 늦어지고 있어요. 다시 시도합니다.';if(!dead)setTimeout(save,2500)}}
  busy=false;panel();if(again){again=false;save()}}

/* 조작 */
function commit(mv){sel=pend=-1;
  if(G.staged){if(G.play(P,mv)?.chain>=0){base=cur();draft+=mv;draw();return}mv=draft+mv;draft=''}
  if(online)setBoard({m:cur()+mv,ask:null,auto:false});else{L+=mv;sure='';store.set('bg-local-'+G.id,L);draw()}}
function tap(i){
  const z=legal()[i];if(!z){if(draft)draft='';if(sel>=0&&!(P.chain>=0))sel=-1;pend=-1;draw();return}
  if(z.kind==='own'){if(sel===i&&z.mv){commit(z.mv);return}sel=sel===i&&!(P.chain>=0)?-1:i;draw();return}
  if(G.confirm&&pend!==i){pend=i;draw();return}
  commit(z.mv)}
$('hits').onclick=e=>{const k=e.target.dataset?.k;if(k!==undefined)tap(hits[k].i)};
$('hits').onkeydown=e=>{const k=+e.target.dataset?.k;if(!(k>=0))return;
  if(e.key==='Enter'||e.key===' '){e.preventDefault();tap(hits[k].i);return}
  const d={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key];if(!d)return;e.preventDefault();
  const h=hits[k];let best=-1,bv=1/0;hits.forEach((q,j)=>{const dx=q.x-h.x,dy=q.y-h.y,a=dx*d[0]+dy*d[1],b=Math.abs(dx*d[1])+Math.abs(dy*d[0]);if(a>1&&a+b*3<bv){bv=a+b*3;best=j}});
  if(best>=0){$('hits').childNodes[k].setAttribute('tabindex',-1);foc=best;const t=$('hits').childNodes[best];t.setAttribute('tabindex',0);t.focus()}};
if(G.confirm)$('put').onclick=()=>{const z=legal()[pend];if(z?.mv)commit(z.mv)};
for(const p of['A','B'])$('seat'+p).querySelector('button').onclick=()=>{if(S[p]||!uid||!ready)return;insist(()=>{const me=mine(),x={id:uid,n:api.nick};if(me===p||S[p])return;
  !S.A&&!S.B&&(cur()||S.res)?newGame({[p]:x}):setMeta({[p]:x,...(me?{[me]:null}:{})})})}; // 모두 떠난 방에 남은 판은 치우고 새로 시작
$('tm').children[1].onclick=e=>{const v=e.target.closest('button')?.dataset.s;if(v===undefined||!canSec()||+v===secs())return;
  if(online)setMeta({sec:+v});else{Lsec=+v;store.set('bg-sec-'+G.id,v);draw()}};
for(const p of['A','B'])$('seat'+p).firstElementChild.onclick=()=>{if(online&&S[p]?.id===uid)api.editFace?.()};
$('nickE').onclick=()=>api.editNick();
function rename(){$('nick').textContent=api.nick;const me=mine();if(!ready||!api.nick||!me||S[me].n===api.nick)return;setMeta({[me]:{id:uid,n:api.nick}})}
$('yes').onclick=()=>{const q=boardOf(S).ask,i=q===null?-1:cut(H,q);if(i>=0)setBoard({m:cur().slice(0,i*G.len),ask:null,auto:false})};
$('no').onclick=()=>setBoard({ask:null});
$('acts').onclick=e=>{const a=e.target.closest('button')?.dataset.a,me=mine();if(!a)return;
  if((['resign','kick'].includes(a)||a==='fresh'&&!end())&&sure!==a){sure=a;panel();return}
  sure='';
  if(a==='undo'&&draft){draft='';draw();return}
  if(a==='undo'||a==='fresh'){draft='';L=a==='undo'?L.slice(0,Math.max(0,cut(H,H.at(-2)?.turn))*G.len):'';sel=pend=-1;store.set('bg-local-'+G.id,L);draw();return}
  if(!me)return;
  if(a==='ask'&&boardOf(S).ask===null)setBoard({ask:sideOf(me)});
  if(a==='resign')setMeta({res:foe(me)});
  if(a==='kick')setMeta({[foe(me)]:null});
  if(a==='leave')insist(()=>{const me=mine();if(!me)return;S[foe(me)]?setMeta({[me]:null}):newGame({[me]:null})});
  if(a==='same')newGame({});
  if(a==='swap')newGame({A:S.B,B:S.A})};
function mode(on){online=on;draft='';sel=pend=-1;prev=null;sure='';draw()}
$('on').onclick=()=>mode(true);$('lo').onclick=()=>mode(false);

/* 카운트다운: 각자 화면에서 새 수를 본 순간부터 잰다. 두는 사람 쪽에서 시간이 끝나면 무작위 수를 두고,
   그 사람 화면이 멈춰 있으면 3초 뒤 상대 쪽에서 대신 처리한다. 한 명이라도 나가 있으면 멈춘다 */
function tick(){
  if(dead)return;const now=Date.now(),dt=Math.min(now-ck.at,1000)/1000;ck.at=now;
  const sec=secs(),run=sec>0&&both()&&!end()&&(!online||ready),bar=$('sec').parentNode;
  $('sec').hidden=$('time').hidden=!run;bar.classList.toggle('timed',run);if(!run){ck.key='';bar.classList.remove('hurry');return}
  const me=mine(),key=[online,sec,S.g,S.A?.id,S.B?.id,cur()].join('|');if(key!==ck.key){ck.key=key;ck.left=sec}
  const stop=online?!!room&&!(here(S.A.id)&&here(S.B.id)):$('tut').open;if(!stop)ck.left-=dt;
  const left=Math.max(0,ck.left),pause=stop&&online;
  $('sec').textContent=pause?'멈춤':Math.ceil(left);$('sec').classList.toggle('stop',pause);$('time').firstChild.style.transform=`scaleX(${left/sec})`;bar.classList.toggle('hurry',left<=5);
  const cs=Math.ceil(left);if(cs!==ck.c){ck.c=cs;if(!stop&&cs>0&&cs<=5&&myTurn())FX?.play('tick')}
  const lim=!online||me&&sideOf(me)===P.turn?0:me?-3:-1/0;
  if(!stop&&ck.left<=lim)timeout()}
function timeout(){let s=P,add=draft; // 한 차례를 여러 수로 나눠 두는 게임(staged)은 차례가 끝날 때까지 채운다
  do{const l=G.moves(s),b=l.filter(m=>m.mv!=="zz"),a=b.length?b:l;if(!a.length)return;const mv=a[Math.random()*a.length|0].mv;s=G.play(s,mv);add+=mv}while(G.staged&&s.win===null&&s.chain>=0);
  const m=cur()+add;draft='';sel=pend=-1;if(online)setBoard({m,ask:null,auto:true});else{L=m;sure='';store.set('bg-local-'+G.id,L);draw()}}
offs.push((iv=>()=>clearInterval(iv))(setInterval(tick,200)));

/* 그림 룰 설명 */
function tut(i){tstep=i;const[h,p,x]=G.tut[i],last=i===G.tut.length-1;
  $('tH').textContent=h;$('pic').innerHTML=`<svg viewBox="0 0 ${G.vb.join(' ')}" aria-hidden="true">${p}</svg>`;$('tP').textContent=x;
  $('tN').innerHTML=(i?'<button data-n="-1">이전</button>':'<button data-n="x">건너뛰기</button>')+`<span>${i+1} / ${G.tut.length}</span>`+(last?'<button class="go" data-n="x">시작하기</button>':'<button class="go" data-n="1">다음</button>');
  if(!$('tut').open)$('tut').showModal();$('tut').scrollTop=0;$('tH').focus()}
$('tN').onclick=e=>{const n=e.target.closest('button')?.dataset.n;if(!n)return;n==='x'?$('tut').close():tut(tstep+ +n)};
$('tut').addEventListener('close',()=>{tstep=-1;store.set('bg-rule-'+G.id,'1')});
$('help').onclick=()=>tut(0);

async function connect(){
  const n=await api.net.catch(()=>null);if(dead)return;
  if(!n){netMsg='이 화면에서는 온라인 기능을 쓸 수 없어요. 한 기기에서는 둘 수 있습니다.';panel();return}
  uid=n.uid;canWrite=n.canWrite;db=n.db;
  const slow=setTimeout(()=>{if(!ready&&!dead){netMsg='아직 연결되지 않았어요. claude.ai에 로그인했는지 확인해 주세요.';panel()}},10000);
  const go=()=>{if(ready||dead)return;ready=true;clearTimeout(slow);
    netMsg=db&&canWrite?'':'이 계정은 저장 권한이 없어요. 상대가 함께 접속해 있는 동안 둘 수 있습니다.';share();draw();rename()};
  offs.push(()=>clearTimeout(slow),api.peers((r,ps)=>{if(dead)return;room=r;peers=ps;
    for(const p of ps){const st=p.presence?.st;if(!p.sameTab&&st?.game===G.id&&(st.tb||1)===(api.table||1)&&st.s)take(st.s,false)}panel()}));
  if(db)offs.push(db.doc(DOC).onSnapshot(s=>{if(dead)return;if(s.exists)take(s.data(),true);if(!s.metadata.fromCache)go()},
    ()=>{if(dead)return;db=null;if(room)go();else{ready=false;netMsg='서버 연결이 끊겼어요. 페이지를 다시 열어 주세요.'}draw()}));
  else{const r=await api.room;if(dead)return;if(r)go();else{clearTimeout(slow);netMsg='온라인 대전은 초대받은 계정으로 로그인해야 할 수 있어요.';draw()}}}

{const d=api.saved?.id===G.id?api.saved:null,m=d?.L??store.get('bg-local-'+G.id);
  L=typeof m==='string'&&m.length%G.len===0&&history(G,m)?m:'';{const v=d?.Lsec??+store.get('bg-sec-'+G.id);if(SECS.includes(v))Lsec=v}$('nick').textContent=api.nick;api.at(G.id);
  mode(d?.online??true);if(d?.tstep>=0&&G.tut[d.tstep])tut(d.tstep);else if(!d&&!store.get('bg-rule-'+G.id))tut(0);connect()}
return{mode(){},face:panel,snap:()=>({id:G.id,L,Lsec,online,tstep}),nick:rename,
  leave(){dead=true;clearTimeout(timer);clearTimeout(film);offs.forEach(f=>f?.())}}
};
})();
