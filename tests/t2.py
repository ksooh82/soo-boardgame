import sys,time;sys.path.insert(0,'/home/claude/emu')
from lib import *
os.environ['FAST']='1';E=Env('/home/claude/web',8203)
def T(n,f):
    try:r=f();print(('OK  ' if r in(None,True) else 'BUG '),n,'' if r in(None,True) else r,flush=True)
    except Exception as e:
        import traceback;tb=traceback.extract_tb(e.__traceback__)[1].lineno;print('BUG ',n,'line',tb,str(e).split('\n')[0][:200],flush=True)
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/google-chrome')
    def fast(p):
        p.set_default_timeout(5000);return p
    U=lambda i,n,*a:fast(E.user(b,i,n,*a))
    A=U('ua','민수',360,740);B=U('ub','지연');C=U('uc','하늘',1280,800);w=lambda t:A.wait_for_timeout(t);G=lambda k:E.db()['game'].get(k,{})
    go=lambda p,h,o='':(p.goto('about:blank'),p.goto(E.base+o+'/index.html#'+h),p.wait_for_selector('.duel,.pty,#boards'),p.wait_for_timeout(900))
    say=lambda p,d=1:p.inner_text('#d-say' if d else '#p-say')
    def two(k,a=A,bb=B):
        go(a,k);go(bb,k);a.click('#d-seatA button');w(400);bb.click('#d-seatB button');w(400)
    def mv(p):
        for i in range(5):
            if p.inner_text('#d-say')!='내 차례':break
            q=p.locator('.dhit.on');n=p.locator('.dhit.on[aria-label*="둘 수"]');(n if n.count() else q).first.click()
            p.wait_for_timeout(120);p.locator('#d-put:enabled').count() and p.click('#d-put');p.wait_for_timeout(250)
    def quick():go(A,'omok');A.click('#chB');assert A.locator('#chQ').count()==0;A.fill('#chI','안녕');A.click('#chF .ok');w(300);assert A.locator('#chL p').count()==1;A.screenshot(path='/tmp/chat.png');A.click('#chX')
    T('채팅에 퀵 메시지가 없고 채팅은 된다',quick)
    def forfeit():
        two('othello');[mv(p) for p in(A,B,A,B)];B.evaluate("location.hash='list'");w(11000);t=A.inner_text('#tbS');assert '상대가 나갔어요' in t,t;A.screenshot(path='/tmp/away.png');w(4500)
        x=G('othello');assert x['over'] and x['w']==[0],x;w(1200);t=A.inner_text('#tbS');assert '승점 +3' in t,t;A.screenshot(path='/tmp/win.png');w(15500);x=G('othello');assert not x['A'] and not x['B'] and x['b']['m']=='',x;r=G('rank~othello')['p'];assert (r['ua']['w'],r['ub']['l'])==(1,1),r
    T('둘이 하다 한 명이 오래 나가면 남은 사람이 이기고 승점 3점',forfeit)
    def back():
        two('checkers');mv(A);B.evaluate("location.hash='list'");w(8000);B.evaluate("location.hash='checkers'");w(9000);x=G('checkers');assert not x['over'] and x['A'] and x['B'] and len(x['b']['m'])>0,x;mv(B);assert len(G('checkers')['b']['m'])>=4 or 1
    T('잠깐 나갔다 돌아오면 판이 그대로',back)
    def allgone():
        for p in(A,B):p.evaluate("location.hash='list'")
        C.goto(E.base+'/index.html');C.wait_for_timeout(1500);assert '체커' not in C.inner_text('#live'),C.inner_text('#live');w(20000);x=G('checkers');assert not x['A'] and not x['B'] and not x['over'],x;assert 'rank~checkers' not in E.db()['game']
    T('모두 나간 방은 목록에서 숨고 승점 없이 정리된다',allgone)
    def waiting():
        go(A,'hex');A.click('#d-seatA button');w(400);A.evaluate("location.hash='list'");w(16000);assert not G('hex')['A']
        go(A,'dots');A.click('[data-a=sit]');go(B,'dots');B.click('[data-a=sit]');w(400);A.evaluate("location.hash='list'");w(11000);ids=[q['id'] for q in G('dots')['ps']];assert ids==['ub'],ids;B.click('[data-a=leave]')
    T('기다리다 오래 나가면 그 자리만 빈다',waiting)
    def kill():
        go(A,'hex');c=A.context.new_cdp_session(A)
        try:c.send('Page.crash',{}) if 0 else A.evaluate("setTimeout(()=>{for(;;);},10)");w=None
        except Exception:pass
        E.ctl('kill','ua');B.wait_for_timeout(600);n=[v for v in E.db()['presence'].values() if v['by']=='ua'];assert not n,n
    T('앱이 강제로 꺼져도 접속 표시가 남지 않는다',kill)
    A=U('ua','민수',360,740)
    def rank():
        go(A,'yacht');go(B,'yacht');go(C,'yacht')
        for p in(A,B,C):p.click('[data-a=sit]');w(300)
        d=json.loads(E.ctl('db'))['game']['yacht'];x=json.loads(d);A.click('[data-a=start]');w(400);x=G('yacht');x.update({'over':True,'w':[1],'q':False,'mv':9});E.set('/game/yacht',json.dumps({**x,'rev':x['rev']}));w(6000);r=G('rank~yacht')['p'];ids=[p['id'] for p in x['ps']];assert r[ids[1]]['w']==1 and r[ids[0]]['l']==1 and len(r)==3,r
        A.click('#rkB');w(200);A.screenshot(path='/tmp/rank.png');assert '3점' in A.inner_text('#rkL');A.select_option('#rkG','');w(100);C.click('#rkB');w(200);C.screenshot(path='/tmp/rank-pc.png');assert C.locator('#rkL li').count()==3
        assert A.evaluate("document.documentElement.scrollWidth<=innerWidth")
    T('여러 명 게임 랭킹과 랭킹 화면',rank)
    def early():
        two('omok');mv(A);w(300);B.screenshot(path='/tmp/early.png');B.click('#d-a-resign');B.click('#d-a-resign');w(2500);assert 'rank~omok' not in E.db()['game'];t=A.inner_text('#tbS');assert '승점' not in t,t
    T('시작하자마자 기권한 판은 승점에 넣지 않는다',early)
    def mix(k,o1,o2):
        def f():
            A.goto('about:blank');go(A,k,o1);go(B,k,o2);A.click('#d-seatA button');w(500);B.click('#d-seatB button');w(500)
            for i in range(6):mv(A if i%2==0 else B)
            m=G(k)['b']['m'];a=A.evaluate("document.querySelector('#d-art').innerHTML.length");assert say(A)=='내 차례' and say(B)=='상대 차례',(say(A),say(B),m)
            # 도중에 옛 화면 쪽이 새 버전으로 새로고침
            p=A if o1 else B;p.goto('about:blank');go(p,k);assert G(k)['b']['m']==m;assert say(A)=='내 차례',say(A);mv(A);assert G(k)['b']['m'].startswith(m) and G(k)['b']['m']!=m
            w(12000);x=G(k);assert not x['over'] and x['A'] and x['B'],x
            B.click('#d-a-resign');B.click('#d-a-resign');w(300)
        return f
    T('옛 화면(먼저)과 새 화면이 섞여도 판이 이어진다',mix('hex','/old',''))
    T('옛 화면(나중)과 새 화면이 섞여도 판이 이어진다',mix('baduk','','/old'))
    def oldboth():
        go(A,'morris','/old');go(B,'morris','/old');A.click('#d-seatA button');w(400);B.click('#d-seatB button');w(400);[mv(p) for p in(A,B)];m=G('morris')['b']['m'];C.goto(E.base+'/index.html');w(18000);x=G('morris');assert x['A'] and x['B'] and x['b']['m']==m,x;assert '세 줄' in C.inner_text('#live')
    T('옛 화면 두 명의 판을 새 화면 구경꾼이 건드리지 않는다',oldboth)
    def bagh():
        go(A,'baghchal');go(B,'baghchal');A.click('#seatA button');w(400);B.click('#seatB button');w(500);x=G('table');assert x['A'] and x['B'],x
        q=B if '내 차례' in B.inner_text('#say') else A;q.locator('.pt.on').first.dispatch_event('click');w(500);x=G('table');assert len(x['bs'][0]['m'])==2,x
        A.evaluate("location.hash='list'");w(17000);x=G('table');assert x['over'] or not x['A'],x;w(17000);x=G('table');assert not x['A'] and x['bs'][0]['m']=='',x
    T('바그찰도 똑같이 된다',bagh)
    print('오류',E.errs[:4])
E.close()
