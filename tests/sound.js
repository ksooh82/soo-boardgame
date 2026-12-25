// 게임마다 무작위로 한 판 두며 어떤 소리가 나는지 센다. 없는 이름이 나오면 실패
const fs=require('fs'),vm=require('vm'),D=__dirname+'/../site/games/';const w={BOARD_GAMES:{},addEventListener(){},localStorage:{getItem(){return null},setItem(){}}};w.window=w;Object.assign(w,{structuredClone,console,Math,Date,JSON,navigator:{},document:{},setTimeout,setInterval(){},matchMedia:()=>({})});const c=vm.createContext(w);
for(const f of['fx','party','duel'])vm.runInContext(fs.readFileSync(D+f+'.js','utf8'),c);const core=w.party.core;w.party=G=>G;w.party.core=core;w.duel=G=>G;let bad=0;
for(const g of fs.readdirSync(D).filter(x=>!x.includes('.')&&x!=='baghchal')){vm.runInContext(fs.readFileSync(D+g+'/game.js','utf8'),c);
  let e=w.BOARD_GAMES[g];const list=typeof e==='object'?[e]:null;if(!list){console.log(g,'(판 고르기 틀: 건너뜀)');continue}
  for(const G of list){const n={};w.FX.log=[];for(let r=0;r<6;r++){
    if(G.setup){const N=G.counts?.[0]??G.min,sd=r*77+5;let s=G.start(N,core.rndAt(sd,-1),0);s.n=N;s.o=0;s.turn??=0;s.win??=null;for(let k=0;k<160&&s.win===null;k++){const m=G.moves(s);if(!m.length)break;const z=m[Math.random()*m.length|0],a=structuredClone(s);G.play(s,z,core.rndAt(sd,k));w.FX.move(G.id,a,s,z,{})}}
    else{let s=G.start();for(let k=0;k<160&&s.win===null;k++){const m=G.moves(s);if(!m.length)break;const z=m[Math.random()*m.length|0],a=s;s=G.play(s,z.mv);w.FX.move(G.id,a,s,z.mv,{step:1,chain:s.chain>=0,take:!!z.take})}}}
    for(const x of w.FX.log){n[x]=(n[x]||0)+1;if(!w.FX.names.includes(x)){bad++;console.log('없는 소리',x)}}console.log(g.padEnd(11),JSON.stringify(n))}}
console.log(bad?'실패':'소리 OK');
