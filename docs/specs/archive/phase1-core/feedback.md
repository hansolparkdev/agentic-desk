# phase1-core — 피드백

## 수정 필요 항목

- [커버리지] src/ 전체 — 프론트엔드 테스트 커버리지가 80% 기준에 미달합니다.
  현재 수치: 구문 34.28%, 함수 60%, 브랜치 68%, 라인 34.28%
  미커버 파일 목록:
  - src/App.tsx (0%) — App, MainLayout 컴포넌트 테스트 추가 필요
  - src/components/auth/AuthGuard.tsx (0%) — 인증 가드 컴포넌트 테스트 추가 필요 (로딩 상태, 인증된 경우, 미인증 경우)
  - src/lib/api.ts (0%) — REST API 클라이언트 테스트 추가 필요 (fetch mock)
  - src/lib/ws.ts (0%) — WebSocket 클라이언트 테스트 추가 필요
  - src/stores/wsStore.ts (0%) — WebSocket Zustand 스토어 테스트 추가 필요
  - src/main.tsx (0%) — 엔트리포인트 (커버리지 제외 설정 권장)

- [린트] 루트 디렉토리 — ESLint 설정 파일이 없습니다. `npx eslint src` 실행 시 "ESLint couldn't find a configuration file" 오류가 발생합니다. `.eslintrc.js` 또는 `eslint.config.js`를 생성해야 합니다.

- [린트] backend/ — `ruff`가 설치되어 있지 않습니다. `pip install ruff` 또는 `pyproject.toml`의 dev 의존성에 추가 후 설치가 필요합니다.
