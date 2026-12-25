// 외부 웹사이트(GitHub Pages)용 연결부: Claude 페이지가 주던 저장·접속·사용자 기능을 Firebase 로 똑같이 흉내 낸다.
// 게임과 로비 코드는 양쪽에서 완전히 같다. 이 파일과 firebase-config.js 는 웹사이트의 index.html 에서만 부른다.
(()=>{
const V='12.6.0',B=`https://www.gstatic.com/firebasejs/${V}/`;window.BG_PUBLIC=true;
const js=u=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=u;s.onload=ok;s.onerror=()=>no(new Error('load '+u));document.head.append(s)});
const err=e=>({code:/permission/i.test(e?.code||e?.message||'')?'invalid_argument':'unavailable',message:String(e?.message||e)});
const boot=(async()=>{
  await js(B+'firebase-app-compat.js');await Promise.all([js(B+'firebase-auth-compat.js'),js(B+'firebase-database-compat.js')]);
  const app=firebase.initializeApp(window.BG_FIREBASE),auth=app.auth(),rt=app.database();
  const user=await new Promise((ok,no)=>{const off=auth.onAuthStateChanged(u=>{if(u){off();ok(u)}else auth.signInAnonymously().catch(no)},no)});
  return{rt,uid:user.uid}})();
boot.catch(e=>console.error(e));
// 저장 경로: game/<방> · chat/<대화방>/<사람> · users/<사람>. 빈 배열과 null 이 사라지지 않게 글자(JSON)로 저장한다
const loc=p=>{const s=p.split('/');if(s[0]==='data')return`users/${s[2]}/${s[3]}`;if(s[0]==='chat'){const i=s[1].lastIndexOf('~');return`chat/${s[1].slice(0,i)}/${s[1].slice(i+1)}`}return p};
const read=v=>{try{return typeof v==='string'?JSON.parse(v):undefined}catch{return undefined}};
const snap=(id,v)=>{const d=read(v);return{id,exists:d!==undefined,data:()=>d,metadata:{fromCache:false,hasPendingWrites:false}}};
// 판 저장: 통째로 덮지 않고 서버의 최신 기록과 합친다. 자리(rev)와 수순(g, rev)을 따로 견주고, 자리가 똑같이 새것이면 먼저 저장한 쪽을 남긴다
const J=JSON.stringify,lat=(a,b)=>a.g!==b.g?a.g>b.g:a.rev!==b.rev?a.rev>b.rev:a.m.length!==b.m.length?a.m.length>b.m.length:J(a)>J(b);
function join(c,d){if(!c||typeof c!=='object'||!Number.isSafeInteger(c.rev)||!Number.isSafeInteger(d.rev))return d;
  const M=d.rev>c.rev?d:c,r={...M};let Q=M;
  if(c.b&&d.b){Q=lat(d.b,c.b)?d:c;r.b=Q.b}
  else if(Array.isArray(c.bs)&&Array.isArray(d.bs)&&c.bs.length===d.bs.length){const w=c.bs.map((b,k)=>lat(d.bs[k],b));r.bs=c.bs.map((b,k)=>w[k]?d.bs[k]:b);Q=w.some(Boolean)?d:c}
  const D=M.res!==null&&M.res!==undefined?M:Q,same=D.g===M.g;r.over=same&&!!D.over;r.w=same?D.w??null:null;r.q=same&&!!D.q;r.mv=same?D.mv??0:0;return r}
const bare=x=>{const{t,...r}=x;return J(r)};
function mkDb({rt}){
  let skew=0;rt.ref('.info/serverTimeOffset').on('value',s=>skew=s.val()||0);const now=()=>Date.now()+skew;
  const doc=p=>{const r=rt.ref(loc(p)),id=p.split('/').at(-1),game=p.startsWith('game/');
    const tx=f=>r.transaction(v=>{const c=read(v),n=f(c);if(!n||c&&bare(n)===bare(c))return;return J({...n,t:now()})}).catch(e=>{throw err(e)});
    return{id,path:p,...(game?{tx}:{}),
    get:()=>r.get().then(s=>snap(id,s.val()),e=>{throw err(e)}),
    set:d=>game?tx(c=>join(c,d)):r.set(J(d)).catch(e=>{throw err(e)}),
    delete:()=>r.remove().catch(e=>{throw err(e)}),
    onSnapshot(f,no){const h=r.on('value',s=>f(snap(id,s.val())),e=>no?.(err(e)));return()=>r.off('value',h)}}};
  const coll=(p,k)=>({where:(_,__,v)=>coll(p,v),onSnapshot(f,no){const r=rt.ref(k?`${p}/${k}`:p),h=r.on('value',s=>{const docs=[];s.forEach(c=>{const d=snap(c.key,c.val());if(d.exists)docs.push(d)});f({docs,size:docs.length,empty:!docs.length,metadata:{fromCache:false}})},e=>no?.(err(e)));return()=>r.off('value',h)}});
  return{doc,collection:p=>coll(p)}}
