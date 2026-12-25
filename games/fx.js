// 소리와 아바타. 모든 게임이 함께 쓴다.
// 소리는 녹음 파일 없이 그 자리에서 만든다: 짧은 잡음(부딪히는 순간) + 빨리 사라지는 울림 몇 개(나무·돌의 몸통 소리).
//   FX.play(이름,{at:초 뒤,v:크기})   FX.move(게임,앞 상태,뒤 상태,수,{take,step,chain})   FX.state(기억,열쇠,상태)
// 아바타는 글자 8개(얼굴·색·눈·입·머리·머리색·소품·배경)로 적고, FX.face(글자,표정) 이 그림(SVG)을 돌려준다.
(()=>{
let ac=null,out=null,nb=null,vol=(()=>{try{const v=localStorage.getItem('bg-snd');return v===null?.7:+v||0}catch{return .7}})();
function open(){if(ac)return ac;const A=window.AudioContext||window.webkitAudioContext;if(!A)return null;
  try{ac=new A();rig(ac)}catch{ac=null}return ac}
function rig(c){const k=c.createDynamicsCompressor();k.threshold.value=-14;k.ratio.value=5;k.attack.value=.002;k.release.value=.12;out=c.createGain();out.gain.value=vol;out.connect(k);k.connect(c.destination);
  nb=c.createBuffer(1,c.sampleRate,c.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
// 브라우저는 처음 한 번 누르기 전에는 소리를 막는다
const wake=()=>{if(vol>0&&open()&&ac.state!=='running')ac.resume().catch(()=>{})};
for(const e of['pointerdown','touchend','keydown'])addEventListener(e,wake,{passive:true,capture:true});

const env=(g,t,a,d,v)=>{g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(v,.0002),t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d)};
function hiss(t,d,v,f,q=1,ty='bandpass',f2=0,a=.001){const s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain();s.buffer=nb;b.type=ty;b.Q.value=q;b.frequency.setValueAtTime(f,t);if(f2)b.frequency.exponentialRampToValueAtTime(f2,t+a+d);env(g,t,a,d,v);s.connect(b).connect(g).connect(out);s.start(t,Math.random()*.6);s.stop(t+a+d+.02)}
function tone(t,f,d,v,ty='sine',f2=0,a=.002){const o=ac.createOscillator(),g=ac.createGain();o.type=ty;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+a+d);env(g,t,a,d,v);o.connect(g).connect(out);o.start(t);o.stop(t+a+d+.02)}
const R=(a,b)=>a+Math.random()*(b-a),near=()=>R(.96,1.04); // 매번 조금씩 다르게
const stone=(t,v=1)=>{const k=near();hiss(t,.018,.9*v,3400*k,1.2);tone(t,2350*k,.045,.34*v);tone(t,3720*k,.028,.2*v);tone(t,410*k,.075,.42*v);tone(t,175*k,.1,.4*v)};
const wood=(t,v=1,p=1)=>{const k=near()*p;hiss(t,.014,.7*v,1900*k,.9);tone(t,520*k,.085,.6*v);tone(t,1180*k,.045,.3*v);tone(t,1890*k,.026,.16*v);tone(t,135*k,.12,.55*v)};
const swish=(t,v=1)=>{hiss(t,.11,.34*v,2300,.8,'bandpass',5600,.03);hiss(t+.1,.022,.5*v,4200,1)};
const bell=(t,f,d=.5,v=.3)=>{tone(t,f,d,v);tone(t,f*2.01,d*.5,v*.3);tone(t,f*3.02,d*.25,v*.14)};
const die=(t,v)=>{const k=R(.85,1.2);hiss(t,.012,.7*v,3000*k,1.4);tone(t,900*k,.03,.35*v);tone(t,300*k,.05,.35*v)};
const S={
  stone:t=>stone(t), wood:t=>wood(t), janggi:t=>wood(t,1.1,.78),
  take:t=>{wood(t,.8,1.25);wood(t+.055,1.15,.8)}, jtake:t=>{wood(t,.9,1.05);wood(t+.06,1.25,.66)},
  stones:t=>{stone(t);for(let i=0;i<5;i++)stone(t+.13+i*R(.035,.055),.35)},
  flips:t=>{stone(t);for(let i=0;i<4;i++)hiss(t+.09+i*.05,.02,.3,2600+i*300,2)},
  marble:t=>{for(let i=0;i<4;i++){const k=R(.9,1.2);tone(t+i*.085,2900*k,.05,.22);hiss(t+i*.085,.01,.4,5000,2);tone(t+i*.085,380*k,.05,.25)}},
  peg:t=>{wood(t,.7,1.5);tone(t,1500,.03,.2)},
  wall:t=>{wood(t,1.1,.62);hiss(t+.004,.05,.4,700,.7)},
  drop:t=>{hiss(t,.2,.16,1500,.7,'bandpass',700,.02);stone(t+.21,.9);stone(t+.3,.35)},
  card:t=>swish(t), draw:t=>{hiss(t,.13,.32,1700,.8,'bandpass',4800,.04)},
  flip:t=>{hiss(t,.05,.3,3000,.8,'bandpass',6000,.01);hiss(t+.07,.018,.6,3800,1);tone(t+.07,210,.04,.25)},
  shuffle:t=>{for(let i=0;i<13;i++)hiss(t+i*.031,.017,R(.2,.45),R(2600,4600),1.3);swish(t+.45,.8)},
  pair:t=>{swish(t,.8);bell(t+.1,880,.25,.18);bell(t+.19,1318,.4,.2)},
  tile:t=>{hiss(t,.012,.8,2600,1);tone(t,1450*near(),.035,.4);tone(t,640,.05,.4);tone(t,220,.06,.3)},
  dice:t=>{let x=t;for(let i=0;i<9;i++){die(x,1-i*.075);x+=R(.03,.05)+i*.011}},
  yut:t=>{hiss(t,.16,.12,900,.7,'bandpass',2200,.05);for(let i=0;i<4;i++)wood(t+.2+i*R(.04,.075),.85-i*.08,R(1.15,1.75));wood(t+.52,.25,1.6)},
  cup:t=>{wood(t,1,.55);hiss(t,.07,.4,500,.7);for(let i=0;i<4;i++)die(t+.1+i*.05,.5)},
  chip:t=>{tone(t,2600,.035,.25);tone(t+.035,3150,.05,.22);hiss(t,.012,.4,5200,1.5)},
  coin:t=>{bell(t,1975,.12,.16);bell(t+.07,2637,.38,.2)},
  pen:t=>{hiss(t,.07,.2,3800,1.2,'bandpass',2600,.01);hiss(t+.09,.05,.17,2900,1.2,'bandpass',4200,.01)},
  stamp:t=>{tone(t,150,.09,.7,'sine',90);hiss(t,.03,.5,800,.8)},
  pop:t=>tone(t,330*near(),.09,.5,'sine',880), pops:t=>{for(let i=0;i<4;i++)tone(t+i*.06,R(300,460),.07,.38,'sine',R(800,1100))},
  splash:t=>{hiss(t,.4,.3,900,.5,'lowpass',250,.02);hiss(t+.05,.25,.13,3200,.6,'bandpass',1200,.03)},
  boom:t=>{tone(t,120,.4,.9,'sine',38);hiss(t,.45,.6,900,.5,'lowpass',120,.004);hiss(t,.05,.5,2500,.7)},
  up:t=>[523,659,784,1046].forEach((f,i)=>bell(t+i*.07,f,.16,.16)), down:t=>tone(t,620,.5,.3,'triangle',150),
  turn:t=>{bell(t,784,.3,.2);bell(t+.13,1175,.5,.22)},
  win:t=>{[523,659,784,1046].forEach((f,i)=>bell(t+i*.12,f,.4,.24));[1046,1318,1568].forEach(f=>bell(t+.5,f,.9,.15))},
  lose:t=>[440,392,330,262].forEach((f,i)=>tone(t+i*.17,f,.3,.24,'triangle')), even:t=>{bell(t,587,.4,.2);bell(t+.2,587,.6,.2)},
  tick:t=>{tone(t,1250,.03,.32,'square');hiss(t,.008,.3,4000,1)}, chat:t=>{tone(t,660,.06,.24,'sine',820);tone(t+.08,990,.09,.24)},
  join:t=>{wood(t,.6,1.3);wood(t+.13,.7,1.3);bell(t+.27,1046,.3,.13)}, start:t=>{bell(t,523,.2,.18);bell(t+.1,784,.4,.2)}, touch:t=>{hiss(t,.03,.26,2600,1,'bandpass',4200,.006);tone(t,420,.03,.12)},
  heart:t=>{tone(t,72,.13,1,'sine',46);hiss(t,.05,.2,180,.7,'lowpass');tone(t+.19,62,.16,.8,'sine',40)},
  roll:t=>{for(let i=0;i<30;i++){const v=.1+i/30*.34;hiss(t+i*.034,.028,v,420+R(-40,40),.9);tone(t+i*.034,165,.03,v*.8)}},
  joker:t=>{tone(t,110,.7,.55,'sawtooth',70);[311,370,440,622].forEach(f=>tone(t,f,.75,.13,'square',f*.86));hiss(t,.3,.4,1200,.5,'bandpass',300);tone(t+.02,60,.6,.8)},
  phew:t=>{hiss(t,.42,.24,1500,.7,'bandpass',500,.08);bell(t+.25,784,.4,.1)}};
const GN={stone:2,wood:1.9,janggi:2,peg:1.6,wall:2.1,tile:2,card:1.5,draw:2.3,flip:1.3,shuffle:1.3,take:.8,jtake:.75,pen:2.6,splash:3,touch:2.6,pop:2,chip:1.6,tick:2.2,down:2,stamp:2.4,boom:1.8,drop:.8,yut:.75,join:.55,win:.65,phew:2}; // 크기 고르게
function put(n,t,v=1){const o=out,g=ac.createGain();g.gain.value=v*(GN[n]||1);g.connect(o);out=g;try{S[n](t)}finally{out=o}}
function play(n,{at=0,v=1}={}){window.FX.log?.push(n);if(!(vol>0)||!S[n]||!ac||ac.state!=='running')return;try{put(n,ac.currentTime+.005+at,v)}catch{}}
const buzz=p=>{if(vol>0)try{navigator.vibrate?.(p)}catch{}};

/* 수에 맞는 소리 */
const num=a=>Array.isArray(a)?a.filter(Boolean).length:0;
const card=(d='d')=>m=>m[0]===d?'draw':'card';
const MV={omok:'stone',hex:'stone',baduk:(m,a,b)=>b.passed?'chip':num(b.b)<=num(a.b)?'stones':'stone',othello:'flips',
  chess:(m,a,b,x)=>x.take?'take':'wood',checkers:(m,a,b,x)=>x.take?'take':'wood',morris:(m,a,b,x)=>x.take||num(b.b)<num(a.b)?'take':'wood',janggi:(m,a,b,x)=>b.passed?'chip':x.take?'jtake':'janggi',mancala:'marble',
  wallgo:(m,a,b,x)=>x.step===2?['wood','wall']:x.chain?'wood':'wall','wallgo-many':(m,a,b)=>{const[i,j]=m.split('.'),w=b.broke?'take':'wall';return i===j?w:['wood',w]},
  connect4:'drop',dots:(m,a,b)=>b.more?'coin':'pen',gilmak:m=>m[0]==='m'?'wood':m==='p'?'chip':'wall',diamond:'peg',blocks:'tile',virus:(m,a,b)=>'pops',
  snakes:(m,a,b)=>['dice',b.last?.c>b.last?.b?'up':b.last?.c<b.last?.b?'down':'wood'],yacht:m=>m[0]==='r'?'dice':'pen',liardice:m=>m==='L'?'cup':'chip',baseball:(m,a,b)=>b.h.at(-1)?.s?'coin':'pen',bingo:'stamp',
  battleship:(m,a,b)=>m==='n'?'shuffle':m==='k'?'chip':b.hit||(b.last&&b.last.hit)||b.turn===a.turn?'boom':'splash',memory:(m,a,b)=>b.got>=0&&a.up.length===1?'pair':'flip',
  nimmt:'card',dalmuti:m=>m==='p'?'chip':'card',onecard:card(),loveletter:card('k'),davinci:'tile',domino:m=>m==='p'?'chip':'tile',rummy:m=>m==='d'?'draw':'tile',
  gems:m=>'bcru'.includes(m[0])?'card':'coin',world:(m,a)=>a.ph==='roll'?'dice':m==='n'?'chip':'coin',yut:m=>m==='T'?'yut':'wood',liar:'pop',oldmaid:'draw'};
const LAG={snakes:.55,wallgo:.26,'wallgo-many':.26};
function move(id,a,b,m,x={}){let s=MV[id]??'wood';try{if(typeof s==='function')s=s(m,a,b,x)}catch{s='wood'}
  if(Array.isArray(s))s.forEach((n,i)=>play(n,{at:i*(LAG[id]||.3)}));else play(s);if(x.mine)buzz(9)}
// 상태가 바뀔 때만: me 내 차례, win·lose·even·done 끝. 처음 열었을 때(열쇠가 바뀔 때)는 조용히
function state(mem,key,st,at=.32){const same=mem.key===key,was=mem.st;mem.key=key;mem.st=st;if(!same||was===st)return;const n={me:'turn',win:'win',done:'win',lose:'lose',even:'even'}[st];if(n)play(n,{at});if(st==='me')buzz(30)}

/* 아바타 */
const L='#3a2415',C=['#ffdcbc','#f0b887','#c78756','#87573a','#fff4e0','#f7c04a','#ee9150','#aab6c6','#93cc7e','#f5aabd'],H=['#2b2321','#5d3b25','#a8632d','#e3b34e','#b9bec8','#cc4433','#3f72c8','#8d52c6'],B=['#f6b93b','#ef7f6d','#7fc6b5','#86b6ec','#c3a4e6','#f4a9c4','#b9d66d','#e8dfcf'];
const dark=(h,k=.8)=>'#'+[1,3,5].map(i=>Math.round(parseInt(h.slice(i,i+2),16)*k).toString(16).padStart(2,'0')).join('');
const PARTS=[['얼굴',['사람','고양이','곰','토끼','여우','강아지','개구리','로봇']],['색',C],['눈',['또렷','웃는 눈','윙크','반짝','졸린 눈','동그란 눈','찡긋','속눈썹']],['입',['미소','활짝','메롱','일자','고양이 입','오!','삐죽','이 보이기']],
  ['머리',['없음','짧은 머리','단발','곱슬','양갈래','삐죽머리','긴 머리','상투']],['머리색',H],['소품',['없음','안경','선글라스','모자','왕관','리본','헤드폰','꽃','고깔','갓']],['배경',B]];
const fix=c=>typeof c==='string'&&/^\d{8}$/.test(c)?[...c].map((d,i)=>+d%PARTS[i][1].length).join(''):'';
const auto=id=>{let h=2166136261;for(const c of String(id||'?'))h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;const p=n=>{h=Math.imul(h^h>>>15,2246822519)>>>0;return(h>>>8)%n};const k=p(8);return[k,k?p(10):p(4),p(8),p(8),k?0:1+p(7),p(8),p(4)?0:1+p(9),p(8)].join('')};
const eye=(x,y,e,s)=>{const o=`fill="none" stroke="${L}" stroke-width="2.6" stroke-linecap="round"`;return[
  `<circle cx="${x}" cy="${y}" r="3.2" fill="${L}"/><circle cx="${x+1.1}" cy="${y-1.2}" r="1.1" fill="#fff"/>`,`<path d="M${x-4} ${y+1}q4-5.500 8 0" ${o}/>`,s?`<path d="M${x-4} ${y}h8" ${o}/>`:`<circle cx="${x}" cy="${y}" r="3.4" fill="${L}"/><circle cx="${x+1}" cy="${y-1}" r="1.1" fill="#fff"/>`,
  `<circle cx="${x}" cy="${y}" r="5" fill="${L}"/><circle cx="${x+1.700}" cy="${y-1.700}" r="1.900" fill="#fff"/><circle cx="${x-1.600}" cy="${y+1.800}" r="1" fill="#fff"/>`,`<path d="M${x-4.500} ${y-1}h9" ${o}/><path d="M${x-3} ${y}a3 3 0 0 0 6 0z" fill="${L}"/>`,`<circle cx="${x}" cy="${y}" r="5" fill="#fff" stroke="${L}" stroke-width="2"/><circle cx="${x}" cy="${y}" r="2" fill="${L}"/>`,
  s?`<path d="M${x+3} ${y-3}l-6 3 6 3" ${o}/>`:`<path d="M${x-3} ${y-3}l6 3-6 3" ${o}/>`,`<circle cx="${x}" cy="${y+.5}" r="3.300" fill="${L}"/><path d="M${x-4} ${y-3}l-2-2m4 0l-1-3m4 3l1-3m1 5l2-2" stroke="${L}" stroke-width="1.500" stroke-linecap="round"/>`][e]};
const mouth=(m,y)=>{const o=`fill="none" stroke="${L}" stroke-width="2.4" stroke-linecap="round"`;return[
  `<path d="M26 ${y}q6 6 12 0" ${o}/>`,`<path d="M25 ${y-1}h14q-1 9-7 9t-7-9z" fill="#a3303a" stroke="${L}" stroke-width="2"/>`,`<path d="M26 ${y}q6 5 12 0" ${o}/><path d="M31 ${y+3}v3a3 3 0 0 0 6 0v-4z" fill="#f0697e" stroke="${L}" stroke-width="1.500"/>`,`<path d="M27 ${y+2}h10" ${o}/>`,
  `<path d="M24.500 ${y}q3.500 5 7.500 0q4 5 7.500 0" ${o}/>`,`<ellipse cx="32" cy="${y+2}" rx="3.300" ry="4.300" fill="#a3303a" stroke="${L}" stroke-width="2"/>`,`<path d="M26 ${y+4}q6-5 12 0" ${o}/>`,`<rect x="25" y="${y-1}" width="14" height="6.500" rx="3" fill="#fff" stroke="${L}" stroke-width="2"/><path d="M29.700 ${y-1}v6m4.600-6v6" stroke="${L}" stroke-width="1.200"/>`][m]};
// 표정(mood): 0 원래 얼굴 · 1 태연 · 2 덜덜 · 3 씨익 · 4 울상
function face(code,mood=0,cls=''){
  const[k,c,e0,m0,h,hc,x,b]=[...(fix(code)||'00000000')].map(Number),f=C[c],d=dark(f),i=dark(f,.62),hr=H[hc],hd=dark(hr,.72),o=`stroke="${L}" stroke-width="2.4" stroke-linejoin="round"`;
  const e=[e0,4,5,0,5][mood],m=[m0,3,6,0,6][mood],frog=k===6;let s=`<circle cx="32" cy="32" r="32" fill="${B[b]}"/>`;
  if(h===6)s+=`<path d="M11 33C9 12 22 7 32 7s23 5 21 26v24H11z" fill="${hr}" ${o}/>`;
  if(h===4)s+=`<circle cx="9" cy="39" r="8" fill="${hr}" ${o}/><circle cx="55" cy="39" r="8" fill="${hr}" ${o}/>`;
  s+=[`<circle cx="12" cy="37" r="4.500" fill="${f}" ${o}/><circle cx="52" cy="37" r="4.500" fill="${f}" ${o}/>`,
    `<path d="M13 29L12 9l15 9zM51 29l1-20-15 9z" fill="${f}" ${o}/><path d="M16.500 22l-.8-7 6 3.800zM47.500 22l.8-7-6 3.800z" fill="${i}"/>`,
    `<circle cx="15" cy="18" r="8" fill="${f}" ${o}/><circle cx="49" cy="18" r="8" fill="${f}" ${o}/><circle cx="15" cy="18" r="3.800" fill="${i}"/><circle cx="49" cy="18" r="3.800" fill="${i}"/>`,
    `<ellipse cx="22" cy="14" rx="6" ry="14" fill="${f}" ${o}/><ellipse cx="42" cy="14" rx="6" ry="14" fill="${f}" ${o}/><ellipse cx="22" cy="14" rx="2.600" ry="9" fill="${i}"/><ellipse cx="42" cy="14" rx="2.600" ry="9" fill="${i}"/>`,
    `<path d="M12 32L8 8l19 11zM52 32l4-24-19 11z" fill="${f}" ${o}/><path d="M14 22l-2-9 8 5zM50 22l2-9-8 5z" fill="${L}"/>`,'',
    `<circle cx="20" cy="19" r="9" fill="${f}" ${o}/><circle cx="44" cy="19" r="9" fill="${f}" ${o}/>`,
    `<path d="M32 16V7" stroke="${L}" stroke-width="2.600"/><circle cx="32" cy="6" r="3.600" fill="#e2402f" ${o}/><rect x="6" y="30" width="7" height="13" rx="2" fill="${d}" ${o}/><rect x="51" y="30" width="7" height="13" rx="2" fill="${d}" ${o}/>`][k];
  s+=k===7?`<rect x="12" y="16" width="40" height="40" rx="9" fill="${f}" ${o}/><rect x="17" y="25" width="30" height="16" rx="6" fill="#fff" opacity=".55"/>`:frog?`<ellipse cx="32" cy="38" rx="23" ry="18" fill="${f}" ${o}/>`:`<ellipse cx="32" cy="37" rx="20.500" ry="20" fill="${f}" ${o}/>`;
  if(k===2||k===5)s+=`<ellipse cx="32" cy="46" rx="10" ry="8" fill="#fff" opacity=".6"/>`;
  if(k===4)s+=`<path d="M13 42q9-1 19 7 10-8 19-7-3 15-19 15T13 42z" fill="#fff" opacity=".85"/>`;
  if(k===5)s+=`<path d="M14 20q-10 2-8 22 8 3 11-8zM50 20q10 2 8 22-8 3-11-8z" fill="${i}" ${o}/>`;
  if(k&&k!==7&&!frog)s+=`<path d="M29 40h6l-3 3.500z" fill="${L}" stroke="${L}" stroke-linejoin="round"/>`;
  if(k===1)s+=`<path d="M8 40l9 1M8 46l9-2M56 40l-9 1M56 46l-9-2" stroke="${L}" stroke-width="1.500" stroke-linecap="round"/>`;
  if(!k||frog||k===3)s+=`<circle cx="18.500" cy="43" r="3.500" fill="#ff7d6b" opacity=".45"/><circle cx="45.500" cy="43" r="3.500" fill="#ff7d6b" opacity=".45"/>`;
  s+=['',`<path d="M12 33C11 17 21 13 32 13s21 4 20 20c-3-6-6-8-9-9-8 3-17 3-24 0-3 2-5 5-7 9z" fill="${hr}" ${o}/>`,`<path d="M11 45C7 18 19 12 32 12s25 6 21 33c-4 1-7 0-7-3 1-7 0-12-3-16-8 3-15 3-22 0-3 4-4 9-3 16 0 3-3 4-7 3z" fill="${hr}" ${o}/>`,
    `<path d="M12 31q-6-6 1-11 0-8 9-7 4-6 11-3 8-3 11 4 8 1 7 8 6 5 0 10-4-2-6-6-12 3-27 0-3 3-6 5z" fill="${hr}" ${o}/>`,`<path d="M12 32C12 17 22 13 32 13s20 4 20 19c-6-3-14-6-20-13-6 7-14 10-20 13z" fill="${hr}" ${o}/>`,
    `<path d="M12 33l-3-12 8 3-1-12 9 7 5-12 6 11 8-9 1 12 9-3-4 13c-3-6-6-8-9-8-7 2-14 2-20 0-3 1-6 4-9 10z" fill="${hr}" ${o}/>`,`<path d="M12 36C10 17 21 12 32 12s22 5 20 24c-3-9-9-14-14-15-7 6-18 5-26 15z" fill="${hr}" ${o}/>`,
    `<path d="M12 31C13 17 22 14 32 14s19 3 20 17c-6-7-13-9-20-9s-14 2-20 9z" fill="${hr}" ${o}/><rect x="28" y="2" width="8" height="13" rx="4" fill="${hr}" ${o}/><path d="M26 13h12" stroke="${hd}" stroke-width="3.500"/>`][h];
  const ey=frog?19:k===7?33:34,ex=frog?[20,44]:[24,40];s+=eye(ex[0],ey,e,0)+eye(ex[1],ey,e,1);s+=mouth(m,frog?42:46);
  if(mood===1)s+=`<path d="M20 28h8m8 0h8" stroke="${L}" stroke-width="2" stroke-linecap="round"/>`;
  if(mood===2)s+=`<path d="M51 21q-4 6 0 8 4-2 0-8z" fill="#5db6f2" stroke="#2872a8" stroke-width="1.500"/><path d="M19 26l7 2m19-2l-7 2" stroke="${L}" stroke-width="2" stroke-linecap="round"/>`;
  if(mood===3)s+=`<path d="M19 27l8 2.500m18-2.500l-8 2.500" stroke="${L}" stroke-width="2.600" stroke-linecap="round"/><path d="M36 48.500q5-1 6-5" fill="none" stroke="${L}" stroke-width="2.400" stroke-linecap="round"/>`;
  if(mood===4)s+=`<path d="M19 29l7-3m19 3l-7-3" stroke="${L}" stroke-width="2" stroke-linecap="round"/><path d="M${ex[0]-1} ${ey+6}v10m${ex[1]-ex[0]+2}-10v10" stroke="#5db6f2" stroke-width="3.500" stroke-linecap="round"/>`;
  const gy=ey,cap=frog&&[3,4,8,9].includes(x);s+=(cap?'<g transform="translate(8 -5) scale(.75)">':'')+['',`<g fill="#fff" fill-opacity=".3" stroke="${L}" stroke-width="2.200"><circle cx="${ex[0]}" cy="${gy}" r="7.500"/><circle cx="${ex[1]}" cy="${gy}" r="7.500"/><path d="M${ex[0]+7.500} ${gy}h${ex[1]-ex[0]-15}"/></g>`,`<path d="M${ex[0]-9} ${gy-5}h${ex[1]-ex[0]+18}l-2 6q-2 6-8 6t-8-7h-2q-2 7-8 7t-8-6z" fill="#20242c" stroke="${L}" stroke-width="1.500"/><path d="M${ex[0]-4} ${gy-2}l4 6" stroke="#fff" stroke-width="2" opacity=".6"/>`,
    `<path d="M12 25C12 11 21 7 32 7s20 4 20 18z" fill="#d43d36" ${o}/><path d="M30 25h27q2 5-5 5-10-3-22-2z" fill="#a52a28" ${o}/>`,`<path d="M15 20L13 4l10 8 9-10 9 10 10-8-2 16z" fill="#f9c52e" ${o}/><circle cx="32" cy="15" r="2.600" fill="#e2402f"/>`,
    `<path d="M46 14l-10-6v13zM46 14l11-7v14z" fill="#ef5f86" ${o}/><circle cx="46.500" cy="14" r="3.400" fill="#c93b63" ${o}/>`,`<path d="M10 36C8 14 20 8 32 8s24 6 22 28" fill="none" stroke="${L}" stroke-width="6"/><path d="M10 36C8 14 20 8 32 8s24 6 22 28" fill="none" stroke="#3f72c8" stroke-width="3"/><rect x="5" y="30" width="9" height="15" rx="4" fill="#3f72c8" ${o}/><rect x="50" y="30" width="9" height="15" rx="4" fill="#3f72c8" ${o}/>`,
    `<g fill="#fff" stroke="${L}" stroke-width="1.500">${[0,72,144,216,288].map(a=>`<circle cx="${(17+5*Math.sin(a/57.3)).toFixed(1)}" cy="${(17-5*Math.cos(a/57.3)).toFixed(1)}" r="4"/>`).join('')}</g><circle cx="17" cy="17" r="3.200" fill="#f9c52e" stroke="${L}" stroke-width="1.500"/>`,
    `<path d="M20 20L32-1l12 21q-12 5-24 0z" fill="#8d52c6" ${o}/><circle cx="29" cy="14" r="2" fill="#f9c52e"/><circle cx="36" cy="17" r="2" fill="#7fe0c4"/><circle cx="33" cy="8" r="1.700" fill="#fff"/>`,
    `<ellipse cx="32" cy="21" rx="29" ry="5.500" fill="#1d1b22" ${o}/><path d="M21 20l2-15h18l2 15q-11 4-22 0z" fill="#2c2932" ${o}/><path d="M21.500 16q10.500 4 21 0" stroke="#6d5a3c" stroke-width="2" fill="none"/>`][x]+(cap?'</g>':'');
  return`<svg class="fx ${cls}" viewBox="0 0 64 64" aria-hidden="true" style="border-radius:50%;display:block">${s}</svg>`}

window.FX={play,move,state,buzz,face,fix,auto,PARTS,names:Object.keys(S),get vol(){return vol},set vol(v){vol=v;try{localStorage.setItem('bg-snd',v)}catch{}if(out&&ac)out.gain.value=v;wake()},
  // 시험용: 소리 하나를 녹음해 숫자로 돌려준다
  async render(n,sec=1.6){const s=[ac,out,nb],c=new OfflineAudioContext(1,44100*sec,44100);ac=c;rig(c);out.gain.value=1;put(n,.01);[ac,out,nb]=s;return(await c.startRendering()).getChannelData(0)}};
})();
