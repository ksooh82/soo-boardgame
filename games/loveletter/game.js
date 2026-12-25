// 비밀 편지: 손패 한 장과 뽑은 한 장 중 하나를 써서 끝까지 살아남기. 2~6명
(()=>{
const {btn,row,range}=PT,GOAL=n=>n===2?3:2,CNT=n=>n<5?[0,5,2,2,2,2,1,1,1]:[0,7,3,3,3,2,1,1,1];
const NAME=['','문지기','점쟁이','검객','은둔자','장난꾼','마술사','대신','편지 주인'],COL=['','#5b6b7a','#6a4aa8','#a8382f','#3b7a4a','#c06a14','#1c7f96','#8a5a12','#c0397a'];
const TXT=['','한 사람의 카드를 맞히면 탈락시켜요','한 사람의 카드를 몰래 봐요','한 사람과 비교해 낮은 쪽이 탈락','다음 내 차례까지 보호받아요','한 사람의 카드를 버리고 새로 받게 해요','한 사람과 카드를 바꿔요','장난꾼이나 마술사와 함께 있으면 꼭 내야 해요','이 카드를 버리면 탈락이에요'];
const ICO=['','<path d="M12 40V20a12 12 0 0 1 24 0v20z"/><path d="M40 8v32" class="l"/><path d="M36 4l4 -4 4 4-4 8z"/>','<circle cx="24" cy="19" r="15"/><path d="M12 42l5-9h14l5 9z"/><path d="M16 15q3-6 9-6" class="w"/>','<path d="M10 38L38 6M10 6L38 38" class="l"/><path d="M6 32l10 10M42 32L32 42" class="l"/>','<path d="M24 4C10 4 9 20 9 42h30C39 20 38 4 24 4z"/><path d="M24 14c-6 0-7 6-6 12h12c1-6 0-12-6-12z" class="v"/>','<path d="M8 40L12 12l10 12L26 4l6 20 10-10-2 26z"/><circle cx="12" cy="10" r="4"/><circle cx="26" cy="4" r="4"/><circle cx="42" cy="12" r="4"/>','<path d="M12 28h24V8H12z"/><path d="M4 28h40v6H4z"/><path d="M12 22h24" class="w"/>','<path d="M10 42V20l14-12 14 12v22z"/><path d="M24 16l3 6 6 .6-4.500 4 1.500 6.400-6-3.500-6 3.500 1.500-6.400-4.500-4 6-.6z" class="v"/>','<rect x="4" y="9" width="40" height="28" rx="3"/><path d="M5 11l19 15 19-15" class="w"/><path d="M24 32c-7-5-7-10-3.500-10 2 0 3.500 2 3.500 2s1.500-2 3.500-2c3.500 0 3.500 5-3.500 10z" class="r"/>'];
const C=(c,a='',k='',full)=>`<button class="cd ll ${k} ${full?'big2':''}" style="--c:${COL[c]}" ${a} aria-label="${c} ${NAME[c]}"><i>${c}</i><svg viewBox="0 -4 48 48">${ICO[c]}</svg><b>${NAME[c]}</b>${full?`<span>${TXT[c]}</span>`:''}</button>`;
const tgt=c=>[1,2,3,5,6].includes(c),sum=a=>a.reduce((x,y)=>x+y,0);
const live=s=>range(s.n).filter(i=>!s.out[i]);
function deal(s,rnd,first){const d=PT.shuffle(CNT(s.n).flatMap((k,c)=>Array(k).fill(c)),rnd);s.side=d.pop();s.open=s.n===2?d.splice(0,3):[];s.hand=range(s.n).map(()=>[d.pop()]);s.deck=d;s.disc=range(s.n).map(()=>[]);s.out=Array(s.n).fill(false);s.safe=Array(s.n).fill(false);s.ev=null;s.peek=null;s.ack=false;s.res=null;s.turn=first;s.rd++;s.hand[first].push(s.deck.pop())}
function start(n,rnd){const s={n,pt:Array(n).fill(0),rd:0};deal(s,rnd,0);return s}
function targets(s,c){const p=s.turn,o=live(s).filter(i=>i!==p&&!s.safe[i]);return c===5?[...o,p]:o}
function moves(s){if(s.res)return['n'];if(s.ack)return['k'];const h=s.hand[s.turn],o=[];
  for(const c of new Set(h.includes(7)&&(h.includes(5)||h.includes(6))?[7]:h)){if(!tgt(c)){o.push(''+c);continue}const t=targets(s,c);if(!t.length){o.push(c+'.x');continue}for(const i of t)if(c===1)for(let g=2;g<9;g++)o.push(`1.${i}.${g}`);else o.push(`${c}.${i}`)}
  return o}
function kill(s,i){s.out[i]=true;s.disc[i].push(...s.hand[i]);s.hand[i]=[]}
function finish(s){ // 차례를 넘기거나 판을 끝낸다
  const a=live(s);if(a.length>1&&s.deck.length){PT.next(s,i=>!s.out[i]);s.safe[s.turn]=false;s.hand[s.turn].push(s.deck.pop());return}
  const best=(l,f)=>{const m=Math.max(...l.map(f));return l.filter(i=>f(i)===m)};let w=best(a,i=>s.hand[i][0]);if(w.length>1)w=best(w,i=>sum(s.disc[i]));
  w.forEach(i=>s.pt[i]++);s.res={w,one:a.length===1};const M=Math.max(...s.pt);if(M>=GOAL(s.n)){s.win=s.pt.flatMap((x,i)=>x===M?[i]:[]);return}s.turn=w[0]}
function play(s,m,rnd){if(m==='n')return deal(s,rnd,s.turn);if(m==='k'){s.ack=false;s.peek=null;return finish(s)}
  const p=s.turn,[a,b,g]=m.split('.'),c=+a,h=s.hand[p],t=b===undefined||b==='x'?-1:+b,e=s.ev={by:p,c,t,g:+g||0,r:''};h.splice(h.indexOf(c),1);s.disc[p].push(c);s.peek=null;
  if(c===8){kill(s,p);e.r='self'}
  if(c===4)s.safe[p]=true;
  if(t>=0){
    if(c===1){if(s.hand[t][0]===+g){kill(s,t);e.r='out'}else e.r='miss'}
    if(c===2){s.peek={by:p,of:t,c:s.hand[t][0]};s.ack=true;return}
    if(c===3){const x=h[0],y=s.hand[t][0];if(x===y)e.r='tie';else{const l=x<y?p:t;e.lose=l;kill(s,l);e.r='duel'}}
    if(c===5){const q=s.hand[t][0];e.q=q;if(q===8){kill(s,t);e.r='out'}else{s.disc[t].push(q);s.hand[t]=[s.deck.length?s.deck.pop():s.side];e.r='new'}}
    if(c===6){[s.hand[p],s.hand[t]]=[s.hand[t],s.hand[p]];s.peek={by:p,of:t,c:s.hand[p][0]};s.ack=true;return}}
  else if(tgt(c))e.r='none';
  finish(s)}
function tell(s,v){const e=s.ev;if(!e)return'';const N=v.nm,b=`${N(e.by)}님이 ${NAME[e.c]} 사용`;
  return({self:`${b}, 스스로 탈락!`,out:e.c===1?`${N(e.by)}님이 ${N(e.t)}님의 ${NAME[e.g]} 카드를 맞혀 탈락시켰어요!`:`${N(e.t)}님이 편지 주인을 버려 탈락!`,miss:`${N(e.by)}님이 ${N(e.t)}님의 카드를 짐작했지만 ${NAME[e.g]} 카드가 아니었어요.`,tie:`${b}, ${N(e.t)}님과 비겼어요.`,duel:`${b}, ${N(e.lose)}님이 져서 탈락!`,new:`${b}, ${e.t===e.by?'자기':N(e.t)+'님의'} ${NAME[e.q]} 카드를 버리고 새로 받았어요.`,none:`${b}, 모두 보호받아 효과가 없어요.`})[e.r]||(e.c===2?`${N(e.by)}님이 ${N(e.t)}님의 카드를 몰래 봤어요.`:e.c===6?`${N(e.by)}님이 ${N(e.t)}님과 카드를 바꿨어요.`:b+'.')}
function view(s,v){const u=v.ui,h=v.me>=0?s.hand[v.me]:[],c=v.my&&!s.ack&&!s.res&&h.includes(+u.c)?+u.c:0,ts=c&&tgt(c)?targets(s,c):[],show=!!s.res;
  const force=v.my&&h.includes(7)&&(h.includes(5)||h.includes(6));let o='';
  if(s.res)o+=`<div class="box lr"><h2>${s.res.w.map(v.nm).join(', ')} 한 점!</h2><p>${s.res.one?'마지막까지 살아남았어요.':'가장 높은 카드를 들고 있었어요.'}</p>${v.my?btn('다음 판 시작','data-mv="n"','go'):v.over?'':`<p>${v.nm(s.turn)}님이 다음 판을 시작합니다.</p>`}</div>`;
  if(s.ev)o+=`<p class="box">${tell(s,v)}</p>`;
  if(s.ack&&v.me===s.peek.by)o+=`<div class="box lr"><p>${s.ev.c===6?'바꿔 온 카드예요. 이제 내 카드입니다.':`${v.nm(s.peek.of)}님의 카드예요. 나만 볼 수 있어요.`}</p>${C(s.peek.c,'','',true)}${v.my?btn('확인했어요','data-mv="k"','go'):''}</div>`;
  const P=i=>{const on=c&&ts.includes(i),a=!on?'':c===1?`data-set="t=${i}"`:`data-mv="${c}.${i}"`;
    return`<${on?'button':'div'} class="lp ${s.out[i]?'dead':''} ${on?'hit':''} ${c===1&&+u.t===i&&u.t!==undefined?'on':''}" ${a}><span><b>${v.nm(i)}</b> ${s.out[i]?'탈락':s.safe[i]?'보호 중':''}${i===s.turn&&!v.over&&!s.res?' ◀':''}</span><span class="ld">${show&&s.hand[i][0]?C(s.hand[i][0],'','mini ok'):''}${s.disc[i].map(x=>`<i style="--c:${COL[x]}" title="${NAME[x]}">${x}</i>`).join('')||(show?'':'<small>쓴 카드 없음</small>')}</span></${on?'button':'div'}>`};
  o+=`<div class="ls">${range(s.n).map(P).join('')}</div><p class="sm2">남은 카드 ${s.deck.length}장${s.open.length?` · 빠진 카드 ${s.open.map(x=>x+' '+NAME[x]).join(', ')}`:''}</p>`;
  if(v.my&&!s.ack&&!s.res){if(!c)o+=`<p>${force?'대신이 장난꾼이나 마술사와 함께 있어 대신을 내야 해요.':'낼 카드를 고르세요.'}</p>`;
    else if(!tgt(c))o+=btn(`${NAME[c]} 내기`,`data-mv="${c}"`,'go');
    else if(!ts.length)o+=`<p>모두 보호받고 있어요.</p>`+btn('효과 없이 내기',`data-mv="${c}.x"`,'go');
    else if(c===1&&u.t!==undefined&&ts.includes(+u.t))o+=`<p>${v.nm(+u.t)}님의 카드는 무엇일까요?</p>`+row(range(7,2).map(g=>C(g,`data-mv="1.${u.t}.${g}"`,'mid')).join(''));
    else o+='<p>위에서 상대를 누르세요.</p>'}
  if(v.me>=0&&h.length&&!s.ack&&!show)o+=row(h.map((x,i)=>C(x,v.my?`data-set="c=${x}"${force&&x!==7?' disabled':''}`:'',`${x===c?'on':''} ${v.my&&!(force&&x!==7)?'ok':''}`,true)).join(''));
  return o}
const st=x=>({n:3,pt:[0,0,0],rd:1,side:1,open:[],hand:[[5,1],[3],[8]],deck:[1,2,3,4,1],disc:[[],[],[]],out:[false,false,false],safe:[false,false,false],ev:null,peek:null,ack:false,res:null,turn:0,...x});
window.BOARD_GAMES.loveletter=party({id:'loveletter',doc:'loveletter',name:'비밀 편지',min:2,max:6,hidden:true,theme:{bg:'light-dark(#8c3560,#461a30)',deep:'light-dark(#66213f,#2c0d1b)',ink:'#66213f'},
  css:`.play .cd.ll{width:58px;height:80px;min-height:80px;background:#fff8ea;color:var(--c);border:3px solid var(--c);grid-template-rows:auto 1fr auto;justify-items:center;padding:2px;text-align:center}.play .cd.ll i{font:400 19px/1 "Do Hyeon",sans-serif;justify-self:start}.play .cd.ll svg{height:32px;fill:var(--c)}.play .cd.ll b{font:600 12px/1.1 "IBM Plex Sans KR",sans-serif;white-space:nowrap}.play .ll .l{stroke:var(--c);stroke-width:5;fill:none;stroke-linecap:round}.play .ll .w{stroke:#fff8ea;stroke-width:3.500;fill:none}.play .ll .v{fill:#fff8ea}.play .ll .r{fill:#e2402f}
.play .cd.ll.on{transform:none;outline-width:5px}.play .cd.ll.big2{width:min(47%,164px);height:auto;padding:8px;align-content:start;gap:3px}.play .cd.ll.big2 i{font-size:28px}.play .cd.ll.big2 svg{height:58px}.play .cd.ll.big2 b{font-size:18px}.play .cd.ll.big2 span{color:#33262c;font-size:13px;line-height:1.35;min-height:4.100em}.play .cd.ll.mini{width:30px;height:40px;min-height:40px;border-width:2px}.play .cd.ll.mini svg{height:18px}.play .cd.ll.mini b{display:none}.play .cd.ll.mini i{font-size:14px;justify-self:center}
.play .ls{display:grid;gap:6px;width:100%;grid-template-columns:repeat(auto-fit,minmax(min(100%,125px),1fr))}.play .lp{background:var(--bg);border-radius:12px;padding:7px 10px;min-height:62px;display:grid;gap:3px;text-align:left;align-content:center;font-size:14px;color:inherit}.play .lp b{font-size:15px}.play .lp.dead{opacity:.5}.play .lp.hit{outline:3px solid #ffd23f}.play .lp.on{background:var(--go);color:var(--goink)}.play .ld{display:flex;flex-wrap:wrap;gap:3px;align-items:center}.play .ld>i{font:400 16px/24px "Do Hyeon",sans-serif;width:22px;text-align:center;border-radius:5px;background:var(--c);color:#fff}.play .lr{display:grid;gap:8px;justify-items:center}.play .sm2,.play .ld small{font-size:13px}`,
  start,moves,play,view,setup:n=>`카드 ${sum(CNT(n))}장, 먼저 ${GOAL(n)}점${n===2?', 세 장은 공개하고 빼기':''}`,score:(s,i)=>s.pt[i]+'점',note:(s,v)=>`${s.rd}번째 판 · 먼저 ${GOAL(s.n)}점을 모으면 이겨요.`,end:(s,v)=>s.pt.map((x,i)=>`${v.nm(i)} ${x}점`).join(', '),
  rules:[['한 차례','손에 카드 한 장을 들고, 차례가 되면 한 장을 더 받습니다. 둘 중 하나를 내고 그 효과를 써요.'],['카드',range(8,1).map(c=>`${c} ${NAME[c]}: ${TXT[c]}`).join('<br>')],['보호','은둔자를 낸 사람은 다음 자기 차례까지 고를 수 없습니다. 고를 사람이 없으면 효과 없이 내고, 장난꾼은 자기에게 써요.'],['한 판의 끝','한 명만 남거나 카드가 떨어지면 끝나요. 남은 사람 중 가장 높은 카드가 한 점, 같으면 쓴 카드의 합이 큰 쪽입니다.'],['승리','정해진 점수를 먼저 모으면 이깁니다. 이긴 사람이 다음 판을 시작해요.']],
  tut:[['두 장 중 하나를 내요',D=>D.s(st({}),{ui:{c:'5'}}),'손에는 늘 한 장, 차례가 되면 한 장을 더 받아 둘 중 하나를 냅니다. 카드마다 다른 힘이 있어요. 상대가 필요하면 위에서 누르세요.'],
    ['상대의 카드를 맞혀라',D=>D.s(st({}),{ui:{c:'1',t:'1'}}),'문지기로 상대의 카드를 맞히면 바로 탈락시켜요. 이미 쓴 카드 숫자가 이름 밑에 남으니 잘 살펴보세요.'],
    ['끝까지 살아남기',D=>D.s(st({hand:[[7],[],[8]],out:[false,true,false],disc:[[1,4],[3,2],[1]],deck:[],res:{w:[2],one:false},pt:[1,0,1]}),{my:false}),'마지막까지 살아남거나, 카드가 떨어졌을 때 가장 높은 카드를 든 사람이 한 점을 얻어요. 점수를 먼저 모으면 승리!']]});
})();
