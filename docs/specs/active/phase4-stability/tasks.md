# phase4-stability -- 태스크

## Layer 1: Foundation
- [ ] src/types/settings.ts — 설정 관련 TypeScript 타입
- [ ] backend/app/schemas/settings.py — 설정 Pydantic 스키마
- [ ] backend/app/schemas/session.py — 대화 세션 Pydantic 스키마

## Layer 2: Infra
- [ ] backend/app/models/settings.py — 설정 SQLAlchemy 모델
- [ ] backend/app/models/session.py — 대화 세션 SQLAlchemy 모델
- [ ] backend/app/middleware/error_handler.py — 글로벌 에러 핸들러 미들웨어

## Layer 3: Domain
- [ ] backend/app/services/settings_service.py — 설정 관리 서비스 (API 키 암호화, 허용 경로)
- [ ] backend/app/services/history_service.py — 히스토리 관리 서비스 (세션 CRUD)
- [ ] backend/app/services/cancel_service.py — 작업 취소 서비스 (LangGraph 중단)
- [ ] backend/app/api/settings.py — 설정 REST 라우터
- [ ] backend/app/api/history.py — 히스토리 REST 라우터

## Layer 4: Component
- [ ] src/stores/settingsStore.ts — 설정 Zustand 스토어
- [ ] src/stores/historyStore.ts — 히스토리 Zustand 스토어
- [ ] src/components/common/ErrorBoundary.tsx — 글로벌 에러 바운더리
- [ ] src/components/common/ErrorToast.tsx — 에러 토스트 알림
- [ ] src/components/common/CancelButton.tsx — 작업 취소 버튼
- [ ] src/components/settings/ApiKeyInput.tsx — API 키 입력 (마스킹)
- [ ] src/components/settings/ApiKeySection.tsx — API 키 섹션
- [ ] src/components/settings/PathListEditor.tsx — 경로 리스트 편집기
- [ ] src/components/settings/PathSection.tsx — 허용 경로 섹션
- [ ] src/components/settings/SettingsPage.tsx — 설정 페이지 메인
- [ ] src/components/history/SessionItem.tsx — 세션 아이템
- [ ] src/components/history/SessionList.tsx — 세션 목록
- [ ] src/components/history/HistoryPanel.tsx — 히스토리 패널

## Layer 5: Integration
- [ ] src/components/chat/ChatInput.tsx — 취소 버튼 통합 (수정)
- [ ] src/components/sidebar/SidebarNav.tsx — 히스토리 탭 추가 (수정)
- [ ] src/App.tsx — 설정 페이지 라우팅, ErrorBoundary 래핑 (수정)
- [ ] src/lib/ws.ts — WebSocket 재연결 고도화 (수정)
- [ ] backend/app/main.py — 에러 핸들러 미들웨어 등록 (수정)

## Layer 6: Test
- [ ] backend/tests/test_settings.py — 설정 서비스/API 테스트 (pytest)
- [ ] backend/tests/test_history.py — 히스토리 서비스/API 테스트 (pytest)
- [ ] backend/tests/test_cancel.py — 작업 취소 서비스 테스트 (pytest)
- [ ] src/__tests__/settingsStore.test.ts — 설정 스토어 테스트 (Vitest)
- [ ] src/__tests__/ErrorBoundary.test.tsx — 에러 바운더리 테스트 (Vitest)
- [ ] e2e/settings.spec.ts — 설정 화면 E2E 테스트 (Playwright)
- [ ] e2e/history.spec.ts — 히스토리 E2E 테스트 (Playwright)
