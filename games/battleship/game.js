// 해전: 8×8 바다에 숨은 배 네 척 찾기. 2명
(()=>{
const {svg,hit}=PT,N=8,LENS=[4,3,3,2],SHUF=20;
const around=i=>{const r=i>>3,c=i&7,o=[];for(let y=r-1;y<=r+1;y++)for(let x=c-1;x<=c+1;x++)if(y>=0&&x>=0&&y<N&&x<N&&(y!==r||x!==c))o.push(y*N+x);return o};
function fleet(r){for(;;){const bad=new Set,out=[];for(const L of LENS){const p=[];for(const d of[1,N])for(let i=0;i<64;i++){if(d===1?(i&7)+L>N:(i>>3)+L>N)continue;const s=PT.range(L).map(k=>i+k*d);if(s.every(x=>!bad.has(x)))p.push(s)}
    if(!p.length)break;const s=p[r(p.length)];out.push(s);s.forEach(x=>{bad.add(x);around(x).forEach(y=>bad.add(y))})}if(out.length===4)return out}}
// hit[p][i]: p 의 바다 i 칸. 0 모름, 1 빗나감, 2 명중
const start=(n,r)=>({f:[fleet(r),fleet(r)],sh:[Array(64).fill(0),Array(64).fill(0)],ready:0,shuf:0,turn:0,last:null});
const sunk=(s,p,k)=>s.f[p][k].every(i=>s.sh[p][i]===2),remain=(s,p)=>LENS.filter((_,k)=>!sunk(s,p,k)).length;
const moves=s=>s.ready<2?['k',...(s.shuf<SHUF?['n']:[])]:s.sh[1-s.turn].flatMap((x,i)=>x?[]:['s'+i]);
function play(s,m,r){if(m==='n'){s.f[s.turn]=fleet(r);s.shuf++;return}if(m==='k'){s.ready++;s.shuf=0;s.turn=s.ready<2?1:0;return}
  const i=+m.slice(1),e=1-s.turn,k=s.f[e].findIndex(x=>x.includes(i));if(k<0){s.sh[e][i]=1;s.last={p:s.turn,i,r:0};s.turn=e;return}
  s.sh[e][i]=2;const dn=sunk(s,e,k);s.last={p:s.turn,i,r:dn?LENS[k]:1};
  if(dn){s.f[e][k].forEach(x=>around(x).forEach(y=>{if(!s.sh[e][y])s.sh[e][y]=1}));if(!remain(s,e))s.win=[s.turn]}}
const ship=(c,dead)=>{const a=c[0],b=c.at(-1),h=b-a<N,x=(a&7)*80+10,y=(a>>3)*80+12,L=c.length*80-20,m=c.length;const g=`<path d="M0 28Q0 6 26 4H${L-34}Q${L-8} 8 ${L} 28Q${L-8} 48 ${L-34} 52H26Q0 50 0 28z" fill="${dead?'#5c4a4a':'#c4cdd6'}" stroke="${dead?'#2c1f1f':'#4a5866'}" stroke-width="4"/><rect x="${L*.36}" y="15" width="${L*.24}" height="26" rx="5" fill="${dead?'#3f3232':'#7f8d9b'}"/>${m>2?`<circle cx="${L*.2}" cy="28" r="9" fill="${dead?'#3f3232':'#7f8d9b'}"/>`:''}<circle cx="${L*.74}" cy="28" r="9" fill="${dead?'#3f3232':'#7f8d9b'}"/>`;
  return`<g transform="${h?`translate(${x} ${y})`:`translate(${(a&7)*80+68} ${(a>>3)*80+10}) rotate(90)`}">${g}</g>`};
// show: 배를 모두 그릴지. 아니면 가라앉은 배만
function sea(s,v,p,show,tap,cls){let o=`<rect width="640" height="640" fill="${tap?'#1c6ea4':'#2a5f7d'}"/><path d="${PT.range(7,1).map(k=>`M0 ${k*80}H640M${k*80} 0V640`).join('')}" stroke="#7fc0e4" stroke-opacity=".55" stroke-width="3"/>`;
  s.f[p].forEach((c,k)=>{const d=sunk(s,p,k);if(show||d)o+=ship(c,d)});
  s.sh[p].forEach((x,i)=>{const X=(i&7)*80+40,Y=(i>>3)*80+40;if(x===1)o+=`<circle cx="${X}" cy="${Y}" r="11" fill="#e8f6ff" opacity=".85"/>`;if(x===2)o+=`<path d="M${X} ${Y-31}l8 17 18-7-7 18 17 9-17 8 5 18-18-7-9 16-7-17-18 5 7-17-16-9 17-7-6-18 18 7z" fill="#ff7a1a" stroke="#b01e0c" stroke-width="4"/><circle cx="${X}" cy="${Y+1}" r="9" fill="#ffe27a"/>`});
  if(s.last&&s.last.p===1-p){const i=s.last.i;o+=`<rect x="${(i&7)*80+4}" y="${(i>>3)*80+4}" width="72" height="72" rx="8" fill="none" stroke="#ffd23f" stroke-width="7"/>`}
  if(tap)for(let i=0;i<64;i++)if(!s.sh[p][i])o+=hit((i&7)*80,(i>>3)*80,80,80,`data-mv="s${i}"`,`${(i>>3)+1}행 ${(i&7)+1}열 쏘기`);
  return svg(640,640,o,cls)}
const list=(s,p)=>`<span class="fl">${LENS.map((L,k)=>`<i class="${sunk(s,p,k)?'x':''}">${L}</i>`).join('')}</span>`;
function view(s,v){const me=v.me,go=s.ready>1;
  if(me<0)return go?[0,1].map(p=>`<p>${PT.who(v,p)}의 바다 ${list(s,p)}</p>${sea(s,v,p,v.over,false,'mid')}`).join(''):'<p>두 사람이 배를 숨기는 중이에요.</p>';
  if(!go)return v.my?`<p>내 배 네 척이 숨을 자리예요.</p>${sea(s,v,me,true,false,'mid')}`+PT.row(PT.btn(`자리 바꾸기 (${SHUF-s.shuf}번 남음)`,'data-mv="n"')+PT.btn('이대로 시작','data-mv="k"','go')):`<p>${v.nm(s.turn)}님이 배를 숨기는 중이에요.</p>${sea(s,v,me,true,false,'mid')}`;
  return`<p>${v.my?'쏠 곳을 누르세요':v.nm(1-me)+'의 바다'} · 남은 배 ${list(s,1-me)}</p>${sea(s,v,1-me,v.over,true,'')}<p>내 바다 ${list(s,me)}</p>${sea(s,v,me,true,false,'mini')}`}
const demo=(f,o)=>D=>{const s=start(2,PT.mk(9));s.n=2;s.f=[[[9,10,11,12],[30,38,46],[48,49,50],[23,31].map(x=>x-16)],[[18,19,20,21],[40,48,56],[36,44,52],[6,7]]];f(s);return o==='foe'?D.s(s).split('<p>내 바다')[0]:D.s(s)};
window.BOARD_GAMES.battleship=party({id:'battleship',doc:'battleship',name:'해전',min:2,max:2,hidden:true,theme:{bg:'light-dark(#1f5673,#0f2f40)',deep:'light-dark(#143c52,#081d29)',ink:'#143c52'},css:'.play .mini{max-width:230px}.play .mid{max-width:min(100%,420px)}.fl{display:inline-flex;gap:4px;vertical-align:middle}.fl i{font-style:normal;font-weight:700;font-size:14px;background:#c4cdd6;color:#22303c;border-radius:6px;padding:1px 9px}.fl i.x{background:#5c3a3a;color:#d8baba;text-decoration:line-through}',
  start,moves,play,view,sunk,fleet,setup:()=>'8×8 바다, 배 4척(4·3·3·2칸)',score:(s,i)=>s.ready>1?remain(s,i):'',
  note:(s,v)=>{const l=s.last;if(s.win!==null)return'';return l?`${v.nm(l.p)}: ${l.r>1?`${l.r}칸짜리 배를 가라앉혔어요! 한 번 더!`:l.r?'명중! 한 번 더!':'빗나갔어요.'}`:s.ready>1?'숫자는 남은 배예요. 맞히면 한 번 더 쏩니다.':''},end:s=>`배 ${remain(s,s.win[0])}척을 남기고 모두 가라앉혔어요.`,
  rules:[['준비','배 네 척(4칸, 3칸, 3칸, 2칸)이 무작위로 숨습니다. 마음에 들 때까지 20번까지 자리를 바꿀 수 있어요. 배끼리는 대각선으로도 붙지 않습니다.'],['공격','상대 바다의 한 칸을 쏩니다. 맞히면 한 번 더 쏘고, 빗나가면 차례가 넘어갑니다.'],['가라앉히기','배의 모든 칸을 맞히면 가라앉습니다. 그 둘레에는 다른 배가 없으므로 자동으로 표시돼요.'],['승리','상대 배 네 척을 먼저 모두 가라앉히면 이깁니다.']],
  tut:[['내 배를 숨겨요',demo(()=>{}),'배 네 척이 자동으로 숨어요. 자리가 마음에 들지 않으면 바꿀 수 있습니다. 내 배는 나에게만 보여요.'],['상대 바다를 쏴요',demo(s=>{s.ready=2;s.sh[1][19]=2;s.sh[1][20]=2;s.sh[1][3]=1;s.sh[1][33]=1;s.last={p:0,i:20,r:1}},'foe'),'한 칸을 누르면 쏩니다. 불꽃은 명중, 흰 점은 빗나감이에요. 맞히면 한 번 더 쏠 수 있어요.'],['모두 가라앉히면 승리',demo(s=>{s.ready=2;for(const i of[18,19,20,21])s.sh[1][i]=2;for(const i of[18,19,20,21])around(i).forEach(j=>s.sh[1][j]||=1);s.sh[1][44]=2;s.last={p:0,i:44,r:1}},'foe'),'배의 모든 칸을 맞히면 가라앉아 모습이 드러나고, 둘레 칸은 자동으로 지워져요. 먼저 네 척을 모두 찾으면 이깁니다.']]});
})();
