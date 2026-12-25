import sys,time;sys.path.insert(0,'/home/claude/emu')
from lib import *
E=Env('/home/claude/web',8205)
def T(n,f):
    try:r=f();print(('OK  ' if r in(None,True) else 'BUG '),n,'' if r in(None,True) else r,flush=True)
    except Exception as e:
        import traceback;print('BUG ',n,'line',traceback.extract_tb(e.__traceback__)[1].lineno,str(e).split('\n')[0][:260],flush=True)
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/google-chrome')
    U=lambda *a:(lambda p:(p.set_default_timeout(5000),p)[1])(E.user(b,*a))
    A=U('ua','민수',360,740);B=U('ub','지연');C=U('uc','하늘',1280,800);w=lambda t:A.wait_for_timeout(t);G=lambda k:E.db()['game'].get(k,{})
    go=lambda p,h:(p.goto('about:blank'),p.goto(E.base+'/index.html#'+h),p.wait_for_selector('.duel,.pty,#boards' if h else '#hub'),p.wait_for_timeout(900))
    def two(k):
        go(A,k);go(B,k);A.click('#d-seatA button');w(400);B.click('#d-seatB button');w(500)
    def wait():
        go(A,'othello');A.click('#d-seatA button');w(400);A.click('.dback');w(600);x=G('othello');assert not x['A'],x;assert A.locator('#hub').is_visible()
        go(A,'yacht');A.click('[data-a=sit]');go(B,'yacht');B.click('[data-a=sit]');w(400);A.locator('a[href="#list"]').first.click();w(500);assert [p['id'] for p in G('yacht')['ps']]==['ub'];B.evaluate("location.hash='dots'");w(700);assert not G('yacht')['ps'];assert B.locator('#p-set').count()
    T('기다리는 중에 게임 목록으로 나가거나 다른 게임으로 가면 바로 일어난다',wait)
    def mid():
        two('othello');[ (p.locator('.dhit.on').first.click(),p.wait_for_timeout(300)) for p in(A,B,A,B)]
        A.click('.dback');w(300);assert A.locator('#lv').is_visible() and A.evaluate('location.hash')=='#othello';A.screenshot(path='/tmp/leave.png');A.click('#lvX');w(200);assert not G('othello')['over'] and A.inner_text('#d-say')=='내 차례'
        A.go_back() if False else A.evaluate("location.hash='list'");w(200);A.click('#lvO');w(700);x=G('othello');assert x['over'] and x['w']==[1],x;assert A.locator('#hub').is_visible();assert '이겼' in B.inner_text('#d-say');w(2500);assert G('rank~othello')['p']['ub']['w']==1
        go(A,'omok');go(B,'omok');A.click('#d-seatA button');w(400);B.click('#d-seatB button');w(400);A.click('.dback');w(500);assert A.locator('#hub').is_visible();x=G('omok');assert not x['A'] and x['B'] and not x['over'],x
    T('하던 판은 물어보고, 나가면 기권. 아직 안 둔 판은 그냥 일어난다',mid)
    def three():
        for p in(A,B,C):go(p,'dots');p.click('[data-a=sit]');w(300)
        A.click('[data-a=start]');w(500);A.locator('a[href="#list"]').first.click();w(300);t=A.inner_text('#lvP');assert '자리는 남아' in t,t;A.click('#lvO');w(500);x=G('dots');assert x['on'] and len(x['ps'])==3 and not x['over'];C.click('.side [data-a=quit]');C.click('.side [data-a=quit]')
    T('셋이 하던 판은 자리가 남고 판이 이어진다',three)
    def wall():
        go(A,'gilmak');go(B,'gilmak');A.click('[data-a=sit]');w(300);B.click('[data-a=sit]');w(400);A.click('[data-a=start]');w(600)
        P=A if A.inner_text('#p-say')=='내 차례' else B;Q=B if P is A else A
        def box():return P.locator('#p-play svg.bd').bounding_box()
        def pt(x,y):r=box();return r['x']+x*r['width']/650,r['y']+y*r['height']/650
        def drag(a,c):
            P.mouse.move(*pt(*a));P.mouse.down();[P.mouse.move(*pt(a[0]+(c[0]-a[0])*k/6,a[1]+(c[1]-a[1])*k/6)) for k in range(1,7)];P.mouse.up();P.wait_for_timeout(120)
        W=lambda:P.evaluate("document.querySelector('#p-play .go[data-mv]')?.dataset.mv")
        drag((100,220),(230,225));a=W();assert a and a[0]=='h',a;P.screenshot(path='/tmp/wall1.png')
        drag((300,300),(370,440));n=W();assert n[0]=='h' and int(n[1:])==int(a[1:])+8*2+1,(a,n)
        for act,d in(('up',-8),('left',-1),('down',8),('right',1)):
            q=int(W()[1:]);P.click(f'[data-act={act}]');assert int(W()[1:])==q+d,(act,q,W())
        P.click('[data-act=turn]');assert W()[0]=='v';q=int(W()[1:]);P.mouse.click(*pt(q%8*70+80,q//8*70+80));P.wait_for_timeout(100);assert W()==f'h{q}',W()
        P.mouse.click(*pt(80+70*2,80+70*5));P.wait_for_timeout(100);assert W()=='h42',W();P.keyboard.press('ArrowUp');P.keyboard.press('r');P.wait_for_timeout(80);assert W()=='v34',W()
        assert G('gilmak')['b']['m']==[];P.click('[data-act=no]');assert W() is None;P.click('[data-act=wall]');P.wait_for_timeout(80);P.screenshot(path='/tmp/wall2.png');m=W();P.click('#p-play .go[data-mv]');w(500);assert G('gilmak')['b']['m']==[m];assert Q.inner_text('#p-say')=='내 차례';Q.screenshot(path='/tmp/wall3.png')
        P,Q=Q,P;P.click('[data-act=wall]');q=int(m[1:]);P.wait_for_timeout(80)
        # 같은 자리에 겹치게
        r=box();P.mouse.click(*pt(q%8*70+80,q//8*70+95)) if 0 else None
        t0=P.evaluate("document.querySelector('#p-play .go[data-mv]').disabled");
        for _ in range(9):
            cur=int(W()[1:]);dr,dc=q//8-cur//8,q%8-cur%8
            if not dr and not dc:break
            P.click('[data-act=%s]'%('down' if dr>0 else 'up' if dr<0 else 'right' if dc>0 else 'left'))
        P.wait_for_timeout(80);assert P.locator('#p-play .go[data-mv]').is_disabled();assert '겹쳐' in P.inner_text('.gmN');P.screenshot(path='/tmp/wall4.png');P.click('[data-act=no]')
        P.locator('#p-play .h[data-mv]').first.click();w(400);assert len(G('gilmak')['b']['m'])==2
        for p in(A,B):assert p.evaluate("document.documentElement.scrollWidth<=innerWidth")
    T('길막기: 긋기·끌기·화살표·돌리기·키보드·겹침 안내·확정·이동',wall)
    def touch():
        # 실제 손가락 끌기(CDP)
        P=A if A.inner_text('#p-say')=='내 차례' else B;r=P.locator('#p-play svg.bd').bounding_box();c=P.context.new_cdp_session(P);f=lambda x,y:[{'x':r['x']+x*r['width']/650,'y':r['y']+y*r['height']/650}];y0=P.evaluate('scrollY')
        c.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':f(430,120)});[c.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':f(430,120+k*20)}) for k in range(1,8)];c.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]});P.wait_for_timeout(200)
        v=P.evaluate("document.querySelector('#p-play .go[data-mv]')?.dataset.mv");assert v and v[0]=='v',v;assert P.evaluate('scrollY')==y0
        P.evaluate("location.hash='list'");P.wait_for_timeout(200);P.click('#lvO')
    T('길막기: 손가락으로 세로로 그으면 세로벽, 화면은 안 밀린다',touch)
    def dm():
        go(A,'hex');go(B,'');go(C,'omok');A.click('#chB');w(300);t=A.inner_text('#chTo');assert '지연 · 로비' in t and '하늘 · 오목' in t,t
        A.select_option('#chTo','ub');A.fill('#chI','여기 와서 <b>같이</b> 해요');A.click('#chF .ok');w(500);assert B.inner_text('#chT')=='민수님이 나에게: 여기 와서 <b>같이</b> 해요',B.inner_text('#chT');assert C.locator('#chT').is_hidden();assert '1' in B.inner_text('#chB');B.screenshot(path='/tmp/dm-lobby.png')
        B.click('#chT');w(200);assert B.input_value('#chTo')=='ua';B.fill('#chI','지금 갈게요');B.click('#chF .ok');w(500);assert A.locator('#chL p').count()==2;A.screenshot(path='/tmp/dm.png');assert B.inner_text('#chB')=='채팅'
        C.click('#chB');C.select_option('#chTo','lobby');C.fill('#chI','로비 분들 오목 하실 분');C.click('#chF .ok');w(500);assert '로비 분들' in B.inner_text('#chT') or B.locator('#ch').is_visible()
        B.select_option('#chTo','');w(200);assert '오목 하실 분' in B.inner_text('#chL');assert '같이' not in B.inner_text('#chL')
        go(A,'hex');A.click('#chB');A.select_option('#chTo','ub');w(500);assert A.locator('#chL p').count()==2;go(B,'');w(500);assert B.inner_text('#chB')=='채팅',B.inner_text('#chB')
        B.click('#ppl button >> nth=0');w(200);assert B.input_value('#chTo') in('ua','uc');B.screenshot(path='/tmp/ppl.png')
        raw=json.loads(E.ctl('db'))['chat'];assert set(raw)>={'in_ub','in_ua','lobby'},list(raw)
        for p in(A,B,C):assert p.evaluate("document.documentElement.scrollWidth<=innerWidth")
    T('1:1 채팅: 다른 게임과 로비 사이에서 둘에게만 보인다',dm)
    print('오류',E.errs[:4])
E.close()
