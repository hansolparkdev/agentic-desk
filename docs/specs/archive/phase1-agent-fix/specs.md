---
status: verified
---

# phase1-agent-fix -- 기능 스펙

## 개요
Phase 1 에이전트 핵심 플로우의 5가지 구조적 문제(고용 검증, 대화 히스토리, 위임 상태 전환, 실시간 진행/승인 연동, 태스크 큐)를 수정한다.

## 의존 슬라이스
- phase1-core -- DB 모델(HiredAgent, ChatMessage, ApprovalRequest), 설정
- phase1-chat -- 채팅 API, WebSocket, chatStore 기반 구조
- phase1-sidebar -- 에이전트 목록 UI, agentRegistryStore
- phase1-chat-ux -- 스트리밍 UX, ChatInput 컴포넌트

## 기능 요구사항

### 수정 1: 고용 여부 검증
- [ ] chat.py send_message에서 target이 hired_agents DB에 존재하는지 검증 (supervisor는 검증 제외)
- [ ] 미고용 에이전트 요청 시 HTTP 400 반환 ("해당 에이전트가 고용되어 있지 않습니다")
- [ ] ChatInput에서 전송 전 hiredAgents에 target 존재 여부 체크 (프론트 UX 방어)

### 수정 2: 에이전트 대화 컨텍스트
- [ ] chat_service.py에서 DB 최근 N개 메시지 조회하여 LangChain HumanMessage/AIMessage 리스트로 변환
- [ ] stream_agent_response()에 chat_history 파라미터 전달
- [ ] supervisor.py stream_response(), route(), process_message()에 chat_history 수신 및 프롬프트 주입
- [ ] installer.py run()에 chat_history 전달 (base.py MessagesPlaceholder 활용)
- [ ] file_manager.py run()에 chat_history 전달 (base.py MessagesPlaceholder 활용)

### 수정 3: 위임 시 상태 전환
- [ ] supervisor process_message()에서 위임 대상 agent_id를 반환값에 포함
- [ ] chat.py에서 실제 처리 agent_id를 WebSocket agent_status 이벤트로 브로드캐스트
- [ ] chatStore sendMessage에서 WebSocket agent_status 수신 시 해당 에이전트 working/idle 전환

### 수정 4: 실시간 진행 + 승인 연동
- [ ] installer.py run()에서 on_tool_start, on_tool_end 이벤트를 yield (도구명, 상태)
- [ ] approval.py request_approval에서 approval_service.create_pending_request() 호출 후 WebSocket approval_request 전송
- [ ] chat.py에서 도구 실행 상태(tool_start, tool_end)를 WebSocket으로 전송

### 수정 5: 에이전트 태스크 큐
- [ ] task_queue.py 신규 생성 -- AgentTaskQueue 클래스 (asyncio.Queue 기반)
- [ ] 에이전트별 큐 인스턴스 관리 (dict[str, AgentTaskQueue])
- [ ] enqueue() -- 태스크 추가, dequeue/worker -- 순차 소비
- [ ] supervisor 위임 및 직접 메시지 모두 큐 경유
- [ ] 큐 상태(대기 수, 현재 처리 중) WebSocket 전달

### 수정 6: 에이전트 태스크 목록 UI
- [ ] 각 에이전트 채팅 화면 상단 또는 사이드에 태스크 리스트 표시
- [ ] 태스크 항목: 요청자(팀장/사용자), 내용, 상태(대기/진행중/완료/실패), 시간
- [ ] 팀장→설치 에이전트, 사용자→설치 에이전트 모두 동일 리스트에 표시
- [ ] 백엔드: 태스크 기록 DB 저장 + 조회 API
- [ ] 프론트: AgentTaskList 컴포넌트

## API 인터페이스

### POST /api/chat/send (수정)
- 요청: `{ content: string, target: ChatTarget }`
- 응답: `ChatMessageResponse` (기존) + `actual_agent_id: string` 필드 추가
- 에러: 400 -- target이 미고용 에이전트인 경우

### GET /api/agents/{agent_id}/tasks (신규)
- 응답: `{ tasks: [{ id, requester, content, status, created_at, completed_at }] }`
- requester: "supervisor" | "user"
- status: "pending" | "running" | "completed" | "failed"

### WebSocket 이벤트 (신규/수정)
- `agent_status` -- `{ agent_id: string, status: "working" | "idle" }`
- `tool_event` -- `{ agent_id: string, tool_name: string, event: "start" | "end", data?: object }`
- `approval_request` -- `{ request_id: string, agent_id: string, command: string, description: string, risk_level: string }`
- `queue_status` -- `{ agent_id: string, pending_count: number, current_task: string | null }`

## 상태 관리
- chatStore: WebSocket agent_status 이벤트 수신 -> agentRegistryStore.updateAgentStatus 호출
- agentRegistryStore: 위임 대상 에이전트 상태 전환 (idle -> working -> idle)
- 서버 태스크 큐: 에이전트별 asyncio.Queue 인스턴스

## 비기능 요구사항
- 성능: chat_history 조회는 최근 20개 메시지로 제한 (토큰 비용 관리)
- 성능: 태스크 큐 워커는 에이전트당 1개 (순차 처리 보장)
- 보안: 고용 검증은 서버에서 반드시 수행 (프론트는 UX 보조)
- 보안: 승인 시스템 우회 금지 -- risk_level medium 이상은 반드시 Human-in-the-loop
