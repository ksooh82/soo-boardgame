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
function mkDb({rt}){
  const doc=p=>{const r=rt.ref(loc(p)),id=p.split('/').at(-1);return{id,path:p,
    get:()=>r.get().then(s=>snap(id,s.val()),e=>{throw err(e)}),
    set:d=>r.set(JSON.stringify(d)).catch(e=>{throw err(e)}),
    delete:()=>r.remove().catch(e=>{throw err(e)}),
    onSnapshot(f,no){const h=r.on('value',s=>f(snap(id,s.val())),e=>no?.(err(e)));return()=>r.off('value',h)}}};
  const coll=(p,k)=>({where:(_,__,v)=>coll(p,v),onSnapshot(f,no){const r=rt.ref(k?`${p}/${k}`:p),h=r.on('value',s=>{const docs=[];s.forEach(c=>{const d=snap(c.key,c.val());if(d.exists)docs.push(d)});f({docs,size:docs.length,empty:!docs.length,metadata:{fromCache:false}})},e=>no?.(err(e)));return()=>r.off('value',h)}});
  return{doc,collection:p=>coll(p)}}
function mkRoom({rt,uid}){
  const me=rt.ref('presence').push(),subs=new Set;let mine={},peers=[],t=0,on=false;
  // 판 내용(st)과 채팅(ch)은 저장소로 이미 실시간 전달되므로 접속 정보에는 싣지 않는다
  const push=()=>{clearTimeout(t);t=setTimeout(()=>on&&me.set({by:uid,p:JSON.stringify(mine)}).catch(()=>{}),120)};
  rt.ref('.info/connected').on('value',s=>{on=s.val()===true;if(on)me.onDisconnect().remove().then(push,()=>{})});
  rt.ref('presence').on('value',s=>{peers=[];s.forEach(c=>{const v=c.val();if(typeof v?.by==='string')peers.push({peer:c.key,by:v.by,sameTab:c.key===me.key,isMe:v.by===uid,kind:'viewer',guest:false,presence:read(v.p)||{}})});subs.forEach(f=>f({peers}))},()=>{});
  addEventListener('pagehide',()=>me.remove().catch(()=>{}));addEventListener('pageshow',e=>{if(e.persisted)push()});
  return{async presence(p){for(const k in p){if(k==='st'||k==='ch')continue;if(p[k]===null)delete mine[k];else mine[k]=p[k]}push()},
    onPeers(f){subs.add(f);f({peers});return()=>subs.delete(f)},peers:()=>peers}}
let room=null;
window.claude={use:async n=>{let b;try{b=await boot}catch{return null}
  if(n==='db')return mkDb(b);if(n==='room')return room??=mkRoom(b);
  if(n==='user')return{id:async()=>b.uid,can:async()=>true,canEdit:async()=>false,isOwner:async()=>false};return null}};
})();
