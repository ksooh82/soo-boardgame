// 조각 놓기: 21가지 조각을 모서리끼리 이어 놓기. 2명 14×14, 3~4명 20×20
(()=>{
const {PC,svg,hit}=PT;
// 조각: 5×5 좌표 [행,열] 목록
const S=['a','ab','abc','abf','abcd','abcf','abcg','abfg','abgh','abcde','abcdf','abcdg','abcgh','abchi','abcfh','abcgl','abcfk','abglm','abghm','bfghl','bcfgl'];
const cell=ch=>{const i=ch.charCodeAt(0)-97;return[i/5|0,i%5]};
const nz=p=>{const r=Math.min(...p.map(a=>a[0])),c=Math.min(...p.map(a=>a[1]));return p.map(a=>[a[0]-r,a[1]-c]).sort((a,b)=>a[0]-b[0]||a[1]-b[1])};
const OR=S.map(t=>{const b=[...t].map(cell);return Array.from({length:8},(_,o)=>{let p=b;if(o>3)p=p.map(([r,c])=>[r,-c]);for(let k=0;k<o%4;k++)p=p.map(([r,c])=>[c,-r]);return nz(p)})});
const UQ=OR.map(l=>{const k=new Set;return l.flatMap((p,o)=>{const j=JSON.stringify(p);if(k.has(j))return[];k.add(j);return[o]})});
const SZ=n=>n===2?14:20,ST=n=>n===2?[[4,4],[9,9]]:[[0,0],[0,19],[19,19],[19,0]].slice(0,n);
const start=n=>({w:SZ(n),b:Array(SZ(n)**2).fill(-1),st:ST(n),left:Array.from({length:n},()=>PT.range(21)),out:Array(n).fill(false),turn:0,last:[]});
function fits(s,t,k,o,r,c){const w=s.w,first=s.left[t].length===21;let cor=false;const at=(y,x)=>y<0||x<0||y>=w||x>=w?-2:s.b[y*w+x];
  for(const[a,b]of OR[k][o]){const y=r+a,x=c+b;if(at(y,x)!==-1)return false;if(at(y-1,x)===t||at(y+1,x)===t||at(y,x-1)===t||at(y,x+1)===t)return false;
    if(first?s.st[t][0]===y&&s.st[t][1]===x:at(y-1,x-1)===t||at(y-1,x+1)===t||at(y+1,x-1)===t||at(y+1,x+1)===t)cor=true}return cor}
const parse=m=>m.split('.').map(Number);
const legal=(s,m)=>{if(!/^\d+\.\d\.\d+\.\d+$/.test(m))return false;const[k,o,r,c]=parse(m);return s.left[s.turn].includes(k)&&o<8&&fits(s,s.turn,k,o,r,c)};
function spots(s,t){const w=s.w;if(s.left[t].length===21)return[s.st[t]];const o=[];for(let y=0;y<w;y++)for(let x=0;x<w;x++){if(s.b[y*w+x]!==-1)continue;const at=(a,b)=>a<0||b<0||a>=w||b>=w?-2:s.b[a*w+b];
    if(at(y-1,x)===t||at(y+1,x)===t||at(y,x-1)===t||at(y,x+1)===t)continue;if(at(y-1,x-1)===t||at(y-1,x+1)===t||at(y+1,x-1)===t||at(y+1,x+1)===t)o.push([y,x])}return o}
function all(s,t,any){const o=new Set,sp=spots(s,t);for(const k of[...s.left[t]].reverse())for(const q of UQ[k])for(const[y,x]of sp)for(const[a,b]of OR[k][q])if(y-a>=0&&x-b>=0&&fits(s,t,k,q,y-a,x-b)){if(any)return true;o.add([k,q,y-a,x-b].join('.'))}return any?false:[...o]}
const left=(s,t)=>s.left[t].reduce((n,k)=>n+S[k].length,0);
function play(s,m){const[k,o,r,c]=parse(m),t=s.turn;s.last=OR[k][o].map(([a,b])=>(r+a)*s.w+c+b);s.last.forEach(i=>s.b[i]=t);s.left[t]=s.left[t].filter(x=>x!==k);
  for(let i=1;i<=s.n;i++){const p=(t+i)%s.n;if(s.out[p])continue;if(all(s,p,true)){s.turn=p;return}s.out[p]=true}
  const l=s.left.map((_,i)=>left(s,i)),M=Math.min(...l);s.win=l.flatMap((x,i)=>x===M?[i]:[])}
function view(s,v){const w=s.w,z=700/w,u=v.ui,me=v.me>=0?v.me:s.turn,k=u.k!==undefined&&s.left[me].includes(+u.k)?+u.k:-1,o=+(u.o||0);
  let x=`<rect width="700" height="700" fill="#e9e4d6"/><path d="${PT.range(w-1,1).map(i=>`M0 ${i*z}H700M${i*z} 0V700`).join('')}" stroke="#c9c0a8" stroke-width="2"/>`;
  s.st.forEach(([r,c],p)=>x+=`<circle cx="${(c+.5)*z}" cy="${(r+.5)*z}" r="${z*.3}" fill="${PC[p]}"/>`);
  s.b.forEach((p,i)=>{if(p>=0)x+=`<rect x="${i%w*z}" y="${(i/w|0)*z}" width="${z}" height="${z}" fill="${PC[p]}" stroke="#fff" stroke-opacity=".6" stroke-width="2"/>`});
  s.last.forEach(i=>x+=`<circle cx="${(i%w+.5)*z}" cy="${((i/w|0)+.5)*z}" r="${z*.16}" fill="#fff"/>`);
  if(v.my)for(const[r,c]of spots(s,s.turn))x+=`<circle cx="${(c+.5)*z}" cy="${(r+.5)*z}" r="${z*.17}" fill="${PC[s.turn]}"/>`;
  let mv='',good=false;if(k>=0&&u.r!==undefined){const p=OR[k][o],h=Math.max(...p.map(a=>a[0])),g=Math.max(...p.map(a=>a[1])),r=Math.max(0,Math.min(w-1-h,+u.r-(h>>1))),c=Math.max(0,Math.min(w-1-g,+u.c-(g>>1)));mv=[k,o,r,c].join('.');good=v.can(mv);
    p.forEach(([a,b])=>x+=`<rect x="${(c+b)*z}" y="${(r+a)*z}" width="${z}" height="${z}" fill="${good?PC[me]:'#555'}" opacity=".8" stroke="${good?'#ffd23f':'#c00'}" stroke-width="4"/>`)}
  if(v.my&&k>=0)for(let i=0;i<w*w;i++)x+=hit(i%w*z,(i/w|0)*z,z,z,`data-act="at:${i/w|0}:${i%w}"`);
  const pc=(q,o,c)=>{const p=OR[q][o],h=Math.max(...p.map(a=>a[0]))+1,g=Math.max(...p.map(a=>a[1]))+1;return`<svg width="${g*11}" height="${h*11}" viewBox="0 0 ${g} ${h}">${p.map(([a,b])=>`<rect x="${b+.04}" y="${a+.04}" width=".92" height=".92" fill="${c}"/>`).join('')}</svg>`};
  const A=(t,a)=>PT.btn(t,`data-act="${a}"`);
  return svg(700,700,x)+(v.my?PT.row(k<0?'<p>아래에서 조각을 고르세요.</p>':A('돌리기','rot')+A('뒤집기','flip')+(u.r===undefined?'<p>판에서 놓을 곳을 누르세요.</p>':A('←','mv:0:-1')+A('↑','mv:-1:0')+A('↓','mv:1:0')+A('→','mv:0:1')+PT.btn(good?'여기에 놓기':'여기엔 못 놓아요',`data-mv="${mv}"`,'go'))):'')
    +`<div class="rw box tray">${s.left[me].map(q=>`<button class="b pz ${q===k?'on':''}" data-set="k=${q}" aria-label="조각">${pc(q,q===k?o:0,PC[me])}</button>`).join('')||'조각을 모두 놓았어요!'}</div>`}
function act(s,v,a){const u=v.ui,[n,p,q]=a.split(':');if(n==='rot'){const o=+(u.o||0);u.o=o>3?4+(o+1)%4:(o+1)%4}if(n==='flip')u.o=(+(u.o||0)+4)%8;if(n==='at'){u.r=p;u.c=q}if(n==='mv'){u.r=Math.max(0,Math.min(s.w-1,+u.r+ +p));u.c=Math.max(0,Math.min(s.w-1,+u.c+ +q))}}
window.BOARD_GAMES.blocks=party({id:'blocks',doc:'blocks',name:'조각 놓기',min:2,max:4,noundo:false,theme:{bg:'light-dark(#2f6d68,#173a37)',deep:'light-dark(#1f4d49,#0d2624)',ink:'#1f4d49'},css:'.play .pz{padding:6px;min-width:44px;display:grid;place-items:center;background:#fff6e6}.play .tray{max-height:220px;overflow:auto}',
  start,moves:s=>all(s,s.turn),legal,play,view,act,shapes:OR,setup:n=>`가로세로 ${SZ(n)}칸 판, ${n===2?'안쪽':'모서리'}에서 시작`,score:left,note:(s,v)=>(s.out.some(x=>x)?s.out.flatMap((x,i)=>x?[v.nm(i)]:[]).join(', ')+' 더 놓을 곳 없음 · ':'')+'숫자는 남은 칸 수예요.',
  rules:[['첫 조각','내 색 점이 있는 칸을 덮도록 놓습니다.'],['이어 놓기','다음부터는 내 조각과 모서리(꼭짓점)가 닿아야 합니다. 내 조각끼리 변이 맞닿으면 안 돼요. 다른 사람 조각과는 닿아도 됩니다.'],['끝과 승리','아무도 더 놓을 수 없으면 끝나고, 남은 조각의 칸 수가 가장 적은 사람이 이깁니다. 놓을 곳이 없는 사람은 자동으로 쉽니다.']],
  tut:[['점에서 시작해요',D=>D(2,1,['19.0.3.3']),'첫 조각은 내 색 점을 덮어야 해요. 조각을 고르고, 돌리거나 뒤집은 뒤 판을 눌러 자리를 정합니다.'],['모서리끼리만 닿게',D=>D(2,1,['19.0.3.3','19.0.8.8','8.0.6.5']),'내 조각끼리는 꼭짓점으로만 이어져야 해요. 작은 점이 이어 놓을 수 있는 자리입니다. 변이 닿으면 놓을 수 없어요.'],['많이 놓으면 승리',D=>D(4,1,['9.0.0.0','9.1.0.19','9.0.19.15','9.1.15.0']),'남은 칸이 가장 적은 사람이 이겨요. 3~4명이면 20×20 판의 네 모서리에서 시작합니다.']]});
})();
