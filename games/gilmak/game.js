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
/* 벽 놓기: ui.w = 방향+자리('h27'). 판을 긋거나 끌어 옮기고, 화살표로 한 칸씩, 돌리기로 방향을 바꾼 뒤 확정한다 */
const lim=(x,a=0,b=7)=>Math.max(a,Math.min(b,x)),slot=(t,r,c)=>t+(lim(r)*8+lim(c)),near=z=>Math.round((z-80)/70);
const why=(s,t,i)=>{const c=i%8,a=t==='h'?s.h:s.v;if(s.h[i]||s.v[i]||(t==='h'?c&&a[i-1]||c<7&&a[i+1]:i>7&&a[i-8]||i<56&&a[i+8]))return'다른 벽과 겹쳐요. 옮기거나 돌려 보세요.';return wallOk(s,t,i)?'':'여기에 세우면 길이 완전히 막혀요. 다른 곳에 놓으세요.'};
const first=s=>{const q=(s.turn+1)%s.n,i=s.pos[q],r=i/9|0,c=i%9;return[slot('h',r-1,c),slot('h',r,c),slot('v',r,c),slot('v',r,c-1)][s.side[q]]}; // 다음 사람 바로 앞
function act(s,v,a){const u=v.ui;if(a==='wall')u.w=first(s);if(a==='no')u.w=undefined;if(!u.w)return;const t=u.w[0],i=+u.w.slice(1),r=i/8|0,c=i%8;
  if(a==='turn')u.w=(t==='h'?'v':'h')+i;const d={up:[-1,0],down:[1,0],left:[0,-1],right:[0,1]}[a];if(d)u.w=slot(t,r+d[0],c+d[1])}
// 손가락·마우스. k: tap 누름, move 끄는 중, end 뗌. p 시작점, q 지금 점(판 좌표). 바뀐 게 있으면 true
let hold=null;
function drag(s,v,k,p,q){const u=v.ui;if(!s.left[s.turn])return false;
  if(k==='tap'){if(u.w){const i=+u.w.slice(1),x=i%8*70+80,y=(i/8|0)*70+80;if(Math.hypot(p.x-x,p.y-y)<34){act(s,v,'turn');return true}}
    else if(steps(s).some(i=>Math.abs(i%9*70+45-p.x)<=35&&Math.abs((i/9|0)*70+45-p.y)<=35))return false; // 이동 칸
    const gx=Math.abs(p.x-(near(p.x)*70+80)),gy=Math.abs(p.y-(near(p.y)*70+80));u.w=slot(u.w?u.w[0]:gx<gy?'v':'h',near(p.y),near(p.x));return true}
  if(k==='end'){hold=null;return false}
  if(!hold)hold=u.w?{t:u.w[0],i:+u.w.slice(1)}:{};const dx=q.x-p.x,dy=q.y-p.y,was=u.w;
  if(hold.t)u.w=slot(hold.t,(hold.i/8|0)+Math.round(dy/70),hold.i%8+Math.round(dx/70));                    // 이미 있는 벽은 움직인 만큼 따라온다
  else{const t=Math.abs(dx)>=Math.abs(dy)?'h':'v';u.w=slot(t,near((p.y+q.y)/2),near((p.x+q.x)/2))}            // 처음에는 그은 방향대로
  return u.w!==was}
