// 길막기: 말을 옮기거나 벽을 세워 먼저 건너편에 닿기. 2~4명
(()=>{
const {PC,svg,hit,disc}=PT,N=9,W0={2:10,3:7,4:5},DIR=[[-1,0],[0,1],[1,0],[0,-1]];
const SEAT={2:[0,1],3:[0,2,1],4:[0,2,1,3]}; // 0 아래→위, 1 위→아래, 2 왼쪽→오른쪽, 3 오른쪽→왼쪽
const ST=[76,4,36,44],goal=(t,i)=>[i<9,i>71,i%9===8,i%9===0][t];
const start=n=>({side:SEAT[n],pos:SEAT[n].map(t=>ST[t]),left:SEAT[n].map(()=>W0[n]),h:Array(64).fill(0),v:Array(64).fill(0),turn:0,last:''});
// h[r*8+c]: (r,c)-(r+1,c) 와 (r,c+1)-(r+1,c+1) 사이를 막는 가로벽
function open(s,i,d){const r=i/9|0,c=i%9,y=r+DIR[d][0],x=c+DIR[d][1];if(y<0||x<0||y>8||x>8)return -1;
  if(d===0||d===2){const q=Math.min(r,y);if(c<8&&s.h[q*8+c]||c>0&&s.h[q*8+c-1])return -1}else{const q=Math.min(c,x);if(r<8&&s.v[r*8+q]||r>0&&s.v[(r-1)*8+q])return -1}
  return y*9+x}
function steps(s){const me=s.pos[s.turn],o=new Set;for(let d=0;d<4;d++){const j=open(s,me,d);if(j<0)continue;if(!s.pos.includes(j)){o.add(j);continue}
    const k=open(s,j,d);if(k>=0&&!s.pos.includes(k))o.add(k);else for(const e of[(d+1)%4,(d+3)%4]){const k=open(s,j,e);if(k>=0&&!s.pos.includes(k))o.add(k)}}return[...o]}
const path=(s,p)=>{const q=[s.pos[p]],seen=new Set(q);for(const i of q){if(goal(s.side[p],i))return true;for(let d=0;d<4;d++){const j=open(s,i,d);if(j>=0&&!seen.has(j)){seen.add(j);q.push(j)}}}return false};
function wallOk(s,t,i){if(!s.left[s.turn]||s.h[i]||s.v[i])return false;const c=i%8,a=t==='h'?s.h:s.v;
  if(t==='h'?(c&&a[i-1]||c<7&&a[i+1]):(i>7&&a[i-8]||i<56&&a[i+8]))return false;
  a[i]=1;const ok=s.pos.every((_,p)=>path(s,p));a[i]=0;return ok}
const legal=(s,m)=>m==='p'?!steps(s).length:m[0]==='m'?steps(s).includes(+m.slice(1)):'hv'.includes(m[0])&&/^\d+$/.test(m.slice(1))&&+m.slice(1)<64&&wallOk(s,m[0],+m.slice(1));
const moves=s=>{const o=steps(s).map(i=>'m'+i);for(let i=0;i<64;i++)for(const t of'hv')if(wallOk(s,t,i))o.push(t+i);return o.length?o:['p']};
function play(s,m){const i=+m.slice(1);s.last=m;if(m[0]==='m'){s.pos[s.turn]=i;if(goal(s.side[s.turn],i)){s.win=[s.turn];return}}else if(m!=='p'){s[m[0]][i]=s.turn+1;s.left[s.turn]--}PT.next(s)}
const wl=(t,i,c,e='')=>{const r=i/8|0,k=i%8;return t==='h'?`<rect x="${k*70+16}" y="${r*70+73}" width="128" height="14" rx="5" fill="${c}" stroke="#2a1608" stroke-width="3" ${e}/>`:`<rect x="${k*70+73}" y="${r*70+16}" width="14" height="128" rx="5" fill="${c}" stroke="#2a1608" stroke-width="3" ${e}/>`};
function view(s,v){const t=v.ui.t||'m';let o='<rect width="650" height="650" fill="#5b3519"/>';
  for(let i=0;i<81;i++){const x=i%9*70+15,y=(i/9|0)*70+15;let f='#c98d4f';s.side.forEach((d,p)=>{if(goal(d,i)&&(v.me<0||p===v.me))f=PC[p]});
    o+=`<rect x="${x}" y="${y}" width="60" height="60" rx="6" fill="#c98d4f"/>`+(f!=='#c98d4f'?`<rect x="${x}" y="${y}" width="60" height="60" rx="6" fill="${f}" opacity=".45"/>`:'')}
  for(const k of'hv')s[k].forEach((p,i)=>{if(p)o+=wl(k,i,PC[p-1])});
  s.pos.forEach((i,p)=>o+=disc(i%9*70+45,(i/9|0)*70+43,24,PC[p]));
  if(v.my&&t==='m')for(const i of steps(s))o+=`<circle cx="${i%9*70+45}" cy="${(i/9|0)*70+45}" r="13" fill="#fff" stroke="${PC[s.turn]}" stroke-width="6"/>`+hit(i%9*70+10,(i/9|0)*70+10,70,70,`data-mv="m${i}"`,'이동');
  if(v.my&&t!=='m'){for(let i=0;i<64;i++)o+=wallOk(s,t,i)?`<circle cx="${i%8*70+80}" cy="${(i/8|0)*70+80}" r="6" fill="#fff"/>`+hit(i%8*70+45,(i/8|0)*70+45,70,70,`data-set="w=${i}" data-keep="1"`,'벽 자리'):'';
    if(v.ui.w!==undefined&&wallOk(s,t,+v.ui.w))o+=`<g pointer-events="none">${wl(t,+v.ui.w,'#ffd23f')}</g>`}
  const B=(k,l,d)=>PT.btn(l,`data-set="t=${k}" data-keep="1" ${d?'disabled':''}`,t===k?'go':'');
  return svg(650,650,o)+(v.my?PT.row(B('m','말 옮기기')+B('h','가로벽',!s.left[s.turn])+B('v','세로벽',!s.left[s.turn]))+(t!=='m'?PT.btn(v.ui.w===undefined?'벽을 세울 점을 누르세요':'여기에 벽 세우기',v.ui.w===undefined?'disabled':`data-mv="${t}${v.ui.w}"`,'go'):'')+(v.can('p')?PT.btn('갈 곳이 없어 쉬기','data-mv="p"','go'):''):'')}
const st=(pos,h,v,x)=>({side:[0,1],pos,left:[10-h.length,10-v.length],h:Array.from({length:64},(_,i)=>+h.includes(i)),v:Array.from({length:64},(_,i)=>2*v.includes(i)),turn:0,last:'',n:2,...x});
window.BOARD_GAMES.gilmak=party({id:'gilmak',doc:'gilmak',name:'길막기',min:2,max:4,theme:{bg:'light-dark(#7c4a22,#3f2511)',deep:'light-dark(#57310f,#271505)',ink:'#57310f'},start,moves,legal,play,view,
  setup:n=>`벽 ${W0[n]}개씩${n>2?', 위아래와 양옆에서 출발':''}`,score:(s,i)=>s.left[i],note:(s,v)=>v.my?'색칠된 건너편 줄에 먼저 닿으세요. 숫자는 남은 벽이에요.':'숫자는 남은 벽이에요.',
  rules:[['한 차례','말을 한 칸 옮기거나 벽 하나를 세웁니다. 벽은 두 칸 길이예요.'],['뛰어넘기','다른 말이 바로 앞에 있으면 뛰어넘습니다. 그 뒤가 막혔으면 옆으로 비켜 갈 수 있어요.'],['벽','벽끼리 겹치거나 엇갈릴 수 없고, 누구든 목표로 가는 길을 완전히 막을 수 없습니다.'],['승리','출발한 줄의 건너편 줄에 먼저 닿으면 이깁니다.']],
  tut:[['건너편으로 먼저!',D=>D.s(st([49,31],[],[])),'내 말을 반대쪽 색칠된 줄까지 먼저 보내면 이겨요. 차례마다 한 칸 옮기거나 벽을 하나 세웁니다.'],
    ['벽으로 길을 막아요',D=>D.s(st([49,31],[36,28],[21]),{ui:{t:'h',w:'19'}}),'가로벽이나 세로벽을 고른 뒤 점을 눌러 자리를 보고, 버튼으로 확정해요. 상대가 멀리 돌아가게 만드세요. 길을 완전히 막을 수는 없어요.'],
    ['세 명, 네 명도 함께',D=>D(4,1,['m67','m37','m13','m43']),'사람이 늘면 양옆에서도 출발하고 벽 수가 자동으로 줄어요. 2명 10개, 3명 7개, 4명 5개씩입니다.']]});
})();
