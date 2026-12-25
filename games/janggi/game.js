// 장기: 초(먼저)와 한. 마상상마 차림, 점수는 후수 한에 1.5점 덤
(()=>{
// 규칙 설정: 같은 모양 반복, 최대 수, 한의 덤, 말 점수
const REP=3,MAX=400,BONUS=1.5,VAL={c:13,p:7,m:5,s:3,g:3,j:2,k:0};
const Z=90,E=i=>String.fromCharCode(33+i),PASS='~~',ORTH=[[-1,0],[1,0],[0,-1],[0,1]],DG=[[-1,-1],[-1,1],[1,-1],[1,1]];
// 대문자 초(0번 편, 아래), 소문자 한(1번 편, 위). c차 p포 m마 s상 g사 j졸·병 k궁
const start=()=>{const s={b:[...'cmsg.gsmc'+'....k....'+'.p.....p.'+'j.j.j.j.j'+'.'.repeat(18)+'J.J.J.J.J'+'.P.....P.'+'....K....'+'CMSG.GSMC'],turn:0,n:0,win:null,why:'',last:null,chk:false,passed:false,seen:{}};s.seen[s.b.join('')+0]=1;return s};
const side=p=>p==='.'?-1:p<'a'?0:1,go=(i,dr,dc)=>{const r=(i/9|0)+dr,c=i%9+dc;return r<0||c<0||r>9||c>8?-1:r*9+c};
const pal=i=>{const r=i/9|0,c=i%9;return c<3||c>5?0:r<3?1:r>6?2:0}; // 1 위쪽 궁성, 2 아래쪽 궁성
const node=i=>{const p=pal(i);if(!p)return false;const r=(i/9|0)-(p===1?0:7);return(r+i%9-3)%2===0}; // 대각선이 지나는 점
const diag=(i,r,c)=>{const j=go(i,r,c);return j>=0&&node(i)&&pal(j)===pal(i)?j:-1};
function raw(b,i){const p=b[i],t=side(p),k=p.toLowerCase(),o=[],ok=j=>j>=0&&side(b[j])!==t,add=j=>{if(ok(j))o.push(j)};
  if(k==='k'||k==='g'){for(const[r,c]of ORTH){const j=go(i,r,c);if(j>=0&&pal(j)===pal(i))add(j)}for(const[r,c]of DG)add(diag(i,r,c))}
  else if(k==='j'){const f=t?1:-1;for(const[r,c]of[[f,0],[0,-1],[0,1]])add(go(i,r,c));if(pal(i)===(t?2:1))for(const c of[-1,1])add(diag(i,f,c))}
  else if(k==='m'||k==='s'){for(const[r,c]of ORTH){const a=go(i,r,c);if(a<0||b[a]!=='.')continue;for(const q of[-1,1]){const[y,x]=r?[r,q]:[q,c],d=go(a,y,x);if(d<0)continue;if(k==='m')add(d);else if(b[d]==='.')add(go(d,y,x))}}}
  else{const st=[...ORTH.map(d=>[d,go]),...DG.map(d=>[d,diag])];for(const[[r,c],f]of st){let j=f(i,r,c);
      if(k==='c')while(j>=0){add(j);if(b[j]!=='.')break;j=f(j,r,c)}
      else{while(j>=0&&b[j]==='.')j=f(j,r,c);if(j<0||b[j].toLowerCase()==='p')continue;j=f(j,r,c);while(j>=0){if(b[j]!=='.'){if(b[j].toLowerCase()!=='p')add(j);break}add(j);j=f(j,r,c)}}}}
  return o}
const check=(b,t)=>{const k=b.indexOf(t?'k':'K');return b.some((p,i)=>side(p)===1-t&&raw(b,i).includes(k))};
const put=(b,i,j)=>{const x=[...b];x[j]=x[i];x[i]='.';return x};
const of=(s,i)=>raw(s.b,i).filter(j=>!check(put(s.b,i,j),s.turn));
function moves(s){if(s.win!==null)return[];const o=s.b.flatMap((p,i)=>side(p)===s.turn?of(s,i).map(j=>({mv:E(i)+E(j),from:i,to:j,take:s.b[j]!=='.'})):[]);if(!s.chk)o.push({mv:PASS,to:Z});return o}
const score=(s,t)=>s.b.reduce((n,p)=>n+(side(p)===t?VAL[p.toLowerCase()]:0),t?BONUS:0);
function play(s,mv){if(s.win!==null)return null;const x={b:s.b,turn:1-s.turn,n:s.n+1,win:null,why:'',last:null,chk:false,passed:false,seen:s.seen},judge=w=>{const a=score(x,0),z=score(x,1);x.win=a>z?0:1;x.why=`${w} 점수로 가렸어요. 초 ${a}점, 한 ${z}점.`};
  if(mv===PASS){if(s.chk)return null;x.passed=true;x.last=s.last;if(s.passed){judge('둘 다 이어서 쉬어');return x}}
  else{const i=mv.charCodeAt(0)-33,j=mv.charCodeAt(1)-33;if(!(i>=0&&i<Z&&j>=0&&j<Z)||side(s.b[i])!==s.turn||!raw(s.b,i).includes(j))return null;x.b=put(s.b,i,j);if(check(x.b,s.turn))return null;x.last={from:i,to:j};if(s.b[j]!=='.')x.seen={}}
  x.chk=check(x.b,x.turn);
  if(x.chk&&!x.b.some((p,i)=>side(p)===x.turn&&of(x,i).length)){x.win=s.turn;x.why='외통수예요. 궁이 피할 곳이 없어요.';return x}
  const k=x.b.join('')+x.turn;x.seen={...x.seen,[k]:(x.seen[k]||0)+1};if(x.seen[k]>=REP)judge('같은 모양이 세 번 나와');else if(x.n>=MAX)judge('수가 너무 길어져');return x}

const V=(i,f)=>f&&i<Z?Z-1-i:i,X=(i,f)=>50+V(i,f)%9*100,Y=(i,f)=>50+(V(i,f)/9|0)*92;
const L=(a,b)=>`M${X(a)} ${Y(a)}L${X(b)} ${Y(b)}`;
const BASE=`<rect width="900" height="1010" fill="#eec07a"/><path d="${Array.from({length:10},(_,r)=>L(r*9,r*9+8)).join('')}${Array.from({length:9},(_,c)=>L(c,c+81)).join('')}${L(3,23)}${L(5,21)}${L(66,86)}${L(68,84)}" stroke="#5d3511" stroke-width="3.5" fill="none"/>`;
const CH={k:['楚','漢','궁'],c:['車','車','차'],p:['包','包','포'],m:['馬','馬','마'],s:['象','象','상'],g:['士','士','사'],j:['卒','兵','졸','병']},R={k:49,c:44,p:44,m:44,s:44,g:37,j:37};
const nm=p=>{const c=CH[p.toLowerCase()];return side(p)&&c[3]||c[2]};
const man=(p,x,y,z=1)=>{const k=p.toLowerCase(),t=side(p),r=R[k]*z,q=r*.414,c=t?'#c3201c':'#0a6b45',P=(d,f,e='')=>`<path d="M${x-q} ${y-r+d}h${2*q}l${r-q} ${r-q}v${2*q}l${q-r} ${r-q}h${-2*q}l${q-r} ${q-r}v${-2*q}z" fill="${f}" ${e}/>`;
  return P(6*z,'#8a5a24')+P(0,'#fdf0d2','stroke="#7a4b1a" stroke-width="3"')+`<text x="${x}" y="${y-r*.17}" font-size="${r*1.02}" font-weight="700" fill="${c}" text-anchor="middle" dominant-baseline="central" font-family="'Noto Serif KR','Nanum Myeongjo',Batang,serif">${CH[k][t]}</text><text x="${x}" y="${y+r*.62}" font-size="${r*.56}" font-weight="700" fill="${c}" text-anchor="middle" dominant-baseline="central" font-family="'IBM Plex Sans KR',sans-serif">${nm(p)}</text>`};
const bar=(on,sub)=>`<rect x="150" y="938" width="600" height="66" rx="16" fill="${on?'#5d3511':'#d9ab66'}"/><text x="450" y="972" font-size="34" font-weight="600" fill="${on?'#fff6e6':'#8a5a24'}" text-anchor="middle" dominant-baseline="central" font-family="'IBM Plex Sans KR',sans-serif">${sub}</text>`;
function paint(s,{lg={},sel=-1,flip=false}={}){let o=BASE+bar(!!lg[Z],s.passed?'방금 상대가 쉬었어요 · 한 수 쉬기':'한 수 쉬기');const l=s.last;
  if(l)o+=`<circle cx="${X(l.from,flip)}" cy="${Y(l.from,flip)}" r="20" fill="none" stroke="#1f5fd0" stroke-width="7"/><circle cx="${X(l.to,flip)}" cy="${Y(l.to,flip)}" r="52" fill="#1f5fd0" opacity=".8"/>`;
  if(s.chk){const k=s.b.indexOf(s.turn?'k':'K');o+=`<circle cx="${X(k,flip)}" cy="${Y(k,flip)}" r="58" fill="#ff3b1f" opacity=".7"/>`}
  if(sel>=0)o+=`<circle cx="${X(sel,flip)}" cy="${Y(sel,flip)}" r="53" fill="#ffe14a"/>`;
  s.b.forEach((p,i)=>{if(p!=='.')o+=`<g data-p="${i}">${man(p,X(i,flip),Y(i,flip))}</g>`});
  for(const i in lg)if(+i<Z&&lg[i].kind!=='own'){const x=X(+i,flip),y=Y(+i,flip);o+=lg[i].kind==='take'?`<circle cx="${x}" cy="${y}" r="47" fill="none" stroke="#ff3b1f" stroke-width="10"/>`:`<circle cx="${x}" cy="${y}" r="17" fill="#ffe14a" stroke="#5d3511" stroke-width="5"/>`}
  return o}
const pic=(o,from,x={})=>{const b=Array(Z).fill('.');for(const i in o)b[i]=o[i];const lg={};if(from!==undefined)raw(b,from).forEach(j=>lg[j]={kind:b[j]==='.'?'go':'take'});return paint({b,last:null,...x},{lg,sel:from??-1})};
window.BOARD_GAMES.janggi=duel({id:'janggi',doc:'janggi',name:'장기',len:2,max:MAX,sides:['초','한'],flip:true,vb:[900,1010],raw,pal,
  theme:{bg:'light-dark(#8f3a22,#451a0e)',deep:'light-dark(#682512,#2b0e06)',ink:'#682512'},start,play,moves,paint,
  hits:f=>[...Array.from({length:Z},(_,i)=>({i,x:X(i,f)-50,y:Y(i,f)-46,w:100,h:92})),{i:Z,x:150,y:938,w:600,h:66}],
  chip:t=>man(t?'k':'K',40,38,.76),score,
  todo:(s,sel)=>sel>=0?'노란 점으로 옮기거나 빨간 원의 말을 잡으세요.':'움직일 말을 고르세요. 숫자는 남은 점수예요.',note:s=>s.chk?`장군! ${['초','한'][s.turn]} 궁이 공격받고 있어요.`:s.passed?`${['한','초'][s.turn]}이 한 수 쉬었어요. 이어서 쉬면 점수로 끝나요.`:'',result:s=>s.why,
  label:(s,i)=>i===Z?'한 수 쉬기':`${(i/9|0)+1}행 ${i%9+1}열, ${s.b[i]==='.'?'빈 점':`${side(s.b[i])?'한':'초'} ${nm(s.b[i])}`}`,
  anim(el,a,s,f){const l=s.last;if(s.passed||!l)return;el.querySelector(`[data-p="${l.to}"]`)?.animate([{transform:`translate(${X(l.from,f)-X(l.to,f)}px,${Y(l.from,f)-Y(l.to,f)}px)`},{transform:'none'}],{duration:230,easing:'ease-out'})},
  rules:[['차·포','차는 가로세로로 끝까지 갑니다. 포는 다른 말 하나를 반드시 뛰어넘어야 하고, 포끼리는 넘거나 잡을 수 없어요.'],['마·상','마는 한 칸 가고 대각선으로 한 칸, 상은 한 칸 가고 대각선으로 두 칸 갑니다. 가는 길에 말이 있으면 막혀요.'],['궁·사·졸','궁과 사는 궁성 안에서 선을 따라 한 칸씩 움직입니다. 졸(병)은 앞이나 옆으로 한 칸 가고 뒤로는 못 가요. 궁성의 대각선은 차, 포, 졸도 지날 수 있어요.'],['장군과 외통','상대 궁을 잡을 수 있으면 장군입니다. 장군을 피하지 못하면 외통으로 집니다. 스스로 궁을 위험하게 하는 수는 둘 수 없어요.'],['한 수 쉬기와 점수','장군이 아니면 한 수 쉴 수 있습니다. 둘이 이어서 쉬거나, 같은 모양이 세 번 나오거나, 400수가 되면 남은 점수로 가립니다. 차 13, 포 7, 마 5, 상 3, 사 3, 졸 2점이고 나중에 두는 한은 1.5점을 더 받아요.']],
  tut:[['궁을 지키는 싸움',paint(start()),'초가 먼저 둡니다. 가운데 X 모양이 있는 곳이 궁성이고, 그 안의 궁을 지켜야 해요. 말을 누르면 갈 수 있는 곳이 표시돼요. 온라인에서는 내 말이 항상 아래쪽에 보입니다.'],
    ['포는 뛰어넘어요',pic({67:'P',49:'J',13:'c',40:'.',69:'m',70:'j',76:'K'},67),'포는 말 하나를 넘어야만 움직이고, 넘은 뒤에는 원하는 만큼 갑니다. 포끼리는 넘지도 잡지도 못해요. 그림의 빨간 원은 잡을 수 있는 말입니다.'],
    ['마와 상은 길이 막혀요',pic({40:'M',31:'J',23:'j',59:'c',76:'K',13:'k'},40),'마는 한 칸 가고 대각선으로 한 칸 가요. 바로 앞에 말이 있으면 그쪽으로는 못 갑니다. 상은 대각선으로 한 칸을 더 가요.'],
    ['피할 수 없으면 외통',pic({4:'k',0:'C',9:'C',76:'K',3:'.',50:'j'},undefined,{chk:true,turn:1}),'상대 궁을 노리는 것을 장군이라고 해요. 장군을 막거나 피하지 못하면 외통으로 끝납니다. 그림은 차 두 대가 두 줄을 모두 막았어요.']]});
})();
