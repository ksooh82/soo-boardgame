import json,threading,random,os,re,time,sys
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
src=open('/home/claude/test/play.py',encoding='utf8').read()
DB={};PR={}
class H(SimpleHTTPRequestHandler):
    def __init__(s,*a,**k):super().__init__(*a,directory='/home/claude/site',**k)
    def log_message(s,*a):pass
    def do_POST(s):
        d=json.loads(s.rfile.read(int(s.headers['content-length'])))
        if 'set' in d:DB[d['set']]=d['v']
        if 'pres' in d:PR.setdefault(d['pres'],{}).update(d['v'])
        o=json.dumps({'db':DB,'pr':PR}).encode();s.send_response(200);s.end_headers();s.wfile.write(o)
threading.Thread(target=ThreadingHTTPServer(('127.0.0.1',8140),H).serve_forever,daemon=True).start()
MOCK=re.search(r"MOCK='''(.*?)'''",src,re.S).group(1).replace("const db={doc,collection:c=>({","const db={doc,collection:c=>({where:(a,b,v)=>({onSnapshot:f=>{const g=()=>st&&f({docs:Object.keys(st.db).filter(k=>k.startsWith(c+'/')&&st.db[k][a]===v).map(k=>({id:k,data:()=>st.db[k]}))});L.push(g);g();return()=>L=L.filter(x=>x!==g)}}),")
assert 'where:' in MOCK
SH='/home/claude/test/shots2';os.makedirs(SH,exist_ok=True);errs=[]
only=sys.argv[1:];SKIP=os.environ.get('SKIP','').split(',')
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/google-chrome');P=[]
    cat=None
    for i,(n,w,h,mob) in enumerate((('민수',360,740,1),('지연',390,800,1),('하늘',1280,800,0),('소라',412,860,1))):
        c=b.new_context(viewport={'width':w,'height':h},has_touch=bool(mob),is_mobile=bool(mob),color_scheme=['light','dark'][i%2]);c.route('**/fonts.g*',lambda r:r.abort())
        p=c.new_page();ids=[d for d in os.listdir('/home/claude/site/games') if os.path.isdir('/home/claude/site/games/'+d)]
        p.add_init_script(MOCK%f'u{i}'+f";localStorage.setItem('bagh-nick','{n}');for(const g of {json.dumps(ids+['baduk-13','wallgo-many'])})localStorage.setItem('bg-rule-'+g,1);localStorage.setItem('bagh-rule',1)")
        p.on('pageerror',lambda e,i=i:errs.append((i,str(e))));p.on('console',lambda m,i=i:m.type=='error' and 'ERR_' not in m.text and errs.append((i,m.text)))
        p.goto('http://127.0.0.1:8140/index.html');P.append(p)
    A,B,C,D=P;A.wait_for_timeout(500)
    def ov(p,w):
        x=p.evaluate("[...document.documentElement.querySelectorAll('*')].length&&document.documentElement.scrollWidth-innerWidth");assert x<=0,(w,x)
    def lobby(p):p.evaluate("location.hash='list'");p.wait_for_timeout(80);p.locator('#lv[open]').count() and p.click('#lvO');p.wait_for_selector('#hub:not([hidden])')
    def enter(p,name,k=0):
        lobby(p);p.fill('#q',name);p.wait_for_timeout(60);p.locator('#games .go a').nth(k).click();p.wait_for_selector('.duel,.pty,#boards');
        p.wait_for_timeout(250)
    hs=lambda p:p.evaluate("location.hash")
    if not only and not os.environ.get('SKIP'):
        print('게임',A.locator('#games article').count());ov(A,'lobby');A.screenshot(path=SH+'/lobby-m.png',full_page=True);C.screenshot(path=SH+'/lobby-pc.png')
        # 방 두 개, 관전, 채팅
        for nm,doc,sel in(('오목','omok','#d-seat%s button'),('바그찰','table','#seat%s button')):
            enter(A,nm);A.click(sel%'A');enter(B,nm);assert hs(A)==hs(B),(hs(A),hs(B));B.click(sel%'B');B.wait_for_timeout(300)
            enter(C,nm);assert hs(C).endswith('--2'),hs(C);C.click(sel%'A');C.wait_for_timeout(200);enter(D,nm);assert hs(D)==hs(C),hs(D);D.click(sel%'B');D.wait_for_timeout(300)
            a,c=DB['game/'+doc],DB['game/'+doc+'~2'];assert (a['A']['n'],a['B']['n'],c['A']['n'],c['B']['n'])==('민수','지연','하늘','소라'),(a,c)
            for p in P:ov(p,nm)
            if nm=='오목':
                for p in(A,C):p.locator('.dhit').nth(112 if p is A else 50).click();p.click('#d-put')
                A.wait_for_timeout(300);assert DB['game/omok']['b']['m']=='HH' and DB['game/omok~2']['b']['m']=='DF',(DB['game/omok']['b'],DB['game/omok~2']['b'])
                A.click('#chB');A.fill('#chI','안녕 <b>1</b>');A.click('#chF .ok');B.wait_for_selector('#chT:not([hidden])');assert B.inner_text('#chT')=='민수: 안녕 <b>1</b>';assert C.locator('#chT').is_hidden();A.screenshot(path=SH+'/chat-m.png');B.click('#chT');B.fill('#chI','잘 부탁해요');B.click('#chF .ok');A.wait_for_function("document.querySelectorAll('#chL p').length===2");A.click('#chX');B.click('#chX')
                C.click('#tbR');C.screenshot(path=SH+'/rooms-pc.png');C.locator('#rmL a').first.click();C.wait_for_timeout(100);C.locator('#lv[open]').count() and C.click('#lvO');C.wait_for_timeout(500);assert '관전 중' in C.inner_text('#tbS'),C.inner_text('#tbS');assert '관전' in C.inner_text('#d-note');C.screenshot(path=SH+'/watch-pc.png');A.wait_for_timeout(200);assert '관전 1명' in A.inner_text('#tbS')
                A.click('#d-a-resign');A.click('#d-a-resign');A.wait_for_timeout(1500);assert '비워요' in A.inner_text('#tbS'),A.inner_text('#tbS');A.screenshot(path=SH+'/over-m.png');A.wait_for_timeout(15500);x=DB['game/omok'];assert x['A'] is None and x['B'] is None and not x['over'],x;assert '앉으세요' in A.inner_text('#d-say');assert not DB['game/omok~2'].get('A');print('방·관전·채팅·자동 비우기 OK')
        for p in P:lobby(p)
        A.wait_for_timeout(300);A.screenshot(path=SH+'/lobby2-m.png')
    CAT=A.evaluate("window.CATALOG.map(g=>({id:g.id,name:g.name,players:g.players,modes:g.modes}))");R=random.Random(3)
    for g in CAT:
        for mi,m in enumerate(g['modes']):
            if only and m['id'] not in only and g['id'] not in only:continue
            if g['id'] in SKIP or g['id']=='baghchal' or (not only and g['id'] in('omok','othello','checkers','mancala')):continue
            for p in P:p.evaluate(f"location.hash='{m['id']}'");p.wait_for_timeout(80);p.locator('#lv[open]').count() and p.click('#lvO')
            A.wait_for_selector('.pty,.duel');A.wait_for_timeout(350)
            if A.locator('.duel').count():
                A.click('#d-seatA button');B.wait_for_timeout(150);C.click('#d-seatB button');A.wait_for_function("document.querySelector('#d-say').textContent==='내 차례'",timeout=5000)
                for p in(A,C):
                    on=p.locator('.dhit.on')
                    for _ in range(24):
                        if p.inner_text('#d-say')!='내 차례':break
                        p.locator('.dhit.on').nth(R.randrange(p.locator('.dhit.on').count())).click(force=True)
                        if p.locator('#d-put:enabled').count():p.click('#d-put')
                        p.wait_for_timeout(80)
                    p.wait_for_timeout(150)
                A.screenshot(path=f"{SH}/g-{m['id']}-m.png");C.screenshot(path=f"{SH}/g-{m['id']}-pc.png");[ov(p,m['id']) for p in P];assert DB['game/'+m['doc']]['b']['m'],m;continue
            k=min(4,g['players'][1]);k=max(k,3 if m['id']=='wallgo-many' else 0)
            order=[A,C,B,D][:k]
            for p in order:
                p.click('[data-a=sit]');p.wait_for_function("document.querySelector('#p-set [data-a=leave]')",timeout=5000)
            A.wait_for_timeout(200);A.screenshot(path=f"{SH}/set-{m['id']}.png") if m['id'] in('gilmak','yut') else None
            A.click('[data-a=start]');A.wait_for_function("!document.querySelector('#p-play [inert]')");A.wait_for_timeout(150)
            steps=0
            for t in range(26):
                cur=[p for p in order if p.inner_text('#p-say')=='내 차례']
                if not cur:A.wait_for_timeout(80);continue
                p=cur[0];n0=len(DB['game/'+m['doc']]['b']['m'])
                if m['id']=='blocks':
                    if t>5 or not p.locator('[data-set="k=0"]').count():break
                    p.locator('[data-set="k=0"]').click()
                    for q in('0:0','0:19','19:19','19:0'):
                        if p.locator(f'[data-act="at:{q}"]').count():p.locator(f'[data-act="at:{q}"]').dispatch_event('click')
                        if p.locator('#p-play button[data-mv]:not(:disabled)').count():p.locator('#p-play button[data-mv]').click();break
                    p.wait_for_timeout(150);steps=len(DB['game/blocks']['b']['m']);continue
                for _ in range(9):
                    els=p.locator('#p-play [data-mv].ok:not(:disabled)')
                    if p.locator('#p-play input').count():p.fill('#p-play input','비슷한 느낌');p.locator('#p-play [data-say]').click();p.wait_for_timeout(60)
                    elif els.count():
                        els.nth(R.randrange(els.count())).dispatch_event('click')
                    else:
                        o=p.locator('#p-play :is([data-pick],[data-set],[data-act]):not(:disabled)')
                        if not o.count():break
                        o.nth(R.randrange(o.count())).dispatch_event('click')
                    p.wait_for_timeout(40)
                    if len(DB['game/'+m['doc']]['b']['m'])>n0:break
                steps=len(DB['game/'+m['doc']]['b']['m'])
                if DB['game/'+m['doc']]['over']:break
                p.wait_for_timeout(60)
            A.wait_for_timeout(200);T=[p.locator('#p-seats').inner_text() for p in order];nums=[re.findall(r'\n(\d+)\n?',t) for t in T];assert all(x==nums[0] for x in nums),(m,nums)
            for p in P:ov(p,m['id'])
            A.screenshot(path=f"{SH}/g-{m['id']}-m.png",full_page=False);C.screenshot(path=f"{SH}/g-{m['id']}-pc.png");print(m['id'],k,'명',steps,'수');assert steps>0,m
            if errs:print(errs[:5]);raise SystemExit(1)
    print('errors',errs[:5]);assert not errs;print('ALL OK')
