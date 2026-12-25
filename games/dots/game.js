// 점과 상자
(()=>{
const {PC,svg}=PT,SZ={2:4,3:5,4:5,5:6,6:6};
const start=n=>{const k=SZ[n];return{k,h:Array((k+1)*k).fill(0),v:Array(k*(k+1)).fill(0),b:Array(k*k).fill(-1),turn:0,last:'',more:false}};
// h[r*k+c] 가로선, v[r*(k+1)+c] 세로선
const full=(s,i)=>{const k=s.k,r=i/k|0,c=i%k;return s.h[i]&&s.h[i+k]&&s.v[r*(k+1)+c]&&s.v[r*(k+1)+c+1]};
const moves=s=>[...s.h.flatMap((x,i)=>x?[]:['h'+i]),...s.v.flatMap((x,i)=>x?[]:['v'+i])];
const cnt=(s,p)=>s.b.filter(x=>x===p).length;
function play(s,m){s[m[0]][+m.slice(1)]=s.turn+1;s.last=m;let g=false;s.b.forEach((x,i)=>{if(x<0&&full(s,i)){s.b[i]=s.turn;g=true}});s.more=g;
  if(!s.b.includes(-1)){const c=Array.from({length:s.n},(_,i)=>cnt(s,i)),m=Math.max(...c);s.win=c.flatMap((x,i)=>x===m?[i]:[]);return}if(!g)PT.next(s)}
function view(s,v){const k=s.k,u=600/k,P=x=>30+x*u,W=660;let o=`<rect width="${W}" height="${W}" fill="#fbf3dc"/>`;
  s.b.forEach((p,i)=>{if(p>=0)o+=`<rect x="${P(i%k)}" y="${P(i/k|0)}" width="${u}" height="${u}" fill="${PC[p]}" opacity=".5"/>`});
  const e=(t,i)=>{const w=t==='h'?k:k+1,r=i/w|0,c=i%w,x=P(c),y=P(r),[x2,y2]=t==='h'?[x+u,y]:[x,y+u],a=s[t][i],m=t==='h'?[x+u/2,y]:[x,y+u/2],z=u/2;
    return(a?`<path d="M${x} ${y}L${x2} ${y2}" stroke="${PC[a-1]}" stroke-width="${s.last===t+i?17:11}" stroke-linecap="round"/>`:`<path d="M${x} ${y}L${x2} ${y2}" stroke="#d8c9a3" stroke-width="5"/>`)+(a?'':`<path class="h" d="${t==='h'?`M${x} ${y}L${m[0]} ${y-z}L${x2} ${y}L${m[0]} ${y+z}Z`:`M${x} ${y}L${x-z} ${m[1]}L${x} ${y2}L${x+z} ${m[1]}Z`}" data-mv="${t}${i}" aria-label="선 긋기"/>`)};
  s.h.forEach((_,i)=>o+=e('h',i));s.v.forEach((_,i)=>o+=e('v',i));
  for(let r=0;r<=k;r++)for(let c=0;c<=k;c++)o+=`<circle cx="${P(c)}" cy="${P(r)}" r="11" fill="#2b2433" pointer-events="none"/>`;
  return svg(W,W,o)}
const st=(h,v,b,x={})=>{const s={...start(2),n:2,...x};h.forEach(([i,p])=>s.h[i]=p);v.forEach(([i,p])=>s.v[i]=p);b.forEach(([i,p])=>s.b[i]=p);return s};
window.BOARD_GAMES.dots=party({id:'dots',doc:'dots',name:'점과 상자',min:2,max:6,theme:{bg:'light-dark(#a03a62,#511d33)',deep:'light-dark(#742543,#33101f)',ink:'#742543'},start,moves,play,view,
  setup:n=>`가로세로 ${SZ[n]}칸 판`,score:cnt,note:(s,v)=>s.more?'상자를 완성해서 한 번 더 그어요!':v.my?'점과 점 사이를 눌러 선을 그으세요.':'',
  rules:[['진행','이웃한 두 점을 잇는 선을 하나씩 긋습니다.'],['상자','네 번째 선을 그어 상자를 완성한 사람이 그 상자를 갖고, 한 번 더 긋습니다.'],['승리','상자가 모두 완성되면 가장 많이 가진 사람이 이깁니다. 같으면 함께 이깁니다.']],
  tut:[['선을 하나씩 그어요',D=>D.s(st([[5,1],[9,2]],[[6,1],[12,2]],[])),'점과 점 사이를 누르면 선이 그어져요. 돌아가며 하나씩 긋습니다.'],['네 번째 선이 중요해요',D=>D.s(st([[5,1],[9,2]],[[6,1],[7,2]],[[5,1]],{last:'v7'})),'상자의 마지막 선을 그은 사람이 상자를 차지하고 한 번 더 그어요. 세 번째 선은 조심해서!'],['많이 모으면 승리',D=>D(4,1),'모든 상자가 채워지면 끝나요. 사람이 많을수록 판이 자동으로 넓어집니다.']]});
})();
