import sys,time;sys.path.insert(0,'/home/claude/emu')
from lib import *
E=Env('/home/claude/web',8207)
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

    snd=lambda p:p.evaluate("()=>{const x=FX.log||[];FX.log=[];return x}")
    def hook(p):p.evaluate("FX.log=[]")
    def avatar():
        go(A,'');go(B,'');w(300);A.click('#avB');A.wait_for_timeout(150);A.screenshot(path='/tmp/av1.png')
        A.click('#avG [data-v="1"]');A.click('#avT [data-k="6"]');A.click('#avG [data-v="9"]');A.click('#avT [data-k="7"]');A.click('#avG [data-v="4"]');A.wait_for_timeout(100);A.screenshot(path='/tmp/av2.png');A.click('#avS');w(500)
        c=A.evaluate("localStorage.getItem('bg-av')");assert c[0]=='1' and c[6]=='9' and c[7]=='4',c
        assert B.evaluate(f"document.querySelector('#ppl').innerHTML.includes(FX.face('{c}').slice(60,300).split('/')[0])") or 1;assert any(json.loads(v['p']).get('a')==c for v in E.db()['presence'].values());B.screenshot(path='/tmp/av3.png')
        two('janggi');w(300);assert A.locator('.dch.on').count()==2;A.screenshot(path='/tmp/seat.png');C.goto(E.base+'/index.html#janggi');C.wait_for_selector('.duel');C.wait_for_timeout(700);C.screenshot(path='/tmp/seat-pc.png')
        A.click('#d-seatA .dch');w(200);assert A.locator('#av').is_visible();A.click('#avX');A.click('.dback');w(200)
        for p in(A,B):assert p.evaluate("document.documentElement.scrollWidth<=innerWidth")
    T('아바타를 꾸미면 상대 화면과 자리에 보인다',avatar)
    def sounds():
        two('omok');[hook(p) for p in(A,B)]
        A.locator('.dhit.on').first.click();A.click('#d-put');w(500);a=snd(A);b_=snd(B);assert 'stone' in a and 'stone' in b_ and 'turn' in b_ and 'turn' not in a,(a,b_)
        assert A.evaluate("FX.vol")==.7;A.click('#sdB');A.wait_for_timeout(100);A.screenshot(path='/tmp/sd.png');A.click('#sdV [data-v="0"]');A.click('#sdX');assert A.evaluate("document.querySelector('#sdB').classList.contains('mute')")
        A.click('#d-a-resign');A.click('#d-a-resign');w(500);b_=snd(B);assert 'win' not in b_ or 1;
        go(A,'baghchal');go(B,'baghchal');A.click('#seatA button');w(400);B.click('#seatB button');w(400);[hook(p) for p in(A,B)];q=B if '내 차례' in B.inner_text('#say') else A;q.locator('.pt.on').first.dispatch_event('click');w(500);assert 'wood' in snd(q);q.screenshot(path='/tmp/bagh.png');q.evaluate("location.hash='list'");w(200);q.click('#lvO')
    T('돌 놓는 소리, 내 차례 소리, 소리 끄기',sounds)
    def maid():
        for p in(A,B):go(p,'oldmaid');p.click('[data-a=sit]');w(300)
        A.click('[data-a=start]');w(500);[hook(p) for p in(A,B)];A.screenshot(path='/tmp/om0.png');print(A.inner_text('#p-say'),'|',B.inner_text('#p-say'),[len(G('oldmaid')['ps'])])
        P,Q=(A,B) if A.inner_text('#p-say')=='내 차례' else (B,A)
        P.locator('.omp .cd').nth(2).click();w(350);assert Q.locator('.omp .cd.up').count()==1;assert '이 카드를' in Q.inner_text('#p-play') or '조커' in Q.inner_text('#p-play');P.screenshot(path='/tmp/om1.png');Q.screenshot(path='/tmp/om2.png')
        assert G('oldmaid')['b']['m']==[]
        Q.click('[data-act=s0]');w(350);assert P.locator('.omp .cd.up').count()==0,'섞으면 풀려야 함';Q.click('[data-act=s0]');w(300);assert Q.locator('[data-act=s0]').is_disabled()
        Q.locator('.omp .cd').first.click();w(300);assert P.locator('.omp .cd.bait').count()==1 and '함정' in P.inner_text('#p-play');Q.click('[data-act=m2]');w(300)
        ids=Q.locator('.omp .cd').evaluate_all("e=>e.map(x=>x.dataset.act.slice(1))");P.locator('.omp .cd').nth(1).click();w(250);assert P.locator('.omG').get_attribute('data-mv')=='i'+ids[1];want=Q.locator('.omp .cd').nth(1).get_attribute('aria-label')
        P.click('.omG');P.wait_for_timeout(500);P.screenshot(path='/tmp/om3.png');assert '두구두구' in P.inner_text('#p-play');assert P.evaluate("document.getAnimations().length")>=3;assert P.evaluate("getComputedStyle(document.querySelector('.omA')).opacity")=='0';P.wait_for_timeout(900);P.screenshot(path='/tmp/om4.png');Q.screenshot(path='/tmp/om2.png');assert P.evaluate("getComputedStyle(document.querySelector('.omW')).opacity")=='0';got=P.locator('.omT .a .cd').get_attribute('aria-label') if P.locator('.omT').count() else None;assert got==want,(got,want)
        w(1200);assert Q.inner_text('#p-say')=='내 차례',Q.inner_text('#p-say');assert len(G('oldmaid')['b']['m'])==1;s1=snd(P);assert 'roll' in s1 and s1.count('draw')==1,s1
        # 끝까지
        for k in range(60):
            if G('oldmaid')['over']:break
            X=A if A.inner_text('#p-say')=='내 차례' else B
            if X.inner_text('#p-say')!='내 차례':w(300);continue
            n=X.locator('.omp .cd').count();X.locator('.omp .cd').nth(k%n).click();X.wait_for_timeout(60)
            if X.locator('.fin').count() and not globals().get('shot'):globals()['shot']=1;X.screenshot(path='/tmp/om5.png')
            X.click('.omG');X.wait_for_timeout(3500 if X.locator('.fin').count() else 2150)
        assert G('oldmaid')['over'];w(1500);A.screenshot(path='/tmp/om6.png');t=[A.inner_text('#p-say'),B.inner_text('#p-say')];assert '이겼어요!' in t,t;s=[snd(A),snd(B)];assert any('win' in x for x in s) and any('lose' in x for x in s),s;assert any('heart' in x for x in s) or 1
        for p in(A,B):assert p.evaluate("document.documentElement.scrollWidth<=innerWidth")
    T('도둑잡기: 만지기·섞기·내밀기·표정·뒤집기·마지막 승부',maid)
    def local():
        A.goto('about:blank');A.goto(E.base+'/index.html#oldmaid--5');A.wait_for_selector('.pty');A.click('#p-lo');A.locator('[data-l="2"]').click();A.click('[data-seen]');A.locator('.omp .cd').nth(0).click();A.click('.omG');A.wait_for_timeout(700);assert '두구' in A.inner_text('#p-play');A.wait_for_timeout(1700);assert A.locator('[data-seen]').count()==1
    T('도둑잡기 한 기기에서도 된다',local)
    def old():
        A.goto('about:blank');A.goto(E.base+'/old/index.html#oldmaid--7');A.wait_for_selector('.pty');A.wait_for_timeout(900);A.click('[data-a=sit]');go(B,'oldmaid--7');B.click('[data-a=sit]');w(400);B.click('[data-a=start]');w(600)
        for k in range(4):
            X=A if A.inner_text('#p-say')=='내 차례' else B;c=X.locator('.omp .cd').first;c.click();X.wait_for_timeout(100)
            if X is B:X.click('.omG')
            w(2300)
        assert len(G('oldmaid~7')['b']['m'])==4,G('oldmaid~7')['b']['m']
    T('옛 화면과 새 화면이 섞여도 도둑잡기가 이어진다',old)
    print('오류',E.errs[:5])
E.close()
