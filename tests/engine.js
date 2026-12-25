global.window={BOARD_GAMES:{}};global.duel=G=>G;const fs=require('fs'),vm=require('vm'),assert=require('assert');
for(const g of['omok','othello','checkers','mancala'])vm.runInThisContext(fs.readFileSync(`/home/claude/site/games/${g}/game.js`,'utf8'));
const B=window.BOARD_GAMES;
const perft=(G,s,d)=>{if(!d)return 1;let n=0;for(const m of G.moves(s)){const x=G.play(s,m.mv);assert(x);n+=x.chain>=0?perft(G,x,d):perft(G,x,d-1)}return n};
const o=[1,2,3,4,5,6,7].map(d=>perft(B.othello,B.othello.start(),d));console.log('othello',o+'');assert.equal(o+'','4,12,56,244,1396,8200,55092');
const c=[1,2,3,4,5,6,7].map(d=>perft(B.checkers,B.checkers.start(),d));console.log('checkers',c+'');assert.equal(c+'','7,49,302,1469,7361,36768,179740');
for(const id in B){const G=B[id],w={0:0,1:0,D:0};let mx=0;for(let k=0;k<(id==='omok'?60:400);k++){let s=G.start();while(s.win===null){const m=G.moves(s);assert(m.length,id+' stuck');s=G.play(s,m[Math.random()*m.length|0].mv);assert(s);if(id==='mancala')assert.equal(s.b.reduce((a,b)=>a+b),48);G.paint(s,{lg:{}})}w[s.win]++;mx=Math.max(mx,s.n)}assert(mx<=G.max);console.log(id,w,'max',mx)}
// 오목
const at=(r,c)=>r*15+c,O=B.omok,st=(bl,wh=[],turn=0)=>{const s=O.start();bl.forEach(([r,c])=>s.b[at(r,c)]=1);wh.forEach(([r,c])=>s.b[at(r,c)]=2);s.turn=turn;return s};
const b33=[[7,5],[7,6],[5,7],[6,7]];
assert(O.banned(st(b33),at(7,7)));assert(O.banned(st([],b33,1),at(7,7)),'white too');
assert(!O.banned(st(b33,[[7,4]]),at(7,7)),'blocked three');
assert(O.banned(st([[7,4],[7,6],[5,7],[6,7]]),at(7,7)),'split three');
assert(!O.banned(st([[7,4],[7,5],[7,6],[5,7],[6,7]]),at(7,7)),'4-3 ok');
assert(!O.banned(st([[7,3],[7,4],[7,5],[7,6],[5,7],[6,7],[8,8],[9,9]]),at(7,7)),'five beats ban');
const w=O.play(st([[0,0],[1,1],[2,2],[4,4],[5,5]]),'DD');assert.equal(w.win,0);assert.deepEqual(w.line,[0,80]);
// 줄 끝에서 다음 줄로 이어지지 않음
assert.equal(O.play(st([[3,12],[3,13],[4,0],[4,1]]),'DO').win,null);
// 만칼라
const M=B.mancala,ms=(b,t=0)=>({...M.start(),b,turn:t});
assert.equal(M.play(M.start(),'C').turn,0);
let x=M.play(ms([0,3,1,0,6,2,8,2,1,5,3,4,0,13]),'C');assert.equal(x.b[6],14);assert.equal(x.b[9],0);assert.equal(x.got,6);
x=M.play(ms([0,1,0,0,0,8,0,4,4,4,4,4,4,0]),'F');assert.equal(x.b[13],0,'skip foe store');assert.equal(x.b[0],0);assert.equal(x.b[6],1+5+1,'capture after lap');
x=M.play(ms([0,0,0,0,0,1,20,1,2,0,0,0,0,24]),'F');assert.equal(x.win,1);assert.deepEqual([x.b[6],x.b[13]],[21,27]);
// 체커: 왕이 되면 차례 끝, 강제 잡기
const C=B.checkers,cs=(p,t=0)=>{const s=C.start();s.b=Array(64).fill('.');for(const i in p)s.b[i]=p[i];s.turn=t;return s};
let k=cs({17:'r',10:'w',12:'w',46:'w'});assert.equal(C.moves(k).length,1);k=C.play(k,C.moves(k)[0].mv);assert.equal(k.b[3],'R');assert.equal(k.turn,1);assert.equal(k.chain,-1);
k=cs({51:'r',42:'w',26:'w',12:'w'});k=C.play(k,C.moves(k)[0].mv);assert.equal(k.chain,33);assert.equal(k.turn,0);
// 오델로 튜토리얼 그림 속 뒤집기 수 확인
console.log('ALL OK');
