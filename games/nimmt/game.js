// 황소 카드: 동시에 낸 카드를 네 줄에 차례로 놓기. 여섯 번째 카드를 놓으면 그 줄을 모두 가져간다. 2~8명
(()=>{
const {row,range}=PT,horn=c=>c===55?7:c%11===0?5:c%10===0?3:c%5===0?2:1,sum=a=>a.reduce((n,c)=>n+horn(c),0);
const COL={1:'#4a6b7c',2:'#2b7a68',3:'#b3700f',5:'#b8402a',7:'#7a2a8c'};
const ox=(x=0,y=0,k=1)=>`<g transform="translate(${x} ${y}) scale(${k})"><path d="M7 9C1 8 0 2 2 0C3 4 6 5 10 5h4C18 5 21 4 22 0C24 2 23 8 17 9L15 18Q12 22 9 18Z"/></g>`;
const C=(c,a='',k='')=>`<button class="cd nx ${k}" style="--c:${COL[horn(c)]}" ${a} aria-label="${c}번, 뿔 ${horn(c)}개"><b>${c}</b><svg viewBox="0 0 48 ${horn(c)>3?24:13}">${range(horn(c)).map(i=>ox(horn(c)>4?(i%4)*12+(i>3?6:0):24-horn(c)*6+i*12,i>3?12:0,.48)).join('')}</svg></button>`;
function start(n,rnd){const d=PT.shuffle(range(10*n+4,1),rnd);return{hand:range(n).map(()=>d.splice(0,10).sort((a,b)=>a-b)),rows:d.splice(0,4).sort((a,b)=>a-b).map(c=>[c]),pt:Array(n).fill(0),pick:Array(n).fill(0),log:[],turn:0,rd:1}}
const moves=s=>s.hand[s.turn].map(String);
function play(s,m){const c=+m,p=s.turn;s.hand[p]=s.hand[p].filter(x=>x!==c);s.pick[p]=c;
  if(p<s.n-1){s.turn++;return}
  s.log=[];for(const[c,q]of s.pick.map((c,q)=>[c,q]).sort((a,b)=>a[0]-b[0])){let r=-1;s.rows.forEach((w,i)=>{if(w.at(-1)<c&&(r<0||w.at(-1)>s.rows[r].at(-1)))r=i});let got=0,low=false;
    if(r<0){r=s.rows.reduce((b,w,i)=>sum(w)<sum(s.rows[b])?i:b,0);got=sum(s.rows[r]);low=true;s.rows[r]=[c]}else if(s.rows[r].length===5){got=sum(s.rows[r]);s.rows[r]=[c]}else s.rows[r].push(c);
    s.pt[q]+=got;s.log.push({q,c,r,got,low})}
  s.pick=Array(s.n).fill(0);s.turn=0;s.rd++;if(!s.hand[0].length){const M=Math.min(...s.pt);s.win=s.pt.flatMap((x,i)=>x===M?[i]:[])}}
function view(s,v){const now=new Set(s.log.map(l=>l.c)),h=v.me>=0?s.hand[v.me]:[],u=v.ui,k=v.my&&h.includes(+u.c)?+u.c:0;
  let o=`<div class="box nr">${s.rows.map((w,i)=>`<div class="nl">${range(5).map(j=>w[j]?C(w[j],'',now.has(w[j])?'new':''):`<span class="ns ${j===4?'z':''}"></span>`).join('')}<small>뿔<br><b>${sum(w)}</b></small></div>`).join('')}</div>`;
  if(!v.over)o+=`<p>고름: ${s.pick.map((c,i)=>c?v.nm(i):'').filter(Boolean).join(', ')||'아직 없음'}</p>`;
  if(v.me>=0&&s.pick[v.me])o+=`<div class="rw"><p>내가 고른 카드</p>${C(s.pick[v.me])}</div>`;
  if(v.me>=0&&h.length)o+=(v.my?PT.btn(k?`${k}번 내기`:'낼 카드를 고르세요',k?`data-mv="${k}"`:'disabled','go'):'')+row(h.map(c=>C(c,v.my?`data-set="c=${c}"`:'',(c===k?'on':'')+(v.my?' ok':''))).join(''));
  if(s.log.length)o+=`<div class="box nlog"><b>지난 결과</b>${s.log.map(l=>`<span>${v.nm(l.q)} <b>${l.c}</b> → ${l.r+1}번 줄${l.got?`, <u>뿔 ${l.got}개 가져감</u>`:''}</span>`).join('')}</div>`;
  return o}
const st=x=>({hand:[[],[]],rows:[],pt:[0,0],pick:[0,0],log:[],turn:0,rd:1,n:2,...x});
window.BOARD_GAMES.nimmt=party({id:'nimmt',doc:'nimmt',name:'황소 카드',min:2,max:8,hidden:true,theme:{bg:'light-dark(#8a5a1e,#432a0c)',deep:'light-dark(#633d0e,#291803)',ink:'#573408'},
  css:`.play .cd.nx{background:#fffaf0;color:var(--c);border:3px solid var(--c);width:54px;height:72px;padding:3px 1px;text-align:center;grid-template-rows:1fr auto;justify-items:center}.play .cd.nx b{font:400 29px/1 "Do Hyeon",sans-serif}.play .cd.nx svg{width:44px;fill:var(--c)}.play .nr{display:grid;gap:7px;padding:8px 6px}.play .nl{display:grid;grid-template-columns:repeat(5,minmax(0,54px)) 30px;gap:4px;justify-content:center;align-items:center}.play .nl .cd.nx{width:100%;height:62px;min-height:62px}.play .nl .cd.nx b{font-size:25px}.play .nl .cd.nx svg{width:88%}.play .nl small{text-align:center;font-size:13px;line-height:1.2}.play .nl small b{font-size:18px}.play .ns{height:62px;border:2px dashed #fff6;border-radius:8px}.play .ns.z{border-color:#ffd23f}.play .cd.nx.new{outline:3px solid #ffd23f}.play .nlog{display:grid;gap:2px;font-size:14px}`,
  start,moves,play,view,setup:n=>`1~${10*n+4}번 카드, 10장씩`,score:(s,i)=>s.pt[i],note:(s,v)=>`${Math.min(s.rd,10)}번째 / 10번 · 숫자는 가져간 뿔, 적을수록 좋아요.`,end:(s,v)=>`뿔 ${Math.min(...s.pt)}개로 가장 적게 가져갔어요.`,
  rules:[['고르기','모두 손에서 카드 한 장을 몰래 고릅니다. 온라인에서도 차례로 고르지만, 모두 고를 때까지 무엇을 골랐는지 보이지 않아요.'],['놓기','다 고르면 작은 숫자부터 놓습니다. 줄 끝 숫자보다 크면서 차이가 가장 작은 줄에 붙어요.'],['가져가기','한 줄의 여섯 번째 카드가 되면 앞의 다섯 장을 모두 가져가고 내 카드로 새 줄을 시작합니다. 모든 줄 끝보다 작은 카드를 냈으면 뿔이 가장 적은 줄을 자동으로 가져가요.'],['뿔','보통 1개, 5로 끝나면 2개, 10의 배수는 3개, 11의 배수는 5개, 55는 7개입니다.'],['승리','열 번을 마쳤을 때 가져간 뿔이 가장 적은 사람이 이깁니다. 같으면 함께 이겨요.']],
  tut:[['차이가 가장 작은 줄에',D=>D.s(st({hand:[[14,33,58],[1,2,3]],rows:[[3,8,12,14],[21],[40,47],[60]],log:[{q:0,c:14,r:0,got:0}]})),'고른 카드는 줄 끝 숫자보다 크면서 차이가 가장 작은 줄에 자동으로 놓여요. 그림에서는 14가 12 뒤에 붙었어요.'],
    ['여섯 번째는 위험!',D=>D.s(st({hand:[[33,58],[1,2]],rows:[[3,8,12,14,19],[21],[40,47],[60]]})),'한 줄에 다섯 장까지만 놓여요. 여섯 번째가 되면 놓은 사람이 앞의 다섯 장을 모두 가져가고, 그 카드로 새 줄이 시작됩니다.'],
    ['뿔이 적을수록 좋아요',D=>D.s(st({hand:[[1,15,30,44,55],[2]],rows:[[5,10],[22,25,30],[33],[50,55]]})),'카드마다 뿔 수가 달라요. 열 번을 마쳤을 때 가져간 뿔이 가장 적은 사람이 이깁니다. 사람이 많을수록 카드도 자동으로 늘어나요.']]});
})();
