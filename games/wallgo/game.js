// 벽바둑: 7×7. 말은 처음부터 모두 놓여 있고, 차례마다 말을 0~2칸 옮기며 그 말 옆에 벽 하나를 세워 영역을 나눈다. 2인은 duel, 3~4인은 party 틀
(()=>{
const N=7,Z=N*N,A='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvw';
// 규칙 설정: 처음 놓이는 말 [빨강, 파랑]. 판을 90도 돌리면 서로 겹치는 공평한 자리
const FIXED=[[8,10,38,40],[12,26,22,36]];
const DIR=[[-1,0],[0,1],[1,0],[0,-1]],SIDE=['위','오른','아래','왼'];
const go=(i,d)=>{const r=(i/N|0)+DIR[d][0],c=i%N+DIR[d][1];return r<0||c<0||r>=N||c>=N?-1:r*N+c};
// 벽 번호: 칸 i 의 오른쪽 변 = i, 아래쪽 변 = i+49. 값은 1 빨강이 세움, 2 파랑이 세움
const edge=(i,d)=>d===1?i:d===2?i+Z:d===3?i-1:i-N+Z;
// 한 수는 두 글자: 칸+칸 옮기기(같은 칸이면 제자리), '+'+방향 벽 세우기
const start=()=>{const b=Array(Z).fill(0);FIXED.forEach((l,t)=>l.forEach(i=>b[i]=t+1));return{b,w:Array(2*Z).fill(0),turn:0,n:0,win:null,chain:-1,from:-1,lastW:-1,last:-1,own:Array(Z).fill(-1)}};
function reach(s,i){const o=new Set([i]);for(let k=0,f=[i];k<2;k++){const g=[];for(const x of f)for(let d=0;d<4;d++){const j=go(x,d);if(j>=0&&!s.b[j]&&!s.w[edge(x,d)]&&!o.has(j)){o.add(j);g.push(j)}}f=g}return[...o]}
const sides=(s,i)=>[0,1,2,3].filter(d=>go(i,d)>=0&&!s.w[edge(i,d)]);
function areas(s){const seen=Array(Z).fill(false),out=[];for(let i=0;i<Z;i++){if(seen[i])continue;const q=[i],who=new Set;seen[i]=true;
    for(const x of q){if(s.b[x])who.add(s.b[x]-1);for(let d=0;d<4;d++){const j=go(x,d);if(j>=0&&!s.w[edge(x,d)]&&!seen[j]){seen[j]=true;q.push(j)}}}
    out.push({q,who:[...who]})}return out}
function moves(s){if(s.win!==null)return[];
  if(s.chain>=0)return sides(s,s.chain).map(d=>({mv:'+'+d,to:go(s.chain,d)}));
  return s.b.flatMap((p,i)=>p===s.turn+1?reach(s,i).filter(j=>sides(s,j).length).map(j=>({mv:A[i]+A[j],from:i,to:j})):[])}
const sum=(x,t)=>x.own.filter(o=>o===t).length;
function play(s,mv){const m=moves(s).find(m=>m.mv===mv);if(!m)return null;const x={...s,b:[...s.b]};
  if(mv[0]!=='+'){x.b[m.from]=0;x.b[m.to]=s.turn+1;x.chain=m.to;x.from=m.from;x.last=m.to;x.lastW=-1;return x}
  const e=edge(s.chain,+mv[1]);x.w=[...s.w];x.w[e]=s.turn+1;x.lastW=e;x.chain=-1;x.n++;x.turn=1-s.turn;
  const a=areas(x),own=Array(Z).fill(-1);for(const{q,who}of a)if(who.length===1)for(const i of q)own[i]=who[0];x.own=own;
  if(a.every(r=>r.who.length<2)){const big=t=>Math.max(0,...a.filter(r=>r.who[0]===t).map(r=>r.q.length)),p=[sum(x,0),sum(x,1)],g=[big(0),big(1)];
    x.win=p[0]!==p[1]?+(p[1]>p[0]):g[0]!==g[1]?+(g[1]>g[0]):'D';x.tie=p[0]===p[1]}
  return x}

const X=i=>60+i%N*100,Y=i=>60+(i/N|0)*100,COL=[['#e2402f','#8f1d12','#ff8d7a'],['#2f74d6','#173f80','#8dbcff']];
const BASE=`<rect width="720" height="720" fill="#5a3a22"/><rect x="10" y="10" width="700" height="700" fill="#f1e4c4"/><path d="${[1,2,3,4,5,6].map(k=>`M10 ${10+k*100}H710M${10+k*100} 10V710`).join('')}" stroke="#cdb88a" stroke-width="4"/>`;
const man=(x,y,t,r=32)=>{const[a,d,l]=COL[t];return`<circle cx="${x}" cy="${y+7}" r="${r}" fill="${d}"/><circle cx="${x}" cy="${y}" r="${r}" fill="${a}"/><circle cx="${x}" cy="${y}" r="${r*.68}" fill="none" stroke="${l}" stroke-width="4"/>${t?`<rect x="${x-8}" y="${y-8}" width="16" height="16" fill="${l}" transform="rotate(45 ${x} ${y})"/>`:`<circle cx="${x}" cy="${y}" r="9" fill="${l}"/>`}`};
const line=e=>{const v=e<Z,i=v?e:e-Z,x=X(i),y=Y(i);return v?[x+50,y-50,x+50,y+50]:[x-50,y+50,x+50,y+50]};
const wall=(e,t,hot)=>{const[a,b,c,d]=line(e),L=(w,s)=>`<path d="M${a} ${b}L${c} ${d}" stroke="${s}" stroke-width="${w}" stroke-linecap="round"/>`;return(hot?L(26,'#ffd23f'):'')+L(17,'#33200f')+L(8,COL[t][0])};
const ghost=(i,d,t)=>{const[a,b,c,e]=line(edge(i,d)),x=(a+c)/2,y=(b+e)/2,[v,h]=DIR[d];return`<rect x="${X(i)-46+h*100}" y="${Y(i)-46+v*100}" width="92" height="92" rx="10" fill="#ffd23f" opacity=".5"/><path d="M${a} ${b}L${c} ${e}" stroke="#33200f" stroke-width="20" stroke-linecap="round"/><path d="M${a} ${b}L${c} ${e}" stroke="#ffd23f" stroke-width="11" stroke-linecap="round" stroke-dasharray="1 20"/>`};
function paint(s,{lg={},sel=-1,mine=false}={}){let o=BASE;
  s.own.forEach((t,i)=>{if(t>=0)o+=`<rect x="${X(i)-50}" y="${Y(i)-50}" width="100" height="100" fill="${COL[t][0]}" opacity=".34"/>`});
  if(s.chain>=0){if(mine)sides(s,s.chain).forEach(d=>o+=ghost(s.chain,d,s.turn));if(s.from!==s.chain)o+=`<circle cx="${X(s.from)}" cy="${Y(s.from)}" r="30" fill="none" stroke="${COL[s.turn][0]}" stroke-width="5" stroke-dasharray="9 9"/>`}
  s.w.forEach((t,e)=>{if(t)o+=wall(e,t-1,e===s.lastW)});
  if(s.lastW>=0)o+=wall(s.lastW,s.w[s.lastW]-1,true);
  s.b.forEach((p,i)=>{if(!p)return;const z=lg[i],x=X(i),y=Y(i);
    if(i===sel||i===s.chain)o+=`<circle cx="${x}" cy="${y+3}" r="41" fill="#ffd23f" stroke="#33200f" stroke-width="3"/>`;
    else if(z?.kind==='own')o+=`<circle cx="${x}" cy="${y+3}" r="39" fill="none" stroke="#d99a00" stroke-width="6"/>`;
    o+=`<g data-p="${i}">${man(x,y,p-1)}</g>`});
  if(s.chain<0)for(const i in lg)if(!s.b[i])o+=dot(+i,s.turn);
  return o}
const dot=(i,t,r=17)=>`<circle cx="${X(i)}" cy="${Y(i)}" r="${r}" fill="${COL[t][0]}" stroke="#fff" stroke-width="5"/>`;
const pic=(red,blue,ws=[],o={},x='')=>{const s=start();s.b.fill(0);red.forEach(i=>s.b[i]=1);blue.forEach(i=>s.b[i]=2);ws.forEach(([i,d,t])=>s.w[edge(i,d)]=t+1);
  for(const{q,who}of areas(s))if(who.length===1)q.forEach(i=>s.own[i]=who[0]);return paint(Object.assign(s,o),{mine:true,sel:o.sel})+x};
const END=[[3,1,0],[10,1,1],[17,1,0],[23,1,0],[17,2,1],[30,1,1],[37,1,0],[44,1,1]];
const REACH=(()=>{const s=start();s.b.fill(0);s.b[24]=1;s.b[26]=s.b[10]=2;s.w[edge(24,0)]=1;return reach(s,24).filter(i=>i!==24)})();
const duo=duel({id:'wallgo',doc:'wallgo',name:'벽바둑',len:2,max:180,staged:true,sides:['빨강','파랑'],vb:[720,720],
  theme:{bg:'light-dark(#566233,#2b321a)',deep:'light-dark(#3b4522,#1a1f10)',ink:'#333c1c'},
  start,play,moves,paint,areas,
  hits:()=>Array.from({length:Z},(_,i)=>({i,x:X(i)-50,y:Y(i)-50,w:100,h:100})),
  chip:t=>man(40,37,t,31),score:(s,t)=>sum(s,t),
  todo:(s,sel)=>s.chain>=0?'벽을 세울 쪽 칸을 누르세요. 다른 곳을 누르면 말이 돌아가요.':sel>=0?'옮길 칸을 누르세요. 말을 한 번 더 누르면 제자리에 있어요.':'움직일 말을 고르세요.',
  note:()=>'',result:s=>`빨강 ${sum(s,0)}칸, 파랑 ${sum(s,1)}칸${s.tie?s.win==='D'?', 가장 큰 영역도 같아요.':', 가장 큰 영역이 더 넓은 쪽이 이겼어요.':'으로 끝났어요.'}`,
  label:(s,i)=>`${(i/N|0)+1}행 ${i%N+1}열, ${['빈칸','빨강 말','파랑 말'][s.b[i]]}${[0,1,2,3].filter(d=>go(i,d)>=0&&s.w[edge(i,d)]).map(d=>`, ${SIDE[d]}쪽 벽`).join('')}`,
  anim(el,a,s){const e=el.querySelector(`[data-p="${s.last}"]`);
    const f=a.chain>=0?-1:s.from;if(f>=0&&f!==s.last)e?.animate([{transform:`translate(${X(f)-X(s.last)}px,${Y(f)-Y(s.last)}px)`},{transform:'none'}],{duration:240,easing:'ease-out'})},
  rules:[['준비','각자 말 4개가 정해진 자리에 놓인 채 시작합니다. 빨강부터 바로 움직여요.'],['한 차례','내 말 하나를 가로세로로 0~2칸 옮기고, 그 말 바로 옆 네 면 중 하나에 벽을 꼭 세웁니다. 도중에 꺾어도 되지만 벽이나 다른 말은 지나갈 수 없어요.'],['벽','한 번 세운 벽은 없어지지 않습니다. 판 바깥 테두리는 처음부터 벽이에요.'],['끝과 승패','빨강과 파랑이 같은 영역에 하나도 남지 않으면 끝납니다. 내 말만 있는 영역의 칸 수를 더해 많은 쪽이 이겨요. 말이 없는 영역은 세지 않습니다. 같으면 가장 큰 영역이 더 넓은 쪽이 이기고, 그것도 같으면 무승부입니다.']],
  tut:[
    ['벽으로 땅을 나눠요',pic(FIXED[0],FIXED[1]),'가로세로 7칸 판에서 벽을 세워 내 땅을 넓히는 게임이에요. 말 4개씩은 처음부터 놓여 있어요. 차례마다 말을 옮기면서 벽을 하나 세웁니다.'],
    ['먼저 말을 옮겨요',pic([24],[26,10],[[24,0,1]],{sel:24},REACH.map(i=>dot(i,0)).join('')),'내 말 하나를 골라 가로세로로 두 칸까지 옮겨요. 꺾어도 되고 제자리에 있어도 됩니다. 벽과 다른 말은 지나갈 수 없어요. 그림의 동그라미가 갈 수 있는 칸이에요.'],
    ['그리고 벽을 세워요',pic([18],[26,10],[[24,0,1]],{chain:18,from:24}),'옮긴 말 바로 옆 네 면 중 하나에 벽을 꼭 세워요. 노란 칸을 누르면 그쪽에 벽이 섭니다. 누르기 전에는 다른 곳을 눌러 말을 되돌릴 수 있어요. 세운 벽은 사라지지 않아요.'],
    ['땅이 모두 갈라지면 끝',pic([8,22,30,37],[12,18,32,47],END),'빨강과 파랑이 벽으로 완전히 나뉘면 바로 끝나요. 내 말만 있는 땅의 칸 수를 더해 더 넓은 사람이 이깁니다. 그림에서는 빨강 24칸, 파랑 25칸으로 파랑이 이겨요.']]});

/* 3~4인: 말 2개씩, 한 번씩 벽을 부술 수 있음. 한 수는 'a.b.d'(옮기고 벽), 'a.b.xd'(옮기고 벽 부수기) */
const {PC,svg,hit,disc}=PT,HOME=[[8,40],[12,36],[22,26],[10,38]];
const st4=n=>{const b=Array(Z).fill(0);HOME.slice(0,n).forEach((l,p)=>l.forEach(i=>b[i]=p+1));return{b,w:Array(2*Z).fill(0),brk:Array(n).fill(1),own:Array(Z).fill(-1),turn:0,lastW:-1,skip:[]}};
const free=(s,i)=>s.own[i]<0; // 아직 주인이 정해지지 않은 영역의 말만 움직인다
function mv4(s,t=s.turn){const o=[];s.b.forEach((p,i)=>{if(p!==t+1||!free(s,i))return;for(const j of reach(s,i))for(let d=0;d<4;d++){if(go(j,d)<0)continue;if(!s.w[edge(j,d)])o.push(`${i}.${j}.${d}`);else if(s.brk[t])o.push(`${i}.${j}.x${d}`)}});return o}
const own4=s=>{const a=areas(s);s.own=Array(Z).fill(-1);for(const{q,who}of a)if(who.length===1)for(const i of q)s.own[i]=who[0];return a};
const cnt=(s,p)=>s.own.filter(x=>x===p).length;
function play4(s,m){const[a,b,k]=m.split('.'),i=+a,j=+b,x=k[0]==='x',d=+k.at(-1),e=edge(j,d),t=s.turn;s.b[i]=0;s.b[j]=t+1;s.w[e]=x?0:t+1;if(x)s.brk[t]=0;s.lastW=x?-1:e;s.last=[i,j];s.broke=x;
  const ar=own4(s);s.skip=[];
  if(ar.every(r=>r.who.length<2)){const P=Array.from({length:s.n},(_,p)=>[cnt(s,p),Math.max(0,...ar.filter(r=>r.who[0]===p).map(r=>r.q.length)),p]).sort((a,b)=>b[0]-a[0]||b[1]-a[1]);s.win=P.filter(y=>y[0]===P[0][0]&&y[1]===P[0][1]).map(y=>y[2]);return}
  for(let q=1;q<=s.n;q++){const p=(t+q)%s.n;if(mv4(s,p).length){s.turn=p;return}s.skip.push(p)}}
function view4(s,v){const u=v.ui,i=v.my&&u.sel[0]!==undefined&&s.b[+u.sel[0]]===s.turn+1&&free(s,+u.sel[0])?+u.sel[0]:-1,j=i>=0&&u.to!==undefined&&reach(s,i).includes(+u.to)?+u.to:-1,t=s.turn;let o=BASE;
  s.own.forEach((p,c)=>{if(p>=0)o+=`<rect x="${X(c)-50}" y="${Y(c)-50}" width="100" height="100" fill="${PC[p]}" opacity=".36"/>`});
  const W=(e,c,hot)=>{const[a,b,x,y]=line(e),L=(w,k)=>`<path d="M${a} ${b}L${x} ${y}" stroke="${k}" stroke-width="${w}" stroke-linecap="round"/>`;return(hot?L(26,'#ffd23f'):'')+L(17,'#33200f')+L(8,c)};
  if(j>=0)for(let d=0;d<4;d++)if(v.can(`${i}.${j}.${u.br?'x':''}${d}`))o+=`<rect x="${X(j)-46+DIR[d][1]*100}" y="${Y(j)-46+DIR[d][0]*100}" width="92" height="92" rx="10" fill="${u.br?'#ff7a5c':'#ffd23f'}" opacity=".55"/>`;
  s.w.forEach((p,e)=>{if(p)o+=W(e,PC[p-1],e===s.lastW)});
  if(j>=0&&!u.br)for(let d=0;d<4;d++)if(v.can(`${i}.${j}.${d}`)){const[a,b,x,y]=line(edge(j,d));o+=`<path d="M${a} ${b}L${x} ${y}" stroke="#33200f" stroke-width="18" stroke-linecap="round"/><path d="M${a} ${b}L${x} ${y}" stroke="#ffd23f" stroke-width="10" stroke-linecap="round" stroke-dasharray="1 20"/>`}
  s.b.forEach((p,c)=>{if(!p)return;const at=c===i&&j>=0?j:c,x=X(at),y=Y(at);if(c===i)o+=`<circle cx="${x}" cy="${y+3}" r="41" fill="#ffd23f"/>`;else if(v.my&&p===t+1&&free(s,c))o+=`<circle cx="${x}" cy="${y+3}" r="39" fill="none" stroke="#d99a00" stroke-width="6"/>`;o+=disc(x,y,31,PC[p-1])});
  if(i>=0&&j<0)for(const c of reach(s,i))if(c!==i)o+=`<circle cx="${X(c)}" cy="${Y(c)}" r="17" fill="${PC[t]}" stroke="#fff" stroke-width="5"/>`;
  if(v.my)for(let c=0;c<Z;c++){let a=null;if(j>=0){const d=[0,1,2,3].find(d=>go(j,d)===c),m=d===undefined?'':`${i}.${j}.${u.br?'x':''}${d}`;a=m&&v.can(m)?`data-mv="${m}"`:'data-act="clear"'}else if(i>=0&&reach(s,i).includes(c))a=`data-act="to:${c}"`;else if(s.b[c]===t+1&&free(s,c))a=`data-act="pick:${c}"`;if(a)o+=hit(X(c)-50,Y(c)-50,100,100,a+' role="button" tabindex="0"',`${(c/N|0)+1}행 ${c%N+1}열`).replace('class="h"','class="h ok"')}
  return svg(720,720,o)+(v.my&&s.brk[t]?PT.btn(u.br?'벽 부수기 취소':'벽 세우는 대신 벽 부수기 (한 번)','data-act="br"',u.br?'on':''):'')}
function act4(s,v,a){const u=v.ui,[k,c]=a.split(':');if(k==='pick'){u.sel=[c];u.to=undefined}if(k==='to')u.to=c;if(k==='clear'){u.sel=[];u.to=undefined}if(k==='br')u.br=!u.br}
const mid=(n,ms,u)=>D=>D(n,1,ms,u);
const many=party({id:'wallgo-many',doc:'wallgo-many',name:'벽바둑',min:3,max:4,theme:{bg:'light-dark(#566233,#2b321a)',deep:'light-dark(#3b4522,#1a1f10)',ink:'#333c1c'},
  start:st4,moves:s=>mv4(s),play:play4,view:view4,act:act4,setup:n=>`말 2개씩, 벽 부수기 한 번씩${n===4?', 네 방향에서 시작':''}`,score:cnt,
  note:(s,v)=>(s.skip.length?s.skip.map(v.nm).join(', ')+' 땅이 정해져 쉽니다. ':'')+(v.my?v.ui.to!==undefined?(v.ui.br?'부술 벽 쪽 칸을 누르세요.':'벽을 세울 쪽 칸을 누르세요. 다른 곳을 누르면 취소돼요.'):v.ui.sel.length?'옮길 칸을 누르세요. 말을 다시 누르면 제자리예요.':'움직일 말을 고르세요.':''),
  rules:[['한 차례','내 말 하나를 0~2칸 옮기고, 그 말 바로 옆에 벽을 하나 세웁니다. 꺾어도 되지만 벽과 다른 말은 지나갈 수 없어요.'],['벽 부수기','한 사람이 한 판에 한 번, 벽을 세우는 대신 옮긴 말 옆의 벽 하나를 없앨 수 있습니다.'],['끝과 승패','서로 다른 사람의 말이 같은 영역에 하나도 남지 않으면 끝납니다. 내 말만 있는 영역의 칸 수가 가장 많은 사람이 이기고, 같으면 가장 큰 영역이 더 넓은 쪽이 이겨요. 내 말의 땅이 모두 정해지면 차례를 쉽니다.']],
  tut:[['셋이나 넷이서 땅 나누기',mid(4,[]),'말은 두 개씩 처음부터 놓여 있어요. 차례마다 말을 옮기고 그 옆에 벽을 하나 세웁니다.'],['옮기고, 벽 세우기',mid(3,['8.9.2','12.11.2','22.23.0'],{ui:{to:'16'},sel:['9']}),'말을 고르고, 옮길 칸을 누르고, 벽을 세울 쪽의 노란 칸을 누르면 돼요. 마지막 칸을 누르기 전에는 취소할 수 있어요.'],['벽 부수기는 단 한 번',mid(3,['8.9.2','12.11.2','22.23.0'],{ui:{to:'9',br:true},sel:['9']}),'벽을 세우는 대신 말 옆의 벽 하나를 부술 수 있어요. 땅을 넓힐 결정적인 순간에 쓰세요!']]});
window.BOARD_GAMES.wallgo=(root,api)=>(api.mode==='wallgo-many'?many:duo)(root,api);
})();
