// 도미노: 더블 식스 28개. 양 끝의 눈과 같은 타일을 이어 먼저 다 내기. 2~4명
(()=>{
const H={2:7,3:6,4:5},P=[];for(let a=0;a<7;a++)for(let b=a;b<7;b++)P.push([a,b]);
const sum=h=>h.reduce((n,i)=>n+P[i][0]+P[i][1],0);
function start(n,r){const d=PT.shuffle(PT.range(28),r),hands=PT.range(n).map(()=>d.splice(0,H[n]));let t=0,b=-1;hands.forEach((h,p)=>h.forEach(i=>{if(P[i][0]===P[i][1]&&P[i][0]>b){b=P[i][0];t=p}}));
  return{hands,pool:d,ch:[],turn:t,first:t,dbl:b,pass:0,act:'',by:-1}}
const ends=s=>s.ch.length?[s.ch[0][0],s.ch.at(-1)[1]]:null; // ch: [왼쪽 눈, 오른쪽 눈, 번호]
function fit(s,p){const e=ends(s),o=[];for(const i of s.hands[p]){const[a,b]=P[i];if(!e){o.push(i+'.R');continue}if(a===e[0]||b===e[0])o.push(i+'.L');if(a===e[1]||b===e[1])o.push(i+'.R')}return o}
const moves=s=>{const f=fit(s,s.turn);return f.length?f:[s.pool.length?'d':'p']};
function play(s,m){const t=s.turn;s.by=t;
  if(m==='d'){s.hands[t].push(s.pool.shift());s.act='d';s.pass=0;return}
  if(m==='p'){s.act='p';if(++s.pass>=s.n){const p=s.hands.map(sum),b=Math.min(...p);s.win=p.flatMap((x,i)=>x===b?[i]:[]);return}PT.next(s);return}
  const[i,e]=m.split('.'),[a,b]=P[+i],q=ends(s);s.hands[t]=s.hands[t].filter(x=>x!==+i);s.act='t';s.pass=0;s.last=+i;
  if(!q)s.ch.push([a,b,+i]);else if(e==='L')s.ch.unshift(b===q[0]?[a,b,+i]:[b,a,+i]);else s.ch.push(a===q[1]?[a,b,+i]:[b,a,+i]);
  if(!s.hands[t].length){s.win=[t];return}PT.next(s)}
const PP=[[],[4],[2,6],[2,4,6],[0,2,6,8],[0,2,4,6,8],[0,2,3,5,6,8]],PCOL=['','#1d6fd0','#1f8a4c','#d3262e','#7a3fb0','#c96a00','#26262e'];
const half=(n,x,y,v)=>PP[n].map(k=>{const c=k%3,r=k/3|0,[a,b]=v?[c,r]:[r,2-c];return`<circle cx="${x+13+a*12}" cy="${y+13+b*12}" r="5" fill="${PCOL[n]}"/>`}).join('');
// 세로(v) 또는 가로 타일 그림. 아래 숫자 없이 눈으로 표시
const dom=(a,b,v,k='')=>`<svg class="dm ${v?'v':'w'} ${k}" viewBox="0 0 ${v?'50 100':'100 50'}"><rect x="1.5" y="1.5" width="${v?47:97}" height="${v?97:47}" rx="8" fill="#fffaf0" stroke="#40312a" stroke-width="3"/><path d="${v?'M8 50H42':'M50 8V42'}" stroke="#40312a" stroke-width="2.5"/>${half(a,0,0,v)}${v?half(b,0,50,v):half(b,50,0,v)}</svg>`;
function view(s,v){const e=ends(s),n=s.ch.length;
  const sel=v.my&&v.ui.sel[0]!==undefined&&s.hands[v.me].includes(+v.ui.sel[0])?+v.ui.sel[0]:-1;
  let o=`<div class="ch">${n?`<span class="ar" aria-hidden="true">왼쪽 끝 ${e[0]}</span>`+s.ch.map(([a,b,i])=>dom(a,b,a===b,i===s.last?'lst':'')).join('')+`<span class="ar" aria-hidden="true">오른쪽 끝 ${e[1]}</span>`:'<p>첫 타일을 기다리고 있어요.</p>'}</div>`;
  if(v.over)return o+s.hands.map((h,i)=>h.length?`<div class="box"><p>${PT.who(v,i)} 남은 눈 ${sum(h)}</p>${PT.row(h.map(k=>dom(...P[k],false)).join(''))}</div>`:'').join('');
  const oth=PT.range(s.n).filter(i=>i!==v.me);
  o+=PT.row(oth.map(i=>`<span class="ot">${PT.who(v,i)} ${'<i class="bk2"></i>'.repeat(s.hands[i].length)}</span>`).join('')+`<span class="pl3">더미 ${s.pool.length}개</span>`,'os');
  if(v.me<0)return o;
  if(v.my){if(v.can('d'))o+=PT.btn(`낼 타일이 없어요. 더미에서 뽑기 (${s.pool.length}개 남음)`,'data-mv="d"','go');else if(v.can('p'))o+=PT.btn('낼 타일도 더미도 없어 넘기기','data-mv="p"','go');
    else if(sel>=0)o+=n?PT.row(`<button class="b go" data-mv="${sel}.L">← 왼쪽 ${e[0]}에</button><button class="b go" data-mv="${sel}.R">오른쪽 ${e[1]}에 →</button>`):PT.btn('첫 타일로 내기',`data-mv="${sel}.R"`,'go')}
  const f=v.my?fit(s,v.me).map(m=>+m.split('.')[0]):[];
  return o+`<div class="rw box hand2">${[...s.hands[v.me]].map(i=>`<button class="dt ${i===sel?'on':''} ${f.includes(i)?'can':v.my?'no':''}" ${f.includes(i)?`data-pick="${i}"`:'disabled'} aria-label="${P[i][0]}과 ${P[i][1]} 타일">${dom(...P[i],true)}</button>`).join('')}</div>`}
const id=(a,b)=>P.findIndex(p=>p[0]===Math.min(a,b)&&p[1]===Math.max(a,b));
const st=(ch,h,x={})=>({hands:[h,[0,1,2,3,4]],pool:PT.range(9),ch:ch.map(([a,b])=>[a,b,id(a,b)]),turn:0,first:0,dbl:6,pass:0,act:'',by:-1,n:2,...x});
window.BOARD_GAMES.domino=party({id:'domino',doc:'domino',name:'도미노',min:2,max:4,hidden:true,single:true,theme:{bg:'light-dark(#8a2f3f,#47161f)',deep:'light-dark(#641e2b,#2d0c13)',ink:'#641e2b'},
  css:`.play .dm{display:block;filter:drop-shadow(0 2px 0 #0006)}.play .dm.w{width:60px;height:30px}.play .dm.v{width:30px;height:60px}.play .dm.lst{outline:3px solid #ffd23f;border-radius:6px}.play .ch{width:100%;min-height:96px;display:flex;flex-wrap:wrap;gap:6px 2px;align-items:center;justify-content:center;background:#2c6b4a;border-radius:12px;padding:12px 6px}
.play .ar{font-size:13px;font-weight:600;background:#fff6e6;color:#1c4a32;border-radius:12px;padding:2px 9px;margin:0 4px}.play .ot{display:inline-flex;align-items:center;gap:3px;font-size:14px}.play .bk2{width:9px;height:18px;border-radius:2px;background:#fff6e6}.play .os{gap:6px 16px}.play .pl3{font-size:14px}
.play .hand2{gap:8px}.play .rw .b.go{padding:8px 12px}.play .dt{padding:3px;min-width:48px;background:none;border-radius:10px}.play .dt .dm.v{width:44px;height:88px}.play .dt.can{box-shadow:0 0 0 2px #ffd23f}.play .dt.no{opacity:.5}.play .dt.on{background:#ffd23f;transform:translateY(-7px)}`,
  start,moves,play,view,check:s=>{const a=[...s.pool,...s.hands.flat(),...s.ch.map(c=>c[2])];if(new Set(a).size!==28)throw Error('타일 수');s.ch.forEach((c,i)=>{if(i&&s.ch[i-1][1]!==c[0])throw Error('이음')})},
  setup:n=>`${H[n]}개씩 받고 더미 ${28-H[n]*n}개`,score:(s,i)=>s.hands[i].length,
  note:(s,v)=>!s.ch.length?(s.dbl>=0?`가장 큰 더블(${s.dbl}·${s.dbl})을 가진 ${v.nm(s.first)}: 먼저 시작해요.`:'아무 타일이나 먼저 내세요.'):(s.act==='d'?`${v.nm(s.by)}: 더미에서 뽑았어요.`:s.act==='p'?`${v.nm(s.by)}: 넘겼어요.`:v.my?'테두리가 있는 타일을 낼 수 있어요.':'숫자는 남은 타일 수예요.'),
  end:(s,v)=>s.hands.some(h=>!h.length)?'타일을 모두 냈어요.':'아무도 낼 수 없어서, 남은 눈의 합이 가장 작은 사람이 이겼어요.',
  rules:[['진행','가장 큰 더블(양쪽 눈이 같은 타일)을 가진 사람이 먼저 아무 타일이나 냅니다. 그다음부터 줄의 왼쪽 끝이나 오른쪽 끝과 눈이 같은 타일을 이어 붙여요.'],['낼 수 없을 때','더미에서 낼 수 있는 타일이 나올 때까지 하나씩 뽑습니다. 더미도 비었으면 넘깁니다. 낼 수 있으면 꼭 내야 해요.'],['승리','손의 타일을 먼저 다 내면 이깁니다. 모두 낼 수 없게 막히면 남은 눈의 합이 가장 작은 사람이 이기고, 같으면 함께 이깁니다.']],
  tut:[['같은 눈끼리 이어요',D=>D.s(st([[6,6],[6,3],[3,1]],[id(1,4),id(6,2),id(0,5)])),'줄의 양 끝에 있는 눈과 같은 눈을 가진 타일을 이어 붙여요. 그림에서는 6이나 1이 있는 타일을 낼 수 있어요.'],
    ['고르고, 붙일 끝을 정해요',D=>D.s(st([[2,6],[6,6],[6,3],[3,1]],[id(1,2),id(1,4),id(0,5)]),{sel:[id(1,2)+'']}),'테두리가 있는 타일을 누르고 왼쪽 끝과 오른쪽 끝 중 붙일 곳을 골라요. 타일은 눈이 맞게 저절로 돌아갑니다.'],
    ['없으면 뽑아요',D=>D.s(st([[6,6],[6,3],[3,1]],[id(0,5),id(4,4),id(2,5)])),'낼 타일이 없으면 더미에서 뽑아요. 손의 타일을 먼저 다 내면 승리! 2명은 7개, 3명은 6개, 4명은 5개로 시작합니다.']]});
})();
