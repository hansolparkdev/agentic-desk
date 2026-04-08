# phase2-game-ui — 피드백

## 수정 필요 항목

- [린트] src/components/game/ChatPanel.tsx:54 — `catch (_e) {}` 빈 블록이 `no-empty` 규칙 위반. `// 의도적으로 무시` 주석 추가 또는 `catch (_e) { /* intentionally empty */ }` 형태로 변경 필요
- [타입] src/__tests__/GameCanvas.test.tsx:77 — `setupMocks([...])` 에 전달된 객체가 `never` 타입으로 추론됨. `setupMocks`의 타입 시그니처 또는 인자 타입 어노테이션 확인 필요
- [E2E] e2e/game-ui.spec.ts — 백엔드 서버(8765)가 실행 중이어서 `beforeEach`의 skip 조건이 성립하지 않고, 앱이 Keycloak(8080)으로 리다이렉트되어 5개 테스트 모두 timeout 실패. `loginAdmin` 함수가 Keycloak 로그인 페이지가 아닌 앱 자체 로그인 폼을 가정하고 있음. E2E 테스트를 다음 중 하나로 수정 필요:
  1. 프론트 개발 서버 실행 여부도 체크하여 skip 조건 보강 (`page.goto('http://localhost:5173')` 후 상태 확인)
  2. 또는 Keycloak 로그인 흐름에 맞는 로그인 로직 구현
