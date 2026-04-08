# phase4-stability -- 설계

## 디자인 출처
기획 기반 추론 (디자인 산출물 없음)

## 컴포넌트 구조

### React (프론트엔드)
```
SettingsPage
├── ApiKeySection              — API 키 입력/검증
│   └── ApiKeyInput            — 마스킹 입력 필드 + 검증 버튼
├── PathSection                — 허용 경로 관리
│   └── PathListEditor         — 경로 추가/삭제 리스트
└── SaveButton                 — 설정 저장

HistoryPanel
├── SessionList                — 대화 세션 목록
│   └── SessionItem            — 세션 아이템 (제목, 날짜, 삭제)
└── (ChatPage 재사용 — 이전 세션 로드)

ErrorBoundary                  — 글로벌 에러 바운더리
CancelButton                   — 작업 취소 버튼 (ChatInput 옆)
ErrorToast                     — 에러 알림 토스트
```

### FastAPI (백엔드)
```
app/
├── api/
│   ├── settings.py            — 설정 라우터
│   └── history.py             — 히스토리 라우터
├── services/
│   ├── settings_service.py    — 설정 관리 서비스
│   ├── history_service.py     — 히스토리 관리 서비스
│   └── cancel_service.py      — 작업 취소 서비스
├── models/
│   ├── settings.py            — 설정 DB 모델
│   └── session.py             — 대화 세션 DB 모델
├── schemas/
│   ├── settings.py            — 설정 스키마
│   └── session.py             — 세션 스키마
└── middleware/
    └── error_handler.py       — 글로벌 에러 핸들러 미들웨어
```

## 디자인 토큰
- 기존 토큰 계승
- 설정 페이지 배경: slate-900
- 입력 필드: slate-800, focus시 emerald-500 보더
- 에러 토스트: red-500/10 배경, red-500 보더
- 취소 버튼: red-600
- 세션 목록 아이템: slate-800, 호버 시 slate-700

## 레이아웃 구조

### 설정 화면
```
┌────┬────────────────────────────────────────┐
│    │  설정                                  │
│ S  │                                        │
│ I  │  API 키                                │
│ D  │  ┌─────────────────────────────┐       │
│ E  │  │ OpenAI: sk-****...1234 [검증]│       │
│ B  │  │ Anthropic: sk-****... [검증] │       │
│ A  │  └─────────────────────────────┘       │
│ R  │                                        │
│    │  허용 경로                              │
│    │  ┌─────────────────────────────┐       │
│    │  │ /Users/me/projects    [삭제]│       │
│    │  │ /Users/me/downloads   [삭제]│       │
│    │  │ [+ 경로 추가]               │       │
│    │  └─────────────────────────────┘       │
│    │                                        │
│    │  [저장]                                │
└────┴────────────────────────────────────────┘
```

### 히스토리 (사이드바 확장)
```
┌────┬───────────────────
│ S  │
│ I  │  [에이전트]
│ D  │  [마켓]
│ E  │  [히스토리]  ← 새 탭
│ B  │  ┌──────────────┐
│ A  │  │ 4/8 프로젝트  │
│ R  │  │ 4/7 파일 정리 │
│    │  │ 4/6 Redis    │
│    │  └──────────────┘
```

## 데이터 흐름

### 작업 취소
```
사용자 취소 버튼 클릭
  → POST /api/agents/cancel/{task_id}
  → cancel_service.cancel()
    ├── LangGraph 실행 중단 (interrupt)
    ├── 에이전트 상태 → idle 복구
    ├── WebSocket(agent_status, cancelled) 전송
    └── 부분 결과 보고 (있으면)
  → chatStore 업데이트
  → UI 반영 (취소됨 표시)
```

### 설정 저장
```
설정 저장 클릭
  → PUT /api/settings
  → settings_service.update()
    ├── API 키 암호화 저장 (SQLite)
    ├── 허용 경로 저장
    └── 에이전트들에게 새 설정 전파
  → settingsStore 업데이트
```

## 파일 구조

### 프론트엔드
```
src/
├── components/
│   ├── settings/
│   │   ├── SettingsPage.tsx       — 설정 페이지 메인
│   │   ├── ApiKeySection.tsx      — API 키 섹션
│   │   ├── ApiKeyInput.tsx        — API 키 입력 필드
│   │   ├── PathSection.tsx        — 허용 경로 섹션
│   │   └── PathListEditor.tsx     — 경로 리스트 편집기
│   ├── history/
│   │   ├── HistoryPanel.tsx       — 히스토리 패널
│   │   ├── SessionList.tsx        — 세션 목록
│   │   └── SessionItem.tsx        — 세션 아이템
│   └── common/
│       ├── ErrorBoundary.tsx      — 글로벌 에러 바운더리
│       ├── ErrorToast.tsx         — 에러 토스트
│       └── CancelButton.tsx       — 작업 취소 버튼
├── stores/
│   ├── settingsStore.ts           — 설정 스토어
│   └── historyStore.ts           — 히스토리 스토어
└── types/
    └── settings.ts                — 설정 관련 타입
```

### 백엔드
```
backend/app/
├── api/
│   ├── settings.py
│   └── history.py
├── services/
│   ├── settings_service.py
│   ├── history_service.py
│   └── cancel_service.py
├── models/
│   ├── settings.py
│   └── session.py
├── schemas/
│   ├── settings.py
│   └── session.py
└── middleware/
    └── error_handler.py
```
