# phase1-agent-fix -- 태스크

## Layer 1: Foundation
- [x] backend/app/agents/task_queue.py -- AgentTaskQueue 클래스 (asyncio.Queue, Task dataclass, 워커 루프), 큐 매니저 (get_or_create, get_status)
- [x] backend/app/services/chat_service.py -- get_chat_history() 함수 추가 (DB 최근 20개 메시지 조회, HumanMessage/AIMessage 변환)

## Layer 2: Agent
- [x] backend/app/agents/supervisor.py -- chat_history 파라미터 추가 (stream_response, route, process_message), ChatPromptTemplate에 MessagesPlaceholder 추가, 위임 시 실제 agent_id를 yield 메타데이터로 반환
- [x] backend/app/agents/installer.py -- run()에 chat_history 파라미터 추가, astream_events에 chat_history 전달, on_tool_start/on_tool_end 이벤트도 yield
- [x] backend/app/agents/file_manager.py -- run()에 chat_history 파라미터 추가, astream_events에 chat_history 전달
- [x] backend/app/agents/tools/approval.py -- request_approval에서 approval_service.create_pending_request() 호출, WebSocket으로 approval_request 이벤트 전송

## Layer 3: API
- [x] backend/app/api/chat.py -- send_message에 고용 여부 검증 (supervisor 제외, 미고용 시 400), stream_agent_response에 DB session 전달 (chat_history용), 태스크 큐 경유 호출, agent_status/tool_event WebSocket 브로드캐스트, 응답에 actual_agent_id 포함

## Layer 4: Frontend
- [x] src/stores/chatStore.ts -- WebSocket agent_status 이벤트 수신 시 agentRegistryStore.updateAgentStatus 호출 (위임 대상 에이전트 working/idle 전환)
- [x] src/components/ChatInput.tsx -- 전송 전 hiredAgents에 target 존재 여부 체크, 미고용 시 전송 차단 + 안내 메시지

## Layer 5: Task List Feature
- [x] backend/app/models/agent_task.py -- AgentTask DB 모델 (id, agent_id, requester, content, status, created_at, completed_at)
- [x] backend/app/schemas/agent_task.py -- AgentTask Pydantic 스키마
- [x] backend/app/services/agent_task_service.py -- 태스크 생성/상태변경/조회 서비스
- [x] backend/app/api/agents.py -- GET /api/agents/{agent_id}/tasks 엔드포인트 추가
- [x] backend/app/api/chat.py -- 메시지 전송 시 agent_task 생성, 완료 시 상태 업데이트
- [x] src/stores/agentTaskStore.ts -- 에이전트 태스크 Zustand 스토어
- [x] src/components/chat/AgentTaskList.tsx -- 태스크 목록 컴포넌트 (요청자, 내용, 상태, 시간)
- [x] src/components/chat/ChatPage.tsx -- AgentTaskList 통합

## Layer 6: Test
- [x] backend/tests/test_task_queue.py -- AgentTaskQueue enqueue/dequeue, 순차 처리, get_status 테스트
- [x] backend/tests/test_chat_service_history.py -- get_chat_history 변환 정확성, 최근 N개 제한, 빈 히스토리 테스트
- [x] backend/tests/test_chat_api_validation.py -- 고용 검증 400 에러, supervisor 항상 허용, 정상 요청 통과 테스트
- [x] backend/tests/test_agent_delegation.py -- supervisor 위임 시 actual_agent_id 반환, agent_status WS 이벤트 전송 테스트
- [x] src/__tests__/chatStore.test.ts -- agent_status WS 이벤트 수신 시 상태 전환 테스트
- [x] backend/tests/test_agent_task_service.py -- 태스크 생성/조회/상태변경 테스트
- [x] backend/tests/test_agent_tasks_api.py -- GET /api/agents/{agent_id}/tasks API 테스트
- [x] src/__tests__/AgentTaskList.test.tsx -- 태스크 목록 컴포넌트 테스트
