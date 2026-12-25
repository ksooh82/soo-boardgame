// 숫자 야구: 숨은 숫자 하나를 돌아가며 추리하는 경주. 2~6명
(()=>{
const LEN={2:3,3:3,4:4,5:4,6:4};
const start=(n,r)=>({k:LEN[n],ans:PT.shuffle(PT.range(10),r).slice(0,LEN[n]).join(''),h:[],turn:0});
const judge=(a,g)=>{let s=0,b=0;[...g].forEach((c,i)=>{if(a[i]===c)s++;else if(a.includes(c))b++});return[s,b]};
const legal=(s,m)=>/^\d+$/.test(m)&&m.length===s.k&&new Set(m).size===s.k&&!s.h.some(x=>x.g===m);
const perm=k=>k?perm(k-1).flatMap(p=>PT.range(10).filter(d=>!p.includes(d)).map(d=>p+d)):[''];
// 시간 초과·대신 두기는 지금까지의 단서와 맞는 숫자 가운데서 고른다
const moves=s=>perm(s.k).filter(g=>s.h.every(x=>{const[a,b]=judge(x.g,g);return a===x.s&&b===x.b}));
function play(s,m){const[a,b]=judge(s.ans,m);s.h.push({p:s.turn,g:m,s:a,b});if(a===s.k)s.win=[s.turn];else PT.next(s)}
const say=x=>x.s||x.b?`${x.s?`<b class="st">${x.s} 스트라이크</b>`:''}${x.b?`<b class="ba">${x.b} 볼</b>`:''}`:'<b class="ou">아웃</b>';
function view(s,v){const d=v.ui.d||'',B=(t,a,dis,k='')=>`<button class="b key ${k}" data-act="${a}" ${dis?'disabled':''}>${t}</button>`;
  const slot=(x,c='')=>`<div class="rw slots ${c}">${PT.range(s.k).map(i=>`<span>${x[i]??''}</span>`).join('')}</div>`;
  return(s.win?`<p>정답</p>${slot(s.ans,'ans')}`:v.my?`${slot(d)}<div class="pad">${PT.range(10).map(i=>(i+1)%10).map(i=>B(i,'n:'+i,d.length>=s.k||d.includes(i))).join('')}</div><div class="rw">${B('지우기','del',!d)}<button class="b go" data-mv="${d||'x'}">${d.length<s.k?`서로 다른 숫자 ${s.k}개`:legal(s,d)?'이 숫자로 도전':'이미 나온 숫자예요'}</button></div>`:slot('','wait'))
    +`<div class="log">${s.h.map((x,i)=>`<div style="--c:${v.PC[x.p]}"><small>${i+1}. ${v.nm(x.p)}</small><em>${x.g}</em><span>${say(x)}</span></div>`).reverse().join('')||'<p>아직 도전한 사람이 없어요.</p>'}</div>`}
function act(s,v,a){const u=v.ui,[k,x]=a.split(':');u.d??='';if(k==='n'&&u.d.length<s.k&&!u.d.includes(x))u.d+=x;if(k==='del')u.d=u.d.slice(0,-1)}
const demo=(h,o)=>D=>D.s({k:3,ans:'427',h,turn:0,n:2,...o},o);
window.BOARD_GAMES.baseball=party({id:'baseball',doc:'baseball',name:'숫자 야구',min:2,max:6,noundo:true,theme:{bg:'light-dark(#2f7a45,#173f24)',deep:'light-dark(#1f5731,#0d2917)',ink:'#1f5731'},
  css:'.slots span{display:grid;place-items:center;width:58px;height:66px;border-radius:12px;background:#fff6e6;color:#1f3b28;font:400 40px/1 "Do Hyeon",sans-serif;box-shadow:0 3px 0 #0005}.slots.wait span{background:#fff3}.slots.ans span{background:#ffd23f}.pad{display:grid;grid-template-columns:repeat(5,1fr);gap:6px;width:100%;max-width:360px}.play .key{font-size:22px;min-height:52px;padding:4px 14px}.log{width:100%;max-width:460px;display:grid;gap:5px}.log>div{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1.5fr);gap:10px;align-items:center;background:var(--bg);border-left:7px solid var(--c);border-radius:9px;padding:6px 10px}.log small{font-size:14px;overflow-wrap:anywhere}.log em{font:400 27px/1 "Do Hyeon",sans-serif;letter-spacing:.1em}.log span{display:flex;flex-wrap:wrap;gap:4px;justify-content:flex-end;font-size:14px}.log span b{padding:1px 8px;border-radius:7px;white-space:nowrap}.st{background:#ffd23f;color:#3a2a00}.ba{background:#bfe3ff;color:#0c2f4d}.ou{background:#d9d2c6;color:#40382c}',
  start,moves,legal,play,view,act,judge,setup:n=>`서로 다른 숫자 ${LEN[n]}자리`,note:(s,v)=>s.win!==null?'':v.my?'단서를 보고 숨은 숫자를 맞혀 보세요.':'결과는 모두에게 보여요.',end:s=>`${s.h.length}번째 도전에서 맞혔어요. 정답은 ${s.ans}.`,
  rules:[['목표','0부터 9까지 서로 다른 숫자로 된 숨은 숫자를 먼저 맞히면 이깁니다. 첫 자리에도 0이 올 수 있어요.'],['단서','숫자와 자리가 모두 맞으면 스트라이크, 숫자는 있지만 자리가 다르면 볼, 하나도 없으면 아웃입니다.'],['진행','돌아가며 한 번씩 도전하고, 모든 도전과 결과를 함께 봅니다. 이미 나온 숫자는 다시 부를 수 없어요.']],
  tut:[['숨은 숫자를 맞혀요',demo([],{ui:{d:'12'}}),'모두가 같은 숨은 숫자 하나를 찾는 추리 경주예요. 서로 다른 숫자를 골라 도전하세요.'],['스트라이크와 볼',demo([{p:0,g:'472',s:1,b:2}],{my:false}),'정답이 427이라면 472는 1스트라이크 2볼이에요. 4는 자리까지 맞았고, 7과 2는 자리가 달라요.'],['남의 단서도 내 단서',demo([{p:0,g:'158',s:0,b:0},{p:1,g:'294',s:0,b:2},{p:0,g:'420',s:2,b:0},{p:1,g:'427',s:3,b:0}],{win:[1],my:false}),'다른 사람의 결과도 모두 보여요. 가장 먼저 정답을 맞힌 사람이 승리! 4명부터는 네 자리 숫자로 바뀝니다.']]});
})();
