# Agentic RPG

> "내 PC에서 돌아가는 AI 직원들" — AI 에이전트를 고용/해고하고, 채팅으로 업무를 지시하면 로컬 PC에서 실제 작업을 수행하는 데스크탑 시스템.

RPG 게임처럼 에이전트를 고용하고, 팀장 에이전트가 자동으로 업무를 분배하며, 위험한 작업은 반드시 사용자 승인 후 실행됩니다.

## Features

### GPT 모드
- 에이전트와 1:1 채팅 (팀장 / 설치 에이전트 / 파일 에이전트)
- 팀장에게 요청하면 적절한 에이전트에 자동 위임
- 실시간 스트리밍 응답 + 진행 상황 표시
- 승인 시스템 (위험 작업은 사용자 승인 필요)
- 에이전트별 대화 컨텍스트 유지
- 에이전트 태스크 목록 (성공/실패/진행중 표시)

### 게임 모드
- 2D 픽셀 스타일 탑다운 사무실 시뮬레이션
- SVG 캐릭터 아바타 (사장 + 에이전트들)
- 에이전트 호출 시 사장실로 이동 애니메이션
- 태스크 수행 시 자리 복귀 → 완료 시 사장실로 보고
- 팀장 위임 시 대상 에이전트 자리로 이동
- 마우스 호버 시 말풍선 (현재 작업 표시)
- 사이드바가 채팅창으로 전환

### 에이전트 마켓
- 사용 가능한 에이전트 카탈로그
- 고용/해고 기능
- 에이전트 상세 정보 (능력, 도구, 위험 레벨)

### 승인 시스템 (Human-in-the-loop)
- 🟢 **자동**: 파일 읽기, 정보 조회 등 저위험
- 🟡 **승인 필요**: 패키지 설치, 파일 생성 등 중위험
- 🔴 **차단**: rm, sudo 등 고위험 (자동 거부)

## Tech Stack

### Frontend
- **Electron** + **React** + **TypeScript**
- **Tailwind CSS** — 스타일링
- **Zustand** — 상태 관리
- **WebSocket** — 실시간 통신

### Backend
- **Python** + **FastAPI**
- **LangChain** + **LangGraph** — AI 에이전트 오케스트레이션
- **SQLAlchemy** + **SQLite** — 데이터 저장
- **OpenAI GPT-4o** — LLM

## Getting Started

### Prerequisites
- Node.js 18+
- Python 3.9+
- OpenAI API Key

### Installation

```bash
# 프론트엔드 의존성
npm install

# 백엔드 의존성
cd backend
pip install -r requirements.txt
```

### Configuration

`backend/.env` 파일 생성:

```env
RPG_OPENAI_API_KEY=your-openai-api-key
RPG_LLM_MODEL=gpt-4o-mini
RPG_SESSION_SECRET=your-secret-key
RPG_TEST_PASSWORD=password123
```

### Run

```bash
# 백엔드 (터미널 1)
cd backend
python3 -m uvicorn app.main:app --port 8765 --reload

# 프론트엔드 (터미널 2)
npm run dev
```

### Test

```bash
# 프론트엔드 테스트
npx vitest run

# 백엔드 테스트
cd backend && python3 -m pytest tests/ -v

# 린트
npx eslint src electron --ext .ts,.tsx
cd backend && python3 -m ruff check .

# 타입체크
npx tsc --noEmit
```

## Project Structure

```
agentic-rpg/
├── src/                    # React 프론트엔드
│   ├── components/
│   │   ├── auth/           # 로그인
│   │   ├── chat/           # 채팅 UI
│   │   ├── game/           # 게임 모드 (2D 사무실)
│   │   └── sidebar/        # 사이드바 (에이전트 목록, 마켓)
│   ├── stores/             # Zustand 스토어
│   ├── hooks/              # 커스텀 훅
│   ├── types/              # TypeScript 타입
│   ├── lib/                # API, WebSocket 클라이언트
│   └── utils/              # 유틸 함수
├── electron/               # Electron 메인 프로세스
├── backend/                # FastAPI 백엔드
│   ├── app/
│   │   ├── agents/         # AI 에이전트 (팀장, 설치, 파일)
│   │   ├── api/            # REST API 라우터
│   │   ├── models/         # SQLAlchemy 모델
│   │   ├── schemas/        # Pydantic 스키마
│   │   ├── services/       # 비즈니스 로직
│   │   └── core/           # 설정, DB, 보안
│   └── tests/              # pytest 테스트
├── docs/
│   ├── specs/              # 슬라이스 스펙 (active/archive)
│   └── plans/              # 기획 문서
└── e2e/                    # Playwright E2E 테스트
```

## Architecture

```
┌──────────────────────────────────────────┐
│              Electron App                │
│  ┌─────────┐  ┌──────────┐  ┌─────────┐ │
│  │ Sidebar  │  │ ChatPage │  │  Game   │ │
│  │ (agents) │  │ (chat)   │  │ Canvas  │ │
│  └────┬─────┘  └────┬─────┘  └────┬────┘ │
│       │              │              │      │
│       └──────┬───────┴──────┬───────┘      │
│              │ Zustand Stores│              │
│              │ + WebSocket  │              │
└──────────────┼──────────────┼──────────────┘
               │   HTTP/WS    │
┌──────────────┼──────────────┼──────────────┐
│              │   FastAPI    │              │
│  ┌───────────┴──────────────┴───────────┐  │
│  │         LangGraph Supervisor         │  │
│  │  ┌──────────┐  ┌──────────┐          │  │
│  │  │ Installer│  │   File   │          │  │
│  │  │  Agent   │  │  Agent   │          │  │
│  │  └──────────┘  └──────────┘          │  │
│  └──────────────────────────────────────┘  │
│              SQLite + Tools                │
└────────────────────────────────────────────┘
```

## Completed Phases

| Phase | Description | Status |
|-------|-------------|--------|
| Phase 1 - Core | 인증, DB, WebSocket 기반 인프라 | ✅ |
| Phase 1 - Chat | 채팅 UI, LangGraph Supervisor, 승인 시스템 | ✅ |
| Phase 1 - Sidebar | 에이전트 목록, 마켓, 고용/해고 | ✅ |
| Phase 1 - Chat UX | 로딩 인디케이터, timestamp, 사이드바 연동 | ✅ |
| Phase 1 - Agent Fix | 대화 컨텍스트, 고용 검증, 태스크 큐, 진행 상황 | ✅ |
| Phase 2 - Game UI v2 | 2D 픽셀 사무실, SVG 캐릭터, 이동 애니메이션 | ✅ |

## License

MIT
