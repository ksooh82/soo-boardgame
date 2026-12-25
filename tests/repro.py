import sys,time;sys.path.insert(0,'/home/claude/emu')
from lib import *
E=Env(sys.argv[1],int(sys.argv[2]))
def T(n,f):
    try:r=f();print(('OK  ' if r in(None,True) else 'BUG '),n,'' if r in(None,True) else r,flush=True)
    except Exception as e:print('BUG ',n,str(e).split('\n')[0][:160],flush=True)
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/google-chrome')
    A=E.user(b,'ua','민수');B=E.user(b,'ub','지연');C=E.user(b,'uc','하늘',1280,800)
    w=lambda t:A.wait_for_timeout(t)
    go=lambda p,h:(p.goto(E.base+'/index.html#'+h),p.wait_for_selector('.duel,.pty,#boards'),p.wait_for_timeout(900))
    say=lambda p,d=1:p.inner_text('#d-say' if d else '#p-say')
    G=lambda k:E.db()['game'].get(k,{})
    def ghost():
        go(A,'omok--9');E.ctl('late','ua') if False else None;A.context.close();time.sleep(.6)
        n=[v for v in E.db()['presence'].values() if v['by']=='ua'];return not n or f'창을 닫았는데 접속 중으로 남음 {len(n)}개'
    T('갑자기 꺼진 사람의 접속 표시가 사라진다',ghost)
    A=E.user(b,'ua','민수')
    def late():
        go(A,'omok');go(B,'omok');A.click('#d-seatA button');B.wait_for_timeout(500);B.click('#d-seatB button');w(500)
        E.ctl('late','ua');w(6500);t=B.inner_text('#d-seatA small');return'접속 중' in t or '다시 연결됐는데 상대 화면에는: '+t
    T('잠깐 끊겼다 다시 붙으면 접속 중으로 보인다',late)
    def halfboard():
        go(A,'othello');go(B,'othello');A.click('#d-seatA button');B.wait_for_timeout(500);B.click('#d-seatB button');w(500)
        A.locator('.dhit.on').first.click();w(500)
        A.evaluate("location.hash='list'");w(500);B.click('[data-a=kick]');B.click('[data-a=kick]');w(400);B.click('[data-a=leave]');w(700)
        x=G('othello');assert not x['A'] and not x['B'],x
        go(C,'othello');C.click('#d-seatA button');w(600);m=G('othello')['b']['m'];return m=='' or '새 사람이 앉았는데 전 판의 수가 남음: '+m
    T('도중에 나간 방은 새 판으로 시작한다',halfboard)
    def party():
        for p in(A,B):go(p,'dots');p.click('[data-a=sit]');w(500)
        A.click('[data-a=start]');w(500);A.click('.side [data-a=quit]');A.click('.side [data-a=quit]');w(600);A.click('.side [data-a=leave]');w(3500)
        ids=[q['id']for q in G('dots')['ps']];return'ua' not in ids or '일어났는데 저절로 다시 앉음'
    T('여러 명 게임: 끝나고 일어나면 다시 앉혀지지 않는다',party)
    def party2():
        go(B,'dots');
        if B.locator('[data-a=leave]').count():B.click('[data-a=leave]')
        for p in(A,B):
            go(p,'yacht');p.click('[data-a=sit]');w(500)
        A.click('[data-a=start]');w(500);A.click('.side [data-a=quit]');A.click('.side [data-a=quit]');w(20500);ids=[q['id']for q in G('yacht')['ps']];return not ids or f'자동으로 비운 뒤 저절로 다시 앉음: {ids}'
    T('여러 명 게임: 끝나고 15초 뒤 자리가 빈다',party2)
    def both():
        go(A,'hex');go(B,'hex');A.evaluate("document.querySelector('#d-seatA button').click()");B.evaluate("document.querySelector('#d-seatB button').click()");w(3500);x=G('hex');return bool(x['A'] and x['B']) or f"동시에 앉으면 한 명이 사라짐: {x['A']} {x['B']}"
    T('두 사람이 동시에 앉아도 둘 다 앉는다',both)
    def stale():
        go(A,'checkers');go(B,'checkers');A.click('#d-seatA button');w(400);E.ctl('lost','ua');w(300)
        for i in range(3):B.click('#d-seatB button');w(200);B.click('[data-a=leave]');w(200)
        B.click('#d-seatB button');w(300);B.goto(E.base+'/index.html#list');w(500);r0=G('checkers')['rev'];A.click('[data-a=leave]');w(300);A.reload();A.wait_for_timeout(1500)
        x=G('checkers');return x['rev']>=r0 and bool(x['B']) or f"끊겨 있던 화면이 최신 자리를 옛것으로 덮음 rev {r0}->{x['rev']}"
    T('끊겼던 휴대폰이 최신 기록을 덮지 않는다',stale)
    def link():
        for p in(A,B):p.goto(E.base+'/index.html');p.wait_for_timeout(700)
        def enter(p):p.fill('#q','세 줄');p.wait_for_timeout(100);p.locator('#games .go a').first.click();p.wait_for_selector('.duel');p.wait_for_timeout(800)
        enter(A);A.click('#d-seatA button');w(500);E.ctl('lost','ua');w(300);enter(B);h=B.evaluate('location.hash');return h=='#morris' or '초대하러 카톡에 간 사이 친구가 다른 방으로 감: '+h
    T('친구를 부르러 잠깐 나가도 같은 방에서 만난다',link)
    def wake():
        go(A,'janggi');go(B,'janggi');A.click('#d-seatA button');w(500);E.ctl('lost','ua')
        A.evaluate("Object.defineProperty(document,'visibilityState',{value:'hidden',configurable:true});Object.defineProperty(document,'hidden',{value:true,configurable:true});document.dispatchEvent(new Event('visibilitychange'))");w(int(sys.argv[3]) if len(sys.argv)>3 else 4000)
        B.click('#d-seatB button');w(300)
        A.evaluate("Object.defineProperty(document,'visibilityState',{value:'visible',configurable:true});Object.defineProperty(document,'hidden',{value:false,configurable:true});document.dispatchEvent(new Event('visibilitychange'))")
        A.wait_for_timeout(4000);return say(A)=='내 차례' or '화면을 다시 켜고 4초 뒤에도: '+say(A)
    T('휴대폰을 껐다 켜면 바로 이어진다',wake)
    print('오류',E.errs[:4]);print('거절',[x for x in json.loads(E.ctl('log')) if x[0]!='stale'][:3])
E.close()
