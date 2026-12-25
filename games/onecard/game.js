// 원카드: 무늬나 숫자를 맞춰 손패를 먼저 비우기. 2~6명
(()=>{
const {SU,RK,PC,card,back,btn,row}=PT,HN=n=>n<4?7:5,su=c=>c>51?-1:c/13|0,rk=c=>c>51?0:c%13+1;
const SN=['스페이드','하트','다이아','클로버'],NM=c=>c>52?'컬러 조커':c>51?'흑백 조커':SN[su(c)]+' '+RK[rk(c)];
// 공격 세기와 장수: 2 → 2장, A → 3장, 흑백 조커 → 5장, 컬러 조커 → 7장
const POW=c=>c===53?4:c===52?3:rk(c)===1?2:rk(c)===2?1:0,ATK=[0,2,3,5,7];
function start(n,rnd){const d=PT.shuffle(PT.range(54),rnd),hand=PT.range(n).map(()=>d.splice(0,HN(n)));
  const k=d.findIndex(c=>c<52&&![1,2,7,11,12,13].includes(rk(c)));const t=d.splice(k,1)[0];
  return{hand,deck:d,pile:[t],suit:su(t),atk:0,dir:1,turn:0,more:false,ev:null,t:0}}
const top=s=>s.pile.at(-1);
const fit=(s,c)=>s.atk?POW(c)>=POW(top(s)):c>51||s.suit<0||su(c)===s.suit||top(s)<52&&rk(c)===rk(top(s));
const moves=s=>[...s.hand[s.turn].filter(c=>fit(s,c)).flatMap(c=>rk(c)===7?[0,1,2,3].map(k=>`c${c}.${k}`):['c'+c]),'d'];
const step=(s,k)=>{s.turn=((s.turn+s.dir*k)%s.n+s.n)%s.n};
function play(s,m,rnd){act(s,m,rnd);if(s.win===null&&++s.t>=s.n*LIM){const l=s.hand.map(h=>h.length),M=Math.min(...l);s.win=l.flatMap((x,i)=>x===M?[i]:[])}}
function act(s,m,rnd){const p=s.turn;s.more=false;
  if(m==='d'){const want=s.atk||1;let k=0;for(;k<want;k++){if(!s.deck.length){s.deck=PT.shuffle(s.pile.splice(0,s.pile.length-1),rnd);if(!s.deck.length)break}s.hand[p].push(s.deck.pop())}
    s.ev={by:p,t:s.atk?'hit':'draw',k};s.atk=0;step(s,1);return}
  const[c,k]=m.slice(1).split('.').map(Number);s.hand[p]=s.hand[p].filter(x=>x!==c);s.pile.push(c);s.suit=rk(c)===7?k:su(c);s.ev={by:p,t:'play',c};
  if(!s.hand[p].length){s.win=[p];return}
  if(POW(c))s.atk+=ATK[POW(c)];
  const r=rk(c);if(r===13||r===12&&s.n===2){s.more=true;return}
  if(r===12)s.dir=-s.dir;step(s,r===11?2:1);if(s.turn===p)s.more=true}
const LIM=60; // 이만큼 바퀴가 돌면 남은 카드가 가장 적은 사람이 이김
const order=h=>[...h].sort((a,b)=>a-b);
function view(s,v){const u=v.ui,h=v.me>=0?order(s.hand[v.me]):[],t=top(s),pk=v.my&&u.c!==undefined&&h.includes(+u.c)&&fit(s,+u.c)?+u.c:-1,sm=h.length>18?'ocm':'';
  const sc=s.suit<0?'':`<span class="ocs ${s.suit%3?'red':''}">${SU[s.suit]}\uFE0E</span>`;
  let o=`<div class="rw box octb"><div>${back(v.my?'data-mv="d"':'','ocd')}<small>남은 ${s.deck.length}장</small></div><div>${card(t)}<small>${s.suit<0?'아무거나':s.suit!==su(t)||t>51?'무늬 바뀜':'낸 카드'}</small></div><div>${sc||'<span class="ocs">✱</span>'}<small>${s.suit<0?'모든 무늬':'지금 무늬'}</small></div><div><span class="ocs">${s.dir>0?'→':'←'}</span><small>도는 방향</small></div></div>`;
  if(s.atk)o+=`<p class="oca">공격 ${s.atk}장! 막지 못하면 모두 가져가요.</p>`;
  if(v.my)o+=pk>=0?`<p>바꿀 무늬를 고르세요.</p>`+row([0,1,2,3].map(k=>btn(`<span class="ocs ${k%3?'red':''}">${SU[k]}\uFE0E</span>`,`data-mv="c${pk}.${k}" aria-label="${SN[k]}"`,'osb')).join('')):btn(s.atk?`카드 ${s.atk}장 받기`:'카드 한 장 가져오기','data-mv="d"',h.some(c=>fit(s,c))?'':'go');
  if(v.me>=0)o+=row(h.map(c=>card(c,v.my?(rk(c)===7&&fit(s,c)?`data-set="c=${c}"`:`data-mv="c${c}"`):'',`${sm} ${c===pk?'on':''} ${v.my&&fit(s,c)?'ok':''}`)).join(''),'hand');
  if(v.over)o+=s.hand.map((x,i)=>x.length&&i!==v.me?`<div class="box"><p>${v.nm(i)} 남은 패</p>${row(order(x).map(c=>card(c,'','sm')).join(''))}</div>`:'').join('');
  return o}
function note(s,v){const e=s.ev;let t='';if(e)t=e.t==='play'?`${v.nm(e.by)}: ${NM(e.c)}. `:e.t==='hit'?`${v.nm(e.by)}: 공격받아 ${e.k}장. `:`${v.nm(e.by)}: ${e.k?'한 장 가져옴':'가져올 카드 없음'}. `;
  return t+(s.more?'한 번 더 낼 차례예요.':'숫자는 남은 카드 수예요.')}
const st=(hand,t,x={})=>({hand,deck:[1,2,3,4,5,6,8,9],pile:[t],suit:su(t),atk:0,dir:1,turn:0,more:false,ev:null,t:0,n:hand.length,...x});
window.BOARD_GAMES.onecard=party({id:'onecard',doc:'onecard',name:'원카드',min:2,max:6,hidden:true,theme:{bg:'light-dark(#1f7a4d,#103f28)',deep:'light-dark(#14573a,#08281a)',ink:'#14573a'},
  css:`.play .octb{justify-content:space-around}.play .octb>div{display:grid;justify-items:center;gap:4px}.play small{font-size:13px}.play .ocs{display:grid;place-items:center;width:50px;height:70px;font-size:40px;line-height:1;background:#fffdf6;color:#1b1b22;border-radius:8px}.play .ocs.red{color:#c8202c}.play .b .ocs{height:50px}.play .cd.ocm{width:44px;height:62px;min-height:62px}.play .osb{padding:5px}.play .osb .ocs{width:48px}.play .oca{background:#ffd23f;color:#4a1500;font-weight:600;border-radius:10px;padding:8px 14px}`,
  start,moves,play,view,note,setup:n=>`${HN(n)}장씩${n===2?', Q도 한 번 더':''}`,score:(s,i)=>s.hand[i].length,end:(s,v)=>s.hand[s.win[0]].length?`${LIM}바퀴가 지나 남은 카드가 가장 적은 사람이 이겼어요.`:`${v.nm(s.win[0])}님이 카드를 모두 냈어요.`,
  rules:[['내기','바닥 카드와 무늬나 숫자가 같은 카드를 한 장 냅니다. 낼 게 없거나 내기 싫으면 한 장 가져오고 차례를 넘겨요.'],['공격','2는 2장, A는 3장, 흑백 조커는 5장, 컬러 조커는 7장을 다음 사람에게 줍니다. 받은 사람은 세기가 같거나 더 센 공격 카드로 넘길 수 있고 장수는 계속 쌓여요. 세기는 2, A, 흑백 조커, 컬러 조커 순서입니다.'],['특수 카드','7은 무늬 바꾸기, J는 다음 사람 건너뛰기, Q는 방향 바꾸기, K는 한 번 더 내기예요. 조커는 언제든 낼 수 있고, 조커 다음에는 아무 카드나 낼 수 있습니다.'],['승리','손에 든 카드를 가장 먼저 모두 낸 사람이 이깁니다. 60바퀴가 돌 때까지 아무도 못 비우면 남은 카드가 가장 적은 사람이 이겨요.']],
  tut:[['무늬나 숫자를 맞춰요',D=>D.s(st([[7+13,3,9+26,24,41],[0,1,2]],8+13)),'가운데 카드와 무늬나 숫자가 같은 카드를 한 장씩 내요. 노란 테두리 카드가 지금 낼 수 있는 카드입니다. 없으면 한 장 가져오세요.'],
    ['공격을 막아라!',D=>D.s(st([[1+26,0,17,30,52],[1,2,3]],1,{atk:2})),'2, A, 조커는 공격 카드예요. 같거나 더 센 공격 카드로 넘기면 장수가 쌓이고, 못 막으면 전부 가져갑니다.'],
    ['무늬를 바꾸는 7',D=>D.s(st([[6,16,33,50],[0,1,2,3]],6+13),{ui:{c:'6'}}),'7을 내면 무늬를 마음대로 바꿔요. J는 건너뛰기, Q는 방향 바꾸기, K는 한 번 더! 카드를 먼저 다 내면 이깁니다.']]});
})();
