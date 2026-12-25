// 세계 여행: 도시를 사고 건물을 지어 통행료를 받기. 2~4명
(()=>{
const {PC,svg,range}=PT,CASH={2:300,3:260,4:220},LIM={2:25,3:20,4:16},PAY=20;
const CT={1:['방콕',10],2:['하노이',10],4:['카이로',12],5:['리마',14],6:['델리',14],8:['아테네',16],9:['두바이',18],10:['프라하',18],12:['오슬로',20],13:['베를린',22],15:['시드니',24],16:['하와이',24],18:['로마',26],19:['리스본',26],20:['토론토',28],22:['파리',30],23:['런던',32],24:['도쿄',34],26:['뉴욕',36],27:['서울',40]};
const SP={0:'출발',7:'무인도',14:'모금함',21:'우주여행'},KEY=[3,11,17,25],name=i=>CT[i]?.[0]||SP[i]||'황금열쇠';
const price=i=>CT[i][1],cost=i=>Math.round(price(i)*.6),RT=[.3,.9,2,3.5],rent=(i,l)=>Math.round(price(i)*RT[l]),worth=(s,i)=>price(i)+cost(i)*s.lv[i],BL=['땅','별장','빌딩','호텔'];
const start=n=>({pos:Array(n).fill(0),cash:Array(n).fill(CASH[n]),own:Array(28).fill(-1),lv:Array(28).fill(0),jail:Array(n).fill(0),out:Array(n).fill(false),ph:'roll',dice:null,again:false,dbl:0,pot:0,round:1,turn:0,log:[]});
const asset=(s,p)=>s.cash[p]+range(28).reduce((a,i)=>a+(s.own[i]===p?worth(s,i):0),0);
function moves(s){const p=s.turn,i=s.pos[p];if(s.ph==='roll')return['r'];if(s.ph==='fly')return range(28).filter(k=>k!==21).map(k=>'g'+k);if(s.ph==='buy')return s.cash[p]>=price(i)?['b','n']:['n'];return s.cash[p]>=cost(i)?['u','n']:['n']}
const finish=s=>{const a=range(s.n).map(p=>s.out[p]?-1:asset(s,p)),M=Math.max(...a);s.win=a.flatMap((x,i)=>x===M?[i]:[])};
function over(s){const p=s.turn;if(s.win)return;if(s.again&&!s.out[p]&&!s.jail[p]&&s.pos[p]!==21){s.ph='roll';return}
  s.again=false;s.dbl=0;PT.next(s,i=>!s.out[i]);if(s.turn<=p)s.round++;if(s.round>LIM[s.n]){s.round--;return finish(s)}s.ph=s.pos[s.turn]===21?'fly':'roll'}
function pay(s,p,amt,to){ // 돈이 모자라면 싼 도시부터 반값에 팔고, 그래도 모자라면 파산
  while(s.cash[p]<amt){const l=range(28).filter(i=>s.own[i]===p).sort((a,b)=>worth(s,a)-worth(s,b));if(!l.length)break;const i=l[0];s.cash[p]+=Math.floor(worth(s,i)/2);s.log.push(['sell',p,i]);s.own[i]=-1;s.lv[i]=0}
  const k=Math.min(amt,s.cash[p]);s.cash[p]-=k;if(to>=0)s.cash[to]+=k;else s.pot+=k;
  if(k<amt){s.out[p]=true;s.log.push(['out',p]);const a=range(s.n).filter(i=>!s.out[i]);if(a.length===1)s.win=a}}
const step=(s,p,to)=>{if(to<s.pos[p]){s.cash[p]+=PAY;s.log.push(['pay',p])}s.pos[p]=to};
function land(s,rnd){const p=s.turn,i=s.pos[p];s.log.push(['at',p,i]);
  if(CT[i]){const o=s.own[i];if(o<0){if(s.cash[p]>=price(i)){s.ph='buy';return}s.log.push(['poor',p])}
    else if(o===p){if(s.lv[i]<3&&s.cash[p]>=cost(i)){s.ph='build';return}}else{const r=rent(i,s.lv[i]);s.log.push(['rent',p,o,r]);pay(s,p,r,o)}return over(s)}
  if(i===7){s.jail[p]=2;s.again=false}if(i===14&&s.pot){s.log.push(['pot',p,s.pot]);s.cash[p]+=s.pot;s.pot=0}
  if(KEY.includes(i)){const k=rnd(10);s.log.push(['key',p,k]);
    if(k===0)s.cash[p]+=20;if(k===1)s.cash[p]+=30;
    if(k===2)range(s.n).forEach(o=>{if(o!==p&&!s.out[o]){const x=Math.min(5,s.cash[o]);s.cash[o]-=x;s.cash[p]+=x}});
    if(k===3)pay(s,p,10,-1);if(k===4)pay(s,p,15,-1);if(k===5)pay(s,p,range(28).reduce((a,j)=>a+(s.own[j]===p?s.lv[j]*3:0),0),-1);
    if(k===6){step(s,p,0)}if(k===7){s.pos[p]=7;s.jail[p]=2;s.again=false}if(k===8){step(s,p,21)}if(k===9){s.pos[p]=i-3;return land(s,rnd)}}
  over(s)}
function play(s,m,rnd){const p=s.turn;
  if(m==='r'){const a=rnd(6)+1,b=rnd(6)+1;s.dice=[a,b,p];s.log=[];
    if(s.jail[p]){if(a!==b){s.jail[p]--;s.log.push(['jail',p,s.jail[p]]);s.again=false;return over(s)}s.jail[p]=0;s.again=false;s.log.push(['free',p])}
    else{s.again=a===b;if(s.again&&++s.dbl===3){s.pos[p]=7;s.jail[p]=2;s.again=false;s.log.push(['three',p]);return over(s)}}
    step(s,p,(s.pos[p]+a+b)%28);return land(s,rnd)}
  if(m[0]==='g'){s.log=[['fly',p]];s.dice=null;step(s,p,+m.slice(1));return land(s,rnd)}
  const i=s.pos[p];if(m==='b'){s.cash[p]-=price(i);s.own[i]=p;s.log.push(['buy',p,i])}if(m==='u'){s.cash[p]-=cost(i);s.lv[i]++;s.log.push(['build',p,i,s.lv[i]])}over(s)}
const CARD=['대회에서 이겨 20만 원을 받아요','복권에 당첨돼 30만 원을 받아요','생일! 모두에게 5만 원씩 받아요','기부금 10만 원을 모금함에 넣어요','비행기 수리비 15만 원을 모금함에 넣어요','건물 관리비로 건물마다 3만 원을 내요','출발 칸으로 가서 월급을 받아요','무인도로 떠내려가요','우주여행 칸으로 가요','뒤로 세 칸 가요'];
const say=(l,v)=>{const[t,p,a,b]=l,N=v.nm(p);return({at:()=>`${N}, ${name(a)} 도착`,pay:()=>`월급 ${PAY}만`,rent:()=>`${v.nm(a)}에게 통행료 ${b}만`,buy:()=>`${name(a)} 구입`,build:()=>`${name(a)}에 ${BL[b]} 완성`,sell:()=>`${name(a)} 매각`,out:()=>`${N} 파산`,pot:()=>`모금함 ${a}만 받음`,key:()=>`황금열쇠: ${CARD[a]}`,jail:()=>`${N}, 무인도에서 쉬기${a?` (${a}번 남음)`:' (다음엔 출발)'}`,free:()=>'더블! 무인도 탈출',three:()=>`${N}, 더블 세 번으로 무인도행`,fly:()=>`${N}, 우주여행`,poor:()=>'돈이 모자라 못 사요'})[t]()};
const RC=i=>i<8?[7,7-i]:i<15?[14-i,0]:i<22?[0,i-14]:[i-21,7],ZC=['#e58a6b','#e3b04b','#6fae7a','#5b93c9'];
function view(s,v){const p=s.turn,at=s.pos[p];let o='<rect width="640" height="640" fill="#cfe7ee"/><circle cx="320" cy="320" r="196" fill="#5aa9c9"/><path d="M196 238q50-62 112-44 10 34-22 52-6 40-48 40-34-10-42-48zM300 318q40-20 66 8 6 50-34 98-32-36-32-106zM372 208q60-26 98 22 22 48-8 82-42 6-54-34-40-20-36-70zM430 380q30-14 46 8-10 32-40 24z" fill="#8ccf86"/>';
  for(let i=0;i<28;i++){const[r,c]=RC(i),x=c*80,y=r*80,w=s.own[i],city=CT[i],z=(i/7)|0;o+=`<rect x="${x+1.5}" y="${y+1.5}" width="77" height="77" rx="7" fill="${city?w>=0?PC[w]:'#fffaf0':i in SP?'#ffd66b':'#f6c1d5'}" stroke="#35505c" stroke-width="3"/>`;
    if(city){o+=`<rect x="${x+5}" y="${y+5}" width="70" height="${w>=0?26:9}" rx="4" fill="${w>=0?'#fffaf0':ZC[z]}"/>`+(w>=0?PT.txt(x+40,y+19,name(i),21,'#222','font-weight="700"')+range(s.lv[i]).map(k=>`<path d="M${x+11+k*21} ${y+50}v-9l9-7 9 7v9z" fill="#fff" stroke="#222" stroke-width="2"/>`).join(''):PT.txt(x+40,y+30,name(i),22,'#222','font-weight="700"')+PT.txt(x+40,y+58,price(i)+'만',20,'#5a4a3a'))}
    else if(i in SP){o+=i===21?PT.txt(x+40,y+22,'우주',22,'#222','font-weight="700"')+PT.txt(x+40,y+46,'여행',22,'#222','font-weight="700"'):PT.txt(x+40,y+24,SP[i],22,'#222','font-weight="700"');if(i===14)o+=PT.txt(x+40,y+50,s.pot+'만',20,'#7a3b00')}
    else o+=PT.txt(x+40,y+24,'열쇠',22,'#222','font-weight="700"')+`<circle cx="${x+29}" cy="${y+54}" r="9" fill="none" stroke="#a87400" stroke-width="5"/><path d="M${x+38} ${y+54}h20m-6 0v8" stroke="#a87400" stroke-width="5" fill="none"/>`}
  if(s.dice){o+=s.dice.slice(0,2).map((d,k)=>`<svg x="${236+k*90}" y="280" width="78" height="78" viewBox="0 0 60 60"><rect width="60" height="60" rx="11" fill="#fffdf6" stroke="#35505c" stroke-width="2"/>${PT.die(d).match(/<circle.*\/>/)[0]}</svg>`).join('')}
  o+=PT.txt(320,150,`${s.round} / ${LIM[s.n]||25} 바퀴`,26,'#23424e','font-weight="700"');
  const g={};s.pos.forEach((i,q)=>{if(!s.out[q])(g[i]??=[]).push(q)});for(const i in g){const[r,c]=RC(+i),k=g[i].length;g[i].forEach((q,j)=>{const x=c*80+40+(j-(k-1)/2)*(k>2?13:20);o+=`<circle cx="${x}" cy="${r*80+58}" r="${q===p?19:17}" fill="${q===p?'#ffd23f':'#fff'}" stroke="#222" stroke-width="2"/>`+PT.disc(x,r*80+57,14,PC[q])})}
  const fly=v.my&&s.ph==='fly';for(let i=0;i<28;i++){const[r,c]=RC(i);if(fly&&i!==21)o+=`<rect x="${c*80+3}" y="${r*80+3}" width="74" height="74" rx="7" fill="none" stroke="#ffd23f" stroke-width="6" pointer-events="none"/>`;o+=`<rect class="h ok" x="${c*80}" y="${r*80}" width="80" height="80" data-set="i=${i}" data-keep="1" data-free="1" role="button" tabindex="0" aria-label="${name(i)} 정보"/>`}
  const buy=['buy','build'].includes(s.ph),k=buy&&v.my?at:v.ui.i!==undefined?+v.ui.i:null;
  const info=k===null?'':CT[k]?`<div class="wi"><b>${name(k)}</b> ${s.own[k]>=0?`${PT.who(v,s.own[k])}의 ${BL[s.lv[k]]}`:'주인 없음'}<br><small>땅값 ${price(k)}만 · 건물 ${cost(k)}만씩 · 통행료 ${RT.map((_,l)=>`<span class="${s.own[k]>=0&&s.lv[k]===l?'cu':''}">${BL[l]} ${rent(k,l)}</span>`).join(' ')}</small></div>`:`<div class="wi"><b>${name(k)}</b><br><small>${k===0?`지나거나 도착하면 월급 ${PAY}만 원`:k===7?'두 번 쉬거나 더블이 나오면 나가요':k===14?'쌓인 돈을 모두 받아요':k===21?'다음 차례에 원하는 칸으로 날아가요':'카드 한 장의 일이 일어나요'}</small></div>`;
  let btn='';if(v.my)btn=s.ph==='roll'?PT.btn(s.jail[p]?'굴려서 무인도 탈출 도전':s.again?'더블! 한 번 더 굴리기':'주사위 굴리기','data-mv="r"','go wg'):fly?(k!==null&&k!==21?PT.btn(`${name(k)} 칸으로 날아가기`,`data-mv="g${k}"`,'go wg'):'<p>가고 싶은 칸을 누르세요.</p>'):s.ph==='buy'?PT.btn(`${name(at)} 사기 (${price(at)}만)`,'data-mv="b"','go wg')+PT.btn('안 사기','data-mv="n"','wg'):PT.btn(`${BL[s.lv[at]+1]} 짓기 (${cost(at)}만)`,'data-mv="u"','go wg')+PT.btn('안 짓기','data-mv="n"','wg');
  return svg(640,640,o)+(s.log.length?`<p class="wl">${s.log.map(l=>say(l,v)).join(' → ')}</p>`:'')+info+PT.row(btn)+`<p class="wl">재산(현금+도시): ${range(s.n).filter(i=>!s.out[i]).map(i=>`${PT.who(v,i)} ${asset(s,i)}만`).join(' · ')}</p>`}
const st=(x,own=[])=>{const s={...start(2),n:2,...x};own.forEach(([i,p,l])=>{s.own[i]=p;s.lv[i]=l});return s};
window.BOARD_GAMES.world=party({id:'world',doc:'world',name:'세계 여행',min:2,max:4,noundo:true,theme:{bg:'light-dark(#28607a,#12303e)',deep:'light-dark(#174457,#0a1f29)',ink:'#174457'},
  css:'.play .wg{min-height:52px;font-size:17px;padding:8px 20px}.wi{background:#fff6e6;color:#26323a;border-radius:10px;padding:8px 12px;width:100%;line-height:1.4}.wi small{font-size:14px}.wi .wh{color:#26323a}.wi .cu{background:#ffd23f;border-radius:4px;padding:0 4px}.play .wl{font-size:14px}',
  start,moves,play,view,asset,rent,setup:n=>`시작 돈 ${CASH[n]}만 원, ${LIM[n]}바퀴까지`,score:(s,i)=>s.out[i]?'파산':s.cash[i],note:(s,v)=>v.my?(s.ph==='fly'?'우주여행! 어디로 갈까요?':'칸을 누르면 땅값과 통행료가 보여요.'):'숫자는 가진 현금(만 원)이에요.',end:(s,v)=>s.out.filter(x=>!x).length===1?'다른 사람이 모두 파산했어요.':`${LIM[s.n]}바퀴가 끝났어요. ${range(s.n).filter(i=>!s.out[i]).map(i=>`${v.nm(i)} ${asset(s,i)}만`).join(', ')}`,
  rules:[['진행','주사위 두 개를 굴려 갑니다. 더블이면 한 번 더 굴리고, 더블이 세 번 이어지면 무인도로 가요. 출발 칸을 지나거나 도착하면 월급 20만 원을 받습니다.'],['도시','주인 없는 도시는 살 수 있어요. 내 도시에 다시 오면 별장, 빌딩, 호텔 순서로 건물을 하나씩 올립니다. 남의 도시에 멈추면 통행료를 냅니다.'],['특별한 칸','무인도는 두 번 쉬거나 더블이 나오면 나갑니다. 모금함은 쌓인 돈을 모두 받고, 우주여행은 다음 차례에 원하는 칸으로 가요. 황금열쇠는 카드 한 장의 일이 일어납니다.'],['파산과 승리','돈이 모자라면 싼 도시부터 반값에 자동으로 팔고, 그래도 모자라면 탈락해요. 혼자 남거나, 정해진 바퀴가 끝났을 때 현금과 도시 값을 합쳐 가장 많은 사람이 이깁니다.']],
  tut:[['도시를 사요',D=>D.s(st({pos:[13,5],ph:'buy',dice:[6,2,0],cash:[262,286]},[[5,1,0],[6,0,0]])),'주사위를 굴려 세계를 돌아요. 주인 없는 도시에 도착하면 살 수 있어요. 산 도시는 내 색으로 바뀝니다.'],['건물을 지어 통행료 받기',D=>D.s(st({pos:[18,24],ph:'build',dice:[3,2,0],cash:[180,150]},[[18,0,1],[24,1,2],[27,0,3],[9,1,0],[2,0,0]])),'내 도시에 다시 오면 별장, 빌딩, 호텔을 차례로 지어요. 건물이 클수록 남이 멈췄을 때 받는 통행료가 커집니다.'],['네 명까지, 부자가 승리',D=>D(4,11,[]),'사람 수에 따라 시작 돈과 바퀴 수가 자동으로 정해져요. 모두 파산시키거나, 마지막 바퀴에 재산이 가장 많으면 이깁니다.']]});
})();
