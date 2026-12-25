# Soo 보드게임방
링크만 있으면 로그인 없이 친구와 함께 하는 보드게임방입니다.

- `index.html` 로비, 방, 관전, 채팅
- `games/duel.js` 두 사람 게임의 틀, `games/party.js` 여러 명 게임의 틀
- `games/<이름>/` 게임별 규칙과 그림
- `firebase.js`, `firebase-config.js` 온라인 연결, `database.rules.json` 데이터 보호 규칙(Firebase 콘솔에 적용된 내용)
