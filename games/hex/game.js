// 헥스: 11×11. 빨강은 위아래, 파랑은 양옆을 잇는다. 두 번째 사람은 첫 수를 빼앗을 수 있음
(()=>{
const N=11,Z=N*N,A='ABCDEFGHIJK',SWAP='~~',W=42,H=36.4,OX=44,OY=40;
const enc=i=>A[i/N|0]+A[i%N],NB=Array.from({length:Z},(_,i)=>[[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0]].flatMap(([r,c])=>{const y=(i/N|0)+r,x=i%N+c;return y<0||x<0||y>=N||x>=N?[]:[y*N+x]}));
const start=()=>({b:Array(Z).fill(0),turn:0,n:0,win:null,last:-1,line:null,swap:false});
function link(b,t){const pre=Array(Z).fill(-2),q=[];for(let k=0;k<N;k++){const i=t?k*N:k;if(b[i]===t+1){pre[i]=-1;q.push(i)}}
  for(const i of q){if((t?i%N:i/N|0)===N-1){const l=[];for(let x=i;x>=0;x=pre[x])l.push(x);return l}for(const j of NB[i])if(pre[j]===-2&&b[j]===t+1){pre[j]=i;q.push(j)}}return null}
function play(s,mv){if(s.win!==null)return null;const x={b:[...s.b],turn:1-s.turn,n:s.n+1,win:null,last:-1,line:null,swap:false};
  if(mv===SWAP){if(s.n!==1)return null;x.b[s.last]=0;const j=s.last%N*N+(s.last/N|0);x.b[j]=2;x.last=j;x.swap=true;return x}
  const r=A.indexOf(mv[0]),c=A.indexOf(mv[1]),i=r*N+c;if(r<0||c<0||s.b[i])return null;x.b[i]=s.turn+1;x.last=i;x.line=link(x.b,s.turn);if(x.line)x.win=s.turn;return x}
const moves=s=>s.win!==null?[]:[...s.b.flatMap((p,i)=>p?[]:[{mv:enc(i),to:i}]),...(s.n===1?[{mv:SWAP,to:s.last}]:[])];
const X=i=>OX+(i%N+(i/N|0)/2)*W,Y=i=>OY+(i/N|0)*H,VW=2*OX+(N-1)*1.5*W,VH=2*OY+(N-1)*H,C=['#e2402f','#2f74d6'];
const hx=(x,y,r)=>`M${x} ${y-r}l${r*.866} ${r/2}v${r}l${-r*.866} ${r/2}l${-r*.866} ${-r/2}v${-r}z`;
const cor=[[X(0),Y(0)],[X(N-1),Y(0)],[X(Z-1),Y(Z-1)],[X(Z-N),Y(Z-N)]];
const mid=[(cor[0][0]+cor[2][0])/2,(cor[0][1]+cor[2][1])/2],Q=[[OX-42,6],[X(N-1)+32,6],[VW-2,VH-6],[X(Z-N)-32,VH-6]];
const BASE=`<rect width="${VW}" height="${VH}" fill="#234e63"/>`+[[0,1,0],[1,2,1],[2,3,0],[3,0,1]].map(([a,b,t])=>`<path d="M${mid}L${Q[a]}L${Q[b]}Z" fill="${C[t]}"/>`).join('')+Array.from({length:Z},(_,i)=>`<path d="${hx(X(i),Y(i),W/1.732)}" fill="#f3e8cf" stroke="#8c7a55" stroke-width="2"/>`).join('');
const disc=(i,p,e='')=>`<g ${e}><circle cx="${X(i)}" cy="${Y(i)+2.5}" r="17" fill="#000" opacity=".3"/><circle cx="${X(i)}" cy="${Y(i)}" r="17" fill="${C[p]}"/>${p?`<rect x="${X(i)-5}" y="${Y(i)-5}" width="10" height="10" fill="#fff" opacity=".75" transform="rotate(45 ${X(i)} ${Y(i)})"/>`:`<circle cx="${X(i)}" cy="${Y(i)}" r="8" fill="none" stroke="#fff" stroke-width="3" opacity=".75"/>`}</g>`;
function paint(s,{lg={},pend=-1}={}){let o=BASE;s.b.forEach((p,i)=>{if(p)o+=disc(i,p-1,`data-p="${i}"`)});
  if(s.last>=0)o+=`<circle cx="${X(s.last)}" cy="${Y(s.last)}" r="20" fill="none" stroke="#ffd23f" stroke-width="4"/>`;
  if(s.line)o+=`<path d="M${s.line.map(i=>[X(i),Y(i)]).join('L')}" fill="none" stroke="#fff" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/>`;
  if(pend>=0){const sw=s.b[pend],i=sw?pend%N*N+(pend/N|0):pend;o+=disc(i,s.turn,'opacity=".8"')+`<path d="${hx(X(i),Y(i),W/1.732+3)}" fill="none" stroke="#ffd23f" stroke-width="6"/>`+(sw&&i!==pend?`<path d="M${X(pend)} ${Y(pend)}L${X(i)} ${Y(i)}" stroke="#ffd23f" stroke-width="5" stroke-dasharray="3 9" stroke-linecap="round"/>`:'')}
  return o}
const pic=(r,b,x={},pend=-1)=>{const s=start(),k=([y,c])=>y*N+c;r.forEach(p=>s.b[k(p)]=1);b.forEach(p=>s.b[k(p)]=2);Object.assign(s,x);if(x.li)s.line=x.li.map(k);if(x.la)s.last=k(x.la);return paint(s,{pend:pend<0?-1:k(pend)})};
const RL=[[0,6],[1,6],[2,5],[3,5],[4,5],[5,4],[6,4],[7,3],[8,3],[9,3],[10,2]];
window.BOARD_GAMES.hex=duel({id:'hex',doc:'hex',name:'헥스',len:2,max:Z+1,sides:['빨강','파랑'],confirm:true,vb:[Math.round(VW),Math.round(VH)],wide:760,
  theme:{bg:'light-dark(#2f7391,#173a4b)',deep:'light-dark(#1f536b,#0c2330)',ink:'#1a475c'},start,play,moves,paint,link,
  hits:()=>Array.from({length:Z},(_,i)=>({i,x:X(i)-W/2,y:Y(i)-H/2,w:W,h:H})),
  chip:t=>`<path d="${hx(40,40,37)}" fill="${C[t]}" stroke="#fff" stroke-width="4"/><path d="${t?'M16 40H64':'M40 14V66'}" stroke="#fff" stroke-width="8" stroke-linecap="round"/>`,
  score:()=>'',todo:s=>s.n===1?'빈칸에 두거나, 빨강 돌을 눌러 그 수를 내 것으로 바꿀 수 있어요.':`${s.turn?'왼쪽과 오른쪽을':'위와 아래를'} 이으세요. 고른 뒤 아래 버튼으로 확정해요.`,note:s=>s.swap?'파랑이 첫 수를 빼앗았어요. 돌이 맞은편 같은 자리로 옮겨졌습니다.':'',
  result:s=>s.win?'파랑이 왼쪽과 오른쪽을 이었어요.':'빨강이 위와 아래를 이었어요.',label:(s,i)=>`${(i/N|0)+1}행 ${i%N+1}열, ${['빈칸','빨강 돌','파랑 돌'][s.b[i]]}`,
  anim(el,a,s){el.querySelector(`[data-p="${s.last}"]`)?.animate([{opacity:0},{opacity:1}],{duration:200})},
  rules:[['진행','빨강이 먼저, 빈칸에 돌을 하나씩 놓습니다. 놓은 돌은 움직이거나 잡히지 않아요.'],['승리','빨강은 위쪽과 아래쪽 빨간 변을, 파랑은 왼쪽과 오른쪽 파란 변을 내 돌로 먼저 이으면 이깁니다. 한쪽이 이으면 다른 쪽은 이을 수 없어서 무승부가 없어요.'],['첫 수 빼앗기','먼저 두는 쪽이 유리하므로, 파랑은 자기 첫 차례에 빨강이 둔 돌을 눌러 그 수를 빼앗을 수 있습니다. 돌은 파랑 쪽에서 본 같은 자리로 옮겨져요.']],
  tut:[['내 색 변끼리 이어요',pic(RL,[[5,5],[5,6],[4,6],[6,3],[7,2],[3,6],[2,6],[8,2],[6,5],[4,7]],{li:RL}),'빨강은 위와 아래, 파랑은 왼쪽과 오른쪽 변을 먼저 이으면 이겨요. 줄이 구불구불해도 붙어 있기만 하면 됩니다.'],
    ['두 갈래 길',pic([[4,5],[5,5],[7,4]],[[6,2],[3,6]],{la:[7,4]})+[70,71].map(i=>`<circle cx="${X(i)}" cy="${Y(i)}" r="9" fill="#ffd23f" stroke="#4e3510" stroke-width="3"/>`).join(''),'돌은 여섯 방향으로 이어져요. 그림처럼 한 칸 건너 두면 사이에 이을 자리가 두 곳(노란 점)이라, 상대가 하나를 막아도 다른 쪽으로 이을 수 있어요.'],
    ['첫 수 빼앗기',pic([[3,6]],[],{turn:1,n:1,last:3*N+6},[3,6]),'파랑은 첫 차례에 빨강 돌을 눌러 그 수를 자기 것으로 만들 수 있어요. 그래서 빨강은 처음부터 너무 좋은 자리에 두면 안 됩니다.']]});
})();
