# phase1-agent-fix -- 설계

## 디자인 출처
기획 기반 추론 (docs/design/ 에 해당 슬라이스 디자인 파일 없음)

## 컴포넌트 구조

### 백엔드 모듈

```
backend/app/
├── agents/
│   ├── task_queue.py        [신규] AgentTaskQueue, 큐 매니저
│   ├── supervisor.py        [수정] chat_history, 위임 agent_id 반환
│   ├── installer.py         [수정] chat_history, 도구 이벤트 yield
│   ├── file_manager.py      [수정] chat_history, 큐 연동
│   ├── base.py              [유지] MessagesPlaceholder 이미 존재
│   └── tools/
│       └── approval.py      [수정] approval_service + WS 연동
├── api/
│   └── chat.py              [수정] 고용 검증, agent_status/tool_event WS
└── services/
    └── chat_service.py      [수정] chat_history 조회, 큐 경유 호출
```

### 프론트엔드 모듈

```
src/
├── stores/
│   └── chatStore.ts         [수정] WS agent_status 핸들러
└── components/
    └── ChatInput.tsx        [수정] 고용 여부 체크 (이미 존재하는 파일)
```

## 디자인 토큰
이 슬라이스는 UI 변경이 최소한이므로 추가 디자인 토큰 불필요.
기존 Tailwind 클래스 사용.

## 데이터 흐름

### 1. 메시지 전송 플로우 (수정 후)

```
[ChatInput] -- 고용 체크 --> [chatStore.sendMessage]
  --> POST /api/chat/send
    --> chat.py: 고용 검증 (hired_agents DB)
    --> chat_service.stream_agent_response()
      --> chat_history 조회 (최근 20개)
      --> AgentTaskQueue.enqueue(task)
        --> 큐 워커: agent.run(task, chat_history)
          --> 스트리밍 응답 + 도구 이벤트
    --> WebSocket: chat_stream, agent_status, tool_event
  <-- ChatMessageResponse + actual_agent_id
```

### 2. 위임 플로우 (수정 후)

```
사용자 -> supervisor
  supervisor.route() -> { route: "installer", task: "..." }
  --> WS: agent_status { agent_id: "installer", status: "working" }
  --> AgentTaskQueue["installer"].enqueue(task)
  --> installer.run(task, chat_history)
    --> on_tool_start -> WS: tool_event
    --> request_approval -> approval_service -> WS: approval_request
    --> 사용자 승인 -> on_tool_end -> WS: tool_event
  --> WS: agent_status { agent_id: "installer", status: "idle" }
  <-- 응답 (actual_agent_id: "installer")
```

### 3. 태스크 큐 구조

```
AgentTaskQueue:
  - queue: asyncio.Queue[Task]
  - current_task: Task | None
  - worker: asyncio.Task (백그라운드 루프)

Task:
  - task_id: str
  - content: str
  - chat_history: list[BaseMessage]
  - response_callback: Callable  (스트리밍 결과 전달)

큐 매니저:
  _queues: dict[str, AgentTaskQueue]
  get_or_create(agent_id) -> AgentTaskQueue
  get_status(agent_id) -> { pending_count, current_task }
```

### 4. chat_history 변환

```
DB ChatMessage -> LangChain BaseMessage 변환:
  role="user"  -> HumanMessage(content=...)
  role="agent" -> AIMessage(content=...)

최근 20개 메시지 조회 (target agent 기준 필터링)
```

## 파일 구조

| 파일 | 변경 유형 | 역할 |
|------|-----------|------|
| backend/app/agents/task_queue.py | 신규 | AgentTaskQueue 클래스, 큐 매니저, Task 모델 |
| backend/app/services/chat_service.py | 수정 | chat_history 조회 함수, stream_agent_response에 히스토리/큐 연동 |
| backend/app/agents/supervisor.py | 수정 | chat_history 파라미터, 프롬프트 주입, 위임 agent_id 반환 |
| backend/app/agents/installer.py | 수정 | chat_history 파라미터, on_tool_start/end yield |
| backend/app/agents/file_manager.py | 수정 | chat_history 파라미터 |
| backend/app/agents/tools/approval.py | 수정 | approval_service 호출, WS approval_request 전송 |
| backend/app/api/chat.py | 수정 | 고용 검증, agent_status/tool_event WS 전송, actual_agent_id 반환 |
| src/stores/chatStore.ts | 수정 | WS agent_status 핸들러로 위임 대상 상태 전환 |
| src/components/ChatInput.tsx | 수정 | 전송 전 고용 여부 체크 |
