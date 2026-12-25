// 도둑잡기: 옆 사람 카드를 뽑아 짝을 버리고, 마지막에 조커를 든 사람이 진다. 2~6명
(()=>{
const {RK,card,back,row}=PT,TOP=n=>n<4?7:13,rk=c=>c>51?0:c%13+1;
function tidy(h){const o=[],out=[];for(const c of h){const i=c>51?-1:o.findIndex(x=>x<52&&rk(x)===rk(c));if(i>=0)out.push(o.splice(i,1)[0],c);else o.push(c)}return[o,out]}
const after=(s,p)=>{for(let k=1;k<=s.n;k++){const i=(p+k)%s.n;if(s.hand[i].length)return i}return p};
function start(n,rnd){const d=PT.shuffle([...PT.range(52).filter(c=>rk(c)<=TOP(n)),53],rnd),hand=PT.range(n).map(()=>[]);d.forEach((c,i)=>hand[i%n].push(c));
  let gone=0;hand.forEach((h,i)=>{const[a,b]=tidy(h);hand[i]=a;gone+=b.length});const s={n,hand,gone,last:null,rank:[]};s.rank=hand.flatMap((h,i)=>h.length?[]:[i]);s.turn=hand[0].length?0:after(s,0);if(s.rank.length===n-1)s.win=[...s.rank];return s}
const moves=s=>s.hand[after(s,s.turn)].map((_,i)=>'i'+i);
function play(s,m,rnd){const p=s.turn,q=after(s,p),c=s.hand[q].splice(+m.slice(1),1)[0],[h,out]=tidy([...s.hand[p],c]);
  s.hand[p]=PT.shuffle(h,rnd);s.gone+=out.length;s.last={by:p,of:q,c,pair:out};
  for(const i of[p,q])if(!s.hand[i].length&&!s.rank.includes(i))s.rank.push(i);
  if(s.rank.length>=s.n-1){s.win=[...s.rank].sort((a,b)=>a-b);return}s.turn=after(s,p)}
function view(s,v){const q=after(s,s.turn),l=s.last,h=v.me>=0?s.hand[v.me]:[];let o='';
  if(!v.over)o+=`<div class="box"><p>${v.my?`<b>${v.nm(q)}</b>님 카드 중 하나를 뽑으세요`:`${v.nm(s.turn)}님이 ${q===v.me?'내':v.nm(q)+'님'} 카드를 뽑을 차례`}</p>${row(s.hand[q].map((_,i)=>back(v.my?`data-mv="i${i}"`:'',s.hand[q].length>14?'omk':'')).join(''),'omp')}</div>`;
  if(l)o+=`<div class="box rw"><p>${l.pair.length?`${l.by===v.me?'내가':v.nm(l.by)+'님이'} 짝을 버렸어요`:`${v.nm(l.by)}님이 ${v.nm(l.of)}님 카드를 뽑았어요`}</p>${l.pair.length?l.pair.map(c=>card(c,'','sm')).join(''):l.by===v.me||v.over?card(l.c,'','sm'):back('','sm')}</div>`;
  if(v.me>=0)o+=h.length?`<p>내 카드</p>${row(h.map(c=>card(c)).join(''))}`:'<p>카드를 모두 버렸어요. 도망 성공!</p>';
  if(v.over)s.hand.forEach((x,i)=>{if(x.length&&i!==v.me)o+=`<div class="box rw"><p>${v.nm(i)}님 손에 남은 카드</p>${x.map(c=>card(c)).join('')}</div>`});
  return o}
const st=(hand,x={})=>({hand,gone:0,last:null,rank:[],turn:0,n:hand.length,...x});
window.BOARD_GAMES.oldmaid=party({id:'oldmaid',doc:'oldmaid',name:'도둑잡기',min:2,max:6,hidden:true,theme:{bg:'light-dark(#5a3f8c,#2b1f45)',deep:'light-dark(#402a69,#1a1130)',ink:'#402a69'},
  css:'.play .omk{width:44px;height:60px;min-height:60px}.play .omp{margin-top:8px}',start,moves,play,view,
  setup:n=>n<4?'A~7 카드와 조커 한 장':'트럼프 전체와 조커 한 장',score:(s,i)=>s.hand[i].length||'탈출',note:(s,v)=>v.my?'조커를 뽑지 않게 조심하세요!':'숫자는 남은 카드 수예요.',end:(s,v)=>`${PT.range(s.n).filter(i=>!s.win.includes(i)).map(v.nm).join(', ')}님이 조커를 들고 있었어요.`,
  rules:[['준비','카드를 모두 나누고, 손에 같은 숫자 두 장이 있으면 자동으로 버립니다.'],['뽑기','차례가 되면 다음 사람의 카드를 뒷면만 보고 한 장 뽑아요. 같은 숫자 짝이 생기면 자동으로 버립니다. 뽑은 뒤에는 내 카드가 자동으로 섞여요.'],['끝','카드를 모두 버린 사람은 도망에 성공합니다. 마지막까지 조커를 든 한 사람이 도둑이 되어 지고, 나머지는 모두 이겨요.']],
  tut:[['옆 사람 카드를 한 장!',D=>D.s(st([[4,22,11],[0,1,2,53]])),'차례가 되면 다음 사람의 뒤집힌 카드 중 하나를 골라 뽑아요.'],
    ['짝이 맞으면 버려요',D=>D.s(st([[22,11],[0,1,53]],{last:{by:0,of:1,c:17,pair:[4,17]},turn:1}),{my:false}),'같은 숫자 두 장이 모이면 자동으로 버려집니다. 손을 먼저 비우면 도망 성공이에요.'],
    ['조커를 든 사람이 도둑',D=>D.s(st([[8,53],[8+13],[]],{rank:[2]})),'짝이 없는 카드는 조커 한 장뿐이에요. 마지막까지 조커를 들고 있으면 집니다. 표정을 들키지 마세요!']]});
})();
