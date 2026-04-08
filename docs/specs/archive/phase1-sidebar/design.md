# phase1-sidebar -- 설계

## 디자인 출처
기획 기반 추론 (디자인 산출물 없음)

## 컴포넌트 구조

### React (프론트엔드)
```
Sidebar
├── SidebarNav                — 탭 네비게이션 (에이전트/마켓)
├── AgentListPanel            — 고용된 에이전트 목록
│   └── AgentListItem         — 개별 에이전트 (아이콘, 이름, 상태 뱃지)
├── MarketPanel               — 에이전트 마켓
│   ├── MarketAgentCard       — 마켓 에이전트 카드 (설명, 능력, 고용 버튼)
│   └── AgentDetailModal      — 에이전트 상세 정보 모달
├── ModeToggle                — 모드 전환 버튼 (GPT/게임)
└── SidebarToggle             — 접기/펼치기 버튼
```

### FastAPI (백엔드)
```
app/
├── api/
│   └── agents.py             — 에이전트 관리 라우터
├── services/
│   └── agent_registry.py     — 에이전트 등록/해제 서비스
├── models/
│   └── agent.py              — 에이전트 DB 모델
└── schemas/
    └── agent.py              — 에이전트 스키마
```

## 디자인 토큰
- phase1-core 토큰 계승
- 사이드바 너비: 64px (접힌 상태), 256px (펼친 상태)
- 사이드바 배경: slate-950
- 에이전트 상태 뱃지: idle(slate-500), working(emerald-500 펄스), waiting(amber-500 펄스)
- 마켓 카드 배경: slate-800, 호버 시 slate-700
- 고용 버튼: emerald-600
- 해고 버튼: red-600

## 레이아웃 구조

### 사이드바 (펼친 상태)
```
┌──────────────────┐
│ [Agentic RPG]    │  ← 앱 타이틀
├──────────────────┤
│ [에이전트] [마켓] │  ← 탭 네비게이션
├──────────────────┤
│                  │
│ 에이전트 탭:     │
│ ┌──────────────┐ │
│ │ [아이콘] 팀장 │ │  ← 클릭 시 채팅 대상 전환
│ │         작업중 │ │  ← 상태 뱃지
│ └──────────────┘ │
│ ┌──────────────┐ │
│ │ [아이콘] 설치 │ │
│ │         대기중 │ │
│ └──────────────┘ │
│                  │
│ 마켓 탭:         │
│ ┌──────────────┐ │
│ │ 개발자 에이전트│ │
│ │ 코드 작성/수정│ │
│ │ [고용하기]    │ │
│ └──────────────┘ │
│                  │
├──────────────────┤
│ [GPT] [게임]     │  ← 모드 전환
│ [접기 <]         │
└──────────────────┘
```

### 사이드바 (접힌 상태)
```
┌────┐
│[로고]│
│[에] │  ← 아이콘만
│[마] │
├────┤
│[팀]│  ← 에이전트 아이콘만
│[설]│
│[파]│
├────┤
│[>] │  ← 펼치기
└────┘
```

## 데이터 흐름
```
마켓에서 고용 클릭
  → POST /api/agents/{id}/hire
  → agent_registry.hire()
    ├── DB에 고용 상태 저장
    ├── LangGraph에 에이전트 노드 등록
    └── WebSocket(agent_status, hired) 전송
  → agentRegistryStore 업데이트
  → Sidebar UI 갱신
```

## 파일 구조

### 프론트엔드
```
src/
├── components/
│   └── sidebar/
│       ├── Sidebar.tsx            — 사이드바 메인 컨테이너
│       ├── SidebarNav.tsx         — 탭 네비게이션
│       ├── AgentListPanel.tsx     — 에이전트 목록 패널
│       ├── AgentListItem.tsx      — 에이전트 목록 아이템
│       ├── MarketPanel.tsx        — 마켓 패널
│       ├── MarketAgentCard.tsx    — 마켓 에이전트 카드
│       ├── AgentDetailModal.tsx   — 에이전트 상세 모달
│       ├── ModeToggle.tsx         — 모드 전환 토글
│       └── SidebarToggle.tsx      — 접기/펼치기
├── stores/
│   ├── sidebarStore.ts            — 사이드바 상태
│   └── agentRegistryStore.ts     — 에이전트 레지스트리 상태
└── types/
    └── agent.ts                   — (phase1-chat에서 정의, import)
```

### 백엔드
```
backend/app/
├── api/
│   └── agents.py
├── services/
│   └── agent_registry.py
├── models/
│   └── agent.py
└── schemas/
    └── agent.py
```
