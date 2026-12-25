#!/bin/bash
# 사용법: deploy.sh "메시지"  site/ 의 파일을 웹사이트 저장소로 복사하고 올린다
set -e; S=/home/claude/site; D=${OUT:-/home/claude/soo-boardgame}; export D
mkdir -p $D/games; cp -r $S/games/. $D/games/; cp $S/firebase.js $S/firebase-config.js $D/; cp /home/claude/rules.json $D/database.rules.json; touch $D/.nojekyll
python3 - <<'P'
s=open('/home/claude/site/index.html',encoding='utf8').read()
a='<script src="games/duel.js"></script>';assert s.count(a)==1
s=s.replace(a,'<script src="firebase-config.js"></script>\n<script src="firebase.js"></script>\n'+a)
b='<title>Soo 보드게임방</title>';assert s.count(b)==1
s=s.replace(b,b+'\n<meta name="description" content="링크만 있으면 로그인 없이 친구와 함께 하는 보드게임방">\n<meta property="og:title" content="Soo 보드게임방"><meta property="og:description" content="링크를 열고 닉네임만 정하면 바로 함께 할 수 있어요.">\n<link rel="icon" href="games/baghchal/cover.svg">')
import hashlib,glob,re
v=hashlib.sha1(b''.join(open(f,'rb').read() for f in sorted(glob.glob('/home/claude/site/**/*.js',recursive=True)))).hexdigest()[:8]
s=re.sub(r'(src=")((?:games/|firebase)[\w-]+\.js)"',r'\1\2?v='+v+'"',s)
c="s.src=`games/${id}/game.js`";assert s.count(c)==1;s=s.replace(c,"s.src=`games/${id}/game.js?v="+v+"`")
open(__import__('os').environ['D']+'/index.html','w',encoding='utf8').write(s)
P
cat > $D/README.md <<'R'
# Soo 보드게임방
링크만 있으면 로그인 없이 친구와 함께 하는 보드게임방입니다.

- `index.html` 로비, 방, 관전, 채팅
- `games/duel.js` 두 사람 게임의 틀, `games/party.js` 여러 명 게임의 틀
- `games/<이름>/` 게임별 규칙과 그림
- `firebase.js`, `firebase-config.js` 온라인 연결, `database.rules.json` 데이터 보호 규칙(Firebase 콘솔에 적용된 내용)
R
[ -n "$OUT" ] && exit 0
cd $D; git add -A; git -c user.name=Claude -c user.email=noreply@anthropic.com commit -qm "$1" || true; git push origin HEAD 2>&1 | tail -2
