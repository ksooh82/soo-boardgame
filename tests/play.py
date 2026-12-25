import json,threading,random,sys,os,time
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
DB={'game/table':{'rev':1,'g':0,'A':{'id':'old','n':'기존'},'B':None,'res':None,'over':False,'bs':[{'g':0,'rev':1,'m':'zc','ask':None,'auto':False}]}};PR={}
BAGH=json.dumps(DB['game/table'],sort_keys=True)
class H(SimpleHTTPRequestHandler):
    def __init__(s,*a,**k):super().__init__(*a,directory='/home/claude/site',**k)
    def log_message(s,*a):pass
    def do_POST(s):
        d=json.loads(s.rfile.read(int(s.headers['content-length'])))
        if 'set' in d:DB[d['set']]=d['v']
        if 'pres' in d:PR.setdefault(d['pres'],{}).update(d['v'])
        o=json.dumps({'db':DB,'pr':PR}).encode();s.send_response(200);s.end_headers();s.wfile.write(o)
srv=ThreadingHTTPServer(('127.0.0.1',8123),H);threading.Thread(target=srv.serve_forever,daemon=True).start()
MOCK='''(()=>{const U="%s";let st=null,L=[];const post=b=>fetch('/m',{method:'POST',body:JSON.stringify(b)}).then(r=>r.json()).then(x=>{const o=JSON.stringify(x);if(o!==JSON.stringify(st)){st=x;L.forEach(f=>f())}});
const doc=p=>({get:async()=>({exists:!!st?.db[p],data:()=>st?.db[p]}),set:v=>post({set:p,v:JSON.parse(JSON.stringify(v))}),onSnapshot:f=>{let o;const g=()=>{if(!st)return;const n=JSON.stringify(st.db[p]);if(n!==o||o===undefined){o=n??'';f({exists:!!st.db[p],data:()=>st.db[p],metadata:{fromCache:false}})}};L.push(g);g();return()=>L=L.filter(x=>x!==g)}});
const db={doc,collection:c=>({onSnapshot:f=>{const g=()=>st&&f({docs:Object.keys(st.db).filter(k=>k.startsWith(c+'/')).map(k=>({id:k.split('/')[1],data:()=>st.db[k]}))});L.push(g);g()}})};
const room={presence:v=>post({pres:U,v}),onPeers:f=>{const g=()=>st&&f({peers:Object.keys(st.pr).map(k=>({by:k,presence:st.pr[k],sameTab:k===U}))});L.push(g);g()}};
window.claude={use:async n=>({db,room,user:{id:async()=>U,can:async()=>true}})[n]??null};setInterval(()=>post({}),40)})()'''
errs=[];SH='/home/claude/test/shots';os.makedirs(SH,exist_ok=True)
def overflow(p,w):
    x=p.evaluate("document.documentElement.scrollWidth-innerWidth");assert x<=0,(w,x)
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/google-chrome');P=[]
    for u,n,vw in(('u1','민수',360),('u2','지연',390)):
        c=b.new_context(viewport={'width':vw,'height':740},device_scale_factor=2,has_touch=True,is_mobile=True,color_scheme='light' if u=='u1' else 'dark');c.route('**/fonts.g*',lambda r:r.abort())
        p=c.new_page();p.add_init_script(MOCK%u);p.on('pageerror',lambda e:errs.append(str(e)));p.on('console',lambda m:m.type=='error' and 'ERR_' not in m.text and errs.append(m.text))
        p.goto('http://127.0.0.1:8123/index.html');p.fill('#nkI',n);p.click('#nk .ok');P.append(p)
    A,B=P;A.wait_for_timeout(300);assert A.locator('#games article').count()==6;A.screenshot(path=SH+'/lobby.png',full_page=True);overflow(A,'lobby')
    for q,k in(('ㅇㅁ',1),('리버시',1),('ㅁㅋㄹ',1),('ㅂㅂㄷ',1)):A.fill('#q',q);assert A.locator('#games article').count()==k,q
    A.fill('#q','')
    R=random.Random(5)
    for g in('wallgo','omok','othello','checkers','mancala'):
        for i,p in enumerate(P):
            p.evaluate(f"location.hash='{g}'");p.wait_for_selector('#d-tut[open]')
            n=p.evaluate("+document.querySelector('#d-tN span').textContent.split('/')[1]")
            for k in range(n):
                if i==0:
                    p.wait_for_timeout(60);p.locator('#d-tut').screenshot(path=f'{SH}/{g}-tut{k}.png')
                p.click('#d-tN .go')
            overflow(p,g)
        A.click('#d-seatA button');B.wait_for_function("document.querySelector('#d-seatA b').textContent==='민수'")
        A.screenshot(path=f'{SH}/{g}-wait.png');B.click('#d-seatB button')
        A.wait_for_function("document.querySelector('#d-say').textContent==='내 차례'")
        assert B.inner_text('#d-say')=='상대 차례'
        n=0;did=False;t0=time.time()
        while n<450:
            s=[p.inner_text('#d-say') for p in P]
            if any(x in('이겼어요!','아쉽게 졌어요','무승부입니다') for x in s):break
            who=[i for i,x in enumerate(s) if x=='내 차례']
            if len(who)!=1:A.wait_for_timeout(20);assert time.time()-t0<240,(g,s);continue
            p,o=P[who[0]],P[1-who[0]]
            assert o.locator('.dhit.on').count()==0
            on=p.locator('.dhit.on');c=on.count()
            if g=='omok': # 흑은 한 줄로, 백은 흩어서
                k=n//2;i=(7*15+4+k) if n%2==0 else [2*15+2,3*15+9,11*15+3,12*15+10,1*15+6][k];p.locator('.dhit').nth(i).tap()
            elif g=='wallgo':
                wait=lambda q:q.wait_for_timeout(15)
                if n<4:on.nth(R.randrange(c)).tap()
                else:
                    sv=json.dumps(DB['game/wallgo']['b']);k=R.randrange(c);on.nth(k).tap()
                    rects=p.evaluate("[...document.querySelectorAll('.dhit')].map((h,i)=>h.classList.contains('on')&&h.getAttribute('aria-label').includes('빈칸')?i:-1).filter(i=>i>=0)")
                    if rects:p.locator('.dhit').nth(R.choice(rects)).tap()
                    else:on.nth(k).tap()
                    assert p.evaluate("document.querySelector('#d-note').textContent.startsWith('벽을')"),p.inner_text('#d-note')
                    if n==5 and not did: # 벽을 세우기 전에는 보내지 않고, 되돌릴 수 있음
                        p.screenshot(path=SH+'/wallgo-pend.png');o.wait_for_timeout(200);assert json.dumps(DB['game/wallgo']['b'])==sv and o.inner_text('#d-say')=='상대 차례'
                        off=p.evaluate("[...document.querySelectorAll('.dhit')].findIndex(h=>!h.classList.contains('on'))");p.locator('.dhit').nth(off).tap(force=True)
                        assert not p.evaluate("document.querySelector('#d-note').textContent.startsWith('벽을')");assert json.dumps(DB['game/wallgo']['b'])==sv;did='c';continue
                    on.nth(R.randrange(on.count())).tap()
            else:on.nth(R.randrange(c)).tap()
            if g=='omok':
                if n==4:p.screenshot(path=f'{SH}/{g}-pend.png')
                p.click('#d-put')
            elif g=='checkers' and p.locator('#d-art circle[stroke="#fff"]').count():
                T=p.evaluate("""()=>{const f=[...document.querySelectorAll('#d-art circle[stroke="#fff"]')];const c=f[0];return [...document.querySelectorAll('.dhit')].findIndex(h=>+h.getAttribute('x')+40==c.getAttribute('cx')&&+h.getAttribute('y')+40==c.getAttribute('cy'))}""")
                p.locator('.dhit').nth(T).tap()
            n+=1
            if n==(20 if g=='wallgo' else 9) and g!='omok':
                A.wait_for_timeout(1700 if g=='mancala' else 500);A.screenshot(path=f'{SH}/{g}-A.png');B.screenshot(path=f'{SH}/{g}-B.png')
            if n==6 and did is not True: # 무르기 요청과 수락
                did=True;A.wait_for_timeout(200);m0=DB['game/'+g]['b']['m'];rq=next((i for i,p2 in enumerate(P) if p2.locator('#d-a-ask').count()),None)
                P[rq].click('#d-a-ask');P[1-rq].click('#d-yes');A.wait_for_timeout(250);m1=DB['game/'+g]['b']['m'];assert len(m1)<len(m0) and m0.startswith(m1),(g,m0,m1)
                n-=(len(m0)-len(m1))//(4 if g=='wallgo' else 2 if g in('omok','checkers') else 1)
        A.wait_for_timeout(1800 if g=='mancala' else 500);s=[p.inner_text('#d-say') for p in P];print(g,n,s,A.inner_text('#d-note'),DB['game/'+g]['over'])
        assert DB['game/'+g]['over'];assert set(s) in({'이겼어요!','아쉽게 졌어요'},{'무승부입니다'})
        A.screenshot(path=f'{SH}/{g}-end.png',full_page=True);B.screenshot(path=f'{SH}/{g}-endB.png')
        # 편 바꿔 한 판 더, 새로고침 뒤 이어하기, 기권
        B.click('#d-a-swap');B.wait_for_function("document.querySelector('#d-say').textContent==='내 차례'")
        B.locator('.dhit.on').first.tap()
        if g=='omok':B.click('#d-put')
        if g=='checkers':
            B.locator('.dhit.on').last.tap();B.wait_for_timeout(100)
        B.wait_for_timeout(300);m=DB['game/'+g]['b']['m']
        if g!='checkers':assert m
        A.reload();A.wait_for_function("['내 차례','상대 차례'].includes(document.querySelector('#d-say')?.textContent)");assert DB['game/'+g]['b']['m']==m
        if m:
            A.click('#d-a-resign');A.click('#d-a-resign');B.wait_for_function("document.querySelector('#d-say').textContent==='이겼어요!'")
        # 한 기기
        A.click('#d-lo');A.locator('.dhit.on').nth(1).tap()
        if g=='omok':A.click('#d-put')
        if g!='checkers':A.wait_for_selector('#d-a-undo');A.click('#d-a-undo');assert A.locator('#d-a-undo').count()==0
        assert DB['game/'+g]['b']['m']==m
        for p in P:p.evaluate("location.hash='list'");p.wait_for_selector('#hub:not([hidden])')
    # 바그찰은 그대로
    assert json.dumps(DB['game/table'],sort_keys=True)==BAGH
    A.wait_for_timeout(200);A.evaluate("location.hash='baghchal'");A.wait_for_selector('#tut[open]');A.click('#tN button');A.wait_for_timeout(300);A.screenshot(path=SH+'/bagh.png');assert '기존' in A.inner_text('#seatA')
    assert json.dumps(DB['game/table'],sort_keys=True)==BAGH
    c=b.new_context(viewport={'width':1200,'height':800});p=c.new_page();p.add_init_script(MOCK%'u3'+";localStorage.setItem('bagh-nick','관전');for(const g of['checkers','mancala','wallgo'])localStorage.setItem('bg-rule-'+g,1)");p.on('pageerror',lambda e:errs.append(str(e)))
    for g in('checkers','mancala','wallgo'):p.goto(f'http://127.0.0.1:8123/index.html#{g}');p.reload();p.wait_for_timeout(500);p.screenshot(path=f'{SH}/{g}-desk.png')
    print('errors',errs);assert not errs;print('ALL OK')
