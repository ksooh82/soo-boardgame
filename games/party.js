// 2~8명이 돌아가며 하는 게임의 공통 틀: 자리 모으기, 인원별 자동 규칙, 온라인 동기화, 한 기기, 카운트다운, 그림 룰 설명.
// 게임 파일은 window.BOARD_GAMES.<id>=party({...}) 로 등록합니다. games/connect4/game.js 가 짧은 본보기입니다.
//   id,doc,name,min,max,theme      주소 이름, 저장 이름, 제목, 최소·최대 인원, 색
//   setup(n,o)                     n명일 때 자동으로 정해지는 규칙 한 줄 설명
//   start(n,rnd,o)                 처음 상태. turn(차례인 자리), win(null 또는 이긴 자리 목록, 빈 목록은 무승부)
//   moves(s) / legal(s,mv)         둘 수 있는 수(문자열) 목록 / 수가 너무 많은 게임의 검사 함수
//   play(s,mv,rnd)                 s 를 직접 고친다. 무작위는 반드시 rnd 로(모두의 화면이 같아야 함)
//   css, keys                      추가 모양. @keyframes 는 겹쳐 적을 수 없어서 keys 에 따로 적는다
//   view(s,v)                      화면 HTML. v={me,my,ui,n,nm(i),can(mv)}
//       data-mv 수 두기 · data-pick 고르기(v.ui.sel) · data-set "이름=값" · data-act G.act(s,v,이름) 호출 · data-say 입력글 보내기
//   hold(앞,수,뒤)                0보다 크면 그 ms 동안 결과를 감추고 v.film={mv,at,ms,next} 로 뽑는 장면을 보여 준다. cues(앞,수,뒤,v) 는 [[ms,소리]]
//   live(s,v)                      기록에 남지 않는 실시간 몸짓. v.put({...}) 로 내 것을 보내고 v.lv(자리) 로 읽는다. 누가 바꿀 때마다 불린다
//   beat(s,v)                      0보다 크면 그 간격(ms)으로 심장 소리. v.face(자리,표정) 은 그 사람의 아바타
//   hidden 손패가 있는 게임, noundo 무르기 없음, opt {name,vals}, score(s,i), note(s,v), end(s,v), rules, tut
(()=>{
const J=JSON.stringify,SECS=[0,10,20,30,60];
const PC=['#e2402f','#2f74d6','#e9a90c','#2e9d57','#8b4fc4','#ef7a1a','#17a2b0','#e0599a'];
const esc=s=>String(s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const mk=seed=>{let a=seed>>>0;return k=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;const f=((t^t>>>14)>>>0)/4294967296;return k?Math.floor(f*k):f}};
const rndAt=(seed,i)=>mk((seed^Math.imul(i+1,2654435761))>>>0);
const range=(n,a=0)=>Array.from({length:n},(_,i)=>i+a);
const shuffle=(a,r)=>{for(let i=a.length-1;i>0;i--){const j=r(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const ok=(G,s,mv)=>typeof mv==='string'&&mv.length<700&&(G.legal?G.legal(s,mv):G.moves(s).includes(mv));
function run(G,c,m,old){ // 처음부터(또는 지난 결과에 이어) 수순을 재생. 불법이면 null
  const key=[c.seed,c.n,c.o].join();let k=0,s,T;
  if(old&&old.key===key&&old.m.length<=m.length&&old.m.every((x,i)=>x===m[i])){if(old.m.length===m.length)return old;s=structuredClone(old.s);T=[...old.T];k=old.m.length}
  else{s=G.start(c.n,rndAt(c.seed,-1),c.o);s.n=c.n;s.o=c.o;s.turn??=0;s.win??=null;T=[]}
  for(;k<m.length;k++){if(s.win!==null||!ok(G,s,m[k]))return null;T.push(s.turn);G.play(s,m[k],rndAt(c.seed,k))}
  return{key,m:[...m],s,T}}

/* 그림 조각 */
const SU=['♠','♥','♦','♣'],RK=['','A','2','3','4','5','6','7','8','9','10','J','Q','K'];
const PT={PC,esc,mk,range,shuffle,SU,RK,
  next:(s,on=()=>true)=>{for(let k=1;k<=s.n;k++){const i=(s.turn+k)%s.n;if(on(i)){s.turn=i;return}}},
  svg:(w,h,x,c='')=>`<svg class="bd ${c}" viewBox="0 0 ${w} ${h}" style="--r:${w/h}">${x}</svg>`,
  hit:(x,y,w,h,a,l='')=>`<rect class="h" x="${x}" y="${y}" width="${w}" height="${h}" ${a} aria-label="${l}"/>`,
  disc:(x,y,r,c,e='')=>`<circle cx="${x}" cy="${y+r*.16}" r="${r}" fill="#000" opacity=".35"/><circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/><circle cx="${x}" cy="${y}" r="${r*.68}" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="${r*.12}"/>${e}`,
  txt:(x,y,t,z,c='#222',e='')=>`<text x="${x}" y="${y}" font-size="${z}" fill="${c}" text-anchor="middle" dominant-baseline="central" ${e}>${t}</text>`,
  // 트럼프 카드: 0~51 = 무늬*13+(숫자-1), 52 흑백 조커, 53 컬러 조커
  card:(c,a='',k='')=>c>51?`<button class="cd jk ${c>52?'red':''} ${k}" ${a}><i>조커</i><b>★</b></button>`:`<button class="cd ${(c/13|0)%3?'red':''} ${k}" ${a} aria-label="${['스페이드','하트','다이아','클로버'][c/13|0]} ${RK[c%13+1]}"><i>${RK[c%13+1]}</i><b>${SU[c/13|0]}\uFE0E</b></button>`,
  back:(a='',k='')=>`<button class="cd bk ${k}" ${a} aria-label="뒤집힌 카드"></button>`,
  num:(t,c,a='',k='',sub='')=>`<button class="cd nm ${k}" style="--c:${c}" ${a}><b>${t}</b><i>${sub}</i></button>`,
  die:(v,a='',k='')=>`<button class="die ${k}" ${a} aria-label="주사위 ${v}"><svg viewBox="0 0 60 60">${(v?[[],[4],[0,8],[0,4,8],[0,2,6,8],[0,2,4,6,8],[0,2,3,5,6,8]][v]:[]).map(i=>`<circle cx="${14+i%3*16}" cy="${14+(i/3|0)*16}" r="6"/>`).join('')}</svg></button>`,
  btn:(t,a,k='')=>`<button class="b ${k}" ${a}>${t}</button>`,
  who:(v,i)=>`<b class="wh" style="--c:${PC[i]}">${v.nm(i)}</b>`,
  row:(x,k='')=>`<div class="rw ${k}">${x}</div>`};
window.PT=PT;

const board=g=>({g,rev:0,m:[],ask:null,auto:false});
const blank=()=>({k:'p',rev:0,g:0,ps:[],on:false,seed:1,o:0,sec:0,res:null,b:board(0)});
const boardOf=x=>x.b.g===x.g?x.b:board(x.g);
const later=(a,b)=>a.g!==b.g?a.g>b.g:a.rev!==b.rev?a.rev>b.rev:a.m.length!==b.m.length?a.m.length>b.m.length:J(a)>J(b);
const meta=x=>J([x.ps,x.on,x.seed,x.o,x.sec,x.res]);
const merge=(a,b)=>({...((a.rev!==b.rev?a.rev>b.rev:meta(a)>=meta(b))?a:b),b:later(b.b,a.b)?b.b:a.b});
function norm(G,x){try{
  const int=(v,m=2**53)=>Number.isSafeInteger(v)&&v>=0&&v<m,b=x.b;
  if(x.k!=='p'||!int(x.rev)||!int(x.g)||!int(x.seed)||!int(x.o,G.opt?G.opt.vals.length:1)||!Array.isArray(x.ps)||x.ps.length>G.max||!int(b.g)||!int(b.rev)||!Array.isArray(b.m)||b.m.length>3000||b.m.some(m=>typeof m!=='string'))return null;
  if(x.on===true&&x.ps.length<G.min||!(x.res===null||x.res===-1||int(x.res,G.max))||!(b.ask===null||int(b.ask,G.max)))return null;
  const ps=x.ps.map(s=>{if(typeof s.id!=='string'||s.id.length>99||typeof s.n!=='string'||s.n.length>12)throw 0;return{id:s.id,n:s.n}});
  return{k:'p',rev:x.rev,g:x.g,ps,on:x.on===true,seed:x.seed,o:x.o,sec:SECS.includes(x.sec)?x.sec:0,res:x.res,b:{g:b.g,rev:b.rev,m:[...b.m],ask:b.ask,auto:b.auto===true}}
}catch{return null}}

const HTML=G=>`<style>
body{margin:0;background:${G.theme.bg}}
.pty{--bg:${G.theme.bg};--deep:${G.theme.deep};--ink:#fff6e6;--go:#fff6e6;--goink:${G.theme.ink};min-height:100vh;background:var(--bg);color:var(--ink);font:16px/1.55 "IBM Plex Sans KR",sans-serif;word-break:keep-all;
h1,h2{font-family:"Do Hyeon","IBM Plex Sans KR",sans-serif;font-weight:400;line-height:1.1;margin:0}
button{font:inherit;color:inherit;min-height:44px;border:0;border-radius:10px;padding:8px 14px;background:var(--deep);cursor:pointer}
button.go{background:var(--go);color:var(--goink);font-weight:600}button:disabled{cursor:default}
:is(button,a,input,.h):focus-visible{outline:3px solid #ffd23f;outline-offset:2px}
.top{max-width:1080px;margin:auto;padding:10px max(12px,3vw);display:flex;flex-wrap:wrap;gap:8px 12px;align-items:center}
h1{font-size:clamp(28px,7vw,42px);margin-right:auto}
.back{min-height:44px;display:flex;align-items:center;gap:8px;padding:0 14px 0 10px;border-radius:10px;background:var(--deep);color:var(--ink);text-decoration:none}
.back::before{content:"";width:10px;height:10px;border:solid;border-width:0 0 3px 3px;transform:rotate(45deg)}
.tabs{display:flex;flex-wrap:wrap;background:var(--deep);border-radius:12px;padding:3px}.tabs button{background:none;padding:6px 12px;font-size:15px;white-space:nowrap}.tabs button[aria-pressed=true]{background:var(--go);color:var(--goink);font-weight:600}
.main{background:var(--deep);padding:0 max(8px,3vw) 32px}
.bar{position:sticky;top:0;z-index:2;max-width:1080px;margin:auto;padding:8px 4px 10px;background:var(--deep);min-height:62px}.bar p{margin:0}
#p-say{font:400 clamp(21px,5.2vw,29px)/1.2 "Do Hyeon","IBM Plex Sans KR",sans-serif}#p-note{font-size:14px;min-height:1.55em}
.bar.timed{padding-right:62px}#p-sec{position:absolute;right:4px;top:10px;font:400 38px/1 "Do Hyeon",sans-serif}#p-sec.stop{font-size:22px}
#p-time{position:absolute;left:4px;right:4px;bottom:2px;height:6px;border-radius:4px;background:var(--bg);overflow:hidden}#p-time i{display:block;height:100%;background:var(--go);transform-origin:left}.hurry #p-sec{color:#ffd23f}.hurry #p-time i{background:#ffd23f}
.wrap{max-width:1080px;margin:auto;display:grid;gap:12px 28px;grid-template-columns:minmax(0,1fr)}
#p-seats{display:grid;gap:6px;grid-template-columns:repeat(auto-fit,minmax(min(100%,104px),1fr))}
#p-seats.even{grid-template-columns:repeat(2,minmax(0,1fr))}
.seat{display:flex;gap:7px;align-items:center;padding:6px 8px;border-radius:12px;background:var(--bg);border-left:7px solid var(--c);line-height:1.25}
.seat.turn{background:var(--go);color:var(--goink)}.seat .av{flex:none;width:36px;height:36px;margin:-1px 0}.seat .av svg{width:36px;height:36px}.seat .av.me{cursor:pointer}.seat div{flex:1}.seat b{display:block;font-size:15px;overflow-wrap:anywhere}.seat small{font-size:13px;display:block}.seat strong{font:400 24px/1 "Do Hyeon",sans-serif}
.seat button{padding:4px 8px;font-size:13px}
.set{background:var(--bg);border-radius:14px;padding:14px;display:grid;gap:10px}.set p{margin:0}
.set ul{list-style:none;margin:0;padding:0;display:grid;gap:4px}.set li{display:flex;gap:10px;padding:6px 10px;border-radius:8px}.set li b{flex:none;width:2.6em}.set li.now{background:var(--go);color:var(--goink)}
.set .tabs{justify-self:start}.big{min-height:52px;font-size:18px}
.side{display:grid;gap:12px;align-content:start}.acts{display:flex;flex-wrap:wrap;gap:8px}.acts button{background:var(--bg)}.acts button.go{background:var(--go)}
#p-nickL{display:flex;align-items:center;gap:10px}#p-nickL b{flex:1;font-size:18px;overflow-wrap:anywhere}#p-nickL button{background:var(--bg)}#p-net{margin:0;font-size:14px}
#p-askBox{background:var(--go);color:var(--goink);border-radius:14px;padding:12px}#p-askBox p{margin:0 0 8px}#p-askBox button{background:var(--goink);color:var(--go)}
.rules{max-width:1080px;margin:auto;padding:32px max(12px,3vw) 90px}.rules h2{font-size:28px;margin-bottom:14px}.rules>div{display:grid;gap:18px 36px;grid-template-columns:repeat(auto-fit,minmax(min(100%,270px),1fr))}.rules h3{margin:0 0 4px;font-size:18px}.rules p{margin:0}
.play{display:grid;gap:10px;justify-items:center;grid-template-columns:minmax(0,1fr);align-content:start}
.play .bd{display:block;width:100%;max-width:min(100%,640px,max(300px,calc(var(--r)*(100vh - 255px))));border-radius:12px;touch-action:manipulation;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent;font-family:"IBM Plex Sans KR",sans-serif}
.play.my svg.dr{touch-action:none;user-select:none;-webkit-user-select:none;cursor:grab}.play .h{fill:transparent;stroke:none}.play .h.ok{cursor:pointer}
.play p{margin:0;text-align:center}.play .rw{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;align-items:center}.play .box{background:var(--bg);border-radius:12px;padding:10px;width:100%}
.play .b{background:var(--bg)}.play .b.go{background:var(--go)}.play .b.on{outline:3px solid #ffd23f}.play .b:disabled{opacity:.45}
.play .wh{border-bottom:3px solid var(--c)}
.play .cd{width:50px;min-height:70px;height:70px;padding:3px 5px;border-radius:8px;background:#fffdf6;color:#1b1b22;display:grid;grid-template-rows:auto 1fr;line-height:1;box-shadow:0 2px 0 #0006;text-align:left;position:relative}
.play .cd i{font:700 17px/1.1 "IBM Plex Sans KR",sans-serif}.play .cd b{font-size:27px;place-self:center;font-weight:600}.play .cd.red{color:#c8202c}.play .cd.jk i{font-size:12px}
.play .cd.nm{background:var(--c);color:#fff;grid-template-rows:1fr auto;text-align:center}.play .cd.nm i{font-size:12px;font-weight:600}.play .cd.nm b{font-size:24px}
.play .cd.bk{background:repeating-linear-gradient(45deg,#8d2b3f 0 5px,#a83a50 5px 10px);border:3px solid #fff6e6}
.play .cd.on{transform:translateY(-9px);outline:3px solid #ffd23f}.play .cd.sm{width:36px;height:50px;min-height:50px;padding:2px 3px}.play .cd.sm b{font-size:18px}.play .cd.sm i{font-size:13px}
.play.my .cd.ok{box-shadow:0 0 0 3px #ffd23f,0 3px 0 3px #0005}.play .cd:disabled{opacity:1}.play.my .hand .cd:disabled{filter:brightness(.72)}
.play .die{width:54px;height:54px;min-height:54px;padding:3px;border-radius:11px;background:#fffdf6;box-shadow:0 3px 0 #0006}.play .die svg{width:100%;height:100%;display:block;fill:#1b1b22}.play .die.on{outline:4px solid #ffd23f}
.play input{font:inherit;min-height:48px;border-radius:10px;border:0;padding:0 12px;background:#fff;color:#1b1b22;flex:1}
.curt{padding:36px 14px;text-align:center;background:var(--bg);border-radius:16px;width:100%;display:grid;gap:14px;justify-items:center}
@media(min-width:760px){.wrap{grid-template-columns:minmax(0,1.7fr) minmax(250px,1fr);grid-template-rows:auto auto 1fr}.pl{grid-row:1/4;grid-column:1}#p-seats,#p-set,.side{grid-column:2}#p-seats{grid-template-columns:repeat(2,minmax(0,1fr))}}
dialog{width:min(100% - 24px,460px);max-height:calc(100% - 24px);overflow:auto;border:0;border-radius:20px;padding:18px;background:#fff6e6;color:var(--goink)}dialog::backdrop{background:#0b0b0dcc}
dialog h2{font-size:28px;margin:0 0 10px;outline:none}dialog>p{margin:12px 0 14px;min-height:6.2em}
#p-pic{background:${G.theme.deep};color:#fff6e6;border-radius:12px;padding:8px;max-height:44vh;overflow:hidden;pointer-events:none}#p-pic .bd{max-width:min(300px,40vh*var(--r))}#p-pic:has(.bd.wide) .bd{max-width:100%}
.nav{display:flex;gap:8px;justify-content:space-between;align-items:center}.nav button{background:#e6d8c2;color:var(--goink)}.nav button.go{background:var(--goink);color:#fff6e6}
[hidden]{display:none!important}${G.css||''}}
${G.keys||''}
</style><div class="pty">
<div class="top"><a class="back" href="#list">게임 목록</a><h1>${G.name}</h1><button id="p-help">룰 설명</button><claude-header></claude-header><div class="tabs"><button id="p-on">온라인</button><button id="p-lo">한 기기</button></div></div>
<div class="main"><div class="bar"><p id="p-say" role="status">준비하는 중…</p><p id="p-note"></p><b id="p-sec" hidden></b><div id="p-time" hidden><i></i></div></div><div class="wrap">
<div id="p-seats"></div><div id="p-set" class="set" hidden></div>
<div class="pl"><div class="play" id="p-play"></div></div>
<div class="side"><div id="p-askBox" hidden><p></p><div class="acts"><button data-a="yes">받아주기</button><button data-a="no">거절</button></div></div>
<div class="acts" id="p-acts"></div><div id="p-nickL">내 닉네임 <b id="p-nick"></b><button id="p-nickE">바꾸기</button></div><p id="p-net"></p></div></div></div>
<section class="rules"><h2>룰 요약</h2><div>${[...G.rules,['인원별 자동 규칙',range(G.max-G.min+1,G.min).filter(n=>!G.counts||G.counts.includes(n)).map(n=>`${n}명: ${G.setup(n,0)}`).join('<br>')],['카운트다운 (선택)','시작하기 전에 고릅니다. 시간이 지나면 둘 수 있는 수 하나가 무작위로 두어져요.']].map(([h,p])=>`<div><h3>${h}</h3><p>${p}</p></div>`).join('')}</div></section>
<dialog id="p-tut" aria-labelledby="p-tH"><h2 id="p-tH" tabindex="-1"></h2><div id="p-pic"></div><p id="p-tP"></p><div class="nav" id="p-tN"></div></dialog></div>`;

window.party=G=>(root,api)=>{
root.innerHTML=HTML(G);
const $=i=>root.querySelector('#p-'+i),offs=[],AT=G.id+(api.table>1?'--'+api.table:''),DOC='game/'+G.doc+(api.table>1?'~'+api.table:'');
const store={get(k){try{return localStorage.getItem(k)}catch{return null}},set(k,v){try{localStorage.setItem(k,v)}catch{}}};
const cntOk=n=>n>=G.min&&n<=G.max&&(!G.counts||G.counts.includes(n));
let online=true,S=blank(),L=null,Lo=0,Lsec=0,R=null,uid=null,db=null,room=null,peers=[],ready=false,canWrite=false,dbKey=J(S),busy=false,again=false,timer=0,sure='',netMsg='서버에 연결하는 중…',tstep=-1,dead=false,ui={sel:[]},seen=-1,lastKey='';
const ck={key:'',left:0,at:Date.now()},snd={},FX=window.FX;let film=null,lvI={},lvSig='',beatAt=0;const newUi=()=>({sel:[]}),seed=()=>Math.floor(Math.random()*2**31);
const cfg=()=>online?(S.on?{n:S.ps.length,o:S.o,seed:S.seed}:null):L;
const mv=()=>online?boardOf(S).m:L?L.m:[];
const mine=()=>online?S.ps.findIndex(p=>p.id===uid):-1,meNow2=r=>online?mine():r.s.turn;
const secs=()=>online?S.sec:Lsec;
const end=()=>!R?null:online&&S.res!==null?{quit:true,w:S.res<0?[]:[S.res]}:R.s.win!==null?{w:R.s.win}:null;
const name=i=>online?S.ps[i]?.n||`${i+1}번`:`${i+1}번`;
const here=id=>peers.some(p=>(p.by===id||p.presence?.uid===id)&&p.presence?.at===AT);
const meNow=()=>online?mine():R?R.s.turn:-1;
const my=()=>!!R&&!film&&!end()&&(online?ready&&mine()===R.s.turn:!(G.hidden&&seen!==R.s.turn));

function draw(){
  if(dead)return;const c=cfg(),old=R,m=mv();R=c?run(G,c,m,R):null;
  const key=[online,online?S.g:L?.seed,!!c].join(),same=key===lastKey;if(!same){lastKey=key;ui=newUi();seen=-1;film=null;lvI={};if(G.live&&online)api.presence({lv:null})}
  // 방금 한 수만 늘었으면 소리를 내고, 결과를 감출 게임이면 그동안 앞 장면에 머문다
  const one=same&&old&&R&&R!==old&&R.m.length===old.m.length+1&&old.m.every((x,i)=>x===m[i])&&(!online||ready);
  const was=film;if(film&&(!R||m.length!==film.n||Date.now()>=film.end))film=null;
  if(one&&!was){const z=m.at(-1),ms=G.hold&&!matchMedia('(prefers-reduced-motion:reduce)').matches&&!document.hidden?G.hold(old.s,z,R.s):0,v=mkV(old.s,meNow2(old),false,ui);
    if(ms){film={n:m.length,mv:z,at:Date.now(),end:Date.now()+ms,ms,next:R.s,old};setTimeout(()=>film&&draw(),ms+15)}else FX?.move(G.id,old.s,R.s,z,{mine:online&&mine()===old.s.turn});
    for(const[t,n]of G.cues?.(old.s,z,R.s,v,ms)||[])setTimeout(()=>!dead&&(n==='buzz'?FX?.buzz([90,40,160]):FX?.play(n)),t)}
  if(film)R=film.old;
  else if(!online||ready){const e=end();FX?.state(snd,online?'o':'l',!e?online&&my()?'me':'':e.quit&&!e.w.length?'':!e.w.length||e.w.length===R.s.n?'even':!online||mine()<0?'done':e.w.includes(mine())?'win':'lose')}
  panel();if(R)view();else{$('play').innerHTML=c?'<p>기록을 읽지 못했어요.</p>':G.idle?G.idle():'';if(!c)$('play').innerHTML=demo(G.min)}}
function demo(n){try{const s=G.start(G.demoN||n,mk(7),0);s.n=G.demoN||n;s.o=0;s.turn??=0;s.win??=null;return`<div style="opacity:.55;pointer-events:none;width:100%;display:grid;gap:10px;justify-items:center" inert>${G.view(s,mkV(s,-1,false,newUi()))}</div>`}catch{return''}}
const lvAll=()=>online?S.ps.map((p,i)=>i===mine()?lvI:peers.find(q=>(q.by===p.id||q.presence?.uid===p.id)&&q.presence?.lv?.k===AT&&q.presence.lv.g===S.g)?.presence.lv||{}):R?range(R.s.n).map(i=>i===R.s.turn?lvI:{}):[];
const face=(i,mood)=>online?S.ps[i]&&api.face?.(S.ps[i].id,mood)||'':FX?.face(FX.auto('seat'+i),mood)||'';
function lvPut(o){lvI={...lvI,...o};if(online)api.presence({lv:{k:AT,g:S.g,...lvI}});lvSee()}
function lvSee(){if(!G.live||!R)return;const x=J(lvAll());if(x===lvSig)return;lvSig=x;if(!film)G.live(R.s,mkV(R.s,meNow(),my(),ui));view()}
function mkV(s,me,m,u){let L0=null;const can=x=>{if(!m)return false;if(G.legal)return ok(G,s,x);L0??=new Set(G.moves(s));return L0.has(x)};return{me,my:m,ui:u,n:s.n,nm:i=>esc(name(i)),can,PC,over:s.win!==null||!film&&!!end(),lv:i=>lvAll()[i]||{},put:lvPut,face,film,seated:!online||mine()>=0}}
function view(){
  const s=R.s,m=my(),box=$('play');
  if(!online&&G.hidden&&!end()&&seen!==s.turn){box.className='play';box.innerHTML=`<div class="curt"><h2>${esc(name(s.turn))} 차례</h2><p>다른 사람이 보지 않게 휴대폰을 건네받은 뒤 눌러 주세요.</p><button class="go big" data-seen="1">내 패 보기</button></div>`;return}
  const v=mkV(s,meNow(),m,ui),f=document.activeElement,typing=box.contains(f)&&f.matches('input')?[f.selectionStart,f.selectionEnd]:null;
  box.className='play'+(m?' my':'');box.innerHTML=G.view(s,v);
  for(const e of box.querySelectorAll('[data-mv]')){const y=v.can(e.dataset.mv);e.classList.toggle('ok',y);if(e.tagName==='BUTTON')e.disabled=!y;else if(y){e.setAttribute('tabindex',0);e.setAttribute('role','button')}else e.style.pointerEvents='none'}
  if(!m)for(const e of box.querySelectorAll('button[data-pick],button[data-set],button[data-act],button[data-say]'))if(!e.dataset.free)e.disabled=true;
  const i=box.querySelector('input');if(i){i.value=ui.text||'';if(typing){i.focus();i.setSelectionRange(...typing)}}}

function headline(){
  const me=mine(),o=end();
  if(online&&!ready)return netMsg.includes('연결하는')?'게임판에 연결하는 중…':'온라인으로 할 수 없어요';
  if(!R)return online?(me<0?'자리에 앉으세요':S.ps.length<G.min?`${G.min-S.ps.length}명 더 필요해요`:'시작할 수 있어요'):'몇 명이 함께 하나요?';
  if(o){if(o.quit&&!o.w.length)return'판을 중간에 끝냈어요';if(!o.w.length||o.w.length===R.s.n)return'무승부입니다';if(online&&me>=0&&o.w.includes(me))return'이겼어요!';return o.w.map(name).join(', ')+' 승리!'}
  return online?(me===R.s.turn?'내 차례':`${name(R.s.turn)} 차례`):`${name(R.s.turn)} 차례`}
function tabs(lbl,vals,cur,attr,dis){return`<div><span>${lbl}</span><div class="tabs" role="group" aria-label="${lbl}">${vals.map(([v,t])=>`<button ${attr}="${v}" aria-pressed="${v===cur}" ${dis?'disabled':''}>${t}</button>`).join('')}</div></div>`}
function setHTML(){
  const me=mine(),n=S.ps.length,cs=range(G.max-G.min+1,G.min).filter(cntOk),o=online?S.o:Lo,dis=online&&(!ready||me<0&&n>0);
  const now=online?n:L?.n;
  return`${online?`<p>${n<G.min?`${G.min}명부터 시작할 수 있어요. 지금 ${n}명 앉아 있어요.`:cntOk(n)?`지금 ${n}명. 인원에 맞는 규칙이 자동으로 정해져요.`:`${n}명으로는 할 수 없어요.`}</p>`:'<p>인원을 고르면 그에 맞는 규칙으로 바로 시작해요.</p>'}
  ${G.opt?tabs(G.opt.name,G.opt.vals.map((t,i)=>[i,t]),o,'data-o',dis):''}${tabs('카운트다운',SECS.map(v=>[v,v?v+'초':'없음']),secs(),'data-s',dis)}
  ${online?`<ul>${cs.map(k=>`<li class="${k===now?'now':''}"><b>${k}명</b><span>${G.setup(k,o)}</span></li>`).join('')}</ul>
   ${me<0?(n<G.max?'<button class="go big" data-a="sit">앉기</button>':'<p>자리가 모두 찼어요.</p>'):`<button class="go big" data-a="start" ${cntOk(n)?'':'disabled'}>${cntOk(n)?`${n}명으로 시작`:'함께 할 사람을 기다리는 중'}</button><button data-a="leave">자리에서 일어나기</button>`}`
  :cs.map(k=>`<button class="go" data-l="${k}">${k}명 · ${G.setup(k,o)}</button>`).join('')}`}
function panel(){
  const me=mine(),o=end(),s=R?.s;$('say').textContent=headline();
  $('note').textContent=!R||online&&!ready?(online&&ready&&S.ps.length&&me<0&&!S.on?'빈자리에 앉으면 함께 할 수 있어요.':''):o?(o.quit?(o.w.length?'기권으로 끝났어요.':''):G.end?.(s,{...mkV(s,me,false,ui),nm:name})||''):(online&&boardOf(S).auto?'시간이 지나 무작위로 두어졌어요. ':'')+(online&&me<0?'관전 중 · ':'')+(G.note?.(s,{...mkV(s,online?me:s.turn,my(),ui),nm:name})||'');
  const n=R?s.n:online?S.ps.length:0;
  $('seats').classList.toggle('even',n===2||n===4);$('seats').innerHTML=range(n).map(i=>{const p=online?S.ps[i]:null,away=p&&p.id!==uid&&room&&peers.length&&!here(p.id);return`<div class="seat ${R&&!o&&s.turn===i?'turn':''}" style="--c:${PC[i]}">${p?`<span class="av ${p.id===uid?'me':''}">${api.face?.(p.id)||''}</span>`:''}<div><b>${esc(name(i))}</b><small>${p?(p.id===uid?'나':away?'자리 비움':'접속 중'):''}</small></div>${R?`<strong>${G.score?.(s,i)??''}</strong>`:away&&me>=0?`<button data-kick="${i}">비우기</button>`:''}</div>`}).join('');
  $('set').hidden=!!R||online&&!ready;if(!R&&!(online&&!ready)){const h=setHTML();if($('set').innerHTML!==h)$('set').innerHTML=h}
  $('nickL').hidden=!online||me>=0;$('on').setAttribute('aria-pressed',online);$('lo').setAttribute('aria-pressed',!online);
  const ask=boardOf(S).ask;$('askBox').hidden=!(online&&R&&!o&&me>=0&&ask!==null&&ask!==me);if(ask!==null)$('askBox').firstChild.textContent=`${name(ask)}님이 한 수 무르기를 요청했어요.`;
  const a=[],undo=!G.hidden&&!G.noundo;
  if(!online){if(R){if(undo&&L.m.length&&!o)a.push(['undo','한 수 무르기']);a.push(['fresh',sure==='fresh'?'정말 그만할까요?':'새 게임',o])}}
  else if(ready&&R&&me>=0){
    if(o)a.push(['again','같은 사람끼리 한 판 더',1],['leave','자리에서 일어나기']);
    else{const t=S.ps[s.turn];if(t.id!==uid&&room&&peers.length&&!here(t.id))a.push(['sub',`자리 비운 ${esc(t.n)} 대신 두기`,1]);
      if(undo&&R.T.includes(me))a.push(['ask',ask===me?'무르기 요청함':'무르기 요청']);
      a.push(['quit',sure==='quit'?(s.n===2?'정말 기권할까요?':'정말 판을 끝낼까요?'):s.n===2?'기권':'판 끝내기'])}}
  const h=a.map(([k,x,g])=>`<button data-a="${k}" class="${g?'go':''}">${x}</button>`).join('');if($('acts').innerHTML!==h)$('acts').innerHTML=h;$('acts').hidden=!a.length;
  $('net').textContent=online?netMsg:'이 기기 하나로 돌아가며 합니다. 온라인 판과는 따로예요.'}

/* 저장과 동기화 */
function put(x){S=x;sure='';save();draw()}
const setMeta=p=>put({...S,...p,rev:S.rev+1});
const setB=p=>{const b=boardOf(S);put({...S,b:{...b,...p,rev:b.rev+1}})};
const begin=ps=>{const g=S.g+1;put({...S,ps,on:true,res:null,seed:seed(),g,rev:S.rev+1,b:board(g)})};
// 겹친 저장에서 밀린 앉기·일어나기는 4초 동안 최신 기록 위에 다시 한다
let redo=null;const insist=f=>{redo={t:Date.now()+4000,f};f()},again_=()=>{if(redo)Date.now()>redo.t?redo=null:redo.f()};
function take(raw){const x=norm(G,raw);if(!x)return;dbKey=J(x);const n=x.rev===S.rev?{...x,b:later(S.b,x.b)?S.b:x.b}:merge(S,x);if(J(n)!==J(S)){S=n;draw()}
  again_();
  if(J(S)!==dbKey&&canWrite&&ready){clearTimeout(timer);timer=setTimeout(()=>J(S)!==dbKey&&save(),600+Math.random()*900)}}
async function save(){
  if(!db||!canWrite||!ready)return;if(busy){again=true;return}busy=true;const x=S;
  try{const r=x.on?run(G,{n:x.ps.length,o:x.o,seed:x.seed},boardOf(x).m,R):null;const w=!x.on?null:x.res!==null?(x.res<0?null:[x.res]):r?.s.win??null;await db.doc(DOC).set({...x,over:!!(x.on&&(x.res!==null||r&&r.s.win!==null)),w,q:x.res!==null,mv:boardOf(x).m.length});dbKey=J(x);if(netMsg.startsWith('저장'))netMsg=''}
  catch(e){if(e?.code==='invalid_argument'){canWrite=false;netMsg=NOWRITE;redo=null;S=norm(G,JSON.parse(dbKey))||blank();R=null;busy=again=false;draw();return}else{netMsg='저장이 늦어지고 있어요. 다시 시도합니다.';if(!dead)setTimeout(save,2500)}}
  busy=false;panel();if(again){again=false;save()}}
const NOWRITE='이 계정은 관전만 할 수 있어요. 함께 하려면 방 주인에게 이메일로 편집자 초대를 받아야 해요.';
function sit(){if(!uid||!ready||S.on||S.ps.length>=G.max||mine()>=0)return;if(!canWrite){netMsg=NOWRITE;panel();return}setMeta({ps:[...S.ps,{id:uid,n:api.nick}]})}

/* 조작 */
function commit(m){if(!R||end()||!ok(G,R.s,m))return;ui=newUi();sure='';if(online){if(mine()!==R.s.turn)return;setB({m:[...mv(),m],ask:null,auto:false})}else{L.m=[...L.m,m];keep();draw()}}
const keep=()=>store.set('bg-local-'+G.id,J(L));
$('play').onclick=e=>{const t=e.target.closest('[data-mv],[data-pick],[data-set],[data-act],[data-say],[data-seen]');if(!t||t.disabled)return;const d=t.dataset;
  if(d.seen){seen=R.s.turn;ui=newUi();draw();return}
  if(!R)return;if(!my()&&!d.free)return;
  if(d.mv!==undefined)return commit(d.mv);
  if(d.pick!==undefined){const k=d.pick,i=ui.sel.indexOf(k);if(i>=0)ui.sel.splice(i,1);else ui.sel=G.single?[k]:[...ui.sel,k]}
  if(d.set!==undefined){const[k,x]=d.set.split('=');ui[k]=ui[k]===x&&!t.dataset.keep?undefined:x}
  if(d.act!==undefined)G.act(R.s,mkV(R.s,meNow(),my(),ui),d.act);
  if(d.say!==undefined){const x=(ui.text||'').replace(/[\u0000-\u001f\u200b-\u200f\u2028-\u202e\u2060-\u2069]/g,'').replace(/\s+/g,' ').trim();if(x){if(ok(G,R.s,d.say+x))return commit(d.say+x);$('note').textContent=G.sayNo||'그렇게는 보낼 수 없어요. 다르게 써 보세요.'}return}
  view();if(d.act!==undefined)fit()};
// 조작 버튼(.fit)이 화면 아래로 밀렸으면, 판 윗부분이 가려지지 않는 만큼만 올린다
function fit(){const f=$('play').querySelector('.fit'),b=$('play').querySelector('svg.bd');if(!f||!b)return;const d=f.getBoundingClientRect().bottom+10-innerHeight,top=b.getBoundingClientRect().top-root.querySelector('.bar').offsetHeight-4;if(d>0&&top>0)scrollBy({top:Math.min(d,top)})}
// 끌어서 두는 게임(G.drag): 판 좌표로 바꿔 넘긴다. 끈 뒤에 따라오는 누름은 무시한다
if(G.drag){let g=null,mute=0;const box=$('play'),call=(k,q)=>G.drag(R.s,mkV(R.s,meNow(),true,ui),k,g.p,q)&&view(),at=e=>({x:(e.clientX-g.r.left)/g.r.width*g.w,y:(e.clientY-g.r.top)/g.r.height*g.h});
  box.addEventListener('pointerdown',e=>{const b=e.target.closest?.('svg.dr');if(!b||!R||!my()||g||e.button)return;const v=b.viewBox.baseVal;g={id:e.pointerId,r:b.getBoundingClientRect(),w:v.width,h:v.height,sx:e.clientX,sy:e.clientY,on:false};g.p=at(e)});
  const mv_=e=>{if(!g||e.pointerId!==g.id)return;if(!R||!my()){g=null;return}if(!g.on&&Math.hypot(e.clientX-g.sx,e.clientY-g.sy)<9)return;g.on=true;call('move',at(e))};
  const up=e=>{if(!g||e.pointerId!==g.id)return;if(R&&my()){if(g.on){mute=Date.now()+350;call('end',at(e))}else if(e.type==='pointerup')call('tap',g.p);fit()}g=null};
  const no=e=>{if(Date.now()<mute&&box.contains(e.target)&&e.target.closest('svg')){e.stopPropagation();e.preventDefault()}};
  addEventListener('pointermove',mv_);addEventListener('pointerup',up);addEventListener('pointercancel',up);addEventListener('click',no,true);
  offs.push(()=>{removeEventListener('pointermove',mv_);removeEventListener('pointerup',up);removeEventListener('pointercancel',up);removeEventListener('click',no,true)})}
if(G.key){const f=e=>{if(!R||!my()||e.ctrlKey||e.metaKey||e.altKey||document.querySelector('dialog[open]')||e.target.matches?.('input,textarea,select')||(e.key==='Enter'&&e.target.matches?.('button,a')))return;const z=G.key(R.s,mkV(R.s,meNow(),true,ui),e.key);if(!z)return;e.preventDefault();z.mv?commit(z.mv):view()};addEventListener('keydown',f);offs.push(()=>removeEventListener('keydown',f))}
$('play').oninput=e=>{if(e.target.matches('input'))ui.text=e.target.value};
$('play').onkeydown=e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches('.h')){e.preventDefault();e.target.dispatchEvent(new MouseEvent('click',{bubbles:true}))}else if(e.key==='Enter'&&e.target.matches('input')&&!e.isComposing)$('play').querySelector('[data-say]')?.click()};
$('set').onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const d=b.dataset;
  if(d.s!==undefined){if(online)setMeta({sec:+d.s});else{Lsec=+d.s;draw()}}
  else if(d.o!==undefined){if(online)setMeta({o:+d.o});else{Lo=+d.o;draw()}}
  else if(d.l){L={n:+d.l,o:Lo,seed:seed(),m:[]};R=null;keep();draw()}
  else if(d.a==='sit')insist(sit)
  else if(d.a==='leave')insist(()=>{if(mine()>=0&&!S.on)setMeta({ps:S.ps.filter(p=>p.id!==uid)})})
  else if(d.a==='start'&&cntOk(S.ps.length)){const k=Math.floor(Math.random()*S.ps.length);begin([...S.ps.slice(k),...S.ps.slice(0,k)])}};
$('seats').onclick=e=>{if(e.target.closest('.av.me'))return api.editFace?.();const k=e.target.closest('[data-kick]')?.dataset.kick;if(k!==undefined&&!S.on)setMeta({ps:S.ps.filter((_,i)=>i!==+k)})};
root.querySelector('.side').onclick=e=>{const a=e.target.closest('[data-a]')?.dataset.a,me=mine();if(!a)return;
  if((a==='quit'||a==='fresh'&&!end())&&sure!==a){sure=a;panel();return}sure='';
  if(a==='undo'){let i=L.m.length-1;L.m=L.m.slice(0,i);R=null;keep();draw()}
  if(a==='fresh'){L=null;R=null;keep();draw()}
  if(!online||me<0)return;
  if(a==='ask'&&boardOf(S).ask===null)setB({ask:me});
  if(a==='no')setB({ask:null});
  if(a==='yes'){const q=boardOf(S).ask,i=R.T.lastIndexOf(q);if(q!==null&&i>=0){const m=mv().slice(0,i);setB({m,ask:null,auto:false})}}
  if(a==='quit')setMeta({res:S.ps.length===2?1-me:-1});
  if(a==='sub')auto(false);
  if(a==='again')begin([...S.ps.slice(1),S.ps[0]]);
  if(a==='leave')insist(()=>{if(mine()>=0&&(!S.on||end()))setMeta({ps:S.ps.filter(p=>p.id!==uid),on:false,res:null,g:S.g+(S.on?1:0)})})};
$('nickE').onclick=()=>api.editNick();
function rename(){$('nick').textContent=api.nick;const me=mine();if(!ready||!api.nick||me<0||S.ps[me].n===api.nick)return;setMeta({ps:S.ps.map((p,i)=>i===me?{id:uid,n:api.nick}:p)})}
function auto(t){if(film)return;const a=G.moves(R.s);if(!a.length)return;const m=a[Math.random()*a.length|0];ui=newUi();if(online)setB({m:[...mv(),m],ask:null,auto:t});else{L.m=[...L.m,m];keep();draw()}}
$('on').onclick=()=>{online=true;R=null;draw()};$('lo').onclick=()=>{online=false;R=null;draw()};

/* 카운트다운: duel.js 와 같은 방식. 지금 둘 사람이 나가 있으면 멈춘다 */
function tick(){
  if(dead)return;const now=Date.now(),dt=Math.min(now-ck.at,1000)/1000;ck.at=now;
  const sec=secs(),run=sec>0&&!!R&&!end()&&(!online||ready),bar=root.querySelector('.bar');
  $('sec').hidden=$('time').hidden=!run;bar.classList.toggle('timed',run);if(!run){ck.key='';bar.classList.remove('hurry');return}
  const me=mine(),key=[online,S.g,L?.seed,mv().length].join();if(key!==ck.key){ck.key=key;ck.left=sec}
  const stop=online?!!room&&!here(S.ps[R.s.turn].id):$('tut').open||G.hidden&&seen!==R.s.turn||!!film;if(!stop&&!film)ck.left-=dt;
  const left=Math.max(0,ck.left);$('sec').textContent=stop?'멈춤':Math.ceil(left);$('sec').classList.toggle('stop',stop);$('time').firstChild.style.transform=`scaleX(${left/sec})`;bar.classList.toggle('hurry',left<=5);
  const cs=Math.ceil(left);if(cs!==ck.c){ck.c=cs;if(!stop&&!film&&cs>0&&cs<=5&&my())FX?.play('tick')}
  if(film)return;const lim=!online||me===R.s.turn?0:me>=0?-3-me*.6:-1/0;if(!stop&&ck.left<=lim)auto(true)}
offs.push((iv=>()=>clearInterval(iv))(setInterval(tick,200)));
if(G.beat)offs.push((iv=>()=>clearInterval(iv))(setInterval(()=>{if(dead||!R||film||end()||document.hidden)return;const b=G.beat(R.s,mkV(R.s,meNow(),my(),ui));if(b&&Date.now()-beatAt>=b){beatAt=Date.now();FX?.play('heart')}},100)));

/* 그림 룰 설명 */
const D=(n,sd,ms=[],o={})=>{const s=G.start(n,mk(sd),0);s.n=n;s.o=0;s.turn??=0;s.win??=null;ms.forEach((m,i)=>G.play(s,m,rndAt(sd,i)));return D.s(s,o)};
D.s=(s,{me=0,sel=[],ui:u={},my:m=true}={})=>{s.n??=G.min;s.o??=0;s.win??=null;s.turn??=0;return G.view(s,{me,my:m,ui:{sel,...u},n:s.n,nm:i=>['나','지연','민수','하늘','소라','준호','유나','태오'][i],lv:()=>({}),face:(i,m)=>window.FX?.face(FX.auto('seat'+i),m)||'',can:x=>m&&ok(G,s,x),PC,over:false})};
function tut(i){tstep=i;const[h,p,x]=G.tut[i],last=i===G.tut.length-1;$('tH').textContent=h;$('tP').textContent=x;
  let pic='';try{pic=typeof p==='function'?p(D):p}catch(e){console.error(e)}$('pic').innerHTML=`<div class="play my">${pic}</div>`;
  $('tN').innerHTML=(i?'<button data-n="-1">이전</button>':'<button data-n="x">건너뛰기</button>')+`<span>${i+1} / ${G.tut.length}</span>`+(last?'<button class="go" data-n="x">시작하기</button>':'<button class="go" data-n="1">다음</button>');
  if(!$('tut').open)$('tut').showModal();$('tut').scrollTop=0;$('tH').focus()}
$('tN').onclick=e=>{const n=e.target.closest('button')?.dataset.n;if(!n)return;n==='x'?$('tut').close():tut(tstep+ +n)};
$('tut').addEventListener('close',()=>{tstep=-1;store.set('bg-rule-'+G.id,'1')});
$('help').onclick=()=>tut(0);

async function connect(){
  const n=await api.net.catch(()=>null);if(dead)return;
  if(!n||!n.db){netMsg='온라인으로 하려면 claude.ai에 로그인해야 해요. 한 기기에서는 바로 할 수 있어요.';online&&draw();return}
  uid=n.uid;canWrite=n.canWrite;db=n.db;
  const slow=setTimeout(()=>{if(!ready&&!dead){netMsg='아직 연결되지 않았어요. claude.ai에 로그인했는지 확인해 주세요.';panel()}},10000);
  offs.push(()=>clearTimeout(slow),api.peers((r,ps)=>{if(dead)return;room=r;peers=ps;panel();lvSee()}));
  offs.push(db.doc(DOC).onSnapshot(s=>{if(dead)return;if(s.exists)take(s.data());if(!s.metadata.fromCache&&!ready){ready=true;clearTimeout(slow);netMsg=canWrite?'':NOWRITE;draw();rename()}},
    ()=>{if(dead)return;db=null;ready=false;netMsg='서버 연결이 끊겼어요. 페이지를 다시 열어 주세요.';draw()}))}

{const d=api.saved?.id===G.id?api.saved:null;let l=d?.L;try{l??=JSON.parse(store.get('bg-local-'+G.id))}catch{}
  if(l&&cntOk(l.n)&&Array.isArray(l.m)&&(()=>{try{return run(G,l,l.m)}catch{return null}})()){L=l;Lo=l.o}
  $('nick').textContent=api.nick;api.at(G.id);online=d?.online??true;draw();
  if(d?.tstep>=0&&G.tut[d.tstep])tut(d.tstep);else if(!d&&!store.get('bg-rule-'+G.id))tut(0);connect()}
return{mode(){},face:()=>{panel();if(R)view()},snap:()=>({id:G.id,L,online,tstep}),nick:rename,leave(){dead=true;if(G.live)api.presence({lv:null});clearTimeout(timer);offs.forEach(f=>f?.())}}
};
window.party.core={run,ok,mk,rndAt};
})();
