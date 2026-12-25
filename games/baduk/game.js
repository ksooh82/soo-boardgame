// 바둑: 9줄(baduk)과 13줄(baduk-13). 집과 돌을 함께 세는 계산, 덤 6.5
(()=>{
const KOMI=6.5,A='ABCDEFGHIJKLM',PASS='zz',DIR=[[-1,0],[1,0],[0,-1],[0,1]];
const mk=N=>{
const Z=N*N,MAX=N*N*3,enc=i=>A[i/N|0]+A[i%N],W=N*60,NB=Array.from({length:Z},(_,i)=>DIR.flatMap(([r,c])=>{const y=(i/N|0)+r,x=i%N+c;return y<0||x<0||y>=N||x>=N?[]:[y*N+x]}));
const start=()=>({b:Array(Z).fill(0),turn:0,n:0,win:null,last:-1,passed:false,cap:[0,0],seen:{},own:null,sum:null});
const group=(b,i)=>{const q=[i],s=new Set(q);let lib=0;for(const x of q)for(const j of NB[x]){if(!b[j])lib++;else if(b[j]===b[i]&&!s.has(j)){s.add(j);q.push(j)}}return{q,lib}};
function put(s,i){if(s.b[i])return null;const p=s.turn+1,b=[...s.b];b[i]=p;let got=0;for(const j of NB[i])if(b[j]===3-p){const g=group(b,j);if(!g.lib){g.q.forEach(k=>b[k]=0);got+=g.q.length}}
  if(!got&&!group(b,i).lib)return null;const k=b.join('');return s.seen[k]?null:{b,got,k}}
function count(b){const own=b.map(p=>p-1),sum=[0,KOMI],done=new Set;b.forEach((p,i)=>{if(p){sum[p-1]++;return}if(done.has(i))return;const q=[i],c=new Set;done.add(i);for(const x of q)for(const j of NB[x])if(b[j])c.add(b[j]-1);else if(!done.has(j)){done.add(j);q.push(j)}
    if(c.size===1){const[t]=c;sum[t]+=q.length;q.forEach(x=>own[x]=t)}});return{own,sum}}
function play(s,mv){if(s.win!==null)return null;const x={...s,turn:1-s.turn,n:s.n+1,passed:false,last:-1};
  if(mv===PASS)x.passed=true;else{const r=A.indexOf(mv[0]),c=A.indexOf(mv[1]);if(r<0||c<0||r>=N||c>=N)return null;const m=put(s,r*N+c);if(!m)return null;x.b=m.b;x.last=r*N+c;x.cap=[...s.cap];x.cap[s.turn]+=m.got;x.seen={...s.seen,[m.k]:1}}
  if(x.passed&&s.passed||x.n>=MAX){const{own,sum}=count(x.b);x.own=own;x.sum=sum;x.win=sum[0]>sum[1]?0:1}return x}
const moves=s=>{if(s.win!==null)return[];const o=[];for(let i=0;i<Z;i++)if(!s.b[i]&&put(s,i))o.push({mv:enc(i),to:i});o.push({mv:PASS,to:Z});return o};

const X=i=>30+i%N*60,Y=i=>30+(i/N|0)*60,STAR=N===9?[20,24,40,56,60]:[42,45,48,84,81,87,120,123,126];
const BASE=`<defs><radialGradient id="bd-b" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#6b7078"/><stop offset=".5" stop-color="#24272c"/><stop offset="1" stop-color="#0d0e10"/></radialGradient><radialGradient id="bd-w" cx=".35" cy=".3" r=".85"><stop offset="0" stop-color="#fff"/><stop offset=".65" stop-color="#f3efe6"/><stop offset="1" stop-color="#c3bbaa"/></radialGradient></defs><rect width="${W}" height="${W+80}" fill="#e6bb70"/><path d="${Array.from({length:N},(_,k)=>`M30 ${30+k*60}H${W-30}M${30+k*60} 30V${W-30}`).join('')}" stroke="#4d3212" stroke-width="2.4"/>${STAR.map(i=>`<circle cx="${X(i)}" cy="${Y(i)}" r="7" fill="#4d3212"/>`).join('')}`;
const stone=(x,y,p,r=28)=>`<circle cx="${x+2}" cy="${y+4}" r="${r}" fill="#000" opacity=".3"/><circle cx="${x}" cy="${y}" r="${r}" fill="url(#bd-${p===1?'b':'w'})"/>`;
const bar=(on,t,hot)=>`<rect x="${W/2-210}" y="${W+8}" width="420" height="60" rx="16" fill="${hot?'#c4170c':on?'#5a3a12':'#d3a75d'}"/><text x="${W/2}" y="${W+39}" font-size="${N>9?33:26}" font-weight="600" fill="${on||hot?'#fff6e6':'#84602a'}" text-anchor="middle" dominant-baseline="central" font-family="'IBM Plex Sans KR',sans-serif">${t}</text>`;
function paint(s,{lg={},pend=-1}={}){let o=BASE+bar(!!lg[Z],pend===Z?'차례 넘기기 · 아래에서 확정':s.passed&&s.win===null?'나도 넘겨서 끝내기':'차례 넘기기',pend===Z);
  s.b.forEach((p,i)=>{if(p)o+=`<g data-p="${i}">${stone(X(i),Y(i),p)}</g>`});
  if(s.own)s.own.forEach((t,i)=>{if(t>=0&&!s.b[i])o+=`<rect x="${X(i)-11}" y="${Y(i)-11}" width="22" height="22" fill="${t?'#fff':'#17191c'}" stroke="${t?'#17191c':'#fff'}" stroke-width="2.5"/>`});
  if(s.last>=0)o+=`<circle cx="${X(s.last)}" cy="${Y(s.last)}" r="10" fill="none" stroke="#e8372c" stroke-width="6"/>`;
  if(pend>=0&&pend<Z)o+=`<path d="M${X(pend)} 0V${W}M0 ${Y(pend)}H${W}" stroke="#e8372c" stroke-width="3" opacity=".55"/><g opacity=".85">${stone(X(pend),Y(pend),s.turn+1)}</g><circle cx="${X(pend)}" cy="${Y(pend)}" r="33" fill="none" stroke="#e8372c" stroke-width="6"/>`;
  return o}
const pic=(rows,x={},e='')=>{const s=start(),o=N-9>>1;rows.forEach((l,r)=>[...l].forEach((c,k)=>s.b[(r+o)*N+k+o]='.xo'.indexOf(c)));return paint(Object.assign(s,x))+e};
const at=(r,c)=>(r+(N-9>>1))*N+c+(N-9>>1),mark=(r,c)=>`<circle cx="${X(at(r,c))}" cy="${Y(at(r,c))}" r="17" fill="#e8372c" stroke="#fff" stroke-width="4"/>`;
const E='.........';
const id=N===9?'baduk':'baduk-13';
return{id,doc:id,name:N===9?'바둑 9줄':'바둑 13줄',len:2,max:MAX,sides:['흑','백'],confirm:true,vb:[W,W+80],count,
  theme:{bg:'light-dark(#3d6b62,#1c3833)',deep:'light-dark(#294d46,#10231f)',ink:'#234640'},start,play,moves,paint,
  hits:()=>[...Array.from({length:Z},(_,i)=>({i,x:X(i)-30,y:Y(i)-30,w:60,h:60})),{i:Z,x:W/2-210,y:W+8,w:420,h:60}],
  chip:t=>`<circle cx="40" cy="40" r="34" fill="${t?'#f6f2ea':'#17191c'}" stroke="${t?'#a59c8a':'#8b929c'}" stroke-width="4"/>`,
  score:(s,t)=>s.sum?s.sum[t]:s.cap[t],todo:()=>'놓을 자리를 누른 뒤 아래 버튼으로 확정하세요. 숫자는 잡은 돌이에요.',
  note:s=>s.passed?`${['백','흑'][s.turn]}이 차례를 넘겼어요. 이어서 넘기면 집을 세고 끝나요.`:'',result:s=>`흑 ${s.sum[0]}집, 백 ${s.sum[1]}집(덤 ${KOMI} 포함)으로 끝났어요.`,
  label:(s,i)=>i===Z?'차례 넘기기':`${(i/N|0)+1}행 ${i%N+1}열, ${['빈 점','흑돌','백돌'][s.b[i]]}`,
  anim(el,a,s){el.querySelector(`[data-p="${s.last}"]`)?.animate([{opacity:0,transform:'translateY(-14px)'},{opacity:1,transform:'none'}],{duration:180,easing:'ease-in'})},
  rules:[['진행','흑이 먼저, 선이 만나는 점에 돌을 하나씩 놓습니다. 두고 싶지 않으면 차례를 넘길 수 있어요.'],['돌 따내기','이어진 돌 무리는 바로 옆(가로세로)의 빈 점이 모두 막히면 따냅니다. 따낼 수 없는데 스스로 막힌 자리에는 둘 수 없어요.'],['패','방금 전을 포함해 앞서 나왔던 판 모양을 똑같이 다시 만드는 수는 둘 수 없습니다.'],['끝과 집 세기',`둘이 이어서 차례를 넘기면 끝나고, 놓여 있는 내 돌과 내 돌로만 둘러싼 빈 점을 더해 많은 쪽이 이깁니다. 나중에 두는 백은 ${KOMI}집을 더 받아요.`],['죽은 돌은 직접 따내기','집을 자동으로 세므로, 상대의 죽은 돌은 넘기기 전에 직접 따내야 합니다. 이 방식에서는 내 집 안에 두어도 손해가 없어요.']],
  tut:[['둘러싸면 내 집',pic([E,E,'..xxxx...','..x..x...','..x..x...','..xxxx...',E,E,E],{own:Array.from({length:Z},(_,i)=>[at(3,3),at(3,4),at(4,3),at(4,4)].includes(i)?0:-1)}),'바둑은 돌로 빈 곳을 둘러싸 집을 만드는 게임이에요. 흑이 먼저, 선이 만나는 점에 하나씩 놓습니다. 작은 네모가 흑의 집이에요.'],
    ['사방을 막으면 따내요',pic([E,E,'....x....','...xoox..','...xo....','....x....',E,E,E],{},mark(4,5)),'돌의 바로 옆 빈 점을 활로라고 해요. 활로가 모두 막힌 돌은 판에서 들어냅니다. 그림의 빨간 점에 흑을 두면 백 세 개를 따낼 수 있어요.'],
    ['같은 모양 반복은 금지',pic([E,E,'...xo....','..x.xo...','...xo....',E,E,E,E],{},mark(3,3)),'흑이 빨간 점의 백을 방금 따냈다면, 백은 그 자리에 바로 두어 되따낼 수 없어요. 똑같은 판이 되기 때문이고, 패라고 합니다. 다른 곳에 한 번 둔 뒤에는 되따낼 수 있어요.'],
    ['둘 다 넘기면 끝',pic(['...xo....','...xo....','..xxo.oo.','xxx.xoo..','..xxxo...','xxxooo...','xoooo....','ooo......','.........'],{own:null}),'더 둘 곳이 없으면 ‘차례 넘기기’를 누르세요. 둘이 이어서 넘기면 돌과 집을 더해 많은 쪽이 이겨요. 상대의 죽은 돌은 끝내기 전에 꼭 따내세요!']]}};
const f=(root,api)=>duel(mk(api.mode==='baduk-13'?13:9))(root,api);f.modes=['baduk','baduk-13'];f.mk=mk;window.BOARD_GAMES.baduk=f;
})();
