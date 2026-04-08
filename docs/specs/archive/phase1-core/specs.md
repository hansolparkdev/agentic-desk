---
status: done
---

# phase1-core -- 기능 스펙

## 개요
Electron + FastAPI 프로젝트 기반 구조와 WebSocket 통신, SQLite DB, 테스트 계정 인증을 구축하는 공통 기반 슬라이스.

## 의존 슬라이스
- 없음 (최하위 기반 슬라이스)

## 기능 요구사항
- [ ] Electron 메인 프로세스 셸 구성 (BrowserWindow, 프리로드 스크립트)
- [ ] React + TypeScript 렌더러 프로세스 초기 구성
- [ ] Tailwind CSS 설정
- [ ] FastAPI 백엔드 서버 기본 구조 (앱 팩토리, 라우터, CORS)
- [ ] Electron에서 FastAPI 자식 프로세스 자동 시작/종료
- [ ] WebSocket 연결 (FastAPI WebSocket 엔드포인트 + 프론트 클라이언트)
- [ ] WebSocket 메시지 프로토콜 정의 (타입별 메시지 구조)
- [ ] SQLite 데이터베이스 초기화 및 마이그레이션 기반
- [ ] 테스트 계정 하드코딩 인증 (로그인 API + 세션 유지)
- [ ] 로그인 화면 UI
- [ ] 로그인 상태 유지 (Zustand 스토어) 및 로그아웃
- [ ] 인증되지 않은 상태에서 메인 화면 접근 차단

## API 인터페이스

### REST
- `POST /api/auth/login` — 로그인 (username, password) -> session token
- `POST /api/auth/logout` — 로그아웃
- `GET /api/auth/me` — 현재 사용자 정보

### WebSocket
- `ws://localhost:{port}/ws` — 메인 WebSocket 엔드포인트

### WebSocket 메시지 프로토콜
```json
{
  "type": "chat_message | agent_status | approval_request | approval_response | task_progress | error",
  "payload": {},
  "timestamp": "ISO8601",
  "sender": "user | agent_id | system"
}
```

## 상태 관리
- `authStore` — 로그인 여부, 사용자 정보, 세션 토큰
- `wsStore` — WebSocket 연결 상태, 재연결 로직

## 비기능 요구사항
- 성능: Electron 앱 시작 후 3초 이내 로그인 화면 표시, FastAPI 서버 2초 이내 기동
- 보안: 하드코딩 계정이지만 세션 토큰 기반 API 보호, WebSocket 인증 핸드셰이크
