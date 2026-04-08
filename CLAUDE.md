# CLAUDE.md

## Project Overview

사용자가 AI 에이전트를 고용/해고하고, 채팅으로 업무를 지시하면 에이전트가 로컬 PC에서 실제 작업을 수행하는 데스크탑 시스템.
RPG 게임처럼 에이전트를 고용하고, 팀장 에이전트가 자동으로 업무를 분배하며, 위험한 작업은 반드시 사용자 승인 후 실행된다.

## Tech Stack

- **프론트엔드**: Electron + React + TypeScript
- **UI**: Tailwind CSS + Zustand
- **실시간 통신**: WebSocket
- **백엔드**: Python + FastAPI
- **AI 오케스트레이터**: LangGraph (Multi-agent Supervisor)
- **에이전트**: LangChain
- **LLM**: GPT-4o / Claude

## Directory Structure

```
agentic-rpg/
├── frontend/             Electron + React 앱
│   ├── src/
│   │   ├── components/   UI 컴포넌트
│   │   ├── pages/        화면 (로그인, 게임UI, GPT모드)
│   │   ├── stores/       Zustand 상태
│   │   ├── hooks/        커스텀 훅
│   │   └── utils/        유틸 함수
│   └── electron/         Electron main process
├── backend/              FastAPI 서버
│   ├── agents/           에이전트 정의 (팀장, 팀원)
│   ├── graph/            LangGraph 그래프 정의
│   ├── api/              REST API 라우터
│   ├── models/           Pydantic 모델
│   └── tools/            에이전트 도구 (파일, 설치, DB)
└── docs/
    ├── specs/
    │   ├── active/       현재 진행 중인 스펙
    │   └── archive/      완료된 스펙
    └── design/           디자인 에셋
```

---

## Development Commands

- lint: `npx eslint src --ext .ts,.tsx && cd backend && python3 -m ruff check .`
- typecheck: `cd frontend && npx tsc --noEmit`
- test: `cd frontend && npx vitest run && cd ../backend && pytest`
- test:e2e: `cd frontend && npx playwright test`
- coverage-threshold: `80`
- build: `cd frontend && npx electron-builder`
- dev: `cd frontend && npx electron . & cd backend && uvicorn main:app --reload`

---

## Code Conventions

- Python: snake_case, 타입 힌트 필수
- TypeScript: camelCase (변수/함수), PascalCase (컴포넌트/클래스)
- 컴포넌트 파일명: PascalCase (예: AgentCard.tsx)
- any 타입 사용 금지 (TypeScript)
- 하드코딩된 스타일 금지 — Tailwind 클래스 또는 디자인 토큰 사용

## Commit Message Style

conventional commits 스타일 사용
- feat: 새 기능
- fix: 버그 수정
- chore: 빌드/설정
- docs: 문서

---

## Behavior Rules

아래 규칙은 모든 프로젝트에 공통 적용됩니다.

- 스펙 없이 구현 금지 — Minor/Major 변경은 반드시 `docs/specs/active/` 스펙 먼저
- 레이어 순서 준수 — tasks.md에 정의된 순서 기준 (planner가 도메인에 맞게 결정)
- 생성과 평가 분리 — generator는 코드 생성만, evaluator는 검증만
- 스펙에 없는 기능 추가 금지
- 함수는 20줄 이내
- 디버그 로그 코드에 남기지 말 것

### 프로젝트 특화 규칙
- 승인 시스템 우회 금지 — 위험도 🟡 이상은 반드시 Human-in-the-loop 거쳐야 함
- 에이전트 로컬 접근은 허용된 경로만 사용 (임의 경로 접근 금지)
- API 키는 코드에 하드코딩 금지 — 환경변수 또는 암호화 로컬 저장소 사용

## Design Assets

외부 디자인 도구(Figma, Stitch 등) 산출물은 아래 구조로 저장하세요.
planner가 `/spec` 실행 시 자동으로 읽어 design.md에 반영합니다.

```
docs/
└── design/
    ├── shared/           ← 전체 공용 (디자인 토큰, 공통 컴포넌트 명세)
    └── {슬라이스명}/     ← 슬라이스별 화면 디자인
        ├── *.png / *.jpg
        ├── *.json / *.css
        └── *.md
```

- 파일 형식 무관 (PNG, JSON, CSS, 마크다운 등)
- 가져오는 방법 무관 (직접 복붙, MCP, 프롬프트 작성 등)
- 파일이 없으면 planner가 기획 기반으로 직접 추론

## Out of Scope

- `dist/`, `build/`, `*.lock` 파일 직접 수정 금지
- Electron 빌드 산출물 수정 금지

---

## Test Strategy

### Unit Test
- 대상: 순수 함수, 유틸, 훅, 에이전트 도구 함수
- 도구: Vitest (프론트), pytest (백엔드)
- 커버리지 기준: `Development Commands`의 `coverage-threshold` 참조

### Integration Test
- 대상: API 엔드포인트, LangGraph 그래프, WebSocket 통신
- 도구: httpx + pytest (백엔드), Vitest (프론트)

### E2E Test
- 대상: 주요 사용자 시나리오 (로그인 → 명령 → 승인 → 완료)
- 도구: Playwright
- 실행 명령어: `Development Commands`의 `test:e2e` 참조

### 테스트 작성 규칙
- Layer 5(Test)는 건너뛸 수 없음 — evaluator가 반드시 검증
- E2E는 슬라이스 완료 후 핵심 플로우 최소 1개 이상 작성
- 테스트 없는 코드는 검증 실패 처리
- 승인 시스템은 반드시 통합 테스트로 검증 (위험 작업이 승인 없이 실행되지 않는지)
