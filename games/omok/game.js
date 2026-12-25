// 오목: 15줄 판, 다섯 개 이상 나란히 놓으면 승리, 흑백 모두 쌍삼 금지
(()=>{
// 규칙 설정: DOUBLE_THREE=false 면 쌍삼도 둘 수 있습니다
const N=15,WIN=5,DOUBLE_THREE=true,DIR=[[0,1],[1,0],[1,1],[1,-1]];
const A='ABCDEFGHIJKLMNO',enc=i=>A[i/N|0]+A[i%N];
const at=(b,r,c)=>r<0||c<0||r>=N||c>=N?-1:b[r*N+c];
const run=(b,i,[dr,dc],p)=>{const r=i/N|0,c=i%N;let a=0,z=0;while(at(b,r-dr*(a+1),c-dc*(a+1))===p)a++;while(at(b,r+dr*(z+1),c+dc*(z+1))===p)z++;return[a,z]};
// 열린 삼: 한 수를 더하면 양 끝이 빈 넷이 되는 셋
function openThree(b,i,d,p){const r=i/N|0,c=i%N;
  for(let k=-3;k<=3;k++){if(!k)continue;const y=r+d[0]*k,x=c+d[1]*k;if(at(b,y,x)!==0)continue;
    b[y*N+x]=p;const[a,z]=run(b,i,d,p);b[y*N+x]=0;
    if(a+z+1===4&&-a<=k&&k<=z&&at(b,r-d[0]*(a+1),c-d[1]*(a+1))===0&&at(b,r+d[0]*(z+1),c+d[1]*(z+1))===0)return true}
  return false}
function banned(s,i){if(!DOUBLE_THREE)return false;const p=s.turn+1,b=s.b;if(b[i])return false;
  b[i]=p;let n=0,five=false;for(const d of DIR){const[a,z]=run(b,i,d,p);if(a+z+1>=WIN)five=true;else if(a+z+1<4&&openThree(b,i,d,p))n++}b[i]=0;return!five&&n>1}
const start=()=>({b:Array(N*N).fill(0),turn:0,n:0,win:null,last:-1,line:null});
function play(s,mv){const r=A.indexOf(mv[0]),c=A.indexOf(mv[1]),i=r*N+c;if(s.win!==null||r<0||c<0||s.b[i]||banned(s,i))return null;
  const b=[...s.b],p=s.turn+1;b[i]=p;const x={b,turn:1-s.turn,n:s.n+1,win:null,last:i,line:null};
  for(const d of DIR){const[a,z]=run(b,i,d,p);if(a+z+1>=WIN){x.win=s.turn;x.line=[i-a*(d[0]*N+d[1]),i+z*(d[0]*N+d[1])]}}
  if(x.win===null&&(x.n===N*N||!moves(x).length))x.win='D';return x}
function moves(s){const o=[];if(s.win===null)for(let i=0;i<N*N;i++)if(!s.b[i]&&!banned(s,i))o.push({mv:enc(i),to:i});return o}

const X=i=>20+i%N*40,Y=i=>20+(i/N|0)*40;
const BASE=`<defs><radialGradient id="om-b" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#6b7078"/><stop offset=".5" stop-color="#24272c"/><stop offset="1" stop-color="#0d0e10"/></radialGradient><radialGradient id="om-w" cx=".35" cy=".3" r=".85"><stop offset="0" stop-color="#fff"/><stop offset=".65" stop-color="#f3efe6"/><stop offset="1" stop-color="#c3bbaa"/></radialGradient></defs><rect width="600" height="600" fill="#e0ac5c"/>${[34,96,171,233,310,377,452,540].map((y,k)=>`<path d="M0 ${y}Q150 ${y+(k%2?14:-12)} 300 ${y+4}T600 ${y-6}" stroke="#b9803a" stroke-width="${2+k%3}" opacity=".35" fill="none"/>`).join('')}<path d="${Array.from({length:N},(_,k)=>`M20 ${20+k*40}H580M${20+k*40} 20V580`).join('')}" stroke="#4d3212" stroke-width="1.8"/>${[48,56,112,168,176].map(i=>`<circle cx="${X(i)}" cy="${Y(i)}" r="5" fill="#4d3212"/>`).join('')}`;
const stone=(x,y,p,r=18)=>`<circle cx="${x+2}" cy="${y+3}" r="${r}" fill="#000" opacity=".3"/><circle cx="${x}" cy="${y}" r="${r}" fill="url(#om-${p===1?'b':'w'})"/>`;
function paint(s,{lg={},pend=-1,mine}={}){let o=BASE;
  s.b.forEach((p,i)=>{if(p)o+=`<g data-p="${i}">${stone(X(i),Y(i),p)}</g>`});
  if(s.last>=0)o+=`<circle cx="${X(s.last)}" cy="${Y(s.last)}" r="6" fill="#e8372c"/>`;
  if(s.line)o+=`<path d="M${X(s.line[0])} ${Y(s.line[0])}L${X(s.line[1])} ${Y(s.line[1])}" stroke="#e8372c" stroke-width="7" stroke-linecap="round"/>`;
  if(mine)s.b.forEach((p,i)=>{if(!p&&!lg[i])o+=no(i)});
  if(pend>=0)o+=`<path d="M${X(pend)} 0V600M0 ${Y(pend)}H600" stroke="#e8372c" stroke-width="3" opacity=".55"/><g opacity=".85">${stone(X(pend),Y(pend),s.turn+1)}</g><circle cx="${X(pend)}" cy="${Y(pend)}" r="24" fill="none" stroke="#e8372c" stroke-width="5"/>`;
  return o}
const no=i=>`<path d="M${X(i)-9} ${Y(i)-9}l18 18m0-18l-18 18" stroke="#c4170c" stroke-width="5" stroke-linecap="round"/>`;
const pic=(bl,wh,x='',line)=>{const s=start();for(const[r,c]of bl)s.b[r*N+c]=1;for(const[r,c]of wh)s.b[r*N+c]=2;s.line=line||null;return paint(s)+x};
const G={id:'omok',doc:'omok',name:'오목',len:2,max:N*N,sides:['흑','백'],confirm:true,vb:[600,600],
  theme:{bg:'light-dark(#4a525e,#23272e)',deep:'light-dark(#333a44,#15181c)',ink:'#262b33'},
  start,play,moves,paint,banned,
  hits:()=>Array.from({length:N*N},(_,i)=>({i,x:X(i)-20,y:Y(i)-20,w:40,h:40})),
  chip:s=>`<circle cx="40" cy="40" r="34" fill="${s?'#f6f2ea':'#17191c'}" stroke="${s?'#a59c8a':'#8b929c'}" stroke-width="4"/>`,
  score:()=>'',todo:()=>'자리를 누른 뒤 아래 버튼으로 확정하세요.',note:()=>'',result:s=>s.win==='D'?'더 둘 곳이 없어요.':'다섯 개를 나란히 놓았어요.',
  label:(s,i)=>`${(i/N|0)+1}행 ${i%N+1}열, ${['빈 점','흑돌','백돌'][s.b[i]]}`,
  anim(el,a,s){el.querySelector(`[data-p="${s.last}"]`)?.animate([{opacity:0,transform:'translateY(-14px)'},{opacity:1,transform:'none'}],{duration:180,easing:'ease-in'})},
  rules:[['진행','흑이 먼저, 한 번에 돌 하나씩 선이 만나는 점에 놓습니다. 놓은 돌은 움직이지 않아요.'],['승리','가로, 세로, 대각선 중 한 방향으로 다섯 개 이상 이어 놓으면 이깁니다. 여섯 개 이상도 승리입니다.'],['쌍삼 금지','한 수로 열린 삼을 두 개 이상 동시에 만드는 자리에는 흑과 백 모두 둘 수 없어요. 내 차례에 빨간 ×로 표시됩니다. 그 수로 다섯 개가 완성되면 둘 수 있어요.'],['무승부','더 둘 곳이 없으면 비깁니다.']],
  tut:[
    ['다섯 개를 나란히!',pic([[7,7],[6,8],[8,6],[7,5]],[[6,6],[6,7],[8,8]]),'오목은 두 사람이 흑돌과 백돌을 하나씩 번갈아 놓는 게임이에요. 흑이 먼저 둡니다. 돌은 네모 칸이 아니라 선이 만나는 점에 놓아요.'],
    ['이기는 방법',pic([[9,4],[8,5],[7,6],[6,7],[5,8]],[[8,4],[7,5],[6,6],[9,6]],'',[9*N+4,5*N+8]),'가로, 세로, 대각선 어느 방향이든 내 돌 다섯 개를 먼저 이으면 이겨요. 여섯 개 이상 이어져도 이깁니다.'],
    ['쌍삼은 안 돼요',pic([[7,5],[7,6],[5,7],[6,7]],[[4,4],[9,9],[10,5]],no(7*N+7)),'양 끝이 열린 세 개를 한 번에 두 줄 만드는 자리에는 흑도 백도 둘 수 없어요. 내 차례에 빨간 ×로 알려 줍니다.'],
    ['두 번에 나눠 두기',pic([[7,7],[8,6]],[[6,6]],`<path d="M${X(127)} 0V600M0 ${Y(127)}H600" stroke="#e8372c" stroke-width="3" opacity=".55"/><g opacity=".85">${stone(X(127),Y(127),2)}</g><circle cx="${X(127)}" cy="${Y(127)}" r="24" fill="none" stroke="#e8372c" stroke-width="5"/>`),'잘못 누르는 일을 막으려고 자리를 먼저 보여 줘요. 원하는 곳이 맞으면 ‘여기에 두기’를 누르거나 같은 자리를 한 번 더 누르세요. 아니면 다른 곳을 누르면 됩니다.']]};
window.BOARD_GAMES.omok=duel(G);
})();
