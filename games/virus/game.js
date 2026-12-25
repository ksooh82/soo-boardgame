// 세균전: 복제하거나 뛰어서 둘레의 상대 세균을 내 편으로
(()=>{
const {PC,svg}=PT,SZ={2:7,3:8,4:8};
const start=n=>{const w=SZ[n],b=Array(w*w).fill(-1),K=[0,w*w-1,w-1,w*w-w];if(n===2){b[K[0]]=b[K[1]]=0;b[K[2]]=b[K[3]]=1}else for(let p=0;p<n;p++){const k=[K[0],K[2],K[1],K[3]][p];b[k]=p;b[k+[1,-1,-1,1][p]]=p}return{w,b,turn:0,quiet:0,last:null,skip:[]}};
const near=(s,i,d)=>{const w=s.w,r=i/w|0,c=i%w,o=[];for(let y=r-d;y<=r+d;y++)for(let x=c-d;x<=c+d;x++)if(y>=0&&x>=0&&y<w&&x<w&&(y!==r||x!==c))o.push(y*w+x);return o};
const mv=(s,p)=>s.b.flatMap((q,i)=>q===p?near(s,i,2).filter(j=>s.b[j]<0).map(j=>i+'-'+j):[]);
const cnt=(s,p)=>s.b.filter(x=>x===p).length;
function play(s,m){const[a,b]=m.split('-').map(Number),p=s.turn,j=!near(s,a,1).includes(b);if(j)s.b[a]=-1;s.b[b]=p;const g=near(s,b,1).filter(i=>s.b[i]>=0&&s.b[i]!==p);g.forEach(i=>s.b[i]=p);s.last=[a,b];s.quiet=j&&!g.length?s.quiet+1:0;s.skip=[];
  const alive=PT.range(s.n).filter(i=>cnt(s,i)),end=()=>{const c=PT.range(s.n).map(i=>cnt(s,i)),M=Math.max(...c);s.win=c.flatMap((x,i)=>x===M?[i]:[])};
  if(alive.length<2||!s.b.includes(-1)||s.quiet>=30)return end();
  for(let k=1;k<=s.n;k++){const q=(p+k)%s.n;if(!cnt(s,q))continue;if(mv(s,q).length){s.turn=q;return}s.skip.push(q)}end()}
const germ=(x,y,r,c,sel)=>(sel?`<circle cx="${x}" cy="${y}" r="${r+8}" fill="#ffd23f"/>`:'')+PT.range(8).map(k=>`<circle cx="${x+Math.cos(k*.785)*r*.95}" cy="${y+Math.sin(k*.785)*r*.95}" r="${r*.2}" fill="${c}"/>`).join('')+`<circle cx="${x}" cy="${y}" r="${r*.86}" fill="${c}"/><circle cx="${x-r*.28}" cy="${y-r*.12}" r="${r*.2}" fill="#fff"/><circle cx="${x+r*.28}" cy="${y-r*.12}" r="${r*.2}" fill="#fff"/><circle cx="${x-r*.24}" cy="${y-r*.08}" r="${r*.1}" fill="#222"/><circle cx="${x+r*.32}" cy="${y-r*.08}" r="${r*.1}" fill="#222"/><path d="M${x-r*.25} ${y+r*.3}q${r*.25} ${r*.25} ${r*.5} 0" stroke="#222" stroke-width="${r*.09}" fill="none" stroke-linecap="round"/>`;
function view(s,v){const w=s.w,z=700/w,sel=v.ui.sel[0]!==undefined&&s.b[+v.ui.sel[0]]===s.turn?+v.ui.sel[0]:-1,P=i=>[(i%w+.5)*z,((i/w|0)+.5)*z];let o='<rect width="700" height="700" fill="#e4f2ea"/>';
  s.b.forEach((_,i)=>{if((i+(i/w|0)*(w%2?0:1))%2)o+=`<rect x="${i%w*z}" y="${(i/w|0)*z}" width="${z}" height="${z}" fill="#c9e2d4"/>`});
  if(s.last){const[a,b]=s.last.map(P);o+=`<path d="M${a}L${b}" stroke="#33574a" stroke-width="7" stroke-dasharray="2 14" stroke-linecap="round"/>`}
  s.b.forEach((p,i)=>{if(p>=0){const[x,y]=P(i);o+=germ(x,y,z*.36,PC[p],i===sel);if(v.my&&p===s.turn)o+=`<rect class="h ok" x="${x-z/2}" y="${y-z/2}" width="${z}" height="${z}" data-pick="${i}" role="button" tabindex="0" aria-label="내 세균"/>`}});
  if(sel>=0&&v.my)for(const j of near(s,sel,2))if(s.b[j]<0){const[x,y]=P(j),n=near(s,sel,1).includes(j);o+=`<circle cx="${x}" cy="${y}" r="${n?17:13}" fill="${n?PC[s.turn]:'none'}" stroke="${PC[s.turn]}" stroke-width="6"/>`+PT.hit(x-z/2,y-z/2,z,z,`data-mv="${sel}-${j}"`,n?'복제':'뛰기')}
  return svg(700,700,o)}
const st=(rows,x)=>({w:7,b:[...rows.join('')].map(c=>'.rb'.indexOf(c)-1),turn:0,quiet:0,last:null,skip:[],n:2,...x});
window.BOARD_GAMES.virus=party({id:'virus',doc:'virus',name:'세균전',min:2,max:4,single:true,theme:{bg:'light-dark(#3c7a4d,#1d3f28)',deep:'light-dark(#285737,#112a19)',ink:'#285737'},start,moves:s=>mv(s,s.turn),play,view,setup:n=>`가로세로 ${SZ[n]}칸 판`,score:cnt,note:(s,v)=>(s.skip.length?s.skip.map(v.nm).join(', ')+' 움직일 수 없어 쉬었어요. ':'')+(v.my?'세균을 고르고 빈칸을 누르세요.':''),
  rules:[['복제와 뛰기','바로 옆(대각선 포함) 빈칸으로 가면 원래 자리에도 세균이 남아 늘어나고, 두 칸 떨어진 곳으로 가면 자리를 옮깁니다.'],['감염','도착한 칸을 둘러싼 여덟 칸의 상대 세균이 모두 내 편이 됩니다.'],['승리','판이 다 차거나 한 편만 남으면 끝나고, 가장 많은 사람이 이깁니다. 감염 없이 뛰기만 30번 이어져도 끝나요.']],
  tut:[['옆은 복제, 두 칸은 뛰기',D=>D.s(st(['.......','.......','.......','...r...','.......','.......','.......']),{sel:['24']}),'채워진 점은 복제되는 칸, 빈 동그라미는 뛰어가는 칸이에요. 복제하면 세균이 하나 늘어납니다.'],['둘레를 감염시켜요',D=>D.s(st(['.......','..rr...','..rrr..','..rrr..','.......','.......','.......'],{last:[8+7*2,24]})),'도착한 칸 둘레의 상대 세균은 모두 내 편이 돼요. 한 번에 여러 개를 빼앗아 보세요.'],['가장 많으면 승리',D=>D(4,1),'판이 다 차면 세균이 가장 많은 사람이 이겨요. 3~4명이면 8×8 판의 각 모서리에서 시작합니다.']]});
})();
