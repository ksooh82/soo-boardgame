// 체스: 표준 규칙. 승진은 자동으로 퀸
(()=>{
// 규칙 설정: 50수 규칙(양쪽 합 100), 같은 모양 반복, 최대 수
const HALF=100,REP=3,MAX=500;
const A='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789_-';
const KN=[[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]],RO=[[-1,0],[1,0],[0,-1],[0,1]],BI=[[-1,-1],[-1,1],[1,-1],[1,1]],KQ=[...RO,...BI];
const side=p=>p==='.'?-1:p<'a'?0:1,go=(i,dr,dc)=>{const r=(i>>3)+dr,c=(i&7)+dc;return r<0||c<0||r>7||c>7?-1:r*8+c};
const fen=(f,turn=0,cas='KQkq',ep=-1)=>({b:[...f.replace(/\//g,'').replace(/\d/g,d=>'.'.repeat(+d))],turn,cas,ep,half:0,n:0,win:null,why:'',last:null,chk:false,seen:{}});
const key=s=>s.b.join('')+s.turn+s.cas+s.ep,start=()=>{const s=fen('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR');s.seen[key(s)]=1;return s};
function hit(b,i,by){ // by 편이 i 칸을 노리는가
  const P=by?'p':'P',N=by?'n':'N',B=by?'b':'B',R=by?'r':'R',Q=by?'q':'Q',K=by?'k':'K',d=by?-1:1;
  for(const c of[-1,1]){const j=go(i,d,c);if(j>=0&&b[j]===P)return true}
  for(const[r,c]of KN){const j=go(i,r,c);if(j>=0&&b[j]===N)return true}
  for(const[r,c]of KQ){let j=go(i,r,c);if(j>=0&&b[j]===K)return true;const s=r&&c?B:R;while(j>=0){if(b[j]!=='.'){if(b[j]===s||b[j]===Q)return true;break}j=go(j,r,c)}}
  return false}
function raw(s,i){ // i 말의 이동 후보(왕의 안전은 나중에 검사)
  const b=s.b,p=b[i],t=side(p),k=p.toLowerCase(),o=[],add=(j,x)=>o.push({mv:A[i]+A[j],from:i,to:j,take:b[j]!=='.',...x});
  if(k==='p'){const d=t?1:-1,j=go(i,d,0);if(j>=0&&b[j]==='.'){add(j);const q=go(j,d,0);if((i>>3)===(t?1:6)&&b[q]==='.')add(q,{two:j})}
    for(const c of[-1,1]){const j=go(i,d,c);if(j<0)continue;if(side(b[j])===1-t)add(j);else if(j===s.ep&&b[j]==='.')add(j,{take:true,ep:go(i,0,c)})}}
  else if(k==='n'||k==='k'){for(const[r,c]of k==='n'?KN:KQ){const j=go(i,r,c);if(j>=0&&side(b[j])!==t)add(j)}
    if(k==='k'&&i===(t?4:60)&&!hit(b,i,1-t)){const R=t?'r':'R';
      if(s.cas.includes(t?'k':'K')&&b[i+3]===R&&b[i+1]==='.'&&b[i+2]==='.'&&!hit(b,i+1,1-t))add(i+2,{rook:[i+3,i+1]});
      if(s.cas.includes(t?'q':'Q')&&b[i-4]===R&&b[i-1]==='.'&&b[i-2]==='.'&&b[i-3]==='.'&&!hit(b,i-1,1-t))add(i-2,{rook:[i-4,i-1]})}}
  else for(const[r,c]of k==='r'?RO:k==='b'?BI:KQ){let j=go(i,r,c);while(j>=0){if(side(b[j])===t)break;add(j);if(b[j]!=='.')break;j=go(j,r,c)}}
  return o}
function put(b,m){const x=[...b];x[m.to]=x[m.from];x[m.from]='.';if(m.ep!==undefined)x[m.ep]='.';if(m.rook){x[m.rook[1]]=x[m.rook[0]];x[m.rook[0]]='.'}
  if(x[m.to]==='P'&&m.to<8)x[m.to]='Q';if(x[m.to]==='p'&&m.to>55)x[m.to]='q';return x}
const safe=(b,t)=>!hit(b,b.indexOf(t?'k':'K'),1-t);
const of=(s,i)=>raw(s,i).filter(m=>safe(put(s.b,m),s.turn));
const moves=s=>s.win===null?s.b.flatMap((p,i)=>side(p)===s.turn?of(s,i):[]):[];
const any=s=>s.b.some((p,i)=>side(p)===s.turn&&of(s,i).length);
function bare(b){const l=b.flatMap((p,i)=>'.kK'.includes(p)?[]:[[p.toLowerCase(),((i>>3)+i)%2]]);return!l.length||l.length===1&&'nb'.includes(l[0][0])||l.every(x=>x[0]==='b'&&x[1]===l[0][1])}
function play(s,mv){if(s.win!==null)return null;const i=A.indexOf(mv[0]);if(i<0||side(s.b[i])!==s.turn)return null;const m=raw(s,i).find(x=>x.mv===mv);if(!m)return null;
  const b=put(s.b,m);if(!safe(b,s.turn))return null;let cas=s.cas;for(const[q,c]of[[60,'KQ'],[63,'K'],[56,'Q'],[4,'kq'],[7,'k'],[0,'q']])if(m.from===q||m.to===q)for(const y of c)cas=cas.replace(y,'');
  const x={b,turn:1-s.turn,cas,ep:-1,half:m.take||s.b[i].toLowerCase()==='p'?0:s.half+1,n:s.n+1,win:null,why:'',last:{from:m.from,to:m.to},chk:false,seen:{}};
  if(m.two!==undefined&&[-1,1].some(c=>{const j=go(m.to,0,c);return j>=0&&b[j]===(s.turn?'P':'p')}))x.ep=m.two;
  x.chk=!safe(b,x.turn);const k=key(x);x.seen=x.half?{...s.seen,[k]:(s.seen[k]||0)+1}:{[k]:1};
  const end=(w,y)=>{x.win=w;x.why=y};
  if(!any(x))x.chk?end(s.turn,'체크메이트예요.'):end('D','스테일메이트, 둘 수 있는 수가 없어 비겼어요.');
  else if(bare(b))end('D','남은 말로는 체크메이트를 할 수 없어 비겼어요.');else if(x.half>=HALF)end('D','잡기와 폰 이동 없이 각자 50수가 지나 비겼어요.');else if(x.seen[k]>=REP)end('D','같은 모양이 세 번 나와 비겼어요.');else if(x.n>=MAX)end('D','너무 길어져 비겼어요.');
  return x}

const V=(i,f)=>f?63-i:i,X=(i,f)=>(V(i,f)&7)*80,Y=(i,f)=>(V(i,f)>>3)*80;
const BASE='<rect width="640" height="640" fill="#f0dcbc"/>'+Array.from({length:64},(_,i)=>((i>>3)+i)%2?`<rect x="${(i&7)*80}" y="${(i>>3)*80}" width="80" height="80" fill="#a8744f"/>`:'').join('');
const FOOT='<path d="M17 70v-6q0-5 7-5h32q7 0 7 5v6z"/>';
const SH={p:'<path d="M40 14a10 10 0 0 1 7 17h4v5h-5q1 15 9 23H25q8-8 9-23h-5v-5h4a10 10 0 0 1 7-17z"/>',
  r:'<path d="M21 13h9v7h6v-7h8v7h6v-7h9v16l-7 6 2 24H26l2-24-7-6z"/><path d="M28 35h24" fill="none"/>',
  n:'<path d="M24 59c-1-13 11-17 12-27l-9 7-6 2-5-7 11-16 4-10 7 7c17 1 25 16 21 44z"/><circle class="e" cx="33" cy="24" r="2.6"/><path d="M49 24q8 12 6 28" fill="none"/>',
  b:'<path d="M40 8a5 5 0 0 1 3 9c9 6 14 14 14 22 0 8-5 12-9 14l3 6H29l3-6c-4-2-9-6-9-14 0-8 5-16 14-22a5 5 0 0 1 3-9z"/><path d="M40 27v17M32 35h16" fill="none"/>',
  q:'<path d="M14 24l12 16 2-24 12 20 12-20 2 24 12-16-9 35H23z"/><circle cx="14" cy="21" r="4.5"/><circle cx="28" cy="13" r="4.5"/><circle cx="52" cy="13" r="4.5"/><circle cx="66" cy="21" r="4.5"/><path d="M23 52h34" fill="none"/>',
  k:'<path d="M36.5 4h7v6.5h6.5v7h-6.5V28h-7V17.5H30v-7h6.5z"/><path d="M24 59c-10-10-13-19-8-26s16-5 24 5c8-10 19-12 24-5s2 16-8 26z"/><path d="M40 38v20" fill="none"/>'};
const man=(p,x,y)=>{const w=p<'a';return`<g transform="translate(${x} ${y})" fill="${w?'#fffaf0':'#2b2a33'}" stroke="${w?'#33261d':'#f2e6d0'}" stroke-width="${w?3.2:2.6}" stroke-linejoin="round" stroke-linecap="round">${SH[p.toLowerCase()]}${FOOT}</g>`.replace('class="e"',`fill="${w?'#33261d':'#f2e6d0'}" stroke="none"`)};
function paint(s,{lg={},sel=-1,flip=false}={}){let o=BASE;const sq=(i,c,a)=>`<rect x="${X(i,flip)}" y="${Y(i,flip)}" width="80" height="80" fill="${c}" opacity="${a}"/>`;
  if(s.last)o+=sq(s.last.from,'#ffd84a',.45)+sq(s.last.to,'#ffd84a',.6);if(sel>=0)o+=sq(sel,'#6fcf5b',.75);
  if(s.chk){const k=s.b.indexOf(s.turn?'k':'K');o+=sq(k,'#e0261a',.75)}
  s.b.forEach((p,i)=>{if(p!=='.')o+=`<g data-p="${i}">${man(p,X(i,flip),Y(i,flip))}</g>`});
  for(const i in lg)if(lg[i].kind!=='own'){const x=X(+i,flip)+40,y=Y(+i,flip)+40;o+=lg[i].kind==='take'?`<circle cx="${x}" cy="${y}" r="35" fill="none" stroke="#e0261a" stroke-width="7"/>`:`<circle cx="${x}" cy="${y}" r="13" fill="#2f9e3f" stroke="#fff" stroke-width="4"/>`}
  return o}
const NM={k:'킹',q:'퀸',r:'룩',b:'비숍',n:'나이트',p:'폰'},VAL={q:9,r:5,b:3,n:3,p:1};
const score=(s,t)=>s.b.reduce((n,p)=>n+(side(p)===t?VAL[p.toLowerCase()]||0:0),0);
const pic=(o,to=[],x={})=>{const b=Array(64).fill('.');for(const i in o)b[i]=o[i];const lg={};to.forEach(j=>lg[j]={kind:b[j]==='.'?'go':'take'});return paint({b,last:null,chk:false,...x},{lg,sel:x.sel??-1})};
window.BOARD_GAMES.chess=duel({id:'chess',doc:'chess',name:'체스',len:2,max:MAX,sides:['백','흑'],flip:true,vb:[640,640],
  theme:{bg:'light-dark(#6b5746,#33281f)',deep:'light-dark(#4b3a2d,#1f1711)',ink:'#4b3a2d'},start,fen,play,moves,paint,
  hits:f=>Array.from({length:64},(_,i)=>({i,x:X(i,f),y:Y(i,f),w:80,h:80})),
  chip:t=>`<rect width="80" height="80" rx="12" fill="#c79a72"/>${man(t?'k':'K',0,2)}`,score,
  todo:(s,sel)=>sel>=0?'초록 점으로 옮기거나 빨간 원의 말을 잡으세요.':'움직일 말을 고르세요. 숫자는 남은 말의 점수예요.',note:s=>s.chk?`체크! ${['백','흑'][s.turn]} 킹이 공격받고 있어요.`:'',result:s=>s.why,
  label:(s,i)=>`${'abcdefgh'[i&7]}${8-(i>>3)}, ${s.b[i]==='.'?'빈칸':`${side(s.b[i])?'흑':'백'} ${NM[s.b[i].toLowerCase()]}`}`,
  anim(el,a,s,f){const l=s.last;el.querySelector(`[data-p="${l.to}"]`)?.animate([{transform:`translate(${X(l.from,f)-X(l.to,f)}px,${Y(l.from,f)-Y(l.to,f)}px)`},{transform:'none'}],{duration:230,easing:'ease-out'})},
  rules:[['말의 움직임','룩은 가로세로, 비숍은 대각선, 퀸은 여덟 방향으로 끝까지 갑니다. 킹은 한 칸, 나이트는 두 칸 가고 옆으로 한 칸 뛰어요.'],['폰','앞으로 한 칸(첫 이동은 두 칸도 가능) 가고, 잡을 때만 대각선 앞으로 갑니다. 끝줄에 닿으면 자동으로 퀸이 돼요. 두 칸 나온 상대 폰을 바로 다음 차례에 지나가며 잡는 앙파상도 됩니다.'],['캐슬링','킹과 룩이 한 번도 움직이지 않았고 사이가 비었으면, 킹을 룩 쪽으로 두 칸 옮깁니다. 룩은 저절로 넘어와요. 킹이 체크이거나 공격받는 칸을 지날 때는 안 됩니다.'],['승패','상대 킹이 공격받고 피할 길이 없으면(체크메이트) 이깁니다.'],['무승부','체크가 아닌데 둘 수가 없을 때, 같은 모양이 세 번 나올 때, 잡기와 폰 이동 없이 각자 50수가 지날 때, 남은 말로 이길 수 없을 때 자동으로 비깁니다.']],
  tut:[['킹을 잡는 싸움',paint(start()),'흰 말이 먼저 둡니다. 말마다 움직이는 법이 달라요. 말을 누르면 갈 수 있는 칸이 표시되니 외우지 않아도 괜찮아요. 온라인에서는 내 말이 항상 아래쪽에 보여요.'],
    ['멀리 가는 말, 뛰는 말',pic({27:'N',61:'B',56:'R',12:'p',21:'r'},[10,12,17,21,33,37,42,44],{sel:27}),'나이트는 두 칸 가고 옆으로 한 칸, 다른 말을 뛰어넘을 수 있어요. 룩은 가로세로, 비숍은 대각선, 퀸은 둘 다 끝까지 갑니다.'],
    ['폰의 특별한 규칙',pic({35:'P',26:'p',28:'p',54:'P',9:'P',1:'Q'},[27,26,28,46,38],{sel:35}),'폰은 앞으로 한 칸, 처음에만 두 칸 갈 수 있어요. 잡을 때는 대각선 앞으로 갑니다. 왼쪽 위처럼 끝줄에 닿으면 퀸으로 변해요.'],
    ['체크메이트면 승리',pic({4:'k',11:'p',13:'p',12:'Q',20:'K',3:'r',60:'.'},[],{chk:true,turn:1}),'킹이 공격받는 것을 체크라고 해요. 체크를 막거나 피하지 못하면 체크메이트로 끝납니다. 그림은 퀸이 킹에게 바싹 붙었고, 뒤에서 킹이 지켜 줘서 잡을 수도 없어요.']]});
})();
