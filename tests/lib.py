import json,os,subprocess,time,urllib.request
from playwright.sync_api import sync_playwright
class Env:
    def __init__(s,site,port):
        s.base=f'http://127.0.0.1:{port}';s.port=port;s.proc=subprocess.Popen(['node','/home/claude/emu/srv.js',site,str(port)]);time.sleep(.7);s.errs=[]
    def ctl(s,a,u=''):return urllib.request.build_opener(urllib.request.ProxyHandler({})).open(f'{s.base}/_ctl?a={a}&u={u}').read().decode()
    def set(s,p,v):urllib.request.build_opener(urllib.request.ProxyHandler({})).open(urllib.request.Request(s.base+'/_ctl?a=set',json.dumps({'p':p,'v':v}).encode())).read()
    def db(s):
        d=json.loads(s.ctl('db'));return{'game':{k:json.loads(v)for k,v in d.get('game',{}).items()},'presence':d.get('presence',{})}
    def user(s,b,uid,nick,w=390,h=800,init=''):
        c=b.new_context(viewport={'width':w,'height':h},has_touch=w<800,is_mobile=w<800)
        c.route('**/fonts.g*/**',lambda r:r.abort())
        def sdk(r):
            f=r.request.url.split('/')[-1];t=open('/home/claude/emu/node_modules/firebase/'+f,encoding='utf8').read() if 'auth' not in f else ''
            if 'app-compat' in f:t+=f";(()=>{{const i=firebase.initializeApp;firebase.initializeApp=c=>{{const a=i.call(firebase,c);a.auth=()=>({{onAuthStateChanged:f=>{{setTimeout(()=>f({{uid:{json.dumps(uid)}}}),20);return()=>{{}}}}}});return a}}}})()"
            r.fulfill(body=t,content_type='text/javascript')
        c.route('**/www.gstatic.com/**',sdk);c.route('**/firebase-config.js*',lambda r:r.fulfill(body=f"window.BG_FIREBASE={{apiKey:'x',projectId:'t',appId:'1:1:web:1',databaseURL:'http://127.0.0.1:{s.port}/?ns=t'}}",content_type='text/javascript'))
        ids=[d for d in os.listdir('/home/claude/site/games') if os.path.isdir('/home/claude/site/games/'+d)]+['baduk-13','wallgo-many']
        c.add_init_script(f"{init};try{{localStorage.setItem('bagh-nick',{json.dumps(nick)});for(const g of {json.dumps(ids)})localStorage.setItem('bg-rule-'+g,1);localStorage.setItem('bagh-rule',1)}}catch{{}}")
        p=c.new_page();p.uid=uid;p.on('pageerror',lambda e:s.errs.append((nick,str(e))));p.on('console',lambda m:m.type=='error' and 'ERR_' not in m.text and s.errs.append((nick,m.text)));return p
    def close(s):s.proc.kill()
