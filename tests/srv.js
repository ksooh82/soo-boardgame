// 시험용 미니 Realtime Database: SDK 와 같은 웹소켓 통신을 흉내 낸다. 사용법: node srv.js <사이트 폴더> <포트>
const http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto'),{WebSocketServer}=require('ws');
const ROOT=process.argv[2],PORT=+process.argv[3],SDK=__dirname+'/node_modules/firebase/';
let db={};const conns=new Set,log=[];
const seg=p=>p.split('/').filter(Boolean).map(decodeURIComponent),get=p=>{let v=db;for(const k of seg(p)){v=v?.[k];if(v===undefined)return null}return v??null};
const res=v=>v&&typeof v==='object'?(v['.sv']==='timestamp'?Date.now():Object.fromEntries(Object.entries(v).map(([k,x])=>[k,res(x)]))):v;
function put(p,v){v=res(v);const s=seg(p);if(!s.length){db=v||{};return}const go=(o,i)=>{const k=s[i];if(i===s.length-1){if(v===null||v===undefined)delete o[k];else o[k]=v}else{const n=o[k]&&typeof o[k]==='object'?o[k]:{};go(n,i+1);if(Object.keys(n).length)o[k]=n;else delete o[k]}};go(db,0)}
const sha=s=>crypto.createHash('sha1').update(s).digest('base64');
const hash=v=>v===null?'':typeof v==='object'?sha(Object.keys(v).sort().map(k=>{const h=hash(v[k]);return h?`:${k}:${h}`:''}).join('')):sha(typeof v+':'+v);
// 보호 규칙: rules.json 의 presence 와 같은 판정(실제 서버처럼 예약할 때도 검사)
const allow=(p,v)=>{const s=seg(p);if(s[0]==='presence'&&s.length===2){const d=get(p);return d?true:typeof v?.by==='string'}return['game','chat','users'].includes(s[0])};
const tell=p=>{for(const c of conns)if(!c.dead)for(const q of c.subs){const a=seg(q).join('/'),b=seg(p).join('/');if(b===a||b.startsWith(a+'/')||a.startsWith(b+'/')||!a)c.send({t:'d',d:{a:'d',b:b.startsWith(a+'/')?{p:b,d:get(b)}:{p:a,d:get(a)}}})}};
const bye=c=>{if(c.gone)return;c.gone=true;conns.delete(c);for(const[p,v]of c.od)if(allow(p,v)){put(p,v);tell(p)}};
const S=http.createServer((q,r)=>{const u=new URL(q.url,'http://x');
  if(u.pathname==='/_ctl'){const a=u.searchParams.get('a'),id=u.searchParams.get('u');let n=0;
    if(a==='db'){r.end(JSON.stringify(db));return}if(a==='log'){r.end(JSON.stringify(log));return}
    if(a==='set'){let b='';q.on('data',x=>b+=x).on('end',()=>{const{p,v}=JSON.parse(b);put(p,v);tell(p);r.end('ok')});return}
    for(const c of[...conns])if(c.uid===id){n++;
      if(a==='lost'){bye(c);c.dead=true}          // 서버는 끊긴 줄 알지만 휴대폰은 모름(잠자는 소켓)
      if(a==='kill'){c.ws.terminate();}
      if(a==='mute')c.dead=true;                   // 양쪽 다 끊긴 줄 모름
      if(a==='late'){c.ws.terminate();c.late=true} // 휴대폰은 바로 다시 붙고 서버는 옛 연결 끊김을 늦게 알아챔
      }
    r.end(''+n);return}
  let f;if(u.pathname.startsWith('/_sdk/'))f=SDK+path.basename(u.pathname);else if(u.pathname.startsWith('/old/'))f=path.join('/home/claude/oldweb',decodeURIComponent(u.pathname.slice(4)));else f=path.join(ROOT,decodeURIComponent(u.pathname==='/'?'/index.html':u.pathname));
  fs.readFile(f,(e,b)=>{if(e){r.statusCode=404;r.end();return}if(process.env.FAST&&/index.html$/.test(f))b=(''+b).replace('WAIT=18e4,PLAY=3e5,OLD=36e5','WAIT=9e3,PLAY=14e3,OLD=36e5');r.setHeader('content-type',{'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.svg':'image/svg+xml'}[path.extname(f)]||'text/plain');r.setHeader('cache-control','no-store');r.end(b)})});
new WebSocketServer({server:S}).on('connection',ws=>{const c={ws,subs:new Set,od:[],uid:null,dead:false,send:m=>ws.readyState===1&&setTimeout(()=>ws.readyState===1&&ws.send(JSON.stringify(m)),25)};conns.add(c);
  c.send({t:'c',d:{t:'h',d:{ts:Date.now(),v:'5',h:'127.0.0.1:'+PORT,s:Math.random().toString(36)}}});let left=0,buf='';
  ws.on('close',()=>c.late?setTimeout(()=>bye(c),2500):bye(c));
  ws.on('message',raw=>{let s=''+raw;if(c.dead)return;if(s==='0')return;if(!left&&/^\d+$/.test(s)){left=+s;buf='';return}if(left){buf+=s;if(--left)return;s=buf}
    const m=JSON.parse(s);if(m.t!=='d')return;const{r,a,b}=m.d,ok=(d={})=>c.send({t:'d',d:{r,b:{s:'ok',d}}}),no=x=>{log.push([a,b.p,x]);c.send({t:'d',d:{r,b:{s:x,d:x}}})};
    if(a==='q'){const p=seg(b.p).join('/');c.subs.add(p);c.send({t:'d',d:{a:'d',b:{p,d:get(p)}}});ok()}
    else if(a==='n'){c.subs.delete(seg(b.p).join('/'));ok()}
    else if(a==='g')ok(get(b.p));
    else if(a==='p'){if(b.d?.by)c.uid=b.d.by;if(!allow(b.p,b.d))return no('permission_denied');if(b.h!==undefined&&b.h!==hash(get(b.p))){log.push(['stale',b.p]);return c.send({t:'d',d:{r,b:{s:'datastale',d:''}}})}put(b.p,b.d);tell(b.p);ok()}
    else if(a==='o'){if(!allow(b.p,b.d))return no('permission_denied');c.od.push([b.p,b.d]);ok()}
    else if(a==='oc'){c.od=c.od.filter(x=>x[0]!==b.p);ok()}
    else ok()})});
S.listen(PORT,'127.0.0.1');
