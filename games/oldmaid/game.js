// 도둑잡기: 옆 사람 카드를 뽑아 짝을 버리고, 마지막에 조커를 든 사람이 진다. 2~6명
(()=>{
const {RK,card,back,row}=PT,TOP=n=>n<4?7:13,rk=c=>c>51?0:c%13+1;
function tidy(h){const o=[],out=[];for(const c of h){const i=c>51?-1:o.findIndex(x=>x<52&&rk(x)===rk(c));if(i>=0)out.push(o.splice(i,1)[0],c);else o.push(c)}return[o,out]}
const after=(s,p)=>{for(let k=1;k<=s.n;k++){const i=(p+k)%s.n;if(s.hand[i].length)return i}return p};
function start(n,rnd){const d=PT.shuffle([...PT.range(52).filter(c=>rk(c)<=TOP(n)),53],rnd),hand=PT.range(n).map(()=>[]);d.forEach((c,i)=>hand[i%n].push(c));
  let gone=0;hand.forEach((h,i)=>{const[a,b]=tidy(h);hand[i]=a;gone+=b.length});const s={n,hand,gone,last:null,rank:[],k:0};s.rank=hand.flatMap((h,i)=>h.length?[]:[i]);s.turn=hand[0].length?0:after(s,0);if(s.rank.length===n-1)s.win=[...s.rank];return s}
const moves=s=>s.hand[after(s,s.turn)].map((_,i)=>'i'+i);
function play(s,m,rnd){const p=s.turn,q=after(s,p),c=s.hand[q].splice(+m.slice(1),1)[0],[h,out]=tidy([...s.hand[p],c]);
  s.k++;s.hand[p]=PT.shuffle(h,rnd);s.gone+=out.length;s.last={by:p,of:q,c,pair:out};
  for(const i of[p,q])if(!s.hand[i].length&&!s.rank.includes(i))s.rank.push(i);
  if(s.rank.length>=s.n-1){s.win=[...s.rank].sort((a,b)=>a-b);return}s.turn=after(s,p)}
/* 실시간 몸짓(기록에는 남지 않는다): n 몇 번째 뽑기, t 만지는 카드 자리, p 섞은 순서, c 섞은 횟수, b 내민 카드, m 표정 */
const MOOD=['원래 얼굴','태연한 척','덜덜','씨익','울상'],MIX=2;
const now=(s,v,i)=>{const x=v.lv?.(i)||{};return x.n===s.k?x:{m:x.m}},put=(s,v,o)=>v.put?.({n:s.k,t:null,p:0,c:0,b:null,...now(s,v,v.me),...o});
const orderOf=(n,p)=>p?PT.shuffle(PT.range(n),PT.mk(p)):PT.range(n);
function look(s,v){const q=after(s,s.turn),V=now(s,v,q),T=now(s,v,s.turn),ord=orderOf(s.hand[q].length,V.p);return{q,V,T,ord,t:Number.isInteger(T.t)&&T.t<ord.length&&(T.p||0)===(V.p||0)?T.t:-1}}
const final=s=>s.hand.reduce((n,h)=>n+h.length,0)===3&&s.hand.filter(h=>h.length).length===2; // 남은 카드 석 장: 조커와 마지막 짝
function act(s,v,a){const L=look(s,v),x=+a.slice(1);
  if(a[0]==='t'&&v.my){put(s,v,{t:x,p:L.V.p||0});window.FX?.play('touch')}
  if(a[0]==='m')put(s,v,{m:x});
  if(v.me!==L.q)return;
  if(a[0]==='b')put(s,v,{b:L.V.b===x?null:x});
  if(a[0]==='s'&&(L.V.c||0)<MIX){put(s,v,{p:1+(Math.random()*1e9|0),c:(L.V.c||0)+1});window.FX?.play('shuffle')}}
let heard='';
function live(s,v){const L=look(s,v),k=[s.k,L.t,L.V.p||0].join();if(k===heard)return;const was=heard.split(',');heard=k;if(+was[0]!==s.k)return;
  if((L.V.p||0)!==+was[2]&&v.me!==L.q)window.FX?.play('shuffle',{v:.7});
  if(L.t>=0&&L.t!==+was[1]&&!v.my){window.FX?.play('touch');if(v.me===L.q&&s.hand[L.q][L.ord[L.t]]>51){window.FX?.play('heart',{at:.08});window.FX?.buzz([40,90,40])}}}
const beat=(s,v)=>final(s)?820:v.me>=0&&(L=>v.me===L.q&&L.t>=0&&s.hand[L.q][L.ord[L.t]]>51)(look(s,v))?560:0;
const hold=(s,m,b)=>final(s)?3300:2000,FLIP=ms=>ms*.52;
const cues=(s,m,b,v,ms)=>{const q=after(s,s.turn),c=s.hand[q][+m.slice(1)],in_=v.me===s.turn||v.me===q||v.me<0&&final(s),f=ms?FLIP(ms):0;
  return[[0,'draw'],...(ms?[[120,'roll'],...(ms>3000?[[1100,'roll']]:[])]:[]),[f,in_?(c>51?'joker':b.last.pair.length?'pair':'flip'):'flip'],...(in_&&c>51?[[f,'buzz']]:[]),...(v.me===q&&c>51?[[f+700,'phew']]:[])]};
const sit=(v,i,mood,txt,k='')=>`<div class="omS ${k}">${v.face?.(i,mood||0)||''}<b>${v.nm(i)}</b>${txt?`<small>${txt}</small>`:''}</div>`;
function view(s,v){const L=look(s,v),{q,V,T,ord,t}=L,p=s.turn,l=s.last,h=v.me>=0?s.hand[v.me]:[],F=v.film,vic=v.me===q,fin=!v.over&&final(s);let o='';
  if(!v.over){const say=F?'':T.t!==undefined&&t>=0?'이걸로 할까…':'';
    o+=`<div class="box omB ${fin?'fin':''} ${F&&s.hand[q][+F.mv.slice(1)]>51&&(v.my||v.me===p||vic||v.me<0&&fin)?'jk':''}" style="--ms:${F?F.ms:0}ms;--d:-${F?Math.min(F.ms,Date.now()-F.at):0}ms">${fin?'<p class="omF">마지막 승부!</p>':''}
      <div class="omV">${sit(v,p,T.m,'뽑는 사람')}<span aria-hidden="true">${say||'◀'}</span>${sit(v,q,V.m,vic?'나':'카드 주인')}</div>`;
    if(F){const c=s.hand[q][+F.mv.slice(1)],mine=v.me===p,know=mine||vic||v.me<0&&fin,pr=F.next.last.pair.length,jk=c>51;
      o+=`<div class="omR"><div class="omT"><div class="a">${know?card(c):back()}</div><div class="z">${back()}</div></div></div><div class="omQ"><p class="omW">두구두구…</p><p class="omA">${!know?`${v.nm(p)}님이 한 장 가져갔어요`:jk?(mine?'으악, 조커!':vic?'조커를 넘겼어요! 휴~':'조커가 넘어갔어요!'):pr?(mine?'짝 완성! 버렸어요':`${v.nm(p)}님이 짝을 맞췄어요`):mine?'휴, 조커는 아니에요':vic?'한 장 뺏겼어요':'조커는 아니었어요'}</p></div>`}
    else{const big=ord.length>14?'omk':'';
      o+=`<p>${v.my?t>=0?'정했으면 <b>한 번 더</b> 누르세요':`<b>${v.nm(q)}</b>님 카드를 만져 보고 한 장 고르세요`:vic?t>=0?(s.hand[q][ord[t]]>51?`<b>조커</b>를 만지고 있어요…! 표정 관리!`:'이 카드를 만지고 있어요'):`${v.nm(p)}님이 내 카드를 고르고 있어요`:`${v.nm(p)}님이 ${v.nm(q)}님 카드를 고르고 있어요`}</p>
      <div class="rw omp">${ord.map((r,j)=>{const k=[big,t===j?'up':'',V.b===r?'bait':''].join(' ');return vic?card(s.hand[q][r],`data-act="b${r}" data-free="1"`,k):back(v.my?(t===j||!v.put?`data-mv="i${r}"`:`data-act="t${j}"`):'',k)}).join('')}</div>`;
      if(v.my)o+=t>=0?PT.btn('이 카드 뽑기!',`data-mv="i${ord[t]}"`,'go omG'):V.b!==null&&V.b!==undefined?`<p>${v.nm(q)}님이 카드 한 장을 슬쩍 내밀었어요. 함정일까요?</p>`:'';
      if(vic&&v.put)o+=`<div class="rw">${PT.btn(`섞기 <small>${MIX-(V.c||0)}번 남음</small>`,`data-act="s0" data-free="1" ${(V.c||0)<MIX?'':'disabled'}`)}</div><p class="omH">카드를 누르면 슬쩍 내밀어서 유혹할 수 있어요.</p>`}
    o+='</div>'}
  if(l&&!F)o+=`<div class="box rw"><p>${l.pair.length?`${l.by===v.me?'내가':v.nm(l.by)+'님이'} 짝을 버렸어요`:`${v.nm(l.by)}님이 ${v.nm(l.of)}님 카드를 뽑았어요`}</p>${l.pair.length?l.pair.map(c=>card(c,'','sm')).join(''):l.by===v.me||v.over?card(l.c,'','sm'):back('','sm')}</div>`;
  if(v.me>=0&&(!vic||v.over||F))o+=h.length?`<p>내 카드</p>${row(h.map(c=>card(c)).join(''))}`:'<p>카드를 모두 버렸어요. 도망 성공!</p>';
  if(!v.over&&!F&&v.put&&v.seated&&v.me>=0)o+=`<div class="omM"><span>표정 짓기</span>${MOOD.map((n,m)=>`<button class="b ${(now(s,v,v.me).m||0)===m?'on':''}" data-act="m${m}" data-free="1" aria-label="${n}" title="${n}">${v.face(v.me,m)}</button>`).join('')}</div>`;
  if(v.over)s.hand.forEach((x,i)=>{if(x.length&&i!==v.me)o+=`<div class="box rw"><p>${v.nm(i)}님 손에 남은 카드</p>${x.map(c=>card(c)).join('')}</div>`});
  return o}
const st=(hand,x={})=>({hand,gone:0,last:null,rank:[],turn:0,k:0,n:hand.length,...x});
window.BOARD_GAMES.oldmaid=party({id:'oldmaid',doc:'oldmaid',name:'도둑잡기',min:2,max:6,hidden:true,theme:{bg:'light-dark(#5a3f8c,#2b1f45)',deep:'light-dark(#402a69,#1a1130)',ink:'#402a69'},
  act,live,beat,hold,cues,
  css:`.play .omk{width:44px;height:60px;min-height:60px}.play .omp{margin-top:24px;padding-bottom:4px}.play .omp .cd{transition:transform .13s;opacity:1}.play .omp .cd.bait{transform:translateY(-10px)}.play .omp .cd.up{transform:translateY(-18px) rotate(-3deg);outline:4px solid #ffd23f}.play .omp .cd[data-act]{cursor:pointer}
.omB{position:relative;overflow:hidden}.omB.fin{background:#1c0b14!important;box-shadow:inset 0 0 40px #e2402f}.omF{font:400 28px/1.2 "Do Hyeon",sans-serif;color:#ffd23f;animation:omP .82s infinite}
.omV{display:flex;align-items:center;justify-content:center;gap:12px}.omV>span{min-width:92px;text-align:center;font-size:15px;opacity:.9}.omS{display:grid;justify-items:center;line-height:1.25;min-width:0;max-width:110px}.omS svg{width:62px;height:62px}.omS b{font-size:15px;overflow-wrap:anywhere;text-align:center}.omS small{font-size:13px;opacity:.85}
.play .omG{min-height:52px;font-size:18px;width:min(100%,320px);display:block;margin:8px auto 0}.play .omB .b:not(.go){background:var(--deep)}.omH{font-size:14px;opacity:.9}.omM{display:flex;flex-wrap:wrap;gap:6px;align-items:center;justify-content:center}.omM span{font-size:14px;margin-right:4px}.play .omM .b{padding:3px;min-height:48px;width:48px;height:48px;border-radius:50%}.omM svg{width:42px;height:42px}
.omR{perspective:600px;display:grid;place-items:center;height:128px;margin-top:8px}.omT{position:relative;width:72px;height:102px;transform-style:preserve-3d;animation:omT var(--ms) var(--d) both}.omT>div{position:absolute;inset:0;backface-visibility:hidden;-webkit-backface-visibility:hidden}.omT .z{transform:rotateY(180deg)}.play .omT .cd{width:72px;height:102px}.play .omT .cd b{font-size:40px}.play .omT .cd i{font-size:22px}.play .omT .jk i{font-size:16px}
.omW,.omA{font:400 23px/1.3 "Do Hyeon","IBM Plex Sans KR",sans-serif}.omW{animation:omW var(--ms) var(--d) both}.omQ{display:grid}.omQ p{grid-area:1/1}.omA{animation:omA var(--ms) var(--d) both}.omB.jk{animation:omJ var(--ms) var(--d) both}`,keys:`@keyframes omT{0%{transform:translateY(26px) rotateY(180deg) scale(.8)}12%{transform:rotateY(180deg)}18%,26%,34%,42%{transform:rotateY(172deg) rotate(-2.500deg) scale(1.04)}22%,30%,38%,46%{transform:rotateY(188deg) rotate(2.500deg) scale(1.07)}52%{transform:rotateY(180deg) scale(1.12)}62%{transform:rotateY(0) scale(1.18)}72%,100%{transform:none}}
@keyframes omW{0%,50%{opacity:1}54%,100%{opacity:0}}@keyframes omA{0%,58%{opacity:0;transform:scale(.7)}66%{opacity:1;transform:scale(1.12)}72%,100%{opacity:1;transform:none}}
@keyframes omJ{0%,56%{background:var(--bg);transform:none}60%{background:#e2402f;transform:translateX(-9px)}64%{transform:translateX(9px)}68%{transform:translateX(-6px)}72%{transform:translateX(5px);background:#a3172b}76%,100%{transform:none;background:#7d1424}}@keyframes omP{50%{transform:scale(1.08)}}`,start,moves,play,view,
  setup:n=>n<4?'A~7 카드와 조커 한 장':'트럼프 전체와 조커 한 장',score:(s,i)=>s.hand[i].length||'탈출',note:(s,v)=>v.my?'조커를 뽑지 않게 조심하세요!':v.me===after(s,s.turn)?'들키지 않게 섞고, 내밀고, 표정을 바꿔 보세요.':'숫자는 남은 카드 수예요.',end:(s,v)=>`${PT.range(s.n).filter(i=>!s.win.includes(i)).map(v.nm).join(', ')}님이 조커를 들고 있었어요.`,
  rules:[['준비','카드를 모두 나누고, 손에 같은 숫자 두 장이 있으면 자동으로 버립니다.'],['뽑기','차례가 되면 다음 사람의 카드를 뒷면만 보고 한 장 뽑아요. 먼저 누르면 카드를 만지고, 한 번 더 누르면 뽑습니다. 같은 숫자 짝이 생기면 자동으로 버리고, 뽑은 뒤에는 내 카드가 자동으로 섞여요.'],['눈치 싸움','누가 어떤 카드를 만지는지 모두에게 바로 보여요. 카드를 뽑히는 사람은 한 차례에 두 번까지 섞을 수 있고, 한 장을 슬쩍 내밀어 유혹할 수 있습니다. 표정도 골라 상대를 속여 보세요. 온라인에서만 돼요.'],['끝','카드를 모두 버린 사람은 도망에 성공합니다. 마지막까지 조커를 든 한 사람이 도둑이 되어 지고, 나머지는 모두 이겨요.']],
  tut:[['옆 사람 카드를 한 장!',D=>D.s(st([[4,22,11],[0,1,2,53]])),'다음 사람의 뒤집힌 카드를 만져 보고, 한 번 더 누르면 뽑아요. 만지는 카드는 상대에게도 바로 보이니 표정을 살펴보세요.'],
    ['짝이 맞으면 버려요',D=>D.s(st([[22,11],[0,1,53]],{last:{by:0,of:1,c:17,pair:[4,17]},turn:1}),{my:false}),'같은 숫자 두 장이 모이면 자동으로 버려집니다. 손을 먼저 비우면 도망 성공이에요.'],
    ['조커를 든 사람이 도둑',D=>D.s(st([[8,53],[8+13],[]],{rank:[2]})),'짝이 없는 카드는 조커 한 장뿐이에요. 마지막까지 들고 있으면 집니다. 섞고, 슬쩍 내밀고, 표정을 바꿔서 상대가 조커를 뽑게 만드세요!']]});
})();
