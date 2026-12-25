// 빙고: 1~25 를 섞은 5×5 판. 돌아가며 숫자를 부른다. 2~8명
(()=>{
const {PC,svg,hit,txt}=PT,NEED={2:5,3:5,4:4,5:4,6:3,7:3,8:3},R=[0,1,2,3,4];
const LN=[...R.map(r=>R.map(c=>r*5+c)),...R.map(c=>R.map(r=>r*5+c)),R.map(k=>k*6),R.map(k=>4+k*4)];
const start=(n,r)=>({b:Array.from({length:n},()=>PT.shuffle(PT.range(25,1),r)),call:[],turn:0});
const moves=s=>PT.range(25,1).filter(x=>!s.call.includes(x)).map(String);
const done=(s,p)=>LN.filter(l=>l.every(i=>s.call.includes(s.b[p][i])));
const lines=(s,p)=>done(s,p).length;
function play(s,m){s.call.push(+m);const w=PT.range(s.n).filter(p=>lines(s,p)>=NEED[s.n]);if(w.length)s.win=w;else PT.next(s)}
function sheet(s,v,p,small){const L=done(s,p),last=s.call.at(-1);let o='<rect width="520" height="520" rx="18" fill="#fffaf0"/>';
  s.b[p].forEach((x,i)=>{const X=10+i%5*100,Y=10+(i/5|0)*100,on=s.call.includes(x);
    o+=`<rect x="${X+4}" y="${Y+4}" width="92" height="92" rx="12" fill="${on?PC[p]:'#f1e3c6'}" ${x===last?'stroke="#ffd23f" stroke-width="9"':''}/>`+txt(X+50,Y+53,x,46,on?'#fff':'#3a2b1c','font-weight="700"')});
  for(const l of L){const a=l[0],b=l[4];o+=`<path d="M${60+a%5*100} ${60+(a/5|0)*100}L${60+b%5*100} ${60+(b/5|0)*100}" stroke="#1b1b22" stroke-width="9" stroke-linecap="round" opacity=".5"/>`}
  if(!small)s.b[p].forEach((x,i)=>o+=hit(10+i%5*100,10+(i/5|0)*100,100,100,`data-mv="${x}"`,`${x} 부르기`));
  return svg(520,520,o,small?'mini':'')}
function view(s,v){const last=s.call.length?`<p>방금 부른 숫자 <b class="lastn">${s.call.at(-1)}</b> <small>지금까지 ${s.call.length}개</small></p>`:'<p>아직 부른 숫자가 없어요.</p>';
  if(v.over&&s.win?.length)return last+(v.me>=0&&!s.win.includes(v.me)?sheet(s,v,v.me,true):'')+s.win.map(p=>`<p>${PT.who(v,p)} ${lines(s,p)}줄</p>${sheet(s,v,p,true)}`).join('');
  const all=`<div class="box called">${PT.range(25,1).map(x=>`<span class="${s.call.includes(x)?'on':''}">${x}</span>`).join('')}</div>`;
  if(v.me<0)return last+all+'<p>각자의 판은 본인에게만 보여요. 끝나면 이긴 판을 보여 줍니다.</p>';
  return last+sheet(s,v,v.me)}
const fix=(call,x={})=>D=>{const s=start(2,PT.mk(4));s.n=2;s.b[0]=[7,13,2,21,18,11,4,25,9,16,1,20,10,14,6,23,8,17,5,12,19,3,22,15,24];s.call=call;return D.s(Object.assign(s,x))};
window.BOARD_GAMES.bingo=party({id:'bingo',doc:'bingo',name:'빙고',min:2,max:8,hidden:true,theme:{bg:'light-dark(#b0413e,#5b1f1e)',deep:'light-dark(#832b29,#3a1110)',ink:'#832b29'},css:'.play .lastn{font:400 34px/1 "Do Hyeon",sans-serif;background:#ffd23f;color:#3a1110;border-radius:10px;padding:2px 12px;margin:0 4px}.play .mini{max-width:280px}.called{display:grid;grid-template-columns:repeat(5,1fr);gap:6px;max-width:340px}.called span{text-align:center;font-size:20px;padding:6px 0;border-radius:8px;background:#fff2}.called .on{background:#fff6e6;color:#832b29;font-weight:700}',
  start,moves,play,view,lines,setup:n=>`${NEED[n]}줄을 먼저 만들면 승리`,score:lines,note:(s,v)=>`${NEED[s.n]}줄 먼저! `+(v.my?'부를 숫자를 누르세요.':'이름 옆 숫자는 완성한 줄이에요.'),end:s=>s.win.length>1?`${s.win.length}명이 같은 숫자로 함께 빙고!`:'빙고!',
  rules:[['준비','1부터 25까지 숫자가 섞인 5×5 판을 각자 받습니다. 다른 사람 판은 보이지 않아요.'],['진행','돌아가며 숫자를 하나씩 부르면 모두의 판에서 그 숫자가 지워집니다.'],['승리','가로, 세로, 대각선으로 다섯 칸이 모두 지워지면 한 줄입니다. 정해진 줄 수를 먼저 채우면 이기고, 같은 숫자로 여러 명이 채우면 함께 이겨요.']],
  tut:[['돌아가며 숫자를 불러요',fix([10]),'내 차례에 내 판의 숫자를 하나 누르면 모두의 판에서 그 숫자가 지워져요.'],['다섯 칸이면 한 줄',fix([10,7,4,5,24,1,20,14,6]),'가로, 세로, 대각선 어느 쪽이든 다섯 칸이 지워지면 한 줄이에요. 여러 줄에 걸친 숫자를 노려 보세요.'],['먼저 채우면 빙고!',D=>`<div class="box"><p>2~3명은 5줄<br>4~5명은 4줄<br>6~8명은 3줄</p></div>`+fix([10,7,4,5,24,1,20,14,6,18,9,8,19,13,3,2,25,22],{win:[0]})(D),'인원에 따라 필요한 줄 수가 자동으로 정해져요. 남의 판은 볼 수 없으니 이름 옆의 줄 수를 살펴보세요.']]});
})();
