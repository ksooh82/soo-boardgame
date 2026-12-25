// 사목: 위에서 떨어뜨려 네 개 잇기. 인원에 따라 판 크기가 달라짐
(()=>{
const {PC,svg,hit,disc}=PT,SZ={2:[7,6],3:[9,7],4:[10,8]};
const start=n=>{const[w,h]=SZ[n];return{w,h,b:Array(w*h).fill(-1),turn:0,last:-1,line:null}};
const moves=s=>Array.from({length:s.w},(_,c)=>c).filter(c=>s.b[c]<0).map(c=>'c'+c);
function play(s,m){const c=+m.slice(1),{w,h,b}=s;let r=h-1;while(b[r*w+c]>=0)r--;const p=s.turn;b[r*w+c]=p;s.last=r*w+c;
  for(const[dr,dc]of[[0,1],[1,0],[1,1],[1,-1]]){const l=[[r,c]];for(const k of[1,-1])for(let y=r+dr*k,x=c+dc*k;y>=0&&x>=0&&y<h&&x<w&&b[y*w+x]===p;y+=dr*k,x+=dc*k)k>0?l.push([y,x]):l.unshift([y,x]);
    if(l.length>3){s.win=[p];s.line=[l[0],l.at(-1)];return}}
  if(!moves(s).length)s.win=[];else PT.next(s)}
function view(s,v){const W=s.w*100,H=s.h*100;let o=`<defs><mask id="c4m"><rect width="${W}" height="${H}" fill="#fff"/>${s.b.map((_,i)=>`<circle cx="${i%s.w*100+50}" cy="${(i/s.w|0)*100+50}" r="39" fill="#000"/>`).join('')}</mask></defs><rect width="${W}" height="${H}" y="90" fill="#4a3a28"/>`;
  s.b.forEach((p,i)=>{if(p>=0)o+=`<circle cx="${i%s.w*100+50}" cy="${(i/s.w|0)*100+140}" r="43" fill="${PC[p]}"/><circle cx="${i%s.w*100+50}" cy="${(i/s.w|0)*100+140}" r="28" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="6"/>`});
  o+=`<g transform="translate(0 90)"><rect width="${W}" height="${H}" fill="#efe0b8" mask="url(#c4m)"/>`;
  if(s.last>=0)o+=`<circle cx="${s.last%s.w*100+50}" cy="${(s.last/s.w|0)*100+50}" r="42" fill="none" stroke="#1b3569" stroke-width="8"/>`;
  if(s.line){const[a,b]=s.line;o+=`<path d="M${a[1]*100+50} ${a[0]*100+50}L${b[1]*100+50} ${b[0]*100+50}" stroke="#1b3569" stroke-width="16" stroke-linecap="round"/>`}o+='</g>';
  for(let c=0;c<s.w;c++)o+=(v.can('c'+c)?`<path d="M${c*100+26} 26h48l-24 40z" fill="${PC[s.turn]}" stroke="#fff" stroke-width="5" stroke-linejoin="round"/>`:'')+hit(c*100,0,100,H+90,`data-mv="c${c}"`,`${c+1}번째 줄`);
  return svg(W,H+90,o)}
const pic=(rows,x={})=>D=>D.s({w:7,h:6,b:[...rows.join('')].map(c=>'.rb'.indexOf(c)-1),turn:0,last:-1,line:null,n:2,...x});
window.BOARD_GAMES.connect4=party({id:'connect4',doc:'connect4',name:'사목',min:2,max:4,theme:{bg:'light-dark(#274b8f,#14264a)',deep:'light-dark(#1b3569,#0c1831)',ink:'#1b3569'},start,moves,play,view,
  setup:n=>`가로 ${SZ[n][0]}칸, 세로 ${SZ[n][1]}칸 판`,note:(s,v)=>v.my?'돌을 떨어뜨릴 줄을 누르세요.':'',
  rules:[['진행','돌아가며 한 줄을 골라 돌을 떨어뜨립니다. 돌은 그 줄의 가장 아래 빈칸까지 내려가요.'],['승리','가로, 세로, 대각선으로 내 돌 네 개를 먼저 이으면 이깁니다. 판이 다 차면 무승부입니다.']],
  tut:[['줄을 골라 떨어뜨려요',pic(['.......','.......','.......','.......','...b...','..rrb..']),'세워진 판의 위쪽 화살표를 누르면 돌이 아래로 떨어져 쌓여요. 아래가 비어 있는 곳에는 놓을 수 없어요.'],
    ['네 개를 이으면 승리',pic(['.......','.......','....r..','...rb..','..rbb..','.rbrbb.'],{line:[[5,1],[2,4]]}),'가로, 세로, 대각선 어느 쪽이든 내 돌 네 개를 먼저 이으면 이겨요. 상대가 세 개를 이었다면 얼른 막으세요!'],
    ['세 명, 네 명도 함께',D=>D(4,3,['c4','c5','c4','c3','c5','c6','c2','c4']),'사람이 늘면 판이 자동으로 넓어져요. 3명은 9×7, 4명은 10×8 판에서 합니다.']]});
})();
