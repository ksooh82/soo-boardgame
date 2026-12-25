// 윷놀이: 말을 모두 먼저 내보내기. 2~4명
(()=>{
const {PC,svg,range}=PT,PN={2:4,3:3,4:2},NM={'-1':'빽도',1:'도',2:'개',3:'걸',4:'윷',5:'모'};
// 자리: 1~20 바깥 길(20 = 참먹이), 21~25 오른위→왼아래 지름길, 26~29 왼위→참먹이 지름길, 23 가운데(방), -1 대기, 99 도착
const XY=i=>i<6?[570,570-100*i]:i<11?[1070-100*i,70]:i<16?[70,100*i-930]:i<21?[100*i-1430,570]:i<26?[570-83.3*(i-20),70+83.3*(i-20)]:i<28?[70+83.3*(i-25),70+83.3*(i-25)]:[320+83.3*(i-27),320+83.3*(i-27)];
const first=p=>p<0?1:p===5?21:p===10?26:p===23?28:nxt(p,0);
function nxt(p,prev){return p===20?99:p===23?(prev===22?24:28):p===25?15:p===27?23:p===29?20:p<20||p>20?p+1:99}
const BACK={1:20,21:5,23:22,24:23,26:10,28:23};
function go(p,k){if(k<0)return BACK[p]??p-1;let prev=p,q=first(p);for(let i=1;i<k&&q!==99;i++){const t=nxt(q,prev);prev=q;q=t}return q}
const start=n=>({pos:range(n).map(()=>Array(PN[n]).fill(-1)),q:[],th:1,turn:0,last:null,from:null,msg:''});
function moves(s){if(s.th)return['T'];const o=[];s.q.forEach((k,i)=>{if(s.q.indexOf(k)!==i)return;const seen=new Set;s.pos[s.turn].forEach((p,j)=>{if(p===99||seen.has(p)||k<0&&p<0)return;seen.add(p);o.push(i+'.'+j)})});return o.length?o:['p']}
function pass(s){s.q=[];s.th=1;PT.next(s)}
function play(s,m,rnd){const me=s.turn;
  if(m==='T'){const st=range(4).map(()=>rnd()<.56),f=st.filter(x=>x).length,k=f===0?5:f===1&&st[0]?-1:f;s.last={st,k,p:me};s.th--;s.q.push(k);s.msg='';if(k>3){s.th++;s.msg='again'}return}
  if(m==='p')return pass(s);
  const[i,j]=m.split('.').map(Number),k=s.q[i],a=s.pos[me][j],b=go(a,k);s.q.splice(i,1);s.msg='';
  s.pos[me].forEach((p,x)=>{if(x===j||a>=0&&p===a)s.pos[me][x]=b});s.from=[a,b];
  if(b!==99)s.pos.forEach((l,o)=>{if(o!==me&&l.includes(b)){s.pos[o]=l.map(p=>p===b?-1:p);s.th++;s.msg='hit'+o}});
  if(s.pos[me].every(p=>p===99)){s.win=[me];return}
  if(!s.th&&!s.q.length)pass(s)}
const pc=(x,y,c,n,r=25)=>PT.disc(x,y,r,c,n>1?PT.txt(x,y+1,n,r*1.2,'#fff','font-weight="700"'):'');
const stick=(f,mk)=>`<svg width="30" height="92" viewBox="0 0 30 92"><rect x="2" y="2" width="26" height="88" rx="12" fill="${f?'#f2d9a6':'#8a5426'}" stroke="#3d210c" stroke-width="3"/>${f?(mk?'<path d="M9 40l12 12m0-12l-12 12" stroke="#c8202c" stroke-width="4" stroke-linecap="round"/>':''):'<path d="M9 22l12 8M9 42l12 8M9 62l12 8" stroke="#3d210c" stroke-width="4" stroke-linecap="round"/>'}</svg>`;
function view(s,v){const me=s.turn,ms=moves(s),usable=s.q.map((k,i)=>ms.some(m=>m.startsWith(s.q.indexOf(k)+'.')));
  let qi=v.ui.q!==undefined&&usable[+v.ui.q]?+v.ui.q:usable.indexOf(true);if(qi>=0)qi=s.q.indexOf(s.q[qi]);
  let o='<rect width="640" height="640" rx="20" fill="#f3e0b5"/><path d="M570 570V70H70V570ZM570 70L70 570M70 70L570 570" fill="none" stroke="#b98a4a" stroke-width="7"/>';
  for(let i=1;i<30;i++){const[x,y]=XY(i),big=[5,10,15,20,23].includes(i);o+=`<circle cx="${x}" cy="${y}" r="${big?41:27}" fill="${i===20?'#c8412e':'#fffaf0'}" stroke="#7a4a1c" stroke-width="6"/>`+(big&&i!==20?`<circle cx="${x}" cy="${y}" r="28" fill="none" stroke="#7a4a1c" stroke-width="3"/>`:'')}
  o+=PT.txt(570,570,'출발',25,'#fff','font-weight="700"');
  if(s.from&&s.from[0]>0&&s.from[1]<99){const[a,b]=s.from.map(XY);o+=`<path d="M${a}L${b}" stroke="#c8412e" stroke-width="6" stroke-dasharray="2 13" stroke-linecap="round"/>`}
  const act=[];if(v.my&&!s.th&&qi>=0)for(const m of ms)if(m.startsWith(qi+'.'))act.push([m,s.pos[me][+m.split('.')[1]]]);
  s.pos.forEach((l,p)=>[...new Set(l)].forEach(i=>{if(i<0||i===99)return;const[x,y]=XY(i);if(act.some(a=>p===me&&a[1]===i))o+=`<circle cx="${x}" cy="${y}" r="36" fill="#ffd23f"/>`;o+=pc(x,y-3,PC[p],l.filter(q=>q===i).length)}));
  for(const[m,i]of act){const d=go(i,s.q[qi]);if(d!==99){const[x,y]=XY(d);o+=`<circle cx="${x}" cy="${y}" r="34" fill="none" stroke="${PC[me]}" stroke-width="6" stroke-dasharray="7 7"/>`}
    if(i>=0){const[x,y]=XY(i);o+=PT.hit(x-46,y-46,92,92,`data-mv="${m}"`,d===99?'말 내보내기':'말 옮기기')}}
  const tray=s.pos.map((l,p)=>{const w=l.filter(x=>x<0).length,f=l.filter(x=>x===99).length;return`<span class="yt" style="--c:${PC[p]}">${range(w).map(()=>'<i></i>').join('')||'<small>대기 없음</small>'}${f?`<small>도착 ${f}</small>`:''}</span>`}).join('');
  const nw=act.find(a=>a[1]<0),fin=act.filter(a=>a[1]>0&&go(a[1],s.q[qi])===99);
  return svg(640,640,o)+PT.row(tray)+`<div class="box yb">${s.last?`<div class="rw">${s.last.st.map((f,i)=>stick(f,!i)).join('')}<b class="yr">${NM[s.last.k]}</b></div>`:''}
   ${s.q.length&&!(s.q.length===1&&s.th)?PT.row(s.q.map((k,i)=>PT.btn(`${NM[k]} <small>${k<0?'뒤로 1칸':k+'칸'}</small>`,`data-set="q=${i}" data-keep="1"`,i===qi&&!s.th?'on':'')).join('')):''}
   ${v.my?PT.row((s.th?PT.btn(s.last&&s.last.p===me&&s.q.length?'한 번 더 던지기':'윷 던지기','data-mv="T"','go yg'):'')+(nw?PT.btn('새 말 내보내기',`data-mv="${nw[0]}"`,'go yg'):'')+(ms[0]==='p'?PT.btn('움직일 말이 없어 넘기기','data-mv="p"','go yg'):'')+(fin.length?'<p>반짝이는 말을 누르면 도착해요!</p>':'')):''}</div>`}
const st=(pos,x={})=>({pos,q:[],th:0,turn:0,last:null,from:null,msg:'',n:pos.length,...x});
window.BOARD_GAMES.yut=party({id:'yut',doc:'yut',name:'윷놀이',min:2,max:4,noundo:true,theme:{bg:'light-dark(#9a3b2c,#4f1c14)',deep:'light-dark(#6f2418,#33100a)',ink:'#6f2418'},
  css:'.yt{display:flex;gap:4px;align-items:center;padding:5px 9px;border-radius:9px;background:var(--bg);border-bottom:4px solid var(--c)}.yt i{width:18px;height:18px;border-radius:50%;background:var(--c);border:2px solid #fff}.yb{display:grid;gap:8px}.yr{font:400 38px/1 "Do Hyeon",sans-serif;margin-left:10px}.play .yg{min-height:52px;font-size:18px;padding:8px 24px}',
  start,moves,play,view,go,setup:n=>`말 ${PN[n]}개씩`,score:(s,i)=>s.pos[i].filter(p=>p===99).length+'/'+s.pos[i].length,
  note:(s,v)=>(s.msg==='again'?`${NM[s.last.k]}! 한 번 더 던져요. `:s.msg.startsWith('hit')?`${v.nm(+s.msg.slice(3))} 말을 잡아서 한 번 더! `:'')+(v.my&&!s.th&&moves(s)[0]!=='p'?'노란 테두리의 말을 누르세요.':''),
  rules:[['윷 던지기','도 1칸, 개 2칸, 걸 3칸, 윷 4칸, 모 5칸입니다. × 표시가 있는 윷 하나만 뒤집히면 빽도로 한 칸 뒤로 가요. 윷이나 모가 나오면 한 번 더 던집니다.'],['길','큰 모서리나 가운데에 딱 멈추면 다음에 지름길로 갑니다. 지나칠 때는 가던 길로 가요.'],['잡기와 업기','다른 사람 말이 있는 자리에 멈추면 그 말을 처음으로 돌려보내고 한 번 더 던집니다. 내 말끼리 만나면 업고 함께 움직여요.'],['승리','출발점을 지나쳐야 도착입니다. 출발점에 딱 멈추면 다음 차례에 나가요. 내 말을 모두 먼저 내보내면 이깁니다.']],
  tut:[['윷을 던져요',D=>D.s(st([[3,-1,-1,-1],[8,-1,-1,-1]],{q:[2],last:{st:[true,true,false,false],k:2,p:0}})),'평평한 면이 몇 개 나왔는지에 따라 도, 개, 걸, 윷, 모가 정해져요. 새 말을 내보내거나 판 위의 말을 움직입니다. 점선 동그라미가 도착할 자리예요.'],
    ['지름길로 빨리!',D=>D.s(st([[5,-1,-1,-1],[13,-1,-1,-1]],{q:[3],last:{st:[true,true,true,false],k:3,p:0}})),'큰 모서리나 가운데에 딱 멈추면 다음부터 안쪽 지름길로 갈 수 있어요. 출발점을 지나치면 말이 도착합니다.'],
    ['잡고, 업고',D=>D.s(st([[7,7,-1,-1],[10,-1,-1,-1]],{q:[3,4],last:{st:[true,true,true,false],k:3,p:0}})),'상대 말이 있는 자리에 멈추면 잡아서 돌려보내고 한 번 더 던져요. 내 말끼리 만나면 업혀서 함께 갑니다. 2명은 말 4개, 3명은 3개, 4명은 2개씩이에요.']]});
})();
