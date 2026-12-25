// 숫자 타일: 1~13 네 가지 색 두 벌과 조커 2개. 판 위 묶음을 마음대로 다시 짜서 손의 타일을 먼저 비우기. 2~4명
(()=>{
const FIRST=30,HAND=14,JP=30; // 첫 등록 점수, 처음 타일 수, 남은 조커 벌점
const CL=['#d3262e','#1f5fc4','#b97700','#2a2a33'],SH=['●','◆','▲','■'],CN=['빨강','파랑','노랑','검정'];
const jk=i=>i>103,col=i=>jk(i)?-1:(i%52)/13|0,val=i=>jk(i)?0:i%13+1;
// 묶음 검사: 맞으면 {ids:보기 좋은 차례, sum}, 아니면 null
function grp(ids){const n=ids.length;if(n<3)return null;const J=ids.filter(jk),T=ids.filter(i=>!jk(i));if(!T.length)return null;let best=null;const v=val(T[0]),c=col(T[0]);
  if(n<5&&T.every(i=>val(i)===v)&&new Set(T.map(col)).size===T.length)best={ids:[...T.sort((a,b)=>col(a)-col(b)),...J],sum:v*n};
  if(n<14&&T.every(i=>col(i)===c)&&new Set(T.map(val)).size===T.length){const m=Object.fromEntries(T.map(i=>[val(i),i])),vs=T.map(val);let lo=Math.min(...vs),hi=Math.max(...vs);const x=J.length-(hi-lo+1-T.length);
    if(x>=0){const up=Math.min(x,13-hi);hi+=up;lo-=x-up;if(lo>0){const q=[...J],o=[];let s=0;for(let k=lo;k<=hi;k++){o.push(m[k]??q.shift());s+=k}if(!best||s>best.sum)best={ids:o,sum:s}}}}
  return best}
const parse=m=>m.slice(1).split('|').map(g=>g.split(',').map(Number)),ser=t=>'T'+t.map(g=>g.join()).join('|');
const pts=h=>h.reduce((a,i)=>a+(jk(i)?JP:val(i)),0),same=(a,b)=>a.length===b.length&&a.every(i=>b.includes(i));
function start(n,r){const p=PT.shuffle(PT.range(106),r);return{hands:PT.range(n).map(()=>p.splice(0,HAND)),pool:p,tbl:[],open:Array(n).fill(false),pass:0,turn:0,add:[],act:''}}
function check(s,t){ // 판 전체를 t 로 바꿀 수 있는지. 문제가 있으면 까닭
  const all=t.flat(),old=s.tbl.flat(),h=s.hands[s.turn],set=new Set(all);
  if(set.size!==all.length||old.some(i=>!set.has(i)))return'판의 타일은 모두 남아 있어야 해요.';
  const ex=all.filter(i=>!old.includes(i));if(ex.some(i=>!h.includes(i)))return'내 타일이 아니에요.';if(!ex.length)return'손에서 타일을 하나 이상 내려놓으세요.';
  if(t.some(g=>!grp(g)))return'빨간 테두리 묶음이 아직 규칙에 맞지 않아요.';
  if(!s.open[s.turn]){const nw=t.filter(g=>!s.tbl.some(o=>same(o,g)));if(nw.length!==t.length-s.tbl.length||nw.some(g=>g.some(i=>old.includes(i))))return'첫 등록 전에는 판의 묶음을 건드릴 수 없어요.';
    const q=nw.reduce((a,g)=>a+grp(g).sum,0);if(q<FIRST)return`첫 등록은 합이 ${FIRST} 이상이어야 해요. 지금 ${q}이에요.`}
  return''}
const legal=(s,m)=>m==='d'?s.pool.length>0:m==='p'?!s.pool.length:/^T\d+(,\d+)*(\|\d+(,\d+)*)*$/.test(m)&&!check(s,parse(m));
function melds(h){const o=[],by=(c,v)=>h.find(i=>!jk(i)&&col(i)===c&&val(i)===v),J=h.filter(jk);
  for(let v=1;v<14;v++){const t=[0,1,2,3].map(c=>by(c,v)).filter(i=>i!==undefined);if(t.length>2){o.push(t);if(t.length>3)o.push(t.slice(0,3))}else if(t.length===2&&J.length)o.push([...t,J[0]])}
  for(let c=0;c<4;c++)for(let a=1;a<12;a++){const g=[];for(let v=a;v<14;v++){const t=by(c,v);if(t===undefined)break;g.push(t);if(g.length>2)o.push([...g])}}return o}
function moves(s){const o=[s.pool.length?'d':'p'],h=s.hands[s.turn],M=melds(h);
  if(s.open[s.turn]){for(const g of M)o.push(ser([...s.tbl,g]));s.tbl.forEach((g,k)=>{for(const i of h)if(grp([...g,i]))o.push(ser(s.tbl.map((x,j)=>j===k?[...x,i]:x)))})}
  else{M.sort((a,b)=>grp(b).sum-grp(a).sum);const u=[];for(const g of M)if(!g.some(i=>u.flat().includes(i)))u.push(g);if(u.reduce((a,g)=>a+grp(g).sum,0)>=FIRST)o.push(ser([...s.tbl,...u]))}
  return o}
function play(s,m){const h=s.hands[s.turn],t=s.turn;s.add=[];
  if(m==='d'){h.push(s.pool.shift());s.pass=0;s.act='d'}
  else if(m==='p'){s.act='p';if(++s.pass>=s.n){const p=s.hands.map(pts),b=Math.min(...p);s.win=p.flatMap((x,i)=>x===b?[i]:[]);return}}
  else{const T=parse(m),old=s.tbl.flat();s.add=T.flat().filter(i=>!old.includes(i));s.tbl=T.map(g=>grp(g).ids);s.hands[t]=h.filter(i=>!s.add.includes(i));s.open[t]=true;s.pass=0;s.act='T';if(!s.hands[t].length){s.win=[t];return}}
  s.by=t;PT.next(s)}

let SORT='v';
const tile=(i,a='',k='')=>`<button class="tl ${jk(i)?'jo':''} ${k}" style="--c:${jk(i)?'#8b2fa8':CL[col(i)]}" ${a} aria-label="${jk(i)?'조커':CN[col(i)]+' '+val(i)}"><b>${jk(i)?'★':val(i)}</b><i>${jk(i)?'조커':SH[col(i)]}</i></button>`;
const key=(s,me)=>JSON.stringify([s.tbl,s.hands[me]]);
const draft=(s,v)=>v.ui.t&&v.ui.base===key(s,v.me)?v.ui:{t:s.tbl,h:s.hands[v.me]||[]};
function act(s,v,a){const u=v.ui,[n,k]=a.split(':');if(n==='sort'){SORT=SORT==='v'?'c':'v';return}
  const d=draft(s,v),old=s.tbl.flat();let t=d.t.map(g=>[...g]),h=[...d.h],q=u.sel.map(Number).filter(i=>h.includes(i)||t.some(g=>g.includes(i)));
  if(n==='reset'){u.t=undefined;u.sel=[];return}
  if(n==='back')q=q.filter(i=>!old.includes(i));if(!q.length)return;
  t=t.map(g=>g.filter(i=>!q.includes(i)));h=h.filter(i=>!q.includes(i));
  if(n==='new')t.push(q);if(n==='to'&&t[+k])t[+k].push(...q);if(n==='back')h.push(...q);
  u.t=t.filter(g=>g.length).map(g=>grp(g)?.ids||g);u.h=h;u.base=key(s,v.me);u.sel=[]}
function view(s,v){const d=v.me>=0?draft(s,v):{t:s.tbl,h:[]},old=s.tbl.flat(),op=v.me>=0&&s.open[v.me],sel=v.my?v.ui.sel.map(Number).filter(i=>d.h.includes(i)||d.t.some(g=>g.includes(i))):[],on=i=>sel.includes(i)?'on':'';
  const nw=d.t.flat().filter(i=>!old.includes(i)),chg=d.t!==s.tbl,why=v.my&&chg?check(s,d.t):'';
  let o=`<div class="tb">${d.t.map((g,k)=>{const lock=!op&&g.some(i=>old.includes(i)),x=v.my&&chg&&!grp(g);
    return`<div class="gp ${x?'bad':''}">${g.map(i=>tile(i,v.my&&!lock?`data-pick="${i}"`:'disabled','sm '+on(i)+(nw.includes(i)||!chg&&s.add.includes(i)?' new':''))).join('')}${sel.length&&!lock&&!sel.every(i=>g.includes(i))?`<button class="pl2" data-act="to:${k}" aria-label="고른 타일을 이 묶음에 넣기">＋</button>`:''}</div>`}).join('')||'<p class="em">아직 내려놓은 묶음이 없어요.</p>'}</div>`;
  if(v.over)return o+s.hands.map((h,i)=>h.length?`<div class="box"><p>${PT.who(v,i)} 남은 타일 ${h.length}개, 합 ${pts(h)}</p>${PT.row([...h].sort((a,b)=>val(a)-val(b)).map(i=>tile(i,'disabled','sm')).join(''))}</div>`:'').join('');
  if(v.me<0)return o+`<p>더미에 ${s.pool.length}개 남았어요.</p>`;
  const h=[...d.h].sort((a,b)=>SORT==='v'?(jk(a)-jk(b)||val(a)-val(b)||col(a)-col(b)):(jk(a)-jk(b)||col(a)-col(b)||val(a)-val(b)));
  if(v.my){o+=PT.row(PT.btn('새 묶음 만들기','data-act="new"'+(sel.length?'':' disabled'))+(sel.some(i=>nw.includes(i))?PT.btn('손으로 가져오기','data-act="back"'):'')+(chg?PT.btn('모두 되돌리기','data-act="reset"'):''));
    if(why)o+=`<p class="why">${why}</p>`;
    o+=chg?PT.btn('이대로 완료',`data-mv="${ser(d.t)}"`,'go big'):PT.btn(s.pool.length?`타일 하나 뽑고 넘기기 (${s.pool.length}개 남음)`:'낼 게 없어 넘기기',`data-mv="${s.pool.length?'d':'p'}"`,'go')}
  return o+`<div class="box hd"><div class="hh"><span>내 타일 ${h.length}개${op?'':` · 첫 등록 전 (합 ${FIRST} 이상)`}</span><button class="b" data-act="sort" data-free="1">${SORT==='v'?'색깔별로':'숫자순으로'}</button></div><div class="rw">${h.map(i=>tile(i,v.my?`data-pick="${i}"`:'disabled',on(i))).join('')}</div></div>`}
const T=(c,v,k=0)=>k*52+c*13+v-1;
const st=(tbl,hand,x={})=>({hands:[hand,PT.range(9)],pool:PT.range(40),tbl,open:[true,true],pass:0,turn:0,add:[],act:'',n:2,...x});
const A=[T(0,4),T(0,5),T(0,6),T(0,7)],B=[T(0,9),T(1,9),T(3,9)];
window.BOARD_GAMES.rummy=party({id:'rummy',doc:'rummy',name:'숫자 타일',min:2,max:4,hidden:true,theme:{bg:'light-dark(#1f6f7a,#0f3a41)',deep:'light-dark(#124d56,#092529)',ink:'#124d56'},
  css:`.play .tl{width:41px;height:54px;min-height:54px;padding:2px;border-radius:7px;background:#fff8e6;color:var(--c);display:grid;grid-template-rows:1fr auto;place-items:center;line-height:1;box-shadow:0 3px 0 #0005}.play .tl b{font:700 23px/1 "IBM Plex Sans KR",sans-serif}.play .tl i{font:600 11px/1.2 "IBM Plex Sans KR",sans-serif}
.play .tl.sm{width:35px;height:46px;min-height:46px}.play .tl.sm b{font-size:19px}.play .tl.new{background:#ffe79a}.play .tl.on{outline:3px solid #ffd23f;transform:translateY(-5px)}
.play .tb{width:100%;display:flex;flex-wrap:wrap;gap:8px;justify-content:center;min-height:62px;align-content:center;background:#0002;border-radius:12px;padding:8px 4px}.play .gp{display:flex;flex-wrap:wrap;justify-content:center;gap:2px;padding:4px;border-radius:9px;background:#fff2;max-width:100%}.play .gp.bad{outline:3px solid #ff7b6b}
.play .pl2{width:44px;padding:0;background:#ffd23f;color:#3b2300;font-size:22px}.play .why{color:#ffe08a}.play .em{align-self:center}.play .hd .rw{gap:7px 6px}.play .hh{display:flex;gap:8px;align-items:center;justify-content:space-between;margin-bottom:8px;font-size:15px}.play .hh .b{background:var(--deep);font-size:14px;padding:4px 10px;flex:none}.play .b.big{width:100%}`,
  start,moves,legal,play,view,act,grp,bot:(s,a,r)=>a.length>1&&r(5)?a[1+r(a.length-1)]:a[0],check:s=>{const a=[...s.pool,...s.tbl.flat(),...s.hands.flat()];if(a.length!==106||new Set(a).size!==106)throw Error('타일 수')},
  setup:n=>`${HAND}개씩 받고 더미 ${106-HAND*n}개`,score:(s,i)=>s.hands[i].length,
  note:(s,v)=>(s.act==='d'?`${v.nm(s.by)}: 타일을 뽑았어요. `:s.act==='T'?`${v.nm(s.by)}: ${s.add.length}개 내려놓았어요. `:s.act==='p'?`${v.nm(s.by)}: 넘겼어요. `:'')+(v.my?'타일을 고르고 묶음을 만드세요.':'숫자는 남은 타일 수예요.'),
  end:(s,v)=>s.hands.some(h=>!h.length)?'손의 타일을 모두 내려놓았어요.':'더미가 떨어지고 모두 넘겨서, 남은 숫자 합이 가장 작은 사람이 이겼어요.',
  rules:[['묶음','같은 숫자를 서로 다른 색으로 3~4개, 또는 같은 색 숫자를 이어서 3개 이상 모으면 묶음이 됩니다. 13 다음에 1은 이어지지 않아요.'],['한 차례','손의 타일을 하나 이상 판에 내려놓거나, 하나 뽑고 넘깁니다. 내려놓은 차례에는 뽑지 않아요.'],['첫 등록',`처음 내려놓을 때는 내 타일만으로 만든 새 묶음의 합이 ${FIRST} 이상이어야 합니다. 여러 묶음을 한꺼번에 내도 돼요.`],['다시 짜기','첫 등록을 마치면 판 위 묶음을 마음대로 나누고 합칠 수 있어요. 완료할 때 모든 묶음이 맞아야 하고, 판에 있던 타일을 손으로 가져올 수는 없습니다.'],['조커',`어떤 타일로든 쓸 수 있습니다. 판 위 조커도 묶음이 맞기만 하면 옮길 수 있어요. 손에 남으면 ${JP}점으로 셉니다.`],['승리','손의 타일을 먼저 다 내려놓으면 이깁니다. 더미가 떨어지고 모두 이어서 넘기면 남은 숫자 합이 가장 작은 사람이 이겨요.']],
  tut:[['같은 숫자나 이어진 숫자',D=>D.s(st([B,A],[]),{my:false}).replace(/<div class="box hd">.*$/s,''),'같은 숫자를 다른 색으로 3~4개 모으거나, 같은 색 숫자를 3개 이상 이으면 묶음이에요. 손의 타일을 모두 내려놓으면 이깁니다.'],
    ['고르고, 묶음을 만들어요',D=>D.s(st([],[T(1,10),T(1,11),T(1,12),T(2,3),104],{open:[false,false]}),{sel:[T(1,10)+'',T(1,11)+'',T(1,12)+'']}),'내 타일을 눌러 고른 뒤 ‘새 묶음 만들기’를 누르세요. 처음 내려놓을 때는 합이 30 이상이어야 해요. 별 모양 조커는 아무 타일이나 될 수 있어요.'],
    ['판 위 묶음을 다시 짜요',D=>{const s=st([A,B],[T(2,9),T(1,4),T(3,4)]),u={t:[[T(0,5),T(0,6),T(0,7)],[...B,T(2,9)],[T(0,4),T(1,4),T(3,4)]],h:[]};u.base=key(s,0);return D.s(s,{ui:u})},'첫 등록 뒤에는 판의 타일도 고를 수 있어요. ＋를 눌러 다른 묶음에 옮겨 넣어 보세요. 완료하기 전에는 모두 되돌릴 수 있고, 낼 게 없으면 하나 뽑아요.']]});
})();
