// 뱀과 사다리: 100번 칸에 먼저 도착하기. 2~6명
(()=>{
const {PC,svg}=PT,LAD={3:22,8:30,17:45,28:55,36:64,51:73,62:81,71:91},SNK={27:5,40:19,54:34,66:47,76:58,89:68,95:75,98:79};
const XY=i=>{if(i<1)return[-30,665];const r=(i-1)/10|0,c=(i-1)%10;return[35+(r%2?9-c:c)*70,665-r*70]};
const start=n=>({pos:Array(n).fill(0),turn:0,last:null,easy:n>4});
const moves=()=>['r'];
function play(s,m,rnd){const d=rnd(6)+1,p=s.turn,a=s.pos[p];let b=a+d;if(b>100)b=s.easy?100:200-b;const c=LAD[b]||SNK[b]||b;s.pos[p]=c;s.last={p,d,a,b,c};if(c===100){s.win=[p];return}if(d!==6)PT.next(s)}
function lad([x1,y1],[x2,y2]){const l=Math.hypot(x2-x1,y2-y1),u=(x2-x1)/l,v=(y2-y1)/l,a=-v*13,b=u*13,n=Math.round(l/26);let o='';for(let i=1;i<n;i++){const x=x1+u*l*i/n,y=y1+v*l*i/n;o+=`M${x-a} ${y-b}L${x+a} ${y+b}`}
  const rail=`M${x1-a} ${y1-b}L${x2-a} ${y2-b}M${x1+a} ${y1+b}L${x2+a} ${y2+b}`;return`<path d="${o}${rail}" stroke="#5b3008" stroke-width="11" stroke-linecap="round"/><path d="${o}${rail}" stroke="#e8a13a" stroke-width="6" stroke-linecap="round"/>`}
function snk([x1,y1],[x2,y2],c){const mx=(x1+x2)/2,my=(y1+y2)/2,l=Math.hypot(x2-x1,y2-y1),a=-(y2-y1)/l*46,b=(x2-x1)/l*46,d=`M${x2} ${y2}Q${(x2+mx)/2+a} ${(y2+my)/2+b} ${mx} ${my}T${x1} ${y1}`;
  return`<path d="${d}" fill="none" stroke="#1d3a1f" stroke-width="22" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="16" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="5" stroke-dasharray="3 14" stroke-linecap="round"/><circle cx="${x1}" cy="${y1}" r="17" fill="${c}" stroke="#1d3a1f" stroke-width="4"/><circle cx="${x1-6}" cy="${y1-4}" r="5" fill="#fff"/><circle cx="${x1+6}" cy="${y1-4}" r="5" fill="#fff"/><circle cx="${x1-6}" cy="${y1-3}" r="2.4" fill="#111"/><circle cx="${x1+6}" cy="${y1-3}" r="2.4" fill="#111"/>`}
const BASE=(()=>{let o='';const col=['#ffe9b8','#fbd0a2','#cfe8c2','#bfe0ea'];for(let i=1;i<=100;i++){const[x,y]=XY(i);o+=`<rect x="${x-35}" y="${y-35}" width="70" height="70" fill="${i===100?'#ffc93c':col[(i*3+((i-1)/10|0))%4]}"/><text x="${x-30}" y="${y-15}" font-size="19" fill="#5a4630" font-weight="600">${i}</text>`}
  for(const k in LAD)o+=lad(XY(+k),XY(LAD[k]));Object.keys(SNK).forEach((k,i)=>o+=snk(XY(+k),XY(SNK[k]),['#4fae5a','#d95f8c','#7d6ad0','#e07b30'][i%4]));return o})();
function view(s,v){let o=BASE;const l=s.last;if(l&&l.a){const[x,y]=XY(l.a);o+=`<circle cx="${x}" cy="${y}" r="20" fill="none" stroke="${PC[l.p]}" stroke-width="5" stroke-dasharray="6 7"/>`}
  const at={};s.pos.forEach((p,i)=>{if(p)(at[p]??=[]).push(i)});for(const p in at){const[x,y]=XY(+p),a=at[p],k=a.length;a.forEach((i,j)=>o+=k>1?PT.disc(x+Math.cos(j/k*6.283-1.57)*16,y+4+Math.sin(j/k*6.283-1.57)*15,14,PC[i]):PT.disc(x,y+3,22,PC[i]))}
  const wait=s.pos.flatMap((p,i)=>p?[]:[i]);
  return svg(700,700,o)+PT.row((l?PT.die(l.d,'','')+`<p>${PT.who(v,l.p)} ${l.a||'출발'} → ${l.b}${l.c>l.b?` <b>사다리로 ${l.c}!</b>`:l.c<l.b?` <b>뱀을 만나 ${l.c}</b>`:''}</p>`:'')+(v.my?PT.btn(l&&l.d===6&&l.p===s.turn?'6! 한 번 더 굴리기':'주사위 굴리기','data-mv="r"','go sr'):''))+(wait.length?PT.row('<span>아직 출발 전:</span>'+wait.map(i=>PT.who(v,i)).join(' ')):'')}
const st=(pos,last)=>({pos,turn:0,last,easy:false,n:pos.length});
window.BOARD_GAMES.snakes=party({id:'snakes',doc:'snakes',name:'뱀과 사다리',min:2,max:6,noundo:true,theme:{bg:'light-dark(#2f7d74,#153f3a)',deep:'light-dark(#1d5a53,#0c2926)',ink:'#1d5a53'},css:'.play .sr{min-height:54px;font-size:18px;padding:8px 24px}.play .die{pointer-events:none}',
  start,moves,play,view,LAD,SNK,setup:n=>n>4?'100을 넘겨도 도착':'100에 딱 맞춰야 도착, 넘치면 되돌아오기',score:(s,i)=>s.pos[i],note:()=>'',end:s=>`주사위 ${s.last.d}, 100번 칸에 도착했어요.`,
  rules:[['진행','주사위를 굴려 나온 수만큼 갑니다. 6이 나오면 한 번 더 굴려요.'],['사다리와 뱀','사다리 아래 칸에 멈추면 위로 올라가고, 뱀 머리에 멈추면 꼬리로 내려갑니다. 지나칠 때는 상관없어요.'],['승리','100번 칸에 가장 먼저 도착하면 이깁니다.']],
  tut:[['주사위를 굴려 위로!',D=>D.s(st([12,26],{p:0,d:4,a:8,b:12,c:12})),'1번 칸에서 시작해 지그재그로 올라가요. 버튼을 누르면 주사위가 굴러가고 말이 저절로 움직입니다.'],['사다리는 올라가고, 뱀은 내려가고',D=>D.s(st([45,34],{p:0,d:2,a:15,b:17,c:45})),'사다리 아래 칸에 멈추면 위로 쭉! 뱀 머리에 멈추면 꼬리까지 미끄러져요.'],['100에 먼저 도착',D=>D(6,3,['r','r','r','r','r','r','r']),'4명까지는 100에 딱 맞아야 하고 넘친 만큼 되돌아와요. 5~6명이면 넘겨도 도착으로 쳐서 더 빨리 끝납니다.']]});
})();
