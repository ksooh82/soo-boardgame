// 라이어 게임: 한 명만 낱말을 모른다. 한마디씩 힌트를 쓰고 투표로 찾기. 3~8명
(()=>{
const T={음식:'김치찌개 떡볶이 피자 냉면 치킨 초밥 비빔밥 햄버거 라면 삼겹살 만두 팥빙수',동물:'코끼리 펭귄 고양이 기린 거북이 토끼 상어 부엉이 캥거루 다람쥐 호랑이 돌고래',장소:'도서관 놀이공원 병원 영화관 수영장 공항 찜질방 편의점 학교 바닷가 미용실 캠핑장',직업:'소방관 요리사 의사 가수 경찰관 선생님 우주비행사 농부 화가 비행기조종사 축구선수 제빵사',물건:'우산 냉장고 안경 칫솔 자전거 시계 가위 베개 거울 청소기 리모컨 손전등',운동:'축구 농구 수영 태권도 볼링 스키 야구 배드민턴 탁구 양궁 골프 줄넘기','특별한 날':'크리스마스 설날 추석 여름방학 생일 소풍 졸업식 결혼식 운동회 벚꽃놀이 첫눈 장마',탈것:'지하철 비행기 버스 오토바이 헬리콥터 잠수함 구급차 기차 케이블카 유람선 택시 킥보드'};
const TP=Object.keys(T),rounds=n=>n<5?2:1,LIM=30;
const start=(n,r)=>{const t=TP[r(TP.length)],w=PT.shuffle(T[t].split(' '),r),word=w[0];return{t,word,liar:r(n),pick:PT.shuffle(w.slice(0,8),r),ph:'h',hint:[],vote:[],out:-1,turn:0,guess:''}};
const clean=x=>!/[\u0000-\u001f\u007f\u200b-\u200f\u2028-\u202e\u2060-\u2069]/.test(x),sq=x=>x.replace(/\s/g,'');
function legal(s,m){if(s.ph==='h'){const x=m.slice(1);return m[0]==='t'&&x.trim()===x&&x.length>0&&[...x].length<=LIM&&clean(x)&&(s.turn===s.liar||!sq(x).includes(s.word))}
  return moves(s).includes(m)}
const moves=s=>s.ph==='h'?['t잘 모르겠어요']:s.ph==='v'?PT.range(s.n).filter(i=>i!==s.turn).map(i=>'v'+i):s.pick.map((_,i)=>'g'+i);
function play(s,m){const n=s.n;
  if(s.ph==='h'){s.hint.push([s.turn,m.slice(1)]);PT.next(s);if(s.hint.length>=rounds(n)*n){s.ph='v';s.turn=0}return}
  if(s.ph==='v'){s.vote.push(+m.slice(1));if(s.vote.length<n){PT.next(s);return}
    const c=PT.range(n).map(i=>s.vote.filter(x=>x===i).length),M=Math.max(...c),top=c.flatMap((x,i)=>x===M?[i]:[]);
    if(top.length===1&&top[0]===s.liar){s.out=s.liar;s.ph='g';s.turn=s.liar}else{s.out=top.length===1?top[0]:-1;s.win=[s.liar]}return}
  s.guess=s.pick[+m.slice(1)];s.win=s.guess===s.word?[s.liar]:PT.range(n).filter(i=>i!==s.liar)}
function view(s,v){const over=s.win!==null,me=v.me;
  const top=over?`<div class="box role"><p>주제 <b>${s.t}</b></p><p>낱말은 <b class="word">${s.word}</b></p><p>라이어는 ${PT.who(v,s.liar)}</p>${s.guess?`<p>라이어가 고른 답: ${s.guess}</p>`:''}</div>`
    :me<0?`<div class="box role"><p>주제 <b>${s.t}</b></p><p>관전 중에는 낱말이 보이지 않아요.</p></div>`
    :me===s.liar?`<div class="box role liar"><p>주제 <b>${s.t}</b></p><b class="word">당신은 라이어!</b><p>낱말을 모르는 걸 들키지 마세요.</p></div>`
    :`<div class="box role"><p>주제 <b>${s.t}</b></p><b class="word">${s.word}</b><p>라이어가 눈치채지 못하게 설명하세요.</p></div>`;
  const h=PT.range(s.n).map(i=>{const l=s.hint.filter(x=>x[0]===i),vt=over?s.vote.filter(x=>x===i).length:0;return`<div style="--c:${v.PC[i]}"><b>${v.nm(i)}${over&&vt?` <em>${vt}표</em>`:''}</b><span>${l.map(x=>`“${PT.esc(x[1])}”`).join('<br>')||'…'}</span></div>`}).join('');
  let act='';
  if(v.my&&s.ph==='h')act=`<div class="box ask"><p>낱말을 설명하는 한마디를 쓰세요.</p><div class="rw"><input maxlength="${LIM}" autocomplete="off" aria-label="힌트" placeholder="예: 자주 봐요"><button class="b go" data-say="t">말하기</button></div><p><small>${LIM}자까지 쓸 수 있고, 낱말을 그대로 쓰면 보내지지 않아요.</small></p></div>`;
  if(s.ph==='v'&&!over)act=`<div class="box ask"><p>누가 라이어일까요? (${s.vote.length}/${s.n}명 투표)</p>${v.my?`<div class="opts">${PT.range(s.n).filter(i=>i!==s.turn).map(i=>`<button class="b who ${v.ui.v===String(i)?'on':''}" style="--c:${v.PC[i]}" data-set="v=${i}" data-keep="1">${v.nm(i)}</button>`).join('')}</div>${PT.btn(v.ui.v===undefined?'한 사람을 고르세요':`${v.nm(+v.ui.v)} 님에게 투표`,v.ui.v===undefined?'disabled':`data-mv="v${v.ui.v}"`,'go')}`:''}</div>`;
  if(s.ph==='g'&&!over)act=`<div class="box ask"><p>라이어 ${PT.who(v,s.liar)} 님을 찾았어요! 낱말을 맞히면 역전합니다.</p>${v.my?`<div class="opts">${s.pick.map((w,i)=>PT.btn(w,`data-mv="g${i}"`)).join('')}</div>`:''}</div>`;
  return top+act+`<div class="hints">${h}</div>`}
const demo=(x,o)=>D=>D.s({t:'동물',word:'펭귄',liar:2,pick:'고양이 기린 펭귄 상어 토끼 코끼리 부엉이 거북이'.split(' '),ph:'h',hint:[],vote:[],out:-1,turn:0,guess:'',n:4,...x},o);
window.BOARD_GAMES.liar=party({id:'liar',doc:'liar',name:'라이어 게임',min:3,max:8,hidden:true,theme:{bg:'light-dark(#6b3b86,#371d47)',deep:'light-dark(#4d2663,#22102d)',ink:'#4d2663'},
  css:'.role{text-align:center;display:grid;gap:2px}.role .word{font:400 32px/1.15 "Do Hyeon",sans-serif;color:#ffd23f}.role.liar{background:#a3232f}.ask{display:grid;gap:8px;justify-items:center}.ask .rw{width:100%;flex-wrap:nowrap}.ask input{width:100%}.play .ask .b{background:var(--deep)}.play .ask .b.go{background:var(--go)}.play .ask .go:not(:disabled){flex:none}.opts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;width:100%}.play .opts .who{border-left:8px solid var(--c)}.hints{display:grid;gap:5px;width:100%}.hints>div{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,2.2fr);gap:10px;background:var(--bg);border-left:7px solid var(--c);border-radius:9px;padding:7px 10px;align-items:start}.hints b{font-size:15px;overflow-wrap:anywhere}.hints em{font-style:normal;background:#ffd23f;color:#3a2a00;border-radius:6px;padding:0 6px;font-size:13px;white-space:nowrap}.hints span{overflow-wrap:anywhere;word-break:normal}',
  start,moves,legal,play,view,setup:n=>`라이어 1명, 힌트 ${rounds(n)}바퀴`,note:(s,v)=>s.win!==null?'':s.ph==='h'?`힌트 ${Math.floor(s.hint.length/s.n)+1}/${rounds(s.n)}바퀴`:s.ph==='v'?'투표 내용은 모두 투표한 뒤에 공개돼요.':'라이어가 낱말을 고르는 중이에요.',
  end:s=>s.guess?s.win[0]===s.liar&&s.win.length===1?'라이어가 들켰지만 낱말을 맞혀 역전했어요.':'라이어를 찾았고, 라이어는 낱말을 못 맞혔어요.':s.out<0?'표가 갈려 라이어가 빠져나갔어요.':'엉뚱한 사람을 지목해 라이어가 이겼어요.',
  rules:[['준비','한 명은 라이어가 됩니다. 모두 주제를 보지만 낱말은 라이어만 모릅니다.'],['힌트','돌아가며 낱말을 설명하는 한마디를 씁니다. 라이어는 아는 척해야 해요.'],['투표','힌트가 끝나면 한 명씩 라이어 같은 사람에게 투표합니다. 자기에게는 투표할 수 없고, 결과는 모두 투표한 뒤 공개됩니다.'],['승패','가장 많은 표를 혼자 받은 사람이 라이어면 들킨 것입니다. 라이어는 여덟 개 낱말 중 정답을 골라 맞히면 역전합니다. 표가 같거나 다른 사람을 지목하면 라이어가 이깁니다.']],
  tut:[['한 명만 낱말을 몰라요',demo({}),'모두 같은 주제를 보지만, 라이어 한 명은 낱말을 몰라요. 내 화면에만 내 역할이 보입니다.'],['한마디씩 설명해요',demo({hint:[[0,'뒤뚱뒤뚱 걸어요'],[1,'추운 곳에 살아요'],[2,'귀엽게 생겼어요']],turn:3},{my:false}),'너무 자세하면 라이어가 눈치채고, 너무 두루뭉술하면 의심받아요. 라이어는 앞사람 말을 듣고 맞춰 보세요.'],['투표로 찾아내요',demo({ph:'v',hint:[[0,'뒤뚱뒤뚱 걸어요'],[1,'추운 곳에 살아요'],[2,'귀엽게 생겼어요'],[3,'날개가 있어요']]},{ui:{v:'2'}}),'라이어를 찾아도 끝이 아니에요. 라이어가 여덟 낱말 가운데 정답을 고르면 역전! 3~4명은 힌트를 두 바퀴 합니다.']]});
})();
