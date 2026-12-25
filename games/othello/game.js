// 오델로(리버시): 8×8, 흑 먼저, 둘 곳이 없으면 자동으로 건너뜀
(()=>{
const D=[[0,1],[1,0],[0,-1],[-1,0],[1,1],[1,-1],[-1,1],[-1,-1]],A='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789_-';
const start=()=>{const b=Array(64).fill(0);b[28]=b[35]=1;b[27]=b[36]=2;return{b,turn:0,n:0,win:null,last:-1,pass:false}};
function flips(b,i,t){if(b[i])return[];const p=t+1,out=[];
  for(const[dr,dc]of D){const l=[];let r=(i>>3)+dr,c=(i&7)+dc;while(r>=0&&c>=0&&r<8&&c<8&&b[r*8+c]===3-p){l.push(r*8+c);r+=dr;c+=dc}
    if(l.length&&r>=0&&c>=0&&r<8&&c<8&&b[r*8+c]===p)out.push(...l)}
  return out}
const can=(b,t)=>b.some((_,i)=>flips(b,i,t).length);
const count=(s,t)=>s.b.filter(p=>p===t+1).length;
function play(s,mv){const i=A.indexOf(mv);if(s.win!==null||i<0)return null;const f=flips(s.b,i,s.turn);if(!f.length)return null;
  const b=[...s.b];for(const j of[i,...f])b[j]=s.turn+1;const x={b,turn:1-s.turn,n:s.n+1,win:null,last:i,pass:false};
  if(!can(b,x.turn)){if(can(b,s.turn)){x.turn=s.turn;x.pass=true}else{const a=count(x,0),z=count(x,1);x.win=a>z?0:z>a?1:'D'}}
  return x}
const moves=s=>s.win===null?s.b.flatMap((_,i)=>flips(s.b,i,s.turn).length?[{mv:A[i],to:i}]:[]):[];

const X=i=>40+(i&7)*80,Y=i=>40+(i>>3)*80;
const BASE=`<rect width="640" height="640" fill="#14824a"/><path d="${[1,2,3,4,5,6,7].map(k=>`M0 ${k*80}H640M${k*80} 0V640`).join('')}" stroke="#0a4f2c" stroke-width="4"/>${[[160,160],[480,160],[160,480],[480,480]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="8" fill="#0a4f2c"/>`).join('')}`;
const disc=(x,y,p)=>`<circle cx="${x}" cy="${y+6}" r="33" fill="${p===1?'#e9e4d8':'#0b0c0e'}"/><circle cx="${x}" cy="${y}" r="33" fill="${p===1?'#1b1d21':'#fbf8f0'}"/><circle cx="${x}" cy="${y}" r="25" fill="none" stroke="${p===1?'#3c4048':'#ded7c8'}" stroke-width="3"/>`;
const hint=(i,t)=>`<circle cx="${X(i)}" cy="${Y(i)}" r="13" fill="${t?'#fbf8f0':'#1b1d21'}" opacity=".6"/>`;
function paint(s,{lg={}}={}){let o=BASE;
  if(s.last>=0)o+=`<rect x="${X(s.last)-37}" y="${Y(s.last)-37}" width="74" height="74" fill="#ffd84a" opacity=".55"/>`;
  s.b.forEach((p,i)=>{if(p)o+=`<g data-p="${i}" style="transform-box:fill-box;transform-origin:center">${disc(X(i),Y(i),p)}</g>`});
  for(const i in lg)o+=hint(+i,s.turn);return o}
const pic=(t,x='',last=-1)=>paint({b:[...t.replace(/\s/g,'')].map(c=>'.BW'.indexOf(c)),last})+x;
const row='........';
window.BOARD_GAMES.othello=duel({id:'othello',doc:'othello',name:'오델로',len:1,max:60,sides:['흑','백'],vb:[640,640],
  theme:{bg:'light-dark(#1f57b0,#142f63)',deep:'light-dark(#163f86,#0c1d40)',ink:'#122f66'},
  start,play,moves,paint,
  hits:()=>Array.from({length:64},(_,i)=>({i,x:X(i)-40,y:Y(i)-40,w:80,h:80})),
  chip:s=>`<circle cx="40" cy="40" r="34" fill="${s?'#fbf8f0':'#1b1d21'}" stroke="${s?'#a9a08e':'#8d95a3'}" stroke-width="4"/>`,
  score:(s,t)=>count(s,t),todo:()=>'작은 점이 있는 칸에 놓을 수 있어요.',note:s=>s.pass?`${['백','흑'][s.turn]}이 둘 곳이 없어 ${['흑','백'][s.turn]}이 한 번 더 둡니다.`:'',
  result:s=>`흑 ${count(s,0)}개, 백 ${count(s,1)}개로 끝났어요.`,
  label:(s,i)=>`${(i>>3)+1}행 ${(i&7)+1}열, ${['빈칸','흑돌','백돌'][s.b[i]]}`,
  anim(el,a,s){s.b.forEach((p,i)=>{if(p===a.b[i])return;const e=el.querySelector(`[data-p="${i}"]`);
    if(!a.b[i])e?.animate([{transform:'scale(.6)',opacity:0},{transform:'none',opacity:1}],{duration:160});
    else{const d=Math.max(Math.abs((i>>3)-(s.last>>3)),Math.abs((i&7)-(s.last&7)));e?.animate([{transform:'scaleX(0)'},{transform:'none'}],{duration:220,delay:d*60,fill:'backwards',easing:'ease-out'})}})},
  rules:[['진행','흑이 먼저 둡니다. 상대 돌을 내 돌 사이에 끼울 수 있는 칸에만 놓을 수 있어요.'],['뒤집기','새로 놓은 돌과 이미 있던 내 돌 사이에 한 줄로 끼인 상대 돌은 모두 내 색이 됩니다. 가로, 세로, 대각선 모두 한꺼번에 뒤집혀요.'],['건너뛰기','둘 곳이 없으면 차례가 자동으로 넘어갑니다.'],['승리','둘 다 둘 곳이 없으면 끝나고, 돌이 더 많은 사람이 이깁니다. 같으면 무승부입니다.']],
  tut:[
    ['돌을 뒤집는 싸움',paint(start()),'오델로는 가운데 돌 네 개로 시작해요. 흑이 먼저, 번갈아 돌을 하나씩 놓습니다. 돌은 한 면이 검고 다른 면은 하얘서 뒤집으면 주인이 바뀌어요.'],
    ['끼우면 뒤집혀요',pic(row.repeat(3)+'.BWWW...'+row.repeat(4),hint(29,0)+`<circle cx="${X(29)}" cy="${Y(29)}" r="34" fill="none" stroke="#ffd84a" stroke-width="7"/><path d="M160 400H400M376 380L402 400L376 420" stroke="#ffd84a" stroke-width="9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`),'내 돌과 새로 놓는 돌 사이에 상대 돌을 한 줄로 끼우면 모두 내 색이 돼요. 그림의 노란 원에 흑을 놓으면 백 세 개가 흑이 됩니다.'],
    ['여러 방향도 한꺼번에',pic(row+'.B...B..'+'..W..W..'+'...W.W..'+'.BWWWB..'+row.repeat(3),'',37),'가로, 세로, 대각선을 모두 살펴요. 방금 놓은 돌에서 이어지는 줄마다 끼인 돌이 전부 뒤집힙니다. 한 개도 뒤집을 수 없는 칸에는 놓을 수 없어요.'],
    ['많이 남기면 승리',pic('BBBBBBBB'+'BBWWWBBB'+'BWWWBBWB'+'BWWBWBWB'+'BWBWBWWB'+'BBWBWWWB'+'BWBBBBWB'+'BBBBBBBW'),'둘 곳이 없으면 차례가 자동으로 넘어가요. 둘 다 둘 곳이 없으면 게임이 끝나고, 돌이 더 많은 사람이 이깁니다. 모서리 돌은 절대 뒤집히지 않으니 노려 보세요!']]});
})();
