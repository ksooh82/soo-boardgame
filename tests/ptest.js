// 사용법: node ptest.js [id...]  모든 다인용 게임을 인원별로 무작위로 끝까지 둬 본다
const fs=require('fs'),vm=require('vm'),assert=require('assert');
global.window=global;global.BOARD_GAMES={};const load=f=>vm.runInThisContext(fs.readFileSync('/home/claude/site/games/'+f,'utf8'),{filename:f});
load('party.js');const core=window.party.core,L=[];window.party=G=>{L.push(G);return G};window.duel=G=>{G.duel=1;L.push(G);return G};
const only=process.argv.slice(2),ids=fs.readdirSync('/home/claude/site/games').filter(d=>fs.existsSync(`/home/claude/site/games/${d}/game.js`)&&!['baghchal','omok','othello','checkers','mancala'].includes(d)&&(!only.length||only.includes(d)));
for(const d of ids){load(d+'/game.js')}

const rng=core.mk(+process.env.SEED||5),bad=/undefined|NaN|\[object/;
for(const G of L){if(G.duel){continue}
  for(let n=G.min;n<=G.max;n++){if(G.counts&&!G.counts.includes(n))continue;const o=G.opt?G.opt.vals.length:1;let wins={},mx=0,t0=Date.now(),un=0,games=0;const cap=G.cap||3000;
    const lim=Date.now()+(+process.env.MS||1500);
    for(let g=0;g<40&&(g<3||Date.now()<lim);g++){const c={n,o:g%o,seed:g*7919+n};let R=core.run(G,c,[]),k=0;const m=[];games++;
      while(R.s.win===null&&k<cap){const a=G.moves(R.s);assert(a.length,`${G.id} ${n}명: 둘 수가 없음`);assert(R.s.turn>=0&&R.s.turn<n,G.id+' turn '+R.s.turn);const x=G.bot?.(R.s,a,rng)??a[rng(a.length)];assert(typeof x==='string');m.push(x);
        const p=JSON.stringify(R.s);if(G.legal)assert(G.legal(R.s,x),`${G.id} legal ${x}`);const R2=core.run(G,c,m,R);assert(R2,G.id+' 거부됨 '+x);assert.equal(JSON.stringify(R.s),p,'원본이 바뀜');R=R2;k++;
        if(k%7===0||R.s.win!==null){for(const me of[-1,0,R.s.turn]){const ui={sel:[]};const h=G.view(R.s,{me,my:me===R.s.turn&&R.s.win===null,ui,n,nm:i=>'이름'+i,can:y=>core.ok(G,R.s,y),PC:PT.PC,over:R.s.win!==null});const b=h.match(bad);assert(!b,`${G.id} view ${b&&h.slice(Math.max(0,b.index-80),b.index+30)}`)}
          for(const f of['note','end'])if(G[f]&&(f==='note'||R.s.win!==null)){const y=G[f](R.s,{me:0,my:false,ui:{},n,nm:i=>'이름'+i});assert(!bad.test(y),G.id+f+y)}for(let i=0;i<n;i++)if(G.score)assert(!bad.test(G.score(R.s,i)),G.id+' score')}
        G.check?.(R.s)}
      if(R.s.win===null)un++;else{assert(Array.isArray(R.s.win));wins[R.s.win.length===1?R.s.win[0]:R.s.win.length?'공동':'무']=(wins[R.s.win.length===1?R.s.win[0]:R.s.win.length?'공동':'무']||0)+1}mx=Math.max(mx,k);
      const full=core.run(G,c,m);assert.equal(JSON.stringify(full.s),JSON.stringify(R.s),G.id+' 재생 결과가 다름')}
    console.log(G.id,n+'명',games+'판',JSON.stringify(wins),'최장',mx,un?`미완 ${un}`:'',`${((Date.now()-t0)/games).toFixed(0)}ms/판`)}
  assert(typeof G.setup(G.min,0)==='string');for(const t of G.tut)assert(t.length===3)}
console.log('OK',L.length);
