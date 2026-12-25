// 체커: 8×8 영국식(잉글리시 드래프츠). 잡을 수 있으면 반드시 잡고, 왕은 한 칸씩 앞뒤로 움직임
(()=>{
// 규칙 설정
const QUIET=80,REPEAT=3,MAX=400; // 잡기·졸 이동 없이 이어진 수(양쪽 합), 같은 모양 반복, 최대 수
const A='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789_-';
const own=(p,t)=>t?p==='w'||p==='W':p==='r'||p==='R';
const start=()=>({b:Array.from({length:64},(_,i)=>((i>>3)+i)%2?i<24?'w':i>39?'r':'.':'.'),turn:0,n:0,win:null,chain:-1,last:null,quiet:0,seen:{}});
const go=(i,dr,dc)=>{const r=(i>>3)+dr,c=(i&7)+dc;return r<0||c<0||r>7||c>7?-1:r*8+c};
const dirs=p=>p==='r'?[[-1,-1],[-1,1]]:p==='w'?[[1,-1],[1,1]]:[[-1,-1],[-1,1],[1,-1],[1,1]];
function from(b,i,t,take){const o=[];for(const[r,c]of dirs(b[i])){const a=go(i,r,c);if(a<0)continue;
  if(!take){if(b[a]==='.')o.push({mv:A[i]+A[a],from:i,to:a})}
  else if(own(b[a],1-t)){const j=go(i,2*r,2*c);if(j>=0&&b[j]==='.')o.push({mv:A[i]+A[j],from:i,to:j,take:true,over:a})}}return o}
function gen(s){const all=k=>s.b.flatMap((p,i)=>own(p,s.turn)?from(s.b,i,s.turn,k):[]);
  if(s.chain>=0)return from(s.b,s.chain,s.turn,true);const j=all(true);return j.length?j:all(false)}
const moves=s=>s.win===null?gen(s):[];
function play(s,mv){if(s.win!==null)return null;const m=gen(s).find(x=>x.mv===mv);if(!m)return null;
  const b=[...s.b],p=b[m.from];b[m.from]='.';if(m.take)b[m.over]='.';
  const up=p==='r'&&m.to<8||p==='w'&&m.to>55;b[m.to]=up?p.toUpperCase():p;
  const x={b,turn:s.turn,n:s.n+1,win:null,chain:-1,last:{from:m.from,to:m.to,over:m.over??-1},quiet:m.take||p==='r'||p==='w'?0:s.quiet+1,seen:s.seen};
  if(m.take&&!up&&from(b,m.to,s.turn,true).length){x.chain=m.to;return x} // 왕이 되면 그 차례는 끝
  x.turn=1-s.turn;
  if(!gen(x).length)x.win=s.turn;
  else{const k=b.join('')+x.turn;x.seen=x.quiet?{...s.seen,[k]:(s.seen[k]||0)+1}:{[k]:1};if(x.seen[k]>=REPEAT||x.quiet>=QUIET||x.n>=MAX)x.win='D'}
  return x}

const V=(i,f)=>f?63-i:i,X=(i,f)=>40+(V(i,f)&7)*80,Y=(i,f)=>40+(V(i,f)>>3)*80;
const BASE='<rect width="640" height="640" fill="#f3dfbd"/>'+Array.from({length:64},(_,i)=>((i>>3)+i)%2?`<rect x="${(i&7)*80}" y="${(i>>3)*80}" width="80" height="80" fill="#7b4668"/>`:'').join('');
const COL={r:['#d93a26','#8e1d10','#f4705d'],w:['#fff7e8','#b9a888','#dccdb0']};
const man=(x,y,p)=>{const[a,d,l]=COL[p.toLowerCase()],k=p==='R'||p==='W';
  return`<ellipse cx="${x}" cy="${y+8}" rx="32" ry="31" fill="${d}"/><circle cx="${x}" cy="${y}" r="32" fill="${a}"/><circle cx="${x}" cy="${y}" r="24" fill="none" stroke="${k?'none':l}" stroke-width="4"/>${k?`<path d="M${x-20} ${y+14}L${x-23} ${y-11}L${x-10} ${y}L${x} ${y-18}L${x+10} ${y}L${x+23} ${y-11}L${x+20} ${y+14}Z" fill="#ffc93c" stroke="#5d3500" stroke-width="3" stroke-linejoin="round"/>`:''}`};
function paint(s,{lg={},sel=-1,flip=false}={}){let o=BASE;const l=s.last;
  if(l)for(const i of[l.from,l.to])o+=`<rect x="${X(i,flip)-40}" y="${Y(i,flip)-40}" width="80" height="80" fill="#ffd84a" opacity=".38"/>`;
  if(l&&l.over>=0)o+=`<path d="M${X(l.over,flip)-13} ${Y(l.over,flip)-13}l26 26m0-26l-26 26" stroke="#ffd84a" stroke-width="7" stroke-linecap="round"/>`;
  s.b.forEach((p,i)=>{if(p==='.')return;const x=X(i,flip),y=Y(i,flip);
    if(i===sel)o+=`<circle cx="${x}" cy="${y+3}" r="39" fill="#ffd84a"/>`;
    o+=`<g data-p="${i}">${man(x,y,p)}</g>`;if(lg[i]?.kind==='own'&&i!==sel)o+=`<circle cx="${x}" cy="${y+2}" r="36" fill="none" stroke="#ffd84a" stroke-width="5"/>`});
  for(const i in lg)if(lg[i].kind!=='own')o+=spot(+i,lg[i].kind==='take',flip);
  return o}
const spot=(i,t,f)=>`<circle cx="${X(i,f)}" cy="${Y(i,f)}" r="${t?22:16}" fill="${t?'#ff5b3e':'#ffd84a'}" stroke="#fff" stroke-width="5"/>`;
const arrow=(a,b)=>{const x1=X(a),y1=Y(a),x2=X(b),y2=Y(b),l=Math.hypot(x2-x1,y2-y1),u=(x2-x1)/l,v=(y2-y1)/l,x=x2-u*26,y=y2-v*26;return`<path d="M${x1+u*36} ${y1+v*36}L${x} ${y}M${x-u*20-v*14} ${y-v*20+u*14}L${x} ${y}L${x-u*20+v*14} ${y-v*20-u*14}" fill="none" stroke="#ffd84a" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>`};
const pic=(o,x='')=>{const b=Array(64).fill('.');for(const i in o)b[i]=o[i];return paint({b,last:null})+x};
const left=(s,t)=>s.b.filter(p=>own(p,t)).length;
window.BOARD_GAMES.checkers=duel({id:'checkers',doc:'checkers',name:'체커',len:2,max:MAX,sides:['빨강','하양'],flip:true,vb:[640,640],
  theme:{bg:'light-dark(#6a2f5c,#3a1932)',deep:'light-dark(#4c1f42,#240e1f)',ink:'#481c3e'},
  start,play,moves,paint,
  hits:f=>Array.from({length:64},(_,i)=>i).filter(i=>((i>>3)+i)%2).map(i=>({i,x:X(i,f)-40,y:Y(i,f)-40,w:80,h:80})),
  chip:s=>man(40,38,s?'w':'r'),score:left,
  todo:(s,sel)=>s.chain>=0?'더 잡을 수 있어요. 같은 말로 계속 잡으세요.':gen(s)[0]?.take?'잡을 수 있는 말이 있으면 꼭 잡아야 해요.':sel>=0?'표시된 칸으로 움직이세요.':'테두리가 있는 말을 고르세요.',
  note:()=>'',result:s=>s.win==='D'?'승부가 나지 않아 비겼어요.':left(s,1-s.win)?'상대가 움직일 말이 없어요.':'상대 말을 모두 잡았어요.',
  label:(s,i)=>`${(i>>3)+1}행 ${(i&7)+1}열, ${{'.':'빈칸',r:'빨강 말',R:'빨강 왕',w:'하양 말',W:'하양 왕'}[s.b[i]]}`,
  anim(el,a,s,f){const l=s.last;el.querySelector(`[data-p="${l.to}"]`)?.animate([{transform:`translate(${X(l.from,f)-X(l.to,f)}px,${Y(l.from,f)-Y(l.to,f)}px)`},{transform:'none'}],{duration:230,easing:'ease-out'})},
  rules:[['움직이기','빨강이 먼저 둡니다. 말은 어두운 칸 위에서 대각선 앞으로 한 칸 움직여요.'],['잡기','대각선 앞의 상대 말 바로 뒤가 비어 있으면 뛰어넘어 잡습니다. 잡을 수 있으면 반드시 잡아야 하고, 이어서 더 잡을 수 있으면 계속 잡아야 해요. 잡는 길이 여럿이면 마음대로 고릅니다.'],['왕','반대편 끝줄에 닿으면 왕이 되고 그 차례는 끝납니다. 왕은 앞뒤 대각선으로 한 칸씩 움직이고 잡을 수 있어요.'],['승패','상대 말을 모두 잡거나 상대가 움직일 수 없으면 이깁니다. 같은 모양이 세 번 나오거나, 잡기와 일반 말의 이동 없이 각자 40수씩 지나면 무승부입니다.']],
  tut:[
    ['대각선 위의 싸움',paint(start()),'체커는 각자 말 12개로 시작해요. 빨강이 먼저 두고, 말은 어두운 칸으로만 다닙니다. 온라인에서는 내 말이 항상 아래쪽에 보여요.'],
    ['앞으로 한 칸씩',pic({42:'r',12:'w',44:'r'},arrow(42,33)+arrow(42,35)),'말은 대각선 앞으로 한 칸씩 움직여요. 뒤로는 갈 수 없습니다. 움직일 말을 누르고 표시된 칸을 누르세요.'],
    ['뛰어넘어 잡기',pic({51:'r',42:'w',26:'w',12:'w'},arrow(51,33)+arrow(33,19)),'앞에 있는 상대 말 뒤가 비어 있으면 뛰어넘어 잡아요. 잡을 수 있으면 꼭 잡아야 합니다. 그림처럼 또 잡을 수 있으면 한 차례에 이어서 잡아요.'],
    ['끝까지 가면 왕',pic({1:'R',28:'R',44:'w',55:'w'},arrow(28,19)+arrow(28,21)+arrow(28,35)+arrow(28,37)),'반대편 끝줄에 닿은 말은 왕관을 쓴 왕이 돼요. 왕은 앞뒤 대각선으로 모두 움직입니다. 상대 말을 다 잡거나 못 움직이게 하면 승리!']]});
})();
