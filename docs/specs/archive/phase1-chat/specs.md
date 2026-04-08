---
status: verified
---

# phase1-chat -- 기능 스펙

## 개요
ChatGPT 스타일 GPT 모드 채팅 UI와 LangGraph Supervisor 기반 팀장 에이전트, 설치/파일 에이전트 기본 동작, Human-in-the-loop 승인 시스템을 구현하는 슬라이스.

## 의존 슬라이스
- phase1-core — WebSocket 통신, 인증, DB, 메시지 프로토콜 사용

## 기능 요구사항
- [ ] GPT 모드 채팅 UI (풀스크린 채팅 레이아웃)
- [ ] 채팅 메시지 입력창 및 전송
- [ ] 채팅 메시지 목록 표시 (사용자/에이전트 구분, 에이전트 이름 표시)
- [ ] 채팅 메시지 스트리밍 표시 (에이전트 응답 실시간 렌더링)
- [ ] LangGraph Supervisor 팀장 에이전트 구현 (태스크 분석, 에이전트 라우팅)
- [ ] 설치 에이전트 기본 동작 (Docker, pip, brew 명령 실행)
- [ ] 파일 에이전트 기본 동작 (파일/폴더 생성, 이동, 정리)
- [ ] 승인 시스템 — 3단계 위험 레벨 (자동/승인/경고)
- [ ] 승인 요청 인라인 팝업 UI
- [ ] 승인/거부 응답 처리
- [ ] 에이전트 작업 진행 상황 인라인 표시
- [ ] 팀장 경유 명령 (채팅 입력 -> 팀장 -> 에이전트 배정)
- [ ] 직접 명령 (특정 에이전트에게 바로 전달, @멘션 또는 선택)
- [ ] 작업 로그 실시간 표시

## API 인터페이스

### REST
- `POST /api/chat/send` — 채팅 메시지 전송 (target: supervisor | agent_id)
- `GET /api/chat/history` — 채팅 히스토리 조회
- `POST /api/approval/{request_id}/respond` — 승인/거부 응답

### WebSocket 메시지 (phase1-core 프로토콜 확장)
- `chat_message` — 채팅 메시지 (사용자 -> 서버, 서버 -> 사용자)
- `chat_stream` — 에이전트 응답 스트리밍 청크
- `approval_request` — 승인 요청 (에이전트 -> 사용자)
- `approval_response` — 승인 응답 (사용자 -> 에이전트)
- `task_progress` — 작업 진행 상황 업데이트
- `agent_status` — 에이전트 상태 변경 (idle, working, waiting_approval)

## 상태 관리
- `chatStore` — 메시지 목록, 현재 스트리밍 메시지, 전송 대상 (팀장/에이전트)
- `approvalStore` — 대기중인 승인 요청 목록, 승인/거부 처리
- `agentStatusStore` — 에이전트별 현재 상태 (idle, working, waiting)

## 비기능 요구사항
- 성능: 메시지 스트리밍 지연 100ms 이내, 채팅 목록 1000개 메시지까지 부드럽게 스크롤
- 보안: 승인 없이 중간/높음 위험 작업 실행 불가, 에이전트 도구 호출 로깅