function key(s,v,k){const a={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',r:'turn',R:'turn','ㄱ':'turn',Escape:'no'}[k];if(a&&(v.ui.w||a!=='no'&&a!=='turn'&&s.left[s.turn])){act(s,v,v.ui.w?a:'wall');return true}
  return k==='Enter'&&v.ui.w&&wallOk(s,v.ui.w[0],+v.ui.w.slice(1))?{mv:v.ui.w}:false}
function view(s,v){const w=v.my&&v.ui.w?v.ui.w:'',t=w[0],n=+w.slice(1),bad=w?why(s,t,n):'';let o='<rect width="650" height="650" fill="#5b3519"/>';
  for(let i=0;i<81;i++){const x=i%9*70+15,y=(i/9|0)*70+15;let f='#c98d4f';s.side.forEach((d,p)=>{if(goal(d,i)&&(v.me<0||p===v.me))f=PC[p]});
    o+=`<rect x="${x}" y="${y}" width="60" height="60" rx="6" fill="#c98d4f"/>`+(f!=='#c98d4f'?`<rect x="${x}" y="${y}" width="60" height="60" rx="6" fill="${f}" opacity=".45"/>`:'')}
  for(const k of'hv')s[k].forEach((p,i)=>{if(p)o+=(s.last===k+i?`<g stroke="#fff" stroke-width="10" stroke-linejoin="round">${wl(k,i,'#fff').replace(/stroke="#2a1608" stroke-width="3"/,'')}</g>`:'')+wl(k,i,PC[p-1])});
  s.pos.forEach((i,p)=>o+=disc(i%9*70+45,(i/9|0)*70+43,24,PC[p]));
  if(v.my&&!w)for(const i of steps(s))o+=`<circle cx="${i%9*70+45}" cy="${(i/9|0)*70+45}" r="15" fill="#fff" stroke="${PC[s.turn]}" stroke-width="6"/>`+hit(i%9*70+10,(i/9|0)*70+10,70,70,`data-mv="m${i}"`,`${(i/9|0)+1}행 ${i%9+1}열로 이동`);
  if(w){const x=n%8*70+80,y=(n/8|0)*70+80,c=bad?'#ff5a45':'#ffd23f';o+=`<g pointer-events="none"><rect x="${x-(t==='h'?76:18)}" y="${y-(t==='h'?18:76)}" width="${t==='h'?152:36}" height="${t==='h'?36:152}" rx="14" fill="${c}" opacity=".4"/>${wl(t,n,c)}<circle cx="${x}" cy="${y}" r="19" fill="#fff" stroke="#2a1608" stroke-width="3"/><path d="M${x-9} ${y+3}A9.5 9.5 0 1 1 ${x+4} ${y+9}" fill="none" stroke="#2a1608" stroke-width="4" stroke-linecap="round"/><path d="M${x-15} ${y-1}L${x-9} ${y+6}L${x-3} ${y-1}" fill="none" stroke="#2a1608" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></g>`}
  const A=(a,l,x,k='')=>`<button class="b ${k}" data-act="${a}" aria-label="${l}">${x}</button>`;
  return svg(650,650,o,v.my?'dr':'')+(!v.my?'':w?`<p class="gmN">${bad||'끌어서 옮기고, 가운데를 눌러 돌려요.'}</p><div class="gmP fit"><div class="gmX">${A('up','위로','▲','u')}${A('left','왼쪽으로','◀','l')}${A('turn','벽 돌리기','돌리기','t')}${A('right','오른쪽으로','▶','r')}${A('down','아래로','▼','d')}</div><div class="gmG">${PT.btn('여기에 세우기',`data-mv="${w}"`,'go')}${A('no','벽 취소','취소')}</div></div>`
    :(s.left[s.turn]?A('wall','벽 세우기',`벽 세우기 <small>${s.left[s.turn]}개 남음</small>`,'gmW'):'')+(v.can('p')?PT.btn('갈 곳이 없어 쉬기','data-mv="p"','go'):''))}
const st=(pos,h,v,x)=>({side:[0,1],pos,left:[10-h.length,10-v.length],h:Array.from({length:64},(_,i)=>+h.includes(i)),v:Array.from({length:64},(_,i)=>2*v.includes(i)),turn:0,last:'',n:2,...x});
window.BOARD_GAMES.gilmak=party({id:'gilmak',doc:'gilmak',name:'길막기',min:2,max:4,theme:{bg:'light-dark(#7c4a22,#3f2511)',deep:'light-dark(#57310f,#271505)',ink:'#57310f'},start,moves,legal,play,view,act,drag,key,
  css:`.gmN{margin:0;min-height:1.5em;text-align:center;font-size:15px}.gmP{display:flex;gap:14px;align-items:center;justify-content:center;width:100%}.gmX{display:grid;grid-template-columns:repeat(3,58px);grid-template-rows:repeat(3,44px);gap:4px}.gmX .b{padding:0;min-height:0;min-width:0;font-size:20px;touch-action:manipulation}.gmX .u{grid-area:1/2}.gmX .l{grid-area:2/1}.gmX .t{grid-area:2/2;font-size:15px}.gmX .r{grid-area:2/3}.gmX .d{grid-area:3/2}.gmG{display:grid;gap:8px;flex:1;max-width:190px}.gmG .b{min-height:56px;padding:6px}.gmW{min-height:54px;width:min(100%,360px);font-size:18px}.gmW small{opacity:.8}`,
  setup:n=>`벽 ${W0[n]}개씩${n>2?', 위아래와 양옆에서 출발':''}`,score:(s,i)=>s.left[i],note:(s,v)=>v.my?'흰 동그라미를 누르면 이동해요. 벽은 판 위를 쓱 그으면 나타나요.':'숫자는 남은 벽이에요.',
  rules:[['한 차례','말을 한 칸 옮기거나 벽 하나를 세웁니다. 벽은 두 칸 길이예요.'],['벽 놓는 법','판 위를 가로나 세로로 그으면 그 방향의 벽이 나타나요. 끌거나 화살표로 옮기고, 가운데를 누르면 방향이 바뀝니다. 여기에 세우기를 눌러야 정해져요. PC에서는 방향키로 옮기고 R로 돌리고 Enter로 세울 수 있어요.'],['뛰어넘기','다른 말이 바로 앞에 있으면 뛰어넘습니다. 그 뒤가 막혔으면 옆으로 비켜 갈 수 있어요.'],['벽','벽끼리 겹치거나 엇갈릴 수 없고, 누구든 목표로 가는 길을 완전히 막을 수 없습니다.'],['승리','출발한 줄의 건너편 줄에 먼저 닿으면 이깁니다.']],
  tut:[['건너편으로 먼저!',D=>D.s(st([49,31],[],[])),'내 말을 반대쪽 색칠된 줄까지 먼저 보내면 이겨요. 차례마다 한 칸 옮기거나 벽을 하나 세웁니다.'],
    ['벽으로 길을 막아요',D=>D.s(st([49,31],[36,28],[21]),{ui:{w:'h19'}}),'판 위를 쓱 그으면 벽이 나타나요. 끌거나 화살표로 상하좌우로 옮기고, 가운데를 눌러 돌린 뒤 여기에 세우기를 누르세요. 길을 완전히 막을 수는 없어요.'],
    ['세 명, 네 명도 함께',D=>D(4,1,['m67','m37','m13','m43']),'사람이 늘면 양옆에서도 출발하고 벽 수가 자동으로 줄어요. 2명 10개, 3명 7개, 4명 5개씩입니다.']]});
})();
