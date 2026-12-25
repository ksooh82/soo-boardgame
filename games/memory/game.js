// 같은 그림 찾기: 두 장씩 뒤집어 짝 맞추기. 2~6명, 인원에 따라 카드 수가 달라짐
(()=>{
const {PC,svg,hit}=PT,PAIR={2:12,3:15,4:18,5:18,6:18},COL={12:4,15:5,18:6};
// 그림 18가지(80×80)
const IC=[
['해','<circle cx="40" cy="40" r="17" fill="#f5a60c"/><path d="M40 6v11M40 63v11M6 40h11M63 40h11M16 16l8 8M56 56l8 8M64 16l-8 8M24 56l-8 8" stroke="#f5a60c" stroke-width="7" stroke-linecap="round"/>'],
['달','<path d="M52 10a32 32 0 1 0 18 44A28 28 0 0 1 52 10z" fill="#5b57c9"/>'],
['별','<path d="M40 7l10 21 23 3-17 16 5 24-21-12-21 12 5-24L7 31l23-3z" fill="#e8b500"/>'],
['하트','<path d="M40 71C2 43 10 13 28 13c7 0 12 6 12 11 0-5 5-11 12-11 18 0 26 30-12 58z" fill="#e0344b"/>'],
['집','<path d="M16 38h48v33H16z" fill="#f0c48a"/><path d="M6 41L40 10l34 31z" fill="#c2432d"/><path d="M33 50h14v21H33z" fill="#6b3d1f"/>'],
['나무','<path d="M34 50h12v23H34z" fill="#7b4a22"/><circle cx="40" cy="30" r="23" fill="#2f9147"/><circle cx="24" cy="42" r="13" fill="#2f9147"/><circle cx="56" cy="42" r="13" fill="#2f9147"/>'],
['물고기','<path d="M52 40L74 22v36z" fill="#1284b0"/><ellipse cx="33" cy="40" rx="27" ry="18" fill="#20a5d6"/><circle cx="20" cy="36" r="4.5" fill="#fff"/><circle cx="20" cy="36" r="2.2" fill="#123"/>'],
['우산','<path d="M8 40a32 30 0 0 1 64 0z" fill="#8a3fc0"/><path d="M40 40v24q0 8 8 8t8-7" fill="none" stroke="#3b2a4a" stroke-width="5" stroke-linecap="round"/>'],
['버섯','<path d="M29 40h22l4 32H25z" fill="#f2dfc0"/><path d="M7 44a33 32 0 0 1 66 0z" fill="#d83a2c"/><circle cx="28" cy="29" r="6" fill="#fff"/><circle cx="50" cy="24" r="5" fill="#fff"/><circle cx="57" cy="37" r="4" fill="#fff"/>'],
['돛단배','<path d="M8 53h64L60 70H20z" fill="#7d4a21"/><path d="M42 8v41H70z" fill="#e8622c"/><path d="M37 16v33H14z" fill="#3a78c9"/>'],
['컵','<path d="M14 26h40v30q0 14-14 14H28q-14 0-14-14z" fill="#2a9d8f"/><path d="M54 34h7q8 0 8 9t-8 9h-7" fill="none" stroke="#2a9d8f" stroke-width="6"/><path d="M26 8q-5 6 0 12M40 8q-5 6 0 12" stroke="#8a8f98" stroke-width="4" fill="none" stroke-linecap="round"/>'],
['열쇠','<circle cx="25" cy="25" r="14" fill="none" stroke="#c08a12" stroke-width="9"/><path d="M36 36l32 32M54 54l9-9M62 62l8-8" stroke="#c08a12" stroke-width="8" stroke-linecap="round"/>'],
['꽃','<g fill="#ec6fa8"><circle cx="40" cy="18" r="13"/><circle cx="60" cy="33" r="13"/><circle cx="53" cy="57" r="13"/><circle cx="27" cy="57" r="13"/><circle cx="20" cy="33" r="13"/></g><circle cx="40" cy="39" r="11" fill="#ffd23f"/>'],
['구름','<g fill="#6f9fd8"><circle cx="26" cy="45" r="16"/><circle cx="43" cy="33" r="20"/><circle cx="58" cy="47" r="14"/><path d="M26 45h32v16H26z"/></g>'],
['번개','<path d="M46 4L14 46h21l-7 30 38-44H43z" fill="#f08c00"/>'],
['로켓','<path d="M28 54L14 68l3-22zM52 54l14 14-3-22z" fill="#d33a2f"/><path d="M40 4q18 18 14 52H26Q22 22 40 4z" fill="#9aa5b8"/><circle cx="40" cy="30" r="7" fill="#1f5fa8"/><path d="M33 58h14l-7 17z" fill="#ff9f1c"/>'],
['사과','<path d="M40 24C18 10 6 34 14 54c6 16 16 20 26 14 10 6 20 2 26-14 8-20-4-44-26-30z" fill="#c9202f"/><path d="M40 24q0-12 8-18" stroke="#5a3515" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M47 15q10-10 20-4-8 10-20 4z" fill="#3f9a3a"/>'],
['종','<path d="M40 9q-20 4-20 28 0 14-9 22h58q-9-8-9-22 0-24-20-28z" fill="#e0a010"/><circle cx="40" cy="66" r="8" fill="#8a5b06"/>']];
const start=(n,r)=>{const k=PAIR[n];return{w:COL[k],c:PT.shuffle(PT.range(k*2).map(i=>i>>1),r),own:Array(k*2).fill(-1),up:[],got:-1,turn:0}};
const moves=s=>s.c.flatMap((_,i)=>s.own[i]<0&&!(s.up.length===1&&s.up[0]===i)?[String(i)]:[]);
const cnt=(s,p)=>s.own.filter(x=>x===p).length/2;
function play(s,m){const i=+m;s.got=-1;if(s.up.length!==1){s.up=[i];return}
  const a=s.up[0];s.up=[a,i];if(s.c[a]!==s.c[i]){PT.next(s);return}
  s.own[a]=s.own[i]=s.turn;s.up=[];s.got=s.c[i];s.lastPair=[a,i];
  if(!s.own.includes(-1)){const c=PT.range(s.n).map(p=>cnt(s,p)),M=Math.max(...c);s.win=c.flatMap((x,p)=>x===M?[p]:[])}}
function view(s,v){const w=s.w,h=s.c.length/w,U=100,H=110,miss=s.up.length===2;let o=`<rect width="${w*U}" height="${h*H}" fill="#1f5a63"/>`;
  s.c.forEach((c,i)=>{const x=i%w*U+5,y=(i/w|0)*H+5,p=s.own[i],open=p>=0||s.up.includes(i);
    if(open)o+=`<g opacity="${p>=0&&!(s.got>=0&&s.lastPair?.includes(i))?.55:1}"><rect x="${x}" y="${y}" width="90" height="100" rx="11" fill="#fffaf0" stroke="${p>=0?PC[p]:miss?'#e2402f':'#ffd23f'}" stroke-width="7"/><g transform="translate(${x+7} ${y+12}) scale(.95)">${IC[c][1]}</g></g>`;
    else o+=`<rect x="${x}" y="${y+4}" width="90" height="98" rx="11" fill="#0c3138"/><rect x="${x}" y="${y}" width="90" height="98" rx="11" fill="#f0a63a"/><rect x="${x+9}" y="${y+9}" width="72" height="80" rx="7" fill="none" stroke="#fff3d8" stroke-width="4"/><path d="M${x+45} ${y+25}l17 24-17 24-17-24z" fill="#fff3d8"/>`;
    if(p<0)o+=hit(x-5,y-5,U,H,`data-mv="${i}"`,open?IC[c][0]:`${i+1}번 카드`)});
  return svg(w*U,h*H,o)}
const demo=(f)=>D=>{const s=start(2,PT.mk(11));s.n=2;f(s,c=>s.c.flatMap((x,i)=>x===c?[i]:[]));return D.s(s)};
window.BOARD_GAMES.memory=party({id:'memory',doc:'memory',name:'같은 그림 찾기',min:2,max:6,noundo:true,theme:{bg:'light-dark(#2b7280,#163e47)',deep:'light-dark(#1c525d,#0c272d)',ink:'#1c525d'},start,moves,play,view,
  setup:n=>`카드 ${PAIR[n]*2}장 (${PAIR[n]}쌍)`,score:cnt,note:(s,v)=>s.win!==null?'':(s.got>=0?'짝을 찾아서 한 번 더! ':s.up.length===2?'짝이 아니에요. ':'')+(v.my?s.up.length===1?'한 장 더 뒤집으세요.':'두 장을 뒤집으세요.':''),
  end:s=>`모은 짝: ${Math.max(...PT.range(s.n).map(i=>cnt(s,i)))}쌍으로 끝났어요.`,
  rules:[['진행','차례마다 카드 두 장을 뒤집습니다. 뒤집은 카드는 모두가 볼 수 있어요.'],['짝을 찾으면','같은 그림이면 그 두 장을 갖고 한 번 더 합니다. 다르면 다음 사람 차례가 되고, 그 사람이 카드를 뒤집을 때 다시 덮여요.'],['승리','카드를 모두 찾으면 가장 많은 짝을 모은 사람이 이깁니다. 같으면 함께 이깁니다.']],
  tut:[['두 장을 뒤집어요',demo((s,f)=>{s.up=[f(0)[0]]}),'덮인 카드를 눌러 한 장, 또 한 장 뒤집어요. 뒤집은 그림은 모두에게 보입니다.'],['다르면 다시 덮여요',demo((s,f)=>{s.up=[f(3)[0],f(6)[0]];s.turn=1}),'그림이 다르면 다음 사람 차례예요. 어디에 무엇이 있었는지 잘 기억해 두세요!'],['같으면 내 것, 한 번 더',demo((s,f)=>{for(const c of[0,2,5])f(c).forEach(i=>s.own[i]=0);for(const c of[1,3])f(c).forEach(i=>s.own[i]=1);s.got=5;s.lastPair=f(5)}),'짝을 찾으면 내 색 테두리가 생기고 한 번 더 뒤집어요. 짝을 가장 많이 모은 사람이 이깁니다. 사람이 많으면 카드가 늘어나요.']]});
})();
