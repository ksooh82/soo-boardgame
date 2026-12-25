// 다이아몬드 게임(중국식 체커): 121칸 별 모양 판. 2~6명
(()=>{
const {PC,svg}=PT,C=[],ID={};
for(let x=-8;x<=8;x++)for(let z=-8;z<=8;z++){const y=-x-z,m=Math.min(x,y,z),M=Math.max(x,y,z);if(m>=-4||M<=4){ID[x+','+z]=C.length;C.push([x,y,z])}}
const TIP=[c=>c[2]>4,c=>c[0]<-4,c=>c[1]>4,c=>c[2]<-4,c=>c[0]>4,c=>c[1]<-4]; // 아래, 왼아래, 왼위, 위, 오른위, 오른아래 차례
const HOME=TIP.map(f=>C.flatMap((c,i)=>f(c)?[i]:[])),SEAT={2:[0,3],3:[0,2,4],4:[0,1,3,4],5:[0,1,2,3,4],6:[0,1,2,3,4,5]};
const DIR=[[1,0],[0,1],[-1,1],[-1,0],[0,-1],[1,-1]],nb=C.map(c=>DIR.map(([a,b])=>ID[(c[0]+a)+','+(c[2]+b)]??-1));
const X=i=>340+(C[i][0]+C[i][2]/2)*46,Y=i=>350+C[i][2]*40;
const start=n=>{const b=Array(121).fill(-1);SEAT[n].forEach((t,p)=>HOME[t].forEach(i=>b[i]=p));return{b,home:SEAT[n],turn:0,round:0,last:null}};
function reach(s,i){const o=new Set,q=[i],J=new Set([i]);for(const x of q)for(let d=0;d<6;d++){const a=nb[x][d];if(a<0||(s.b[a]<0||a===i))continue;const j=nb[a][d];if(j>=0&&s.b[j]<0&&!J.has(j)){J.add(j);q.push(j);o.add(j)}}
  for(const a of nb[i])if(a>=0&&s.b[a]<0)o.add(a);return[...o]}
const moves=s=>{const o=s.b.flatMap((p,i)=>p===s.turn?reach(s,i).map(j=>i+'-'+j):[]);return o.length?o:['p']};
const goal=(s,p)=>HOME[(s.home[p]+3)%6],inG=(s,p)=>goal(s,p).filter(i=>s.b[i]===p).length;
function done(s,p){const g=goal(s,p),own=s.home.indexOf((s.home[p]+3)%6);return inG(s,p)>0&&g.every(i=>s.b[i]===p||s.round>=30&&own>=0&&s.b[i]===own)}
function play(s,m){if(m!=='p'){const[a,b]=m.split('-').map(Number);s.b[b]=s.b[a];s.b[a]=-1;s.last=[a,b];if(done(s,s.turn)){s.win=[s.turn];return}}
  if(s.turn===s.n-1){s.round++;if(s.round>=150){const c=s.home.map((_,p)=>inG(s,p)),M=Math.max(...c);s.win=c.flatMap((x,i)=>x===M?[i]:[]);return}}PT.next(s)}
function view(s,v){const sel=v.ui.sel[0]!==undefined&&s.b[+v.ui.sel[0]]===s.turn?+v.ui.sel[0]:-1;let o='<rect width="680" height="700" fill="#3a2a55"/>';
  HOME.forEach((h,t)=>{const p=s.home.indexOf((t+3)%6),q=s.home.indexOf(t),c=q>=0?PC[q]:p>=0?PC[p]:'#7a6a9a',xs=h.map(X),ys=h.map(Y),cx=xs.reduce((a,b)=>a+b)/10,cy=ys.reduce((a,b)=>a+b)/10,ti=h.map(i=>[X(i),Y(i)]).sort((a,b)=>Math.hypot(b[0]-cx,b[1]-cy)-Math.hypot(a[0]-cx,a[1]-cy)).slice(0,3);
    o+=`<polygon points="${ti.map(p=>[cx+(p[0]-cx)*1.28,cy+(p[1]-cy)*1.28].join()).join(' ')}" fill="${c}" opacity=".4" stroke="${c}" stroke-width="5" stroke-linejoin="round"/>`});
  C.forEach((_,i)=>o+=`<circle cx="${X(i)}" cy="${Y(i)}" r="15" fill="#241838" stroke="#a593c9" stroke-width="2"/>`);
  if(s.last)o+=`<path d="M${X(s.last[0])} ${Y(s.last[0])}L${X(s.last[1])} ${Y(s.last[1])}" stroke="#fff" stroke-width="4" stroke-dasharray="3 9" stroke-linecap="round" opacity=".8"/>`;
  s.b.forEach((p,i)=>{if(p>=0)o+=(i===sel?`<circle cx="${X(i)}" cy="${Y(i)}" r="25" fill="#ffd23f"/>`:'')+PT.disc(X(i),Y(i),19,PC[p])});
  if(v.my){s.b.forEach((p,i)=>{if(p===s.turn)o+=`<circle class="h ok" cx="${X(i)}" cy="${Y(i)}" r="24" data-pick="${i}" role="button" tabindex="0" aria-label="내 말"/>`});
    if(sel>=0)for(const j of reach(s,sel))o+=`<circle cx="${X(j)}" cy="${Y(j)}" r="11" fill="#ffd23f"/><circle class="h" cx="${X(j)}" cy="${Y(j)}" r="24" data-mv="${sel}-${j}" aria-label="옮기기"/>`}
  return svg(680,700,o)+(v.can('p')?PT.btn('움직일 수 없어 쉬기','data-mv="p"','go'):'')}
window.BOARD_GAMES.diamond=party({id:'diamond',doc:'diamond',name:'다이아몬드 게임',min:2,max:6,single:true,theme:{bg:'light-dark(#5d4690,#2d2148)',deep:'light-dark(#43306d,#1b1230)',ink:'#43306d'},start,moves,play,view,
  setup:n=>({2:'서로 마주 보는 집',3:'하나 건너 집',4:'두 쌍이 마주 보는 집',5:'한 집만 비움',6:'여섯 집 모두 사용'})[n],score:(s,i)=>inG(s,i),note:(s,v)=>v.my?'내 말을 고르고 노란 점을 누르세요. 숫자는 도착한 말이에요.':'숫자는 도착한 말이에요.',
  rules:[['움직이기','말 하나를 옆 칸으로 한 칸 옮기거나, 붙어 있는 말(누구 말이든)을 뛰어넘습니다. 뛰어넘은 뒤 이어서 계속 뛸 수 있어요. 말은 잡히지 않습니다.'],['승리','내 말 10개를 맞은편 집에 먼저 모두 넣으면 이깁니다.'],['막기 방지','30바퀴가 지나도 집에서 나오지 않은 말이 있으면 그 칸은 채운 것으로 칩니다. 150바퀴가 되면 가장 많이 넣은 사람이 이겨요.']],
  tut:[['맞은편 집으로!',D=>D(2,1),'별의 한쪽 끝에 있는 내 말 10개를 맞은편 끝으로 모두 옮기면 이겨요.'],['뛰고 또 뛰기',D=>{const s=start(2);s.b.fill(-1);const at=(x,z)=>ID[x+','+z];s.b[at(0,3)]=0;s.b[at(0,2)]=1;s.b[at(0,0)]=0;s.b[at(1,-2)]=1;s.n=2;return D.s(s,{sel:[at(0,3)+'']})},'붙어 있는 말을 뛰어넘으면 두 칸을 가요. 또 뛸 말이 있으면 한 차례에 계속 이어 뛸 수 있어요.'],['여섯 명까지',D=>D(6,1),'인원에 따라 출발하는 집이 자동으로 정해져요. 사람이 많을수록 가운데가 붐벼서 더 재미있어요.']]});
})();
