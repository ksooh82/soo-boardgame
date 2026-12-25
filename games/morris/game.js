// 세 줄 잇기(나인 멘스 모리스): 말 9개씩, 셋을 이으면 상대 말 하나 떼기
(()=>{
const QUIET=100,REP=3,MAX=400,A='ABCDEFGHIJKLMNOPQRSTUVWX';
// 점 번호: 바깥 0~7, 가운데 8~15, 안쪽 16~23. 각 네모는 왼쪽 위부터 시계 방향, 홀수가 변의 가운데
const NB=Array.from({length:24},(_,i)=>{const k=i>>3,q=i&7,o=[k*8+(q+1)%8,k*8+(q+7)%8];if(q%2){if(k>0)o.push(i-8);if(k<2)o.push(i+8)}return o});
const LINE=[...[0,1,2].flatMap(k=>[0,2,4,6].map(q=>[k*8+q,k*8+q+1,k*8+(q+2)%8])),...[1,3,5,7].map(q=>[q,q+8,q+16])];
const start=()=>({b:Array(24).fill(0),hand:[9,9],turn:0,n:0,win:null,chain:-1,last:null,cut:-1,quiet:0,seen:{}});
const mill=(b,i)=>LINE.find(l=>l.includes(i)&&l.every(x=>b[x]===b[i])),cnt=(b,t)=>b.filter(p=>p===t+1).length;
const step=(s,i)=>s.b[i]!==s.turn+1?[]:cnt(s.b,s.turn)===3?s.b.flatMap((p,j)=>p?[]:[j]):NB[i].filter(j=>!s.b[j]);
function moves(s){if(s.win!==null)return[];const o=2-s.turn;
  if(s.chain>=0){const all=s.b.flatMap((p,i)=>p===o?[i]:[]),f=all.filter(i=>!mill(s.b,i));return(f.length?f:all).map(i=>({mv:'*'+A[i],to:i,take:true}))}
  if(s.hand[s.turn])return s.b.flatMap((p,i)=>p?[]:[{mv:'-'+A[i],to:i}]);
  return s.b.flatMap((_,i)=>step(s,i).map(j=>({mv:A[i]+A[j],from:i,to:j})))}
function play(s,mv){const m=moves(s).find(x=>x.mv===mv);if(!m)return null;const x={...s,b:[...s.b],hand:[...s.hand],chain:-1,n:s.n+1,cut:-1},t=s.turn;
  if(mv[0]==='*'){x.b[m.to]=0;x.cut=m.to;x.quiet=0;x.seen={}}
  else{x.b[m.to]=t+1;if(mv[0]==='-')x.hand[t]--;else{x.b[m.from]=0;x.quiet++}x.last={from:m.from??-1,to:m.to};if(mill(x.b,m.to)&&cnt(x.b,1-t)){x.chain=m.to;return x}}
  x.turn=1-t;const o=1-t;if(!x.hand[o]&&(cnt(x.b,o)<3||!moves(x).length)){x.win=t;x.why=cnt(x.b,o)<3?'상대 말이 두 개만 남았어요.':'상대가 움직일 수 없어요.';return x}
  if(!x.hand[0]&&!x.hand[1]){const k=x.b.join('')+x.turn;x.seen={...x.seen,[k]:(x.seen[k]||0)+1};if(x.seen[k]>=REP||x.quiet>=QUIET||x.n>=MAX){x.win='D';x.why='승부가 나지 않아 비겼어요.'}}
  return x}
const P=i=>{const k=i>>3,q=i&7,d=[260,170,80][k],u=[[-1,-1],[0,-1],[1,-1],[1,0],[1,1],[0,1],[-1,1],[-1,0]][q];return[320+u[0]*d,300+u[1]*d]},C=[['#d9442f','#8f2214','#ff9582'],['#f7f0df','#a2957a','#cfc2a4']];
const BASE=`<rect width="640" height="680" fill="#d8b46a"/><path d="${[260,170,80].map(d=>`M${320-d} ${300-d}h${2*d}v${2*d}h${-2*d}z`).join('')}M320 40V220M320 380V560M60 300H240M400 300H580" fill="none" stroke="#4e3510" stroke-width="7" stroke-linejoin="round"/>${Array.from({length:24},(_,i)=>`<circle cx="${P(i)[0]}" cy="${P(i)[1]}" r="11" fill="#4e3510"/>`).join('')}`;
const man=(x,y,t,r=34)=>`<circle cx="${x}" cy="${y+r*.2}" r="${r}" fill="${C[t][1]}"/><circle cx="${x}" cy="${y}" r="${r}" fill="${C[t][0]}"/><circle cx="${x}" cy="${y}" r="${r*.66}" fill="none" stroke="${C[t][2]}" stroke-width="${r*.13}"/>`;
function paint(s,{lg={},sel=-1}={}){let o=BASE;
  if(s.chain>=0||s.show){const l=mill(s.b,s.chain>=0?s.chain:s.show);o+=`<path d="M${P(l[0])}L${P(l[2])}" stroke="#ffef7a" stroke-width="26" stroke-linecap="round"/>`}
  if(s.last){const[x,y]=P(s.last.to);if(s.last.from>=0){const[u,v]=P(s.last.from);o+=`<circle cx="${u}" cy="${v}" r="22" fill="none" stroke="#1f5fd0" stroke-width="6"/>`}o+=`<circle cx="${x}" cy="${y}" r="42" fill="#1f5fd0" opacity=".5"/>`}
  if(s.cut>=0){const[x,y]=P(s.cut);o+=`<path d="M${x-17} ${y-17}l34 34m0-34l-34 34" stroke="#c4170c" stroke-width="9" stroke-linecap="round"/>`}
  s.b.forEach((p,i)=>{const[x,y]=P(i),z=lg[i];if(i===sel&&s.chain<0)o+=`<circle cx="${x}" cy="${y}" r="44" fill="#ffef4a" stroke="#4e3510" stroke-width="3"/>`;
    if(p)o+=`<g data-p="${i}">${man(x,y,p-1)}</g>`;if(!z)return;if(z.kind==='own'){if(i!==sel)o+=`<circle cx="${x}" cy="${y+3}" r="41" fill="none" stroke="#ffef4a" stroke-width="6"/>`}else o+=p?`<circle cx="${x}" cy="${y+3}" r="41" fill="none" stroke="#1d1208" stroke-width="8"/><path d="M${x-14} ${y-14}l28 28m0-28l-28 28" stroke="#1d1208" stroke-width="8" stroke-linecap="round"/>`:`<circle cx="${x}" cy="${y}" r="13" fill="${C[s.turn][0]}" stroke="${s.turn?'#4e3510':'#fff6e6'}" stroke-width="5"/>`});
  s.hand.forEach((n,t)=>{for(let k=0;k<n;k++)o+=man(t?610-k*30:30+k*30,632,t,19)});return o}
const pic=(a,b,x={},o={})=>{const s=start();a.forEach(i=>s.b[i]=1);b.forEach(i=>s.b[i]=2);s.hand=[0,0];Object.assign(s,x);return paint(s,o)},go=l=>Object.fromEntries(l.map(i=>[i,{kind:'go'}]));
window.BOARD_GAMES.morris=duel({id:'morris',doc:'morris',name:'세 줄 잇기',len:2,max:MAX+2,sides:['빨강','하양'],vb:[640,680],
  theme:{bg:'light-dark(#77602a,#382c10)',deep:'light-dark(#554316,#211904)',ink:'#4b3a10'},start,play,moves,paint,mill,LINE,NB,
  hits:()=>Array.from({length:24},(_,i)=>{const[x,y]=P(i);return{i,x:x-45,y:y-45,w:90,h:90}}),chip:t=>man(40,37,t,32),
  score:(s,t)=>cnt(s.b,t)+s.hand[t],todo:(s,sel)=>s.chain>=0?'세 개를 이었어요! ×가 있는 상대 말 하나를 떼어 내세요.':s.hand[s.turn]?`빈 점에 말을 놓으세요. 남은 말 ${s.hand[s.turn]}개.`:sel>=0?'표시된 점으로 옮기세요.':cnt(s.b,s.turn)===3?'말이 셋뿐이라 아무 빈 점으로나 날아갈 수 있어요.':'움직일 말을 고르세요.',
  note:()=>'',result:s=>s.why,label:(s,i)=>`${['바깥','가운데','안쪽'][i>>3]} 네모 ${(i&7)+1}번 점, ${['빈 점','빨강 말','하양 말'][s.b[i]]}`,
  anim(el,a,s){if(s.cut>=0||!s.last)return;const e=el.querySelector(`[data-p="${s.last.to}"]`),f=s.last.from;if(f<0)e?.animate([{opacity:0},{opacity:1}],{duration:180});else{const[x,y]=P(f),[u,v]=P(s.last.to);e?.animate([{transform:`translate(${x-u}px,${y-v}px)`},{transform:'none'}],{duration:230,easing:'ease-out'})}},
  rules:[['놓기','빨강부터 번갈아 말 9개씩을 빈 점에 놓습니다.'],['옮기기','다 놓은 뒤에는 선을 따라 바로 옆 빈 점으로 한 칸씩 옮깁니다. 말이 3개만 남으면 아무 빈 점으로나 날아갈 수 있어요.'],['세 개 잇기','한 선 위에 내 말 셋을 나란히 이을 때마다 상대 말 하나를 떼어 냅니다. 이미 셋으로 이어진 말은 뗄 수 없지만, 그런 말뿐이면 뗄 수 있어요. 한 번에 두 줄을 이어도 하나만 뗍니다.'],['승패','상대 말을 2개로 줄이거나 움직일 수 없게 하면 이깁니다. 같은 모양이 세 번 나오거나, 떼어 내는 일 없이 각자 50번씩 옮기면 무승부예요.']],
  tut:[['먼저 말을 놓아요',pic([0,11,17],[2,9],{hand:[6,7]}),'말 9개씩을 번갈아 빈 점에 놓습니다. 아래에 남은 말이 보여요. 내 말 셋을 한 선에 나란히 잇는 것이 목표예요.'],
    ['셋을 이으면 하나 떼기',pic([0,1,2,12,17],[9,11,15,22,5],{chain:1,turn:0},{lg:{9:{kind:'take'},11:{kind:'take'},15:{kind:'take'},22:{kind:'take'},5:{kind:'take'}}}),'한 선에 셋을 이으면 상대 말 하나를 골라 떼어 냅니다. 이미 셋으로 이어진 상대 말은 보호돼요.'],
    ['다 놓으면 옮기기',pic([0,9,12,17,6],[2,11,21,4,14],{},{sel:9,lg:go([1,8,10])}),'9개를 모두 놓은 뒤에는 선을 따라 한 칸씩 옮겨요. 이었던 셋을 풀었다가 다시 이으면 또 뗄 수 있어요.'],
    ['둘만 남기면 승리',pic([0,1,2,10,18],[13,20],{show:1}),'상대 말이 두 개만 남거나 움직일 곳이 없으면 이겨요. 셋이 남은 사람은 아무 점으로나 날아갈 수 있으니 끝까지 방심하지 마세요!']]});
})();
