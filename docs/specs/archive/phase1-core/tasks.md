# phase1-core -- 태스크

## Layer 1: Foundation
- [x] backend/pyproject.toml — Python 프로젝트 설정 (FastAPI, uvicorn, SQLAlchemy, websockets 등 의존성)
- [x] backend/requirements.txt — pip 의존성 목록
- [x] package.json — Node 프로젝트 설정 (Electron, React, Vite, Tailwind, Zustand 등 의존성)
- [x] tsconfig.json — TypeScript 설정
- [x] vite.config.ts — Vite 빌드 설정 (Electron 연동)
- [x] tailwind.config.ts — Tailwind CSS 설정 (디자인 토큰 반영)
- [x] src/index.html — HTML 엔트리포인트
- [x] src/main.tsx — React 엔트리포인트

## Layer 2: Infra
- [x] backend/app/core/config.py — 앱 설정 (포트, DB 경로, 테스트 계정 정보)
- [x] backend/app/core/database.py — SQLite 연결, 세션 팩토리, 테이블 생성
- [x] backend/app/core/security.py — 세션 토큰 생성/검증 유틸
- [x] backend/app/main.py — FastAPI 앱 팩토리 (CORS, 라우터 등록, 라이프사이클)
- [x] backend/app/schemas/ws.py — WebSocket 메시지 스키마 (Pydantic)
- [x] src/types/ws.ts — WebSocket 메시지 타입 정의 (TypeScript)

## Layer 3: Domain
- [x] backend/app/models/user.py — User SQLAlchemy 모델
- [x] backend/app/schemas/auth.py — 로그인 요청/응답 Pydantic 스키마
- [x] backend/app/api/auth.py — 인증 라우터 (login, logout, me)
- [x] backend/app/api/ws.py — WebSocket 엔드포인트 (연결/메시지 처리)

## Layer 4: Feature
- [x] electron/preload.ts — Electron preload 스크립트 (contextBridge)
- [x] electron/main.ts — Electron 메인 프로세스 (윈도우 생성, FastAPI 자식 프로세스 관리)
- [x] src/lib/api.ts — REST API 클라이언트 (fetch 래퍼)
- [x] src/lib/ws.ts — WebSocket 클라이언트 (연결, 재연결, 메시지 전송)
- [x] src/stores/authStore.ts — 인증 Zustand 스토어
- [x] src/stores/wsStore.ts — WebSocket Zustand 스토어
- [x] src/components/auth/LoginPage.tsx — 로그인 페이지 UI
- [x] src/components/auth/AuthGuard.tsx — 인증 가드 컴포넌트
- [x] src/App.tsx — 루트 컴포넌트 (AuthGuard + 라우팅)

## Layer 5: Test
- [x] backend/tests/test_auth.py — 인증 API 테스트 (pytest)
- [x] backend/tests/test_ws.py — WebSocket 연결/메시지 테스트 (pytest)
- [x] src/__tests__/authStore.test.ts — 인증 스토어 테스트 (Vitest)
- [x] src/__tests__/LoginPage.test.tsx — 로그인 페이지 컴포넌트 테스트 (Vitest)
- [x] e2e/login.spec.ts — 로그인 플로우 E2E 테스트 (Playwright)
