---
status: pending
---

# phase4-stability -- 기능 스펙

## 개요
에러 처리, 작업 취소, 대화 히스토리 영구 저장, 설정 화면(API 키, 허용 경로)을 구현하여 시스템 안정성을 확보하는 슬라이스.

## 의존 슬라이스
- phase1-core — 인증, WebSocket, DB
- phase1-chat — 채팅, 에이전트, 승인 시스템
- phase1-sidebar — 사이드바
- phase3-agents — 확장된 에이전트들

## 기능 요구사항
- [ ] 에이전트 작업 중 에러 발생 시 안전한 복구 (에이전트 상태 초기화, 에러 메시지 표시)
- [ ] 작업 취소 기능 (진행 중인 에이전트 작업 중단)
- [ ] 취소 시 부분 완료 상태 처리 (롤백 또는 현재 상태 유지 선택)
- [ ] 대화 히스토리 SQLite 영구 저장
- [ ] 대화 히스토리 목록 (세션별 그룹핑)
- [ ] 이전 대화 불러오기
- [ ] 설정 화면 UI
- [ ] API 키 설정 (OpenAI, Anthropic)
- [ ] 허용 경로 설정 (에이전트가 접근 가능한 디렉토리 제한)
- [ ] 설정 값 SQLite 저장 및 로드
- [ ] WebSocket 연결 끊김 시 자동 재연결 고도화
- [ ] 글로벌 에러 바운더리 (프론트엔드 크래시 방지)

## API 인터페이스

### REST
- `GET /api/chat/sessions` — 대화 세션 목록
- `GET /api/chat/sessions/{session_id}` — 세션별 히스토리
- `DELETE /api/chat/sessions/{session_id}` — 세션 삭제
- `POST /api/agents/cancel/{task_id}` — 작업 취소
- `GET /api/settings` — 설정 조회
- `PUT /api/settings` — 설정 업데이트
- `POST /api/settings/validate-api-key` — API 키 유효성 검증

## 상태 관리
- `settingsStore` — API 키, 허용 경로, 기타 설정
- `historyStore` — 대화 세션 목록, 현재 세션
- 기존 `chatStore` 확장 (취소 기능, 세션 관리)

## 비기능 요구사항
- 성능: 대화 히스토리 100개 세션 로드 1초 이내
- 보안: API 키 마스킹 표시 (입력 시에만 전체 표시), 허용 경로 외 접근 차단
