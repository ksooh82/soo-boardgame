// 보석 상인: 보석을 모아 카드를 사고, 카드가 주는 할인으로 더 비싼 카드를 사서 15점 먼저 채우기. 2~4명
(()=>{
const GOAL=15,CAP=10,BANK={2:4,3:5,4:7},GN=['루비','사파이어','에메랄드','자수정','진주','황금'],GC=['#d9303a','#2467d1','#1f9650','#8e44c2','#f4efe2','#f2b51d'];
// 카드 90장: 단계마다 아래 값 틀을 다섯 보석에 하나씩 돌려 만든다 [값 틀, 점수]
const TPL=[[[[1,1,1],0],[[2,1,1],0],[[2,2],0],[[1,1,1,1],0],[[3,1],0],[[2,2,1],0],[[3],0],[[3,2],1]],[[[3,2,1],1],[[2,2,2],1],[[4,2],2],[[3,3,1],2],[[5,1],2],[[4,3,1],3]],[[[4,3,3,2],3],[[6,3],4],[[5,4,2],4],[[7,3,1],5]]];
const CARDS=(()=>{const r=PT.mk(20261225),o=[];TPL.forEach((l,t)=>l.forEach(([q,p])=>{for(let c=0;c<5;c++){const w=PT.shuffle([0,1,2,3,4].filter(x=>x!==c),r),k=[0,0,0,0,0];q.forEach((x,i)=>k[w[i]]=x);o.push({t,c,p,k})}}));return o})();
const NOB=[];for(let a=0;a<5;a++)for(let b=a+1;b<5;b++)for(let c=b+1;c<5;c++)NOB.push([a,b,c]); // 귀빈: 세 가지 보석 카드 3장씩
function start(n,r){const deck=[0,1,2].map(t=>PT.shuffle(CARDS.flatMap((c,i)=>c.t===t?[i]:[]),r));
  return{deck,row:deck.map(d=>d.splice(0,4)),bank:[...Array(5).fill(BANK[n]),5],nob:PT.shuffle(PT.range(10),r).slice(0,n+1),pl:PT.range(n).map(()=>({t:[0,0,0,0,0,0],c:[0,0,0,0,0],r:[],p:0,k:0,g:0})),dis:false,fin:false,turn:0,log:null,round:1}}
const need=(q,i)=>CARDS[i].k.map((x,c)=>Math.max(0,x-q.c[c])),short=(q,i)=>need(q,i).reduce((a,x,c)=>a+Math.max(0,x-q.t[c]),0),afford=(q,i)=>short(q,i)<=q.t[5];
const tot=q=>q.t.reduce((a,b)=>a+b,0);
function moves(s){const q=s.pl[s.turn];if(s.dis)return q.t.flatMap((x,c)=>x?['x'+c]:[]);const o=[],av=[0,1,2,3,4].filter(c=>s.bank[c]),k=Math.min(3,av.length);
  if(k){const rec=(i,a)=>{if(a.length===k){o.push('t'+a.join(''));return}for(let j=i;j<av.length;j++)rec(j+1,[...a,av[j]])};rec(0,[])}
  for(const c of av)if(s.bank[c]>3)o.push('t'+c+c);
  s.row.forEach((r,t)=>r.forEach((id,i)=>{if(id===null)return;if(afford(q,id))o.push(`b${t}.${i}`);if(q.r.length<3)o.push(`r${t}.${i}`)}));
  q.r.forEach((id,i)=>{if(afford(q,id))o.push('h'+i)});return o.length?o:['p']}
function finish(s){const q=s.pl[s.turn];s.dis=false;const w=s.nob.findIndex(i=>NOB[i].every(c=>q.c[c]>2));if(w>=0){q.p+=3;q.g++;s.nob.splice(w,1);s.log.g=true}
  if(q.p>=GOAL)s.fin=true;if(s.turn===s.n-1){if(s.fin){const M=Math.max(...s.pl.map(x=>x.p)),a=s.pl.flatMap((x,i)=>x.p===M?[i]:[]),m=Math.min(...a.map(i=>s.pl[i].k));s.win=a.filter(i=>s.pl[i].k===m);return}s.round++}PT.next(s)}
function play(s,m){const q=s.pl[s.turn],k=m[0];
  if(k==='x'){const c=+m[1];q.t[c]--;s.bank[c]++;if(tot(q)<=CAP)finish(s);return}
  s.log={by:s.turn,k,x:null};
  if(k==='t'){const l=[...m.slice(1)].map(Number);l.forEach(c=>{q.t[c]++;s.bank[c]--});s.log.x=l}
  else if(k==='r'||k==='b'||k==='h'){let id;if(k==='h')id=q.r.splice(+m.slice(1),1)[0];else{const[t,i]=m.slice(1).split('.').map(Number);id=s.row[t][i];s.row[t][i]=s.deck[t].length?s.deck[t].shift():null}s.log.x=id;
    if(k==='r'){q.r.push(id);if(s.bank[5]){s.bank[5]--;q.t[5]++}}
    else{need(q,id).forEach((x,c)=>{const a=Math.min(x,q.t[c]),g=x-a;q.t[c]-=a;s.bank[c]+=a;q.t[5]-=g;s.bank[5]+=g});const C=CARDS[id];q.c[C.c]++;q.p+=C.p;q.k++}}
  if(tot(q)>CAP){s.dis=true;return}finish(s)}

const SHP=['<path d="M20 4L34 12V28L20 36L6 28V12Z"/><path d="M20 11L28 15.500V24.500L20 29L12 24.500V15.500Z" fill="#fff" opacity=".35"/>','<path d="M20 3L36 20L20 37L4 20Z"/><path d="M20 11L28 20L20 29L12 20Z" fill="#fff" opacity=".35"/>','<path d="M11 4H29L35 10V30L29 36H11L5 30V10Z"/><path d="M14 11H26V29H14Z" fill="#fff" opacity=".35"/>','<path d="M8 6H32L38 16L20 37L2 16Z"/><path d="M13 16H27L20 28Z" fill="#fff" opacity=".4"/>','<circle cx="20" cy="20" r="16"/><circle cx="14" cy="13" r="5" fill="#fff"/>','<path d="M20 2L25.500 13.500L38 15.300L29 24.200L31.200 36.800L20 30.700L8.800 36.800L11 24.200L2 15.300L14.500 13.500Z"/>'];
const gem=(c,z=20)=>`<svg class="gm" width="${z}" height="${z}" viewBox="0 0 40 40" fill="${GC[c]}" stroke="#2a1d12" stroke-width="2.500" stroke-linejoin="round" aria-hidden="true">${SHP[c]}</svg>`;
const cost=k=>k.map((x,c)=>x?`<span class="cs" aria-label="${GN[c]} ${x}개">${gem(c,17)}${x}</span>`:'').join('');
const card=(id,a,cls)=>{if(id===null)return'<span class="gc no"></span>';const C=CARDS[id];return`<button class="gc ${cls}" style="--g:${GC[C.c]}" ${a}><span class="hd2"><b>${C.p||''}</b>${gem(C.c,25)}</span><span class="cl">${cost(C.k)}</span></button>`};
function view(s,v){const me=v.me>=0?s.pl[v.me]:null,u=v.ui,tk=v.my&&!s.dis&&u.g?u.g.split(','):[];
  let sel=null;if(v.my&&!s.dis&&u.c){const[a,b]=u.c.split('.');sel=a==='h'?me.r[+b]:s.row[+a]?.[+b];sel??=null}
  let o=`<div class="nb">${s.nob.map(i=>`<span class="nt"><b>3점</b>${NOB[i].map(c=>`<span class="cs">${gem(c,16)}3</span>`).join('')}</span>`).join('')||'<span class="nt">귀빈이 모두 다녀갔어요.</span>'}</div>`;
  o+=[2,1,0].map(t=>`<div class="gr">${s.row[t].map((id,i)=>card(id,`data-set="c=${t}.${i}"`,(u.c===t+'.'+i&&sel!==null?'on ':'')+(v.my&&!s.dis&&id!==null&&afford(me,id)?'buy':''))).join('')}</div>`).join('');
  if(v.my&&s.dis)o+=`<p class="ask">보석이 ${CAP}개를 넘었어요. ${tot(me)-CAP}개를 골라 돌려놓으세요.</p><div class="bk4">${me.t.map((x,c)=>x?`<button class="tk" data-mv="x${c}" aria-label="${GN[c]} 돌려놓기">${gem(c,32)}<b>${x}</b></button>`:'').join('')}</div>`;
  else{if(sel!==null){const[a,b]=u.c.split('.'),h=a==='h',lack=short(me,sel),gold=me.t[5];o+=`<div class="box dt2"><p>${GN[CARDS[sel].c]} 카드${CARDS[sel].p?` · ${CARDS[sel].p}점`:''} · ${lack<=gold?(lack?`황금 ${lack}개를 써서 살 수 있어요`:'살 수 있어요'):`보석 ${lack-gold}개가 모자라요`}</p>${PT.row(PT.btn('사기',`data-mv="${h?'h'+b:`b${a}.${b}`}"`,'go')+(h?'':PT.btn(me.r.length>2?'예약은 3장까지':`예약하기${s.bank[5]?' (황금 +1)':''}`,`data-mv="r${a}.${b}"`)))}</div>`}
    o+=`<div class="bk4">${s.bank.map((x,c)=>`<button class="tk ${tk.includes(c+'')?'on':''}" ${c<5&&x?`data-act="g:${c}"`:'disabled'} aria-label="${GN[c]} ${x}개">${gem(c,32)}<b>${x}</b>${tk.filter(y=>+y===c).length>1?'<i>×2</i>':''}</button>`).join('')}</div>`;
    if(v.my)o+=tk.length?PT.row(PT.btn('보석 가져오기',`data-mv="t${[...tk].sort().join('')}"`,'go')+PT.btn('취소','data-act="g:x"')):v.can('p')?PT.btn('할 수 있는 일이 없어 넘기기','data-mv="p"','go'):'<p class="hp">보석을 누르거나 카드를 고르세요.</p>'}
  const pr=i=>{const q=s.pl[i];return`<div class="box pp ${i===v.me?'me':''}"><p>${PT.who(v,i)} <b>${q.p}점</b> · 카드 ${q.k}장 · 보석 ${tot(q)}/${CAP}${q.g?` · 귀빈 ${q.g}`:''}</p><div class="gs">${q.t.map((x,c)=>`<span><em style="${c<5&&q.c[c]?`background:${GC[c]};color:${c===4?'#222':'#fff'}`:''}">${c<5?q.c[c]||'·':''}</em><span>${gem(c,18)}${x}</span></span>`).join('')}</div>${q.r.length?`<div class="gr rs">${q.r.map((id,k)=>card(id,i===v.me?`data-set="c=h.${k}"`:'disabled',(i===v.me&&u.c==='h.'+k?'on ':'')+(v.my&&i===v.me&&!s.dis&&afford(q,id)?'buy':''))).join('')}</div>`:''}</div>`};
  return o+[...(me?[v.me]:[]),...PT.range(s.n).filter(i=>i!==v.me)].map(pr).join('')}
function act(s,v,a){const c=a.split(':')[1],u=v.ui;u.c=undefined;if(c==='x'){u.g='';return}let l=u.g?u.g.split(','):[];const av=s.bank.slice(0,5).filter(x=>x).length;
  if(l.length===1&&l[0]===c)l=s.bank[+c]>3?[c,c]:[];else if(l.length===2&&l[0]===l[1])l=l[0]===c?[]:[c];else if(l.includes(c))l=l.filter(x=>x!==c);else if(l.length<Math.min(3,av))l.push(c);u.g=l.join()}
const st=(q,x={})=>{const s=start(2,PT.mk(11));s.n=2;s.win=null;Object.assign(s.pl[0],q);return Object.assign(s,x)};
window.BOARD_GAMES.gems=party({id:'gems',doc:'gems',name:'보석 상인',min:2,max:4,noundo:true,theme:{bg:'light-dark(#3a4a7c,#1b2342)',deep:'light-dark(#273459,#10162c)',ink:'#273459'},
  css:`.play .gm{display:block;flex:none}.play .nb{display:flex;flex-wrap:wrap;gap:5px;justify-content:center;font-size:13px}.play .nt{display:flex;gap:4px;align-items:center;background:#fff6e6;color:#273459;border-radius:8px;padding:3px 7px}.play .cs{display:inline-flex;align-items:center;gap:1px;font-weight:700}
.play .gr{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;width:100%;max-width:520px}.play .gc{display:grid;grid-template-rows:auto 1fr;align-content:start;min-height:92px;padding:4px 5px;border-radius:9px;background:#fff6e6;color:#26262e;border-top:9px solid var(--g);text-align:left;font-size:15px;line-height:1.2;box-shadow:0 2px 0 #0006}.play .gc.no{background:#0003;border-top-color:transparent;box-shadow:none}
.play .hd2{display:flex;justify-content:space-between;align-items:center;min-height:26px}.play .hd2 b{font:400 25px/1 "Do Hyeon",sans-serif}.play .cl{display:grid;grid-template-columns:1fr 1fr;gap:1px 3px;align-content:end}.play .gc.buy{box-shadow:0 0 0 3px #7be08a}.play .gc.on{box-shadow:0 0 0 4px #ffd23f}
.play .bk4{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:5px;width:100%;max-width:520px}.play .tk{padding:5px 0;display:grid;justify-items:center;background:var(--bg);position:relative;line-height:1.1}.play .tk b{font-size:17px}.play .tk.on{outline:3px solid #ffd23f}.play .tk i{position:absolute;right:2px;top:2px;font:700 13px sans-serif;background:#ffd23f;color:#222;border-radius:8px;padding:1px 5px}
.play .pp p{text-align:left;font-size:14px;margin-bottom:6px}.play .pp.me{background:#fff3}.play .gs{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:4px}.play .gs>span{display:grid;justify-items:center;gap:3px;font-weight:700;font-size:14px}.play .gs>span>span{display:flex;align-items:center;gap:2px}.play .gs em{font-style:normal;width:26px;height:24px;border-radius:5px;background:#0003;display:grid;place-items:center}.play .gs>span:last-child em{visibility:hidden}.play .rs{margin-top:8px}.play .dt2{display:grid;gap:8px}.play .dt2 .b:not(.go){background:var(--deep)}.play .ask{font-weight:600}.play .hp{font-size:14px}`,
  start,moves,play,view,act,CARDS,NOB,bot:(s,a,r)=>{const b=a.filter(m=>m[0]==='b'||m[0]==='h');return b.length&&r(6)?b[r(b.length)]:a[r(a.length)]},
  check:s=>{for(let c=0;c<6;c++){const n=s.bank[c]+s.pl.reduce((a,q)=>a+q.t[c],0);if(n!==(c<5?BANK[s.n]:5)||s.bank[c]<0||s.pl.some(q=>q.t[c]<0))throw Error('보석 수')}},
  setup:n=>`보석 ${BANK[n]}개씩, 귀빈 ${n+1}명`,score:(s,i)=>s.pl[i].p,
  note:(s,v)=>{const L=s.log;let t='';if(L&&!s.dis){t=v.nm(L.by)+': '+(L.k==='t'?`${L.x.map(c=>GN[c]).join(', ')} 가져감`:L.k==='r'?`${GN[CARDS[L.x].c]} 카드 예약`:L.k==='p'?'넘김':`${GN[CARDS[L.x].c]} 카드 구입`)+(L.g?', 귀빈 방문 +3점':'')+'. '}return t+(s.fin?'이번 바퀴가 마지막이에요!':`${GOAL}점을 먼저 채우면 이겨요.`)},
  end:s=>`${Math.max(...s.pl.map(q=>q.p))}점, 카드 ${Math.min(...s.win.map(i=>s.pl[i].k))}장으로 이겼어요.`,
  rules:[['한 차례','서로 다른 보석 3개 가져오기, 같은 보석 2개 가져오기(4개 이상 남아 있을 때만), 카드 예약, 카드 사기 중 하나를 합니다.'],['카드의 할인','산 카드는 오른쪽 위에 그려진 보석을 영원히 하나씩 깎아 줍니다. 할인만으로 공짜로 살 수도 있어요.'],['예약과 황금','펼쳐진 카드를 3장까지 예약할 수 있고, 예약할 때 황금을 하나 받습니다. 황금은 어떤 보석으로든 쓰이고 모자란 만큼 저절로 쓰여요.'],['보석 제한',`차례가 끝날 때 보석은 황금까지 합쳐 ${CAP}개까지입니다. 넘으면 골라서 돌려놓아요.`],['귀빈','맨 위 귀빈이 원하는 세 가지 카드를 3장씩 모으면 차례 끝에 저절로 찾아와 3점을 줍니다. 한 차례에 한 명만 와요.'],['승리',`누군가 ${GOAL}점 이상이 되면 그 바퀴까지 하고 끝납니다. 점수가 가장 높은 사람이 이기고, 같으면 카드가 적은 사람이 이겨요.`]],
  tut:[['보석을 가져와요',D=>D.s(st({},{row:[[2,9,16],[],[]].map((r,t)=>t?[]:[2,9,16,38])}),{ui:{g:'0,1,2'}}).replace(/<div class="box pp.*$/s,''),'차례마다 서로 다른 보석 3개, 또는 같은 보석 2개를 가져올 수 있어요. 보석을 누르고 ‘보석 가져오기’를 누르세요.'],
    ['카드를 사면 할인이 생겨요',D=>D.s(st({t:[2,2,2,2,2,0]},{row:[[2,9,16,38],[],[]]}),{ui:{c:'0.0'}}).replace(/<div class="bk4.*$/s,''),'카드 아래쪽이 값, 왼쪽 위가 점수예요. 산 카드는 오른쪽 위 보석을 앞으로 하나씩 깎아 줍니다. 초록 테두리는 지금 살 수 있는 카드예요.'],
    ['15점을 먼저 채워요',D=>D.s(st({t:[1,0,2,0,1,1],c:[3,1,3,0,2],p:9,k:9,r:[72]},{row:[[],[],[70,75,80,87]]}),{my:false}).replace(/<div class="bk4">.*?<\/div>/s,''),'위 칸 숫자는 모은 카드, 아래는 가진 보석이에요. 귀빈이 원하는 카드를 모으면 3점을 덤으로 받습니다. 사람이 많으면 보석과 귀빈이 저절로 늘어나요.']]});
})();
