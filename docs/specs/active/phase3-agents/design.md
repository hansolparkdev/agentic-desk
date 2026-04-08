# phase3-agents -- 설계

## 디자인 출처
기획 기반 추론 (디자인 산출물 없음)

## 컴포넌트 구조

### FastAPI (백엔드)
```
app/agents/
├── developer.py               — 개발자 에이전트
├── db_agent.py                — DB 에이전트
├── supervisor.py              — 팀장 에이전트 고도화 (수정)
└── tools/
    ├── code_editor.py         — 코드 편집 도구 (읽기/쓰기/수정)
    ├── terminal.py            — 터미널 실행 도구
    ├── sql.py                 — SQL 쿼리 실행 도구
    └── db_admin.py            — DB 관리 도구 (스키마, 백업)
```

### React (프론트엔드)
```
src/components/chat/
├── CodeBlock.tsx              — 코드 결과 포맷팅 (구문 강조)
└── QueryResultTable.tsx       — 쿼리 결과 테이블 포맷팅
```

## 디자인 토큰
- 기존 토큰 계승
- 개발자 에이전트 아이콘 색상: cyan-500
- DB 에이전트 아이콘 색상: orange-500
- 코드 블록 배경: slate-900, 폰트: monospace
- 쿼리 결과 테이블: slate-800 배경, slate-600 보더

## 레이아웃 구조
- 기존 채팅 UI 재사용
- 코드 결과: 채팅 메시지 내 코드 블록으로 렌더링
- 쿼리 결과: 채팅 메시지 내 테이블로 렌더링

## 데이터 흐름

### 멀티 태스크 병렬 처리
```
사용자: "FastAPI + PostgreSQL 프로젝트 세팅해줘"
  → Supervisor
    ├── 태스크 분석 → [설치, 코드작성, 폴더생성] 3개 태스크
    ├── 병렬 실행:
    │   ├── installer: PostgreSQL Docker (승인 후 실행)
    │   ├── developer: FastAPI 코드 작성 (자동 실행)
    │   └── file_manager: 폴더 구조 생성 (승인 후 실행)
    ├── 각 에이전트 task_progress WebSocket 전송
    └── 전체 완료 후 결과 취합 → chat_message 전송
```

### 개발자 에이전트 흐름
```
개발자 에이전트
  ├── code_editor 도구 → 파일 읽기 (자동)
  ├── code_editor 도구 → 파일 쓰기 (승인 필요)
  ├── terminal 도구 → 명령 실행 (높음 경고)
  └── 결과 → CodeBlock 포맷팅 → chat_stream
```

### DB 에이전트 흐름
```
DB 에이전트
  ├── sql 도구 → SELECT 쿼리 (자동)
  ├── sql 도구 → INSERT/UPDATE (승인 필요)
  ├── sql 도구 → DELETE/DROP (높음 경고)
  ├── db_admin 도구 → 스키마 조회 (자동)
  ├── db_admin 도구 → 백업 생성 (승인 필요)
  └── 결과 → QueryResultTable 포맷팅 → chat_stream
```

## 파일 구조

### 백엔드
```
backend/app/
├── agents/
│   ├── developer.py
│   ├── db_agent.py
│   ├── supervisor.py           — (수정: 병렬 처리 추가)
│   └── tools/
│       ├── code_editor.py
│       ├── terminal.py
│       ├── sql.py
│       └── db_admin.py
└── data/
    └── agent_catalog.py        — (수정: 개발자/DB 에이전트 시드 추가)
```

### 프론트엔드
```
src/
├── components/
│   └── chat/
│       ├── CodeBlock.tsx
│       └── QueryResultTable.tsx
└── assets/
    └── sprites/
        ├── developer.png
        └── db_agent.png
```
