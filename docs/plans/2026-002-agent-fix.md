# phase1-agent-fix -- 에이전트 핵심 플로우 수정

## Context
Phase 1 완료 후 실제 사용 시 발견된 5가지 구조적 문제를 수정한다.

## 수정 1: 고용 여부 검증
- backend/app/api/chat.py -- send_message에서 target이 hired_agents DB에 있는지 확인. 없으면 400 에러. supervisor는 항상 허용.
- 프론트 ChatInput에서 hiredAgents에 target이 있는지 체크 (UX 방어)

## 수정 2: 에이전트 대화 컨텍스트 (히스토리)
- backend/app/services/chat_service.py -- stream_agent_response()에서 DB 최근 N개 메시지 조회 -> chat_history로 전달
- supervisor.py, installer.py, file_manager.py 모두 chat_history 파라미터 추가
- base.py의 프롬프트에 이미 MessagesPlaceholder("chat_history") 있음

## 수정 3: 에이전트 상태 + 위임 시 상태 전환
- supervisor가 위임 시 해당 에이전트도 working 상태로 변경
- chat.py에서 실제 처리한 agent_id 반환 + WebSocket agent_status 이벤트

## 수정 4: 실시간 진행 + 승인 연동
- installer.py run()에서 도구 호출 이벤트(on_tool_start, on_tool_end)도 yield
- approval.py의 request_approval 실행 시 approval_service + WebSocket 연동
- chat.py에서 도구 실행 상태도 WebSocket 전송

## 수정 5: 에이전트 태스크 큐
- 신규 backend/app/agents/task_queue.py -- asyncio.Queue 기반 AgentTaskQueue
- 에이전트별 큐 인스턴스 (dict[str, AgentTaskQueue])
- supervisor 위임 / 직접 메시지 -> 큐에 추가, 순차 처리
- 큐 상태를 프론트에 전달

## 의존 슬라이스
- phase1-core, phase1-chat, phase1-sidebar, phase1-chat-ux (모두 아카이브 완료)

## 기술 스택
- 백엔드: FastAPI + LangChain + LangGraph + SQLAlchemy
- 프론트: React + TypeScript + Zustand
