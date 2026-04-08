# phase2-game-ui -- 설계

## 디자인 출처
기획 기반 추론 (디자인 산출물 없음)

## 컴포넌트 구조

### React (프론트엔드)
```
GameLayout
├── Sidebar                    — (phase1-sidebar 재사용)
├── ChatPanel                  — 좌측 채팅 패널 (ChatPage 축소 버전)
│   └── (phase1-chat 컴포넌트 재사용)
├── GameCanvas                 — 2D 게임 화면 메인
│   ├── OfficeRoom             — 룸 배경 렌더링
│   │   ├── RoomLabel          — 룸 이름 표시
│   │   └── RoomFurniture      — 룸 내 가구/장식
│   ├── AgentSprite            — 에이전트 캐릭터 스프라이트
│   │   ├── SpriteAnimation    — 스프라이트 애니메이션 (idle, working)
│   │   └── StatusRing         — 상태 링 (초록/노랑/회색)
│   └── GameInteraction        — 클릭 이벤트 처리
└── StatusBar                  — 하단 전체 상태바
    └── AgentStatusSummary     — 에이전트별 요약 (아이콘 + 상태)
```

## 디자인 토큰
- phase1-core 토큰 계승
- 게임 배경: slate-900 (오피스 바닥)
- 룸 배경: slate-800 with 1px slate-600 보더
- 룸 라벨: slate-300, text-xs
- 상태 링: emerald-400 (작업중, 펄스), amber-400 (승인대기, 펄스), slate-500 (idle)
- 상태바 배경: slate-950, 높이 48px
- 채팅 패널 너비: 360px (게임 모드)

## 레이아웃 구조

### 게임 UI (모드 A)
```
┌────┬──────────────┬─────────────────────────┐
│    │              │                         │
│ S  │  채팅 패널   │   2D 게임 화면          │
│ I  │  (360px)     │   (나머지 영역)         │
│ D  │              │                         │
│ E  │  선택한      │  ┌─────┐  ┌─────┐      │
│ B  │  에이전트    │  │개발실│  │설치실│      │
│ A  │  와의 대화   │  │ [팀장]│  │[설치]│      │
│ R  │              │  └─────┘  └─────┘      │
│    │  + 진행 로그 │  ┌─────┐  ┌─────┐      │
│    │  + 승인 팝업 │  │파일실│  │ DB실│      │
│    │              │  │[파일]│  │      │      │
│    │  [입력창]    │  └─────┘  └─────┘      │
│    │              │                         │
├────┴──────────────┴─────────────────────────┤
│ [상태바] 팀장:작업중 | 설치:대기 | 파일:idle │
└─────────────────────────────────────────────┘
```

## 데이터 흐름
```
에이전트 상태 변경 (WebSocket agent_status)
  → agentRegistryStore 업데이트
  → GameCanvas 리렌더링
    → AgentSprite StatusRing 색상 변경
    → SpriteAnimation 상태 전환
    → StatusBar 업데이트

에이전트 스프라이트 클릭
  → GameInteraction onClick
  → chatStore.setTarget(agent_id)
  → ChatPanel 해당 에이전트 채팅으로 전환
```

## 파일 구조

### 프론트엔드
```
src/
├── components/
│   └── game/
│       ├── GameLayout.tsx         — 게임 모드 3단 레이아웃
│       ├── GameCanvas.tsx         — 2D 게임 화면 메인
│       ├── OfficeRoom.tsx         — 룸 배경 렌더링
│       ├── AgentSprite.tsx        — 에이전트 스프라이트
│       ├── StatusRing.tsx         — 상태 링 컴포넌트
│       ├── SpriteAnimation.tsx    — 스프라이트 애니메이션
│       ├── ChatPanel.tsx          — 축소 채팅 패널
│       └── StatusBar.tsx          — 하단 상태바
├── stores/
│   └── gameStore.ts               — 게임 UI 상태
├── assets/
│   └── sprites/                   — 스프라이트 이미지 에셋
│       ├── supervisor.png
│       ├── installer.png
│       ├── file_manager.png
│       └── rooms/
│           ├── dev_room.png
│           ├── install_room.png
│           ├── file_room.png
│           └── db_room.png
└── types/
    └── game.ts                    — 게임 UI 관련 타입
```
