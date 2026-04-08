# phase1-chat -- 설계

## 디자인 출처
기획 기반 추론 (디자인 산출물 없음)

## 컴포넌트 구조

### React (프론트엔드)
```
ChatPage
├── ChatMessageList
│   ├── ChatMessage          — 개별 메시지 (사용자/에이전트 구분)
│   ├── StreamingMessage     — 스트리밍 중인 에이전트 응답
│   ├── ApprovalCard         — 인라인 승인 요청 카드
│   └── TaskProgressCard     — 작업 진행 상황 카드
├── ChatInput
│   ├── TargetSelector       — 전송 대상 선택 (팀장/에이전트)
│   └── MessageInput         — 메시지 입력 + 전송 버튼
└── ChatHeader               — 현재 대화 상대 표시
```

### FastAPI (백엔드)
```
app/
├── api/
│   ├── chat.py              — 채팅 라우터
│   └── approval.py          — 승인 라우터
├── services/
│   ├── chat_service.py      — 채팅 비즈니스 로직
│   └── approval_service.py  — 승인 관리 서비스
├── agents/
│   ├── supervisor.py        — LangGraph Supervisor (팀장)
│   ├── installer.py         — 설치 에이전트
│   ├── file_manager.py      — 파일 에이전트
│   ├── tools/
│   │   ├── shell.py         — 쉘 명령 실행 도구
│   │   ├── file_ops.py      — 파일 작업 도구
│   │   └── approval.py      — 승인 요청 도구 (Human-in-the-loop)
│   └── base.py              — 에이전트 공통 베이스
├── models/
│   ├── chat.py              — 채팅 메시지 모델
│   └── approval.py          — 승인 요청 모델
└── schemas/
    ├── chat.py              — 채팅 스키마
    └── approval.py          — 승인 스키마
```

## 디자인 토큰
- phase1-core 토큰 계승
- 사용자 메시지 배경: slate-700
- 에이전트 메시지 배경: slate-800 (좌측 에이전트 아이콘 컬러 보더)
- 승인 카드 — 중간(amber): amber-500/10 배경, amber-500 보더
- 승인 카드 — 높음(red): red-500/10 배경, red-500 보더
- 진행중 표시: emerald-500 펄스 애니메이션
- 에이전트별 아이콘 색상: 팀장(blue-500), 설치(purple-500), 파일(green-500)

## 레이아웃 구조

### GPT 모드 (모드 B)
```
┌────┬────────────────────────────────────────┐
│    │  [ChatHeader — 대화 상대 표시]         │
│ S  │                                        │
│ I  │  [ChatMessageList]                     │
│ D  │  ┌─ 사용자: "프로젝트 세팅해줘"       │
│ E  │  ├─ 팀장: 태스크 분석 중...           │
│ B  │  ├─ [TaskProgressCard] 설치 에이전트   │
│ A  │  ├─ [ApprovalCard] Docker 설치 승인?  │
│ R  │  └─ 팀장: "완료되었습니다"             │
│    │                                        │
│    │  [ChatInput]                           │
│    │  [@팀장 v] [메시지 입력...] [전송]     │
└────┴────────────────────────────────────────┘
```

## 데이터 흐름

### 팀장 경유 명령
```
사용자 입력
  → WebSocket(chat_message, target=supervisor)
  → FastAPI ws handler
  → chat_service.process_message()
  → LangGraph Supervisor
    ├── 태스크 분석
    ├── 에이전트 라우팅 (installer / file_manager)
    │   ├── 에이전트가 도구 실행 전 위험 레벨 체크
    │   ├── 위험 레벨 >= 중간 → approval_request WebSocket 전송
    │   ├── 사용자 승인 대기 (Human-in-the-loop interrupt)
    │   ├── 승인 → 도구 실행 → task_progress 전송
    │   └── 거부 → 작업 취소 보고
    └── 결과 취합 → chat_message 전송
```

### 직접 명령
```
사용자 입력 (@agent_id)
  → WebSocket(chat_message, target=agent_id)
  → chat_service.route_to_agent()
  → 해당 에이전트 직접 실행
  → 결과 WebSocket 전송
```

## 파일 구조

### 프론트엔드
```
src/
├── components/
│   └── chat/
│       ├── ChatPage.tsx           — 채팅 페이지 메인
│       ├── ChatHeader.tsx         — 채팅 헤더
│       ├── ChatMessageList.tsx    — 메시지 목록
│       ├── ChatMessage.tsx        — 개별 메시지
│       ├── StreamingMessage.tsx   — 스트리밍 메시지
│       ├── ApprovalCard.tsx       — 승인 요청 카드
│       ├── TaskProgressCard.tsx   — 작업 진행 카드
│       ├── ChatInput.tsx          — 메시지 입력 영역
│       └── TargetSelector.tsx     — 전송 대상 선택
├── stores/
│   ├── chatStore.ts               — 채팅 상태
│   └── approvalStore.ts          — 승인 상태
└── types/
    ├── chat.ts                    — 채팅 관련 타입
    └── agent.ts                   — 에이전트 관련 타입
```

### 백엔드
```
backend/app/
├── api/
│   ├── chat.py
│   └── approval.py
├── services/
│   ├── chat_service.py
│   └── approval_service.py
├── agents/
│   ├── base.py
│   ├── supervisor.py
│   ├── installer.py
│   ├── file_manager.py
│   └── tools/
│       ├── __init__.py
│       ├── shell.py
│       ├── file_ops.py
│       └── approval.py
├── models/
│   ├── chat.py
│   └── approval.py
└── schemas/
    ├── chat.py
    └── approval.py
```
