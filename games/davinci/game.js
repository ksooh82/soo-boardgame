// 숫자 암호: 검정·하양 0~11 타일을 작은 수부터 세워 두고 서로의 숫자를 맞히기. 2~4명
(()=>{
const H={2:4,3:4,4:3}; // 처음 타일 수
// 타일 번호 = 숫자*2+색(0 검정, 1 하양). 번호 순서가 곧 세우는 순서(같은 숫자는 검정이 왼쪽)
const val=t=>t>>1,wh=t=>t&1,alive=(s,p)=>s.hands[p].some(x=>!x.up);
const put=(s,p,t,up)=>{const h=s.hands[p],i=h.findIndex(x=>x.t>t);h.splice(i<0?h.length:i,0,{t,up});return i<0?h.length-1:i};
function start(n,r){const d=PT.shuffle(PT.range(24),r),hands=PT.range(n).map(()=>d.splice(0,H[n]).sort((a,b)=>a-b).map(t=>({t,up:false})));return{hands,dr:d.shift(),deck:d,turn:0,hit:false,lose:false,last:null}}
function moves(s){if(s.lose)return s.hands[s.turn].flatMap((x,i)=>x.up?[]:['x'+i]);const o=s.hit?['k']:[];
  s.hands.forEach((h,p)=>{if(p!==s.turn)h.forEach((x,i)=>{if(!x.up)for(let k=0;k<12;k++)o.push(`g${p}.${i}.${k}`)})});return o}
function next(s){const a=PT.range(s.n).filter(p=>alive(s,p));if(a.length<2){s.win=a.length?a:[s.turn];return}PT.next(s,p=>alive(s,p));s.dr=s.deck.length?s.deck.shift():null;s.hit=false;s.lose=false}
function play(s,m){const t=s.turn;
  if(m==='k'){if(s.dr!==null){put(s,t,s.dr,false);s.dr=null}s.last={k:'k',by:t};return next(s)}
  if(m[0]==='x'){const x=s.hands[t][+m.slice(1)];x.up=true;s.last={k:'x',by:t,o:t,i:+m.slice(1)};return next(s)}
  const[o,i,k]=m.slice(1).split('.').map(Number),x=s.hands[o][i],ok=val(x.t)===k;s.last={k:'g',by:t,o,i,v:k,ok,w:wh(x.t)};
  if(ok){x.up=true;s.hit=true;if(!s.hands.some((_,p)=>p!==t&&alive(s,p))){if(s.dr!==null){put(s,t,s.dr,false);s.dr=null}s.win=[t]}return}
  if(s.dr!==null){put(s,t,s.dr,true);s.dr=null;return next(s)}
  s.lose=true}
const tl=(t,show,a='',k='',l='')=>`<button class="dv ${wh(t)?'wt':'bl'} ${show?'':'hid'} ${k}" ${a} aria-label="${wh(t)?'하양':'검정'} ${show?val(t):l||'가려진 타일'}"><b>${show?val(t):'?'}</b></button>`;
function view(s,v){const pick=v.my&&!s.lose&&v.ui.sel[0]?v.ui.sel[0].split('.').map(Number):null,P=pick&&s.hands[pick[0]]?.[pick[1]]&&!s.hands[pick[0]][pick[1]].up&&pick[0]!==v.me?pick:null,L=s.last;
  const row=p=>{const own=p===v.me;return`<div class="box pr ${own?'me':''}"><p>${PT.who(v,p)}${alive(s,p)?'':' · 모두 밝혀졌어요'}</p><div class="rw">${s.hands[p].map((x,i)=>{const show=x.up||own||v.over,mk=(L&&L.k!=='k'&&L.o===p&&L.i===i&&!P?'lst ':'')+(P&&P[0]===p&&P[1]===i?'on ':'')+(x.up?'up':'');
      return tl(x.t,show,own?(s.lose&&v.my&&!x.up?`data-mv="x${i}"`:'disabled'):v.my&&!s.lose&&!x.up?`data-pick="${p}.${i}"`:'disabled',mk)}).join('')}${s.turn===p&&s.dr!==null?`<span class="dr">뽑은 타일${tl(s.dr,own||v.over,'disabled','')}</span>`:''}</div></div>`};
  let o=PT.range(s.n).filter(p=>p!==v.me).map(row).join('');
  if(v.my){if(s.lose)o+='<p class="ask">틀렸어요. 내 타일 하나를 골라 공개하세요.</p>';
    else if(P){const w=wh(s.hands[P[0]][P[1]].t),kn=new Set([...s.hands.flatMap((h,p)=>h.filter(x=>x.up||p===v.me).map(x=>x.t)),...(s.dr!==null?[s.dr]:[])]);
      o+=`<div class="box"><p>${v.nm(P[0])}의 ${P[1]+1}번째 <b>${w?'하양':'검정'}</b> 타일은?</p><div class="pad">${PT.range(12).map(k=>`<button class="b ${kn.has(k*2+w)?'kn':''}" data-mv="g${P[0]}.${P[1]}.${k}">${k}</button>`).join('')}</div></div>`}
    else o+=`<p class="ask">${s.hit?'맞혔어요! 더 맞히거나 멈출 수 있어요.':'맞힐 타일을 누르세요.'}</p>`;
    if(s.hit&&!s.lose)o+=PT.btn(s.dr!==null?'그만하고 뽑은 타일 숨겨 넣기':'그만하고 넘기기','data-mv="k"','go')}
  if(v.me>=0)o+=row(v.me);return o+`<p class="dk">더미 ${s.deck.length}개</p>`}
const X=(k,w,up=false)=>({t:k*2+w,up}),st=(a,b,x={})=>({hands:[a,b],dr:15,deck:PT.range(9),turn:0,hit:false,lose:false,last:null,n:2,...x});
const M=[X(1,0),X(4,1),X(6,0),X(9,1)],Y=[X(0,1),X(3,0),X(5,0),X(10,1)];
window.BOARD_GAMES.davinci=party({id:'davinci',doc:'davinci',name:'숫자 암호',min:2,max:4,hidden:true,single:true,theme:{bg:'light-dark(#7a5c1e,#3f2f0e)',deep:'light-dark(#573f0f,#271c06)',ink:'#573f0f'},
  css:`.play .dv{width:44px;height:62px;min-height:62px;padding:0;border-radius:8px;display:grid;place-items:center;box-shadow:0 4px 0 #0006;border:2px solid #0005}.play .dv b{font:700 25px/1 "IBM Plex Sans KR",sans-serif}.play .dv.bl{background:#26262e;color:#fff}.play .dv.wt{background:#fffaf0;color:#26262e}.play .dv.hid b{opacity:.45;font-size:22px}
.play .dv.up{transform:translateY(7px);box-shadow:none;border-color:#ff9d3c}.play .dv.on{outline:4px solid #ffd23f}.play .dv.lst{outline:4px solid #ff7b4a}.play .dv.ok{outline:3px solid #ffd23f}.play .pr p{margin-bottom:8px;font-size:15px}.play .pr .rw{gap:8px 7px;padding-bottom:7px}.play .pr.me{background:#fff3}
.play .dr{display:grid;justify-items:center;font-size:12px;gap:2px;border-left:2px dashed #fff8;padding-left:8px}.play .pad{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:6px;margin-top:8px}.play .pad .b{background:#fff6e6;color:#573f0f;font-weight:700;font-size:19px;padding:0}.play .pad .kn{opacity:.4;text-decoration:line-through}.play .ask{font-weight:600}.play .dk{font-size:14px}`,
  start,moves,play,view,check:s=>{const a=[...s.deck,...s.hands.flat().map(x=>x.t),...(s.dr!==null?[s.dr]:[])];if(new Set(a).size!==24||a.length!==24)throw Error('타일 수');s.hands.forEach(h=>h.forEach((x,i)=>{if(i&&h[i-1].t>=x.t)throw Error('순서')}))},
  setup:n=>`${H[n]}개씩 받고 더미 ${24-H[n]*n}개`,score:(s,i)=>s.hands[i].filter(x=>!x.up).length,
  note:(s,v)=>{const L=s.last;return(!L?'':L.k==='k'?`${v.nm(L.by)}: 멈췄어요. `:L.k==='x'?`${v.nm(L.by)}: 타일 하나를 공개했어요. `:`${v.nm(L.by)} → ${v.nm(L.o)}의 ${L.w?'하양':'검정'} ${L.v}? ${L.ok?'맞았어요!':'틀렸어요.'} `)+'숫자는 숨은 타일 수예요.'},
  end:()=>'마지막까지 암호를 지켰어요.',
  rules:[['준비','검정과 하양 타일에 0부터 11까지 하나씩 있습니다. 받은 타일은 왼쪽부터 작은 수로 저절로 세워지고, 같은 숫자면 검정이 왼쪽이에요. 조커는 없습니다.'],['한 차례','타일 하나를 뽑아 나만 보고, 다른 사람의 가려진 타일 하나를 골라 숫자를 맞힙니다.'],['맞히면','그 타일이 공개됩니다. 이어서 또 맞히거나, 멈추고 뽑은 타일을 숨긴 채 내 줄에 넣어요.'],['틀리면','뽑은 타일을 공개한 채 내 줄에 넣고 차례가 넘어갑니다. 더미가 비어 뽑은 타일이 없으면 내 타일 하나를 골라 공개해요.'],['승리','타일이 모두 공개된 사람은 빠지고, 마지막까지 숨은 타일이 남은 사람이 이깁니다.']],
  tut:[['작은 수부터 세워져 있어요',D=>D.s(st(M,Y,{dr:null})),'타일은 왼쪽부터 작은 수로 서 있고 색은 모두에게 보여요. 내 타일과 놓인 순서를 보고 상대의 물음표 숫자를 추리하세요.'],
    ['타일을 고르고 숫자를 맞혀요',D=>D.s(st(M,Y),{sel:['1.1']}),'차례마다 타일을 하나 뽑은 뒤, 상대 타일을 누르고 숫자를 고르세요. 이미 아는 숫자는 줄이 그어져 있어요.'],
    ['맞히면 계속, 틀리면 공개',D=>D.s(st(M,[Y[0],X(3,0,true),Y[2],Y[3]],{hit:true,last:{k:'g',by:0,o:1,i:1,v:3,ok:true,w:0}})),'맞히면 더 도전하거나 멈출 수 있어요. 틀리면 뽑은 타일이 공개된 채 내 줄에 들어갑니다. 마지막까지 숨은 타일이 남으면 승리!']]});
})();
