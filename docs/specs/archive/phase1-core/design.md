# phase1-core -- 설계

## 디자인 출처
기획 기반 추론 (디자인 산출물 없음)

## 컴포넌트 구조

### Electron (메인 프로세스)
```
main.ts
├── createMainWindow()
├── startBackendServer()  — Python FastAPI 자식 프로세스
├── preload.ts            — contextBridge API 노출
└── app lifecycle (ready, window-all-closed, activate)
```

### React (렌더러 프로세스)
```
App
├── AuthGuard             — 인증 상태 체크, 미인증시 LoginPage로 리다이렉트
├── LoginPage             — 로그인 폼
└── MainLayout            — 인증 후 메인 컨테이너 (빈 셸, 이후 슬라이스에서 채움)
```

### FastAPI (백엔드)
```
app/
├── main.py               — FastAPI 앱 팩토리
├── api/
│   ├── auth.py           — 인증 라우터
│   └── ws.py             — WebSocket 엔드포인트
├── core/
│   ├── config.py         — 설정 (포트, DB 경로, 테스트 계정)
│   ├── database.py       — SQLite 연결 + 세션
│   └── security.py       — 세션 토큰 생성/검증
├── models/
│   └── user.py           — User 모델
└── schemas/
    ├── auth.py           — 로그인 요청/응답 스키마
    └── ws.py             — WebSocket 메시지 스키마
```

## 디자인 토큰
- 배경색: slate-900 (어두운 게임 느낌)
- 카드 배경: slate-800
- 주요 텍스트: slate-100
- 보조 텍스트: slate-400
- 액센트: emerald-500 (성공/활성), amber-500 (경고/대기), red-500 (위험)
- 폰트: system-ui (기본)
- 간격: Tailwind 기본 스케일 (4px 단위)
- 모서리: rounded-lg (8px)

## 레이아웃 구조

### 로그인 화면
```
┌─────────────────────────────┐
│                             │
│     [로고/타이틀]           │
│     Agentic RPG             │
│                             │
│     [Username 입력]         │
│     [Password 입력]         │
│     [로그인 버튼]           │
│                             │
└─────────────────────────────┘
```
- 중앙 정렬, 최대 너비 400px
- 어두운 배경에 카드 형태

### 메인 레이아웃 (셸)
```
┌─────────────────────────────┐
│  [사이드바 영역] │ [콘텐츠] │
│  (phase1-sidebar)│ (phase1- │
│                  │  chat)   │
└─────────────────────────────┘
```
- 이 슬라이스에서는 빈 셸만 제공
- 사이드바와 콘텐츠는 이후 슬라이스에서 구현

## 데이터 흐름
```
Electron Main Process
  ├── spawn FastAPI (child process)
  └── create BrowserWindow
        └── React App (renderer)
              ├── REST API (fetch) → FastAPI → SQLite
              └── WebSocket (ws) → FastAPI ↔ (이후 LangGraph 연동)
```

## 파일 구조

### 프론트엔드 (Electron + React)
```
electron/
├── main.ts                    — Electron 메인 프로세스
├── preload.ts                 — preload 스크립트
src/
├── App.tsx                    — 루트 컴포넌트
├── main.tsx                   — React 엔트리포인트
├── components/
│   └── auth/
│       ├── AuthGuard.tsx      — 인증 가드
│       └── LoginPage.tsx      — 로그인 페이지
├── stores/
│   ├── authStore.ts           — 인증 상태 (Zustand)
│   └── wsStore.ts             — WebSocket 상태 (Zustand)
├── lib/
│   ├── api.ts                 — REST API 클라이언트
│   └── ws.ts                  — WebSocket 클라이언트
├── types/
│   └── ws.ts                  — WebSocket 메시지 타입
├── index.html
├── tailwind.config.ts
├── tsconfig.json
├── vite.config.ts
└── package.json
```

### 백엔드 (FastAPI)
```
backend/
├── app/
│   ├── main.py
│   ├── api/
│   │   ├── __init__.py
│   │   ├── auth.py
│   │   └── ws.py
│   ├── core/
│   │   ├── __init__.py
│   │   ├── config.py
│   │   ├── database.py
│   │   └── security.py
│   ├── models/
│   │   ├── __init__.py
│   │   └── user.py
│   └── schemas/
│       ├── __init__.py
│       ├── auth.py
│       └── ws.py
├── requirements.txt
└── pyproject.toml
```