/* 접속 정보. 45초마다 살아 있음을 알리고, 150초 넘게 소식이 없으면 나간 것으로 본다(꺼진 휴대폰이 계속 접속 중으로 보이지 않게).
   끊긴 옛 연결을 서버가 뒤늦게 정리하면서 새 접속 표시까지 지우면 바로 다시 올린다. 화면을 다시 켜면 죽은 연결을 버리고 새로 붙는다 */
function mkRoom({rt,uid}){
  const BEAT=45e3,STALE=15e4,OLD=108e5,K='-0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ_abcdefghijklmnopqrstuvwxyz';
  const me=rt.ref('presence').push(),subs=new Set;let mine={},all=[],peers=[],sig='',t=0,on=false,gone=false,skew=0,offT=0,hid=0,beat=Date.now(),cyc=0;
  rt.ref('.info/serverTimeOffset').on('value',s=>skew=s.val()||0);const now=()=>Date.now()+skew;
  const born=k=>{let n=0;for(let i=0;i<8;i++)n=n*64+K.indexOf(k[i]);return n};
  const cycle=()=>{if(Date.now()-cyc<5000)return;cyc=Date.now();rt.goOffline();rt.goOnline()};
  const net=v=>{if(window.BG_NET===v)return;window.BG_NET=v;dispatchEvent(new Event('bgnet'))};
  // 판 내용(st)과 채팅(ch)은 저장소로 이미 실시간 전달되므로 접속 정보에는 싣지 않는다
  const write=()=>{if(!on||gone)return Promise.resolve();const w=setTimeout(cycle,8000);return me.set({by:uid,p:J({...mine,t:now()})}).catch(()=>{}).finally(()=>clearTimeout(w))};
  const push=()=>{clearTimeout(t);t=setTimeout(write,120)};
  rt.ref('.info/connected').on('value',s=>{on=s.val()===true;clearTimeout(offT);
    if(on){net(true);write().then(()=>me.onDisconnect().remove()).catch(()=>{})}else offT=setTimeout(()=>net(false),2000)});
  function emit(){peers=all.filter(p=>p.sameTab||(Number.isFinite(p.presence.t)?now()-p.presence.t<STALE:now()-born(p.peer)<OLD));
    const s=J(peers.map(p=>[p.peer,{...p.presence,t:0}]));if(s===sig)return;sig=s;subs.forEach(f=>f({peers}))}
  rt.ref('presence').on('value',s=>{all=[];s.forEach(c=>{const v=c.val();if(typeof v?.by==='string')all.push({peer:c.key,by:v.by,sameTab:c.key===me.key,isMe:v.by===uid,kind:'viewer',guest:false,presence:read(v.p)||{}})});
    if(on&&!gone&&!all.some(p=>p.sameTab))push();emit()},()=>{});
  setInterval(()=>{const n=Date.now(),late=n-beat>BEAT*2;beat=n;late?cycle():write();emit()},BEAT);setInterval(emit,1e4);
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'){hid=Date.now();return}const n=hid?Date.now()-hid:0;hid=0;beat=Date.now();n>8000?cycle():push()});
  addEventListener('online',cycle);
  addEventListener('pagehide',()=>{gone=true;me.remove().catch(()=>{})});addEventListener('pageshow',e=>{if(e.persisted){gone=false;push()}});
  return{async presence(p){for(const k in p){if(k==='st'||k==='ch')continue;if(p[k]===null)delete mine[k];else mine[k]=p[k]}push()},
    onPeers(f){subs.add(f);f({peers});return()=>subs.delete(f)},peers:()=>peers}}
let room=null;
window.claude={use:async n=>{let b;try{b=await boot}catch{return null}
  if(n==='db')return mkDb(b);if(n==='room')return room??=mkRoom(b);
  if(n==='user')return{id:async()=>b.uid,can:async()=>true,canEdit:async()=>false,isOwner:async()=>false};return null}};
})();
