// 만칼라: 칼라(Kalah) 규칙, 구멍 6개씩, 구슬 4개씩
(()=>{
// 칸 번호: 0~5 먼저 두는 편 구멍, 6 그 편 창고, 7~12 상대 구멍, 13 상대 창고. 번호 순서(시계 반대 방향)로 뿌린다
const SEEDS=4,A='ABCDEFGHIJKLM',MAX=400;
const mine=(i,t)=>t?i>6&&i<13:i>=0&&i<6,shop=t=>t?13:6;
const start=()=>({b:Array.from({length:14},(_,i)=>i%7===6?0:SEEDS),turn:0,n:0,win:null,last:null,again:false,got:0});
function sow(s,i){ // 구슬을 하나씩 뿌리는 장면들과 마지막 칸
  const b=[...s.b],fr=[],skip=shop(1-s.turn);let h=b[i],j=i;b[i]=0;fr.push([...b]);
  while(h){j=(j+1)%14;if(j===skip)continue;b[j]++;h--;fr.push([...b])}
  return{b,fr,end:j}}
function play(s,mv){const i=A.indexOf(mv);if(s.win!==null||!mine(i,s.turn)||!s.b[i])return null;
  const{b,end}=sow(s,i),t=s.turn,x={b,turn:1-t,n:s.n+1,win:null,last:{from:i,to:end},again:false,got:0};
  if(end===shop(t)){x.turn=t;x.again=true}
  else if(mine(end,t)&&b[end]===1&&b[12-end]){x.got=b[12-end]+1;b[shop(t)]+=x.got;b[end]=b[12-end]=0}
  const sum=k=>b.reduce((n,v,j)=>n+(mine(j,k)?v:0),0);
  if(!sum(0)||!sum(1)){for(const k of[0,1]){b[shop(k)]+=sum(k);for(let j=0;j<14;j++)if(mine(j,k))b[j]=0}
    x.again=false;x.win=b[6]>b[13]?0:b[13]>b[6]?1:'D'}
  else if(x.n>=MAX)x.win='D';
  return x}
const moves=s=>s.win===null?[0,1,2,3,4,5].map(k=>k+s.turn*7).filter(i=>s.b[i]).map(i=>({mv:A[i],to:i})):[];

const at=(i,f)=>{if(f)i=(i+7)%14;return i===6?[748,270]:i===13?[52,270]:i<6?[150+i*100,392]:[150+(12-i)*100,148]};
const GEM=['#ff6f59','#ffd166','#4fc3d9','#f7f3e8','#a7d65c','#d78ae8'];
const BASE=`<rect width="800" height="540" fill="#6b3517"/><rect x="6" y="50" width="788" height="440" rx="70" fill="#a8622d"/><path d="M40 120Q260 96 420 122T760 116M40 268Q240 288 430 266T760 274M50 430Q280 410 460 434T750 422" stroke="#8a4c1e" stroke-width="5" fill="none" opacity=".6"/>`;
const seeds=(n,x,y,rx,ry)=>{let o='';for(let k=0;k<n;k++){const r=Math.sqrt((k+.5)/Math.max(n,5)),a=k*2.39996+.6,cx=(x+Math.cos(a)*r*rx).toFixed(1),cy=(y+Math.sin(a)*r*ry).toFixed(1);o+=`<circle cx="${cx}" cy="${cy}" r="16" fill="${GEM[k%6]}" stroke="#3a1a08" stroke-width="2.5"/><circle cx="${cx-5}" cy="${cy-5}" r="4.5" fill="#fff" opacity=".75"/>`}return o};
function paint(s,{lg={},flip=false}={}){let o=BASE;
  s.b.forEach((n,i)=>{const[x,y]=at(i,flip),st=i%7===6,z=lg[i],low=y>270,l=s.last&&s.last.to===i;
    o+=`<ellipse cx="${x}" cy="${y}" rx="${st?42:44}" ry="${st?168:86}" fill="#4a210c" stroke="${z?'#ffe27a':l?'#ffffff':'#7d4319'}" stroke-width="${z?8:l?5:4}"/>`+seeds(n,x,y,st?25:26,st?135:62);
    const ty=st?(x>400?482:88):low?524:36;o+=st?`<circle cx="${x}" cy="${ty-14}" r="31" fill="#fff6e6"/>`:'';
    o+=`<text x="${x}" y="${ty}" text-anchor="middle" font-family="Do Hyeon,sans-serif" font-size="42" fill="${st?'#4a210c':'#fff6e6'}">${n}</text>`});
  return o}
const pic=(b,x='')=>paint({b,last:null})+x;
const arc=(a,b,h)=>{const[x1,y1]=at(a),[x2,y2]=at(b);return`<path d="M${x1} ${y1}Q${(x1+x2)/2} ${(y1+y2)/2-h} ${x2} ${y2}" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-dasharray="2 15"/><circle cx="${x2}" cy="${y2}" r="17" fill="none" stroke="#fff" stroke-width="7"/>`};
const ring=i=>{const[x,y]=at(i);return`<ellipse cx="${x}" cy="${y}" rx="${i%7===6?42:44}" ry="${i%7===6?168:86}" fill="none" stroke="#ffe27a" stroke-width="10"/>`};
window.BOARD_GAMES.mancala=duel({id:'mancala',doc:'mancala',name:'만칼라',len:1,max:MAX,sides:['산호','바다'],flip:true,vb:[800,540],wide:760,
  theme:{bg:'light-dark(#b04a14,#5a260b)',deep:'light-dark(#87360c,#371606)',ink:'#6e2b08'},
  start,play,moves,paint,
  frames:(a,mv)=>{const i=A.indexOf(mv);return sow(a,i).fr.map(b=>({b,last:null}))},
  hits:f=>[0,1,2,3,4,5,7,8,9,10,11,12].map(i=>{const[x,y]=at(i,f);return{i,x:x-50,y:y>270?270:0,w:100,h:270}}),
  chip:s=>`<circle cx="40" cy="40" r="33" fill="${s?'#4fc3d9':'#ff6f59'}" stroke="#3a1a08" stroke-width="4"/><circle cx="29" cy="28" r="9" fill="#fff" opacity=".75"/>`,
  score:(s,t)=>s.b[shop(t)],
  todo:()=>'노란 테두리 구멍을 누르면 구슬을 뿌립니다.',
  note:s=>s.again?'창고에서 끝나서 한 번 더 둡니다!':s.got?`${['바다','산호'][s.turn]} 편이 구슬 ${s.got}개를 가져갔어요.`:'',
  result:s=>`구슬 ${s.b[6]} 대 ${s.b[13]}개로 끝났어요.`,
  label:(s,i)=>`${i<6?'산호':'바다'} 편 ${i%7+1}번 구멍, 구슬 ${s.b[i]}개`,
  rules:[['뿌리기','산호가 먼저 둡니다. 내 구멍 하나의 구슬을 모두 집어 시계 반대 방향으로 한 칸에 하나씩 놓아요. 내 창고에는 넣고 상대 창고는 건너뜁니다.'],['한 번 더','마지막 구슬이 내 창고에 들어가면 한 번 더 둡니다.'],['가져가기','마지막 구슬이 비어 있던 내 구멍에 들어가고 맞은편에 구슬이 있으면, 그 구슬과 맞은편 구슬을 모두 내 창고에 넣습니다.'],['승리','한쪽 구멍이 모두 비면 끝나고, 남은 구슬은 그 구멍 주인의 창고로 갑니다. 창고에 구슬이 더 많은 사람이 이겨요.']],
  tut:[
    ['구슬을 모으는 게임',pic(start().b,ring(6)),'구멍마다 구슬 네 개로 시작해요. 아래쪽 여섯 구멍이 내 구멍, 오른쪽 큰 칸이 내 창고입니다. 창고에 구슬을 더 많이 모으면 이겨요. 온라인에서는 내 구멍이 항상 아래쪽에 보여요.'],
    ['하나씩 뿌리기',pic([4,0,5,5,5,5,0,4,4,4,4,4,4,0],ring(1)+arc(1,2,60)+arc(2,3,60)+arc(3,4,60)+arc(4,5,60)),'내 구멍 하나를 누르면 구슬을 모두 집어 오른쪽으로 돌며 한 칸에 하나씩 놓아요. 내 창고에도 하나를 넣고, 상대 창고는 건너뜁니다.'],
    ['창고에서 끝나면 한 번 더',pic([4,4,0,5,5,5,1,4,4,4,4,4,4,0],ring(6)+arc(2,3,60)+arc(3,4,60)+arc(4,5,60)+arc(5,6,120)),'마지막 구슬이 내 창고에 쏙 들어가면 한 번 더 둘 수 있어요. 잘 세면 몇 번이고 이어서 둘 수 있습니다.'],
    ['빈 구멍에서 끝나면 가져가기',pic([0,3,1,0,6,2,8,2,1,5,3,4,0,7],ring(3)+ring(9)+arc(2,3,70)),'마지막 구슬이 비어 있던 내 구멍에 들어가면, 맞은편 구슬까지 모두 내 창고로 가져와요. 그림에서는 맞은편 5개와 내 1개를 더해 6개를 얻습니다.'],
    ['끝나는 때',pic([0,0,0,0,0,0,26,0,2,0,1,0,0,19]),'한쪽 구멍 여섯 개가 모두 비면 게임이 끝나요. 남은 구슬은 그 구멍 주인의 창고로 들어갑니다. 창고에 구슬이 더 많은 사람이 승리!']]});
})();
