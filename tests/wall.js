global.window=global;global.BOARD_GAMES={};let G0;global.party=()=>0;global.duel=G=>G0=G;const assert=require('assert');
require('vm').runInThisContext(require('fs').readFileSync('/home/claude/site/games/party.js','utf8'));global.party=()=>0;require('vm').runInThisContext(require('fs').readFileSync('/home/claude/site/games/wallgo/game.js','utf8'));;const G=G0;
const A='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvw',go=(s,...m)=>m.reduce((s,x)=>{const y=G.play(s,x);assert(y,x);return y},s);
let s=G.start(),k;assert.equal(s.b.filter(x=>x===1).length,4);assert.equal(s.b.filter(x=>x===2).length,4);assert.equal(G.play(s,'-A'),null,'말 놓기 단계 없음');{const rot=i=>(i%7)*7+6-(i/7|0);s.b.forEach((p,i)=>p===1&&assert.equal(s.b[rot(i)],2))}
assert.equal(G.play(s,A[8]+A[10]),null,'말 위로 못 감');assert.equal(G.play(s,A[8]+A[11]),null,'세 칸 못 감');assert(G.play(s,A[8]+A[16]),'꺾기');assert(G.play(s,A[8]+A[8]),'제자리');
assert.equal(G.play(s,'+1'),null);k=go(s,A[8]+A[9]);assert.equal(k.turn,0);assert.equal(k.chain,9);k=go(k,'+1');assert.equal(k.turn,1);assert(k.w[9]);
k=go(k,A[12]+A[12],'+3');assert.equal(G.play(k,A[9]+A[10]),null,'벽 못 넘음');assert(!G.moves(k).some(m=>m.from===9&&m.to===11));
// 무작위 대국: 매번 끝나고, 점수는 따로 계산한 값과 같아야 함
const w={0:0,1:0,D:0};let mx=0,ties=0;for(let g=0;g<1500;g++){let s=G.start(),m='';while(s.win===null){const l=G.moves(s);assert(l.length,'막힘');const x=l[Math.random()*l.length|0].mv;m+=x;s=G.play(s,x)}
  const par=[...Array(49).keys()],f=x=>par[x]===x?x:par[x]=f(par[x]);for(let i=0;i<49;i++){if(i%7<6&&!s.w[i])par[f(i)]=f(i+1);if(i<42&&!s.w[i+49])par[f(i)]=f(i+7)}
  const R={};for(let i=0;i<49;i++){const r=R[f(i)]??={n:0,p:new Set};r.n++;if(s.b[i])r.p.add(s.b[i]-1)}const p=[0,0],b=[0,0];for(const r of Object.values(R)){assert(r.p.size<2);for(const t of r.p){p[t]+=r.n;b[t]=Math.max(b[t],r.n)}}
  assert.deepEqual([G.score(s,0),G.score(s,1)],p);const e=p[0]!==p[1]?+(p[1]>p[0]):b[0]!==b[1]?+(b[1]>b[0]):'D';assert.equal(s.win,e);if(p[0]===p[1])ties++;w[s.win]++;mx=Math.max(mx,m.length/2)}
assert(mx<=G.max);console.log(w,'동점',ties,'최대',mx,'OK');
