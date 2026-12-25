// 거짓말 주사위: 모두의 주사위 수를 부풀려 부르고, 거짓말 같으면 의심하기. 2~6명
(()=>{
const {range}=PT,GA={2:'2가',3:'3이',4:'4가',5:'5가',6:'6이'},ND=n=>n>4?4:5,cnt=(d,f)=>d.flat().filter(x=>x===f||x===1).length;
const roll=(s,rnd)=>{s.d=s.left.map(k=>range(k).map(()=>rnd(6)+1).sort())};
const start=(n,rnd)=>{const s={left:Array(n).fill(ND(n)),bid:null,rev:null,turn:0};roll(s,rnd);return s};
const tot=s=>s.left.reduce((a,b)=>a+b,0),ok=(s,c,f)=>f>1&&f<7&&c>0&&c<=tot(s)&&(!s.bid||c>s.bid.c||c===s.bid.c&&f>s.bid.f);
function moves(s){const o=s.bid?['L']:[];for(let c=s.bid?.c||1;c<=tot(s);c++)for(let f=2;f<7;f++)if(ok(s,c,f))o.push(`b.${c}.${f}`);return o}
function play(s,m,rnd){const alive=i=>s.left[i]>0;
  if(m!=='L'){const[,c,f]=m.split('.').map(Number);s.bid={c,f,p:s.turn};s.rev=null;PT.next(s,alive);return}
  const b=s.bid,k=cnt(s.d,b.f),lose=k>=b.c?s.turn:b.p;s.rev={d:s.d,bid:b,by:s.turn,k,lose,out:s.left[lose]===1};s.left[lose]--;s.bid=null;
  const al=range(s.n).filter(alive);if(al.length===1){s.win=al;return}roll(s,rnd);s.turn=lose;if(!alive(lose))PT.next(s,alive)}
const sm=(x,f)=>PT.die(x,'',`sd ${f&&(x===f||x===1)?'hit':''}`);
function view(s,v){const b=s.bid,T=tot(s);let c=+(v.ui.c??(b?b.f===6?b.c+1:b.c:1)),f=+(v.ui.f??(b?b.f===6?2:b.f+1:2));c=Math.max(1,Math.min(T,c));
  const r=s.rev?`<div class="box lr"><p>${PT.who(v,s.rev.by)}의 의심! ${PT.who(v,s.rev.bid.p)}의 부르기: <b>${GA[s.rev.bid.f]} ${s.rev.bid.c}개</b></p>${s.rev.d.map((d,i)=>d.length?`<div class="ln">${PT.who(v,i)}<span>${d.map(x=>sm(x,s.rev.bid.f)).join('')}</span></div>`:'').join('')}<p>실제로는 <b>${s.rev.k}개</b>. ${PT.who(v,s.rev.lose)}님이 주사위 하나를 잃었어요${s.rev.out?' (탈락)':''}.</p></div>`:'';
  if(v.over&&s.win)return r;
  const bid=b?`<div class="box lb"><p>${PT.who(v,b.p)}</p><div class="rw">${PT.die(b.f)}<b>× ${b.c}개 이상</b></div></div>`:`<div class="box lb"><p>${PT.who(v,s.turn)}님이 처음 부를 차례예요.</p></div>`;
  const hand=v.me>=0&&s.left[v.me]?`<p>내 주사위</p>`+PT.row(s.d[v.me].map(x=>PT.die(x,'',x===1?'wd':'')).join(''),'lh'):v.me>=0?'<p>주사위를 모두 잃어 구경 중이에요.</p>':'';
  const ctl=v.my?`<div class="box lc"><div class="rw">${range(5,2).map(x=>PT.die(x,`data-set="f=${x}" data-keep="1"`,x===f?'on':'')).join('')}</div><div class="rw">${PT.btn('−',`data-set="c=${Math.max(1,c-1)}" data-keep="1" aria-label="개수 줄이기"`,'st')}<b class="cn">${c}개</b>${PT.btn('+',`data-set="c=${Math.min(T,c+1)}" data-keep="1" aria-label="개수 늘리기"`,'st')}</div>${PT.btn(ok(s,c,f)?`${GA[f]} ${c}개 이상 있다!`:'앞 사람보다 크게 불러야 해요',`data-mv="b.${c}.${f}"`,'go lg')}${b?PT.btn('거짓말! 의심하기','data-mv="L"','lx'):''}</div>`:'';
  return r+bid+hand+ctl+`<p class="lt">${range(s.n).filter(i=>i!==v.me&&s.left[i]).map(i=>`${PT.who(v,i)} ${s.left[i]}개`).join(' · ')} · 모두 ${T}개</p>`}
const st=(d,bid,x={})=>({d,left:d.map(a=>a.length),bid,rev:null,turn:0,n:d.length,...x});
window.BOARD_GAMES.liardice=party({id:'liardice',doc:'liardice',name:'거짓말 주사위',min:2,max:6,hidden:true,theme:{bg:'light-dark(#7a2f7d,#3c1640)',deep:'light-dark(#561c59,#260b29)',ink:'#561c59'},
  css:'#p-pic .die:not(.sd){width:42px;height:42px;min-height:42px}.lb{text-align:center}.lb .rw b{font:400 34px/1 "Do Hyeon",sans-serif}.lh{gap:8px}.play .wd svg{fill:#c8202c}.lc{display:grid;gap:10px}.play .lc .st{min-width:60px;font-size:26px;background:var(--deep)}.cn{font:400 34px/1 "Do Hyeon",sans-serif;min-width:3em;text-align:center}.play .lg,.play .lx{min-height:52px;font-size:18px}.play .lx{background:#c8202c;color:#fff}.lr{display:grid;gap:5px}.ln{display:flex;align-items:center;gap:8px;justify-content:space-between}.ln span{display:flex;gap:4px}.play .sd{width:32px;height:32px;min-height:32px;border-radius:7px;padding:1px;opacity:.55}.play .sd.hit{opacity:1;outline:3px solid #ffd23f}.lt{font-size:14px}',
  start,moves,play,view,setup:n=>`주사위 ${ND(n)}개씩, 모두 ${ND(n)*n}개`,score:(s,i)=>s.left[i]||'탈락',note:(s,v)=>v.my?(s.bid?'더 크게 부르거나 의심하세요.':'어떤 숫자가 몇 개 있을지 부르세요.'):'숫자는 남은 주사위예요.',end:(s,v)=>`${v.nm(s.rev.lose)}님의 마지막 주사위가 사라졌어요.`,
  rules:[['부르기','모두의 주사위를 합쳐 어떤 숫자(2~6)가 몇 개 이상 있는지 부릅니다. 다음 사람은 개수를 늘리거나, 같은 개수로 더 큰 숫자를 불러야 해요.'],['1은 만능','1은 어떤 숫자로도 셉니다. 1을 직접 부를 수는 없어요.'],['의심하기','앞 사람 말이 거짓 같으면 의심합니다. 모두 공개해서 부른 만큼 있으면 의심한 사람이, 모자라면 부른 사람이 주사위 하나를 잃어요. 잃은 사람부터 새 판을 시작합니다.'],['승리','주사위를 다 잃으면 탈락하고, 끝까지 남은 사람이 이깁니다.']],
  tut:[['내 주사위만 보여요',D=>D.s(st([[1,3,3,5,6],[2,2,4,5,6],[1,2,3,4,6]],null)),'모두 주사위를 굴리지만 내 것만 볼 수 있어요. 빨간 점 1은 어떤 숫자로도 치는 만능이에요.'],['부풀려 부르기',D=>D.s(st([[1,3,3,5,6],[2,2,4,5,6],[1,2,3,4,6]],{c:4,f:2,p:2}),{ui:{c:4,f:3}}),'모두의 주사위를 합쳐 몇 개 있을지 부르세요. 개수를 늘리거나 같은 개수에서 더 큰 숫자를 부릅니다. 거짓말도 괜찮아요!'],['의심스러우면 공개!',D=>D.s(st([[1,3,3,5,6],[2,2,4,5,6],[1,2,3,4]],null,{turn:1,rev:{d:[[1,3,3,5,6],[2,2,4,5,6],[1,2,3,4,6]],bid:{c:6,f:3,p:2},by:0,k:5,lose:2,out:false}}),{my:false}),'의심하면 모두 공개해요. 부른 만큼 없으면 부른 사람이, 있으면 의심한 사람이 주사위를 하나 잃습니다. 끝까지 남으면 승리!']]});
})();
