// 계급 카드: 숫자가 낮을수록 높은 신분. 같은 장수로 더 높은 신분을 내며 손패 비우기. 3~8명
(()=>{
const {num,btn,row}=PT,TOP=n=>n<5?9:n<7?11:12,JK=13;
const NAME=['','임금','정승','판서','장군','학자','의원','화원','상인','목수','어부','농부','나그네','도깨비'];
const COL=['','#b8860b','#8c2f8f','#5a3fa8','#2f56b0','#1f7a9c','#1d8068','#3f7f35','#7a7a22','#a5641c','#a8482a','#8a3b45','#5e5a66','#202028'];
const C=(r,a='',k='',x='')=>num(r===JK?'★':r,COL[r],a,'dm '+k,NAME[r]).replace('</button>',x+'</button>');
function start(n,rnd){const d=[JK,JK];for(let r=1;r<=TOP(n);r++)for(let k=0;k<r;k++)d.push(r);PT.shuffle(d,rnd);const hand=PT.range(n).map(()=>[]);d.forEach((c,i)=>hand[i%n].push(c));hand.forEach(h=>h.sort((a,b)=>a-b));
  return{hand,cur:null,pass:[],rank:[],turn:0,ev:null}}
const cnt=(h,r)=>h.filter(x=>x===r).length;
// 수: 신분.전체 장수.그중 도깨비 수. 도깨비만 내면 신분 13(가장 낮음)
function moves(s){const h=s.hand[s.turn],J=cnt(h,JK),o=[],c=s.cur;
  for(let r=1;r<13;r++){const m=cnt(h,r);if(!m||c&&r>=c.r)continue;for(let j=0;j<=J;j++)for(let a=1;a<=m;a++)if(!c||a+j===c.k)o.push(`${r}.${a+j}.${j}`)}
  if(!c)for(let j=1;j<=J;j++)o.push(`13.${j}.${j}`);else o.push('p');return o}
function play(s,m){const p=s.turn,act=i=>s.hand[i].length>0;
  if(m==='p'){s.pass.push(p);s.ev={by:p,t:'p'}}
  else{const[r,k,j]=m.split('.').map(Number),h=s.hand[p];for(let i=0;i<j;i++)h.splice(h.indexOf(JK),1);for(let i=0;i<k-j;i++)h.splice(h.indexOf(r),1);s.cur={r,k,j,by:p};s.pass=[];s.ev={by:p,t:'c'};
    if(!h.length){s.rank.push(p);const rest=PT.range(s.n).filter(act);if(rest.length===1){s.rank.push(rest[0]);s.win=[s.rank[0]];return}}}
  const by=s.cur.by;for(let k=1;k<s.n;k++){const i=(p+k)%s.n;if(act(i)&&i!==by&&!s.pass.includes(i)){s.turn=i;return}}
  s.ev={by,t:'w'};s.cur=null;s.pass=[];for(let k=0;k<s.n;k++){const i=(by+k)%s.n;if(act(i)){s.turn=i;return}}}
function pick(s,v){const u=v.ui,h=s.hand[v.me],J=cnt(h,JK),r=+u.r||0,m=r&&r<JK?cnt(h,r):0;if(!r||!cnt(h,r))return null;let a=r===JK?0:Math.min(+u.a||0,m),j=Math.min(+u.j||0,J);return{r,a,j,m,J,k:a+j,mv:r===JK?`13.${j}.${j}`:`${r}.${a+j}.${j}`}}
function act(s,v,x){const u=v.ui,[n,q]=x.split(':'),h=s.hand[v.me],J=cnt(h,JK),c=s.cur;
  if(n==='r'){const r=+q;if(+u.r===r){u.r=undefined;return}const m=r===JK?0:cnt(h,r);u.r=r;if(r===JK){u.a=0;u.j=1}else if(c){u.a=Math.min(m,c.k);u.j=Math.min(J,c.k-u.a)}else{u.a=m;u.j=0}}
  if(n==='a')u.a=Math.max(1,Math.min(cnt(h,+u.r),+u.a+ +q));if(n==='j')u.j=Math.max(+u.r===JK?1:0,Math.min(J,(+u.j||0)+ +q))}
function view(s,v){const c=s.cur,h=v.me>=0?s.hand[v.me]:[],p=v.my?pick(s,v):null,A=(t,a,d,l)=>btn(t,`data-act="${a}" aria-label="${l}" ${d?'disabled':''}`,'dq'),leg=v.my?new Set(moves(s).filter(m=>m!=='p').map(m=>+m.split('.')[0])):null;let o='';
  o+=`<div class="box dt">${c?`<p>${v.nm(c.by)}님이 낸 카드 · <b>${NAME[c.r]} ${c.k}장</b></p>${row(PT.range(c.k).map(i=>C(i<c.k-c.j?c.r:JK,'',c.k>7?'sm':'')).join(''))}`:`<p>${v.over?'모두 끝났어요':v.my?'새로 시작! 같은 카드끼리 원하는 만큼 내세요.':`${v.nm(s.turn)}님이 새로 시작할 차례예요.`}</p>`}</div>`;
  if(s.pass.length)o+=`<p class="sm2">통과: ${s.pass.map(v.nm).join(', ')}</p>`;
  if(v.me>=0)o+=h.length?row([...new Set(h)].map(r=>C(r,leg?.has(r)?`data-act="r:${r}"`:'',`dh ${p&&p.r===r?'on':''} ${leg?leg.has(r)?'ok':r===JK&&leg.size?'':'dim':''}`,`<em>×${cnt(h,r)}</em>`)).join(''),'dhand'):`<p>${s.rank.indexOf(v.me)+1}등으로 카드를 모두 냈어요!</p>`;
  if(v.my){if(p){o+=`<div class="rw box">${p.r<JK?`<span class="dg">${A('−','a:-1',p.a<2,'한 장 줄이기')}<b>${NAME[p.r]} ${p.a}장</b>${A('+','a:1',p.a>=p.m,'한 장 늘리기')}</span>`:''}${p.J?`<span class="dg">${A('−','j:-1',p.j<=(p.r===JK?1:0),'도깨비 줄이기')}<b>도깨비 ${p.j}장</b>${A('+','j:1',p.j>=p.J,'도깨비 늘리기')}</span>`:''}</div>`}
    o+=row((c?btn(leg.size?'통과':'낼 카드가 없어요. 통과','data-mv="p"',leg.size?'':'go'):'')+(leg.size?btn(p?(v.can(p.mv)?`${NAME[p.r]} ${p.k}장 내기`:c&&p.k!==c.k?`${c.k}장을 맞춰 주세요`:'낼 수 없어요'):'낼 카드를 고르세요',p?`data-mv="${p.mv}"`:'disabled','go'):''))}
  if(s.rank.length)o+=`<p class="box">${s.rank.map((x,i)=>`${i+1}등 ${v.nm(x)}`).join(' · ')}</p>`;
  return o}
const st=(hand,x={})=>({hand,cur:null,pass:[],rank:[],turn:0,ev:null,n:hand.length,...x});
window.BOARD_GAMES.dalmuti=party({id:'dalmuti',doc:'dalmuti',name:'계급 카드',min:3,max:8,hidden:true,theme:{bg:'light-dark(#8a2f3c,#45161e)',deep:'light-dark(#641f2a,#2b0c12)',ink:'#641f2a'},
  css:`.play .cd.dm{width:54px;height:74px;border:3px solid #fff3d6;box-shadow:0 2px 0 #0006}.play .cd.dm b{font:400 34px/1 "Do Hyeon",sans-serif}.play .cd.dm i{font-size:13px;line-height:1}.play .cd.dm.sm{width:38px;height:54px}.play .cd.dm.sm b{font-size:24px}.play .cd.dm.sm i{font-size:0}
.play .cd.dh{width:62px;height:88px;overflow:visible}.play .cd.dh em{position:absolute;right:-5px;top:-7px;min-width:28px;padding:2px 5px;border-radius:12px;background:#fff6e6;color:#22161a;font:700 15px/1.3 sans-serif;text-align:center;z-index:1}.play .dhand{gap:12px 9px;padding-top:8px}.play .cd.dim{filter:brightness(.55)}.play .dq{min-width:44px;padding:4px;font-size:22px;background:var(--deep)}.play .dg{display:flex;gap:8px;align-items:center;white-space:nowrap}.play .sm2{font-size:14px}.play .dt{display:grid;gap:8px;min-height:104px;align-content:center}`,
  start,moves,play,view,act,setup:n=>`신분 1~${TOP(n)}, 도깨비 2장, 모두 ${TOP(n)*(TOP(n)+1)/2+2}장`,score:(s,i)=>{const r=s.rank.indexOf(i);return r>=0?`${r+1}등`:s.hand[i].length},
  note:(s,v)=>(s.ev?.t==='w'?`${v.nm(s.ev.by)}님이 이번 바퀴를 이겼어요. `:s.ev?.t==='p'?`${v.nm(s.ev.by)}님 통과. `:'')+(s.cur?s.cur.r===1?'가장 높은 임금이 나왔어요.':`${NAME[s.cur.r]}보다 높은 신분 ${s.cur.k}장이 필요해요.`:'숫자는 남은 카드 수예요.'),end:(s,v)=>s.rank.map((x,i)=>`${i+1}등 ${v.nm(x)}`).join(', '),
  rules:[['카드','신분 숫자만큼 카드가 있어요. 1번 임금은 한 장, 9번 목수는 아홉 장입니다. 숫자가 낮을수록 높은 신분이에요.'],['내기','먼저 시작하는 사람은 같은 카드를 원하는 만큼 냅니다. 다음 사람은 같은 장수로 더 높은 신분(낮은 숫자)을 내거나 통과해요. 통과해도 그 뒤에 누가 새로 내면 다시 낼 수 있습니다.'],['도깨비','다른 카드에 섞으면 그 신분으로 칩니다. 도깨비만 내면 가장 낮은 신분이에요.'],['바퀴','모두 통과하면 마지막에 낸 사람이 새로 시작합니다. 그 사람이 이미 다 냈으면 다음 사람이 시작해요.'],['승리','가장 먼저 카드를 다 낸 사람이 이깁니다. 나머지 등수도 끝까지 가립니다.']],
  tut:[['낮은 숫자가 높은 신분',D=>D.s(st([[1,3,3,5,5,5,8,8,8,8,13],[2],[2],[4]])),'1번 임금이 가장 높고 한 장뿐이에요. 숫자가 클수록 신분이 낮고 카드가 많습니다. 카드에 적힌 ×는 내가 가진 장수예요.'],
    ['같은 장수, 더 높은 신분',D=>D.s(st([[1,3,5,5,5,8,8,13],[2],[2],[4]],{cur:{r:7,k:3,j:0,by:3}}),{ui:{r:5,a:3,j:0}}),'앞 사람이 화원 세 장을 냈다면, 더 높은 신분을 똑같이 세 장 내야 해요. 낼 수 없거나 아끼고 싶으면 통과하세요.'],
    ['도깨비는 무엇이든',D=>D.s(st([[1,3,3,8,8,13],[2],[2],[4]],{cur:{r:6,k:3,j:0,by:2}}),{ui:{r:3,a:2,j:1}}),'도깨비는 함께 낸 카드와 같은 신분이 돼요. 판서 두 장과 도깨비 한 장이면 판서 세 장! 카드를 가장 먼저 다 내면 이깁니다.']]});
})();
