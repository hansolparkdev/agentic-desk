# phase2-game-ui-v2 -- 설계

## 디자인 출처
기획 기반 추론 (docs/design/ 에 해당 슬라이스 디자인 파일 없음)

## 컴포넌트 구조

```
App
 +-- MainLayout
      +-- [mode === 'game']
      |    +-- GameCanvas              (전체 게임 화면)
      |    |    +-- OfficeMap           (탑다운 사무실 배경 + 영역)
      |    |    |    +-- Desk x4        (책상/컴퓨터 오브젝트)
      |    |    +-- BossSprite          (사장 캐릭터, 사장실 고정)
      |    |    +-- CharacterSprite x N (에이전트 캐릭터, 이동 가능)
      |    |    |    +-- PixelSprite    (box-shadow 렌더러)
      |    |    +-- SpeechBubble        (hover 시 조건부 마운트)
      |    +-- GameSidebar              (채팅 + 마켓 버튼)
      |    +-- StatusBar                (하단 상태바)
      |
      +-- [mode === 'gpt']
           +-- Sidebar                  (기존 사이드바)
           +-- ChatPage                 (기존 채팅)
```

## 좌표 시스템

사무실은 절대 좌표(px) 기반 `position: relative` 컨테이너 내부에 배치한다.
기본 맵 크기: 640x480px (스케일링 가능).

### 영역 좌표 (좌상단 기준)

| 영역 | x | y | 너비 | 높이 | 설명 |
|------|---|---|------|------|------|
| 사장실 | 0 | 0 | 320 | 240 | 사장 상주 |
| 팀장 책상 | 320 | 0 | 320 | 120 | supervisor |
| 설치 책상 | 320 | 120 | 320 | 120 | installer |
| 파일 책상 | 0 | 240 | 320 | 240 | file_manager |
| DB 책상 | 320 | 240 | 320 | 240 | (미래 확장) |

### 에이전트 기본 위치 (캐릭터 중심점)

| 에이전트 | desk.x | desk.y | 비고 |
|----------|--------|--------|------|
| boss | 120 | 120 | 사장실 중앙, 이동 불가 |
| supervisor | 440 | 50 | 팀장 책상 앞 |
| installer | 440 | 170 | 설치 책상 앞 |
| file_manager | 120 | 360 | 파일 책상 앞 |

### 사장실 호출 위치
에이전트가 호출되면 이동할 목표: `{ x: 200, y: 140 }` (사장 옆)

## 스프라이트 시스템

### box-shadow 픽셀아트 렌더러 (PixelSprite)

12x12 그리드의 픽셀 데이터를 CSS box-shadow로 렌더링한다.

```typescript
// 스프라이트 데이터 구조
type PixelColor = string | null  // hex color 또는 투명

interface SpriteFrame {
  pixels: PixelColor[][]  // 12x12 2D 배열
}

interface SpriteSheet {
  idle: SpriteFrame[]     // 1프레임
  walking: SpriteFrame[]  // 2프레임
  working: SpriteFrame[]  // 1프레임
}

type SpriteData = Record<string, SpriteSheet>  // agentId -> SpriteSheet
```

렌더링 방식:
- 1px x 1px div 하나를 기준으로 box-shadow로 모든 픽셀 배치
- scale factor: 3 (12px 논리 -> 36px 실제 렌더링)
- 각 픽셀: `box-shadow: ${col * scale}px ${row * scale}px 0 0 ${color}`
- null 픽셀은 shadow에서 제외 (투명)

### 캐릭터 구분

| 캐릭터 | 주요 색상 | 특징 |
|--------|----------|------|
| 사장 (boss) | #3B82F6 (blue) | 정장, 넥타이 |
| 팀장 (supervisor) | #3B82F6 (blue) | 셔츠, 안경 |
| 설치 (installer) | #A855F7 (purple) | 작업복, 렌치 |
| 파일 (file_manager) | #22C55E (green) | 셔츠, 폴더 |
| DB | #F59E0B (amber) | 미래 확장용 |

## 이동 시스템 설계

### CSS transition 기반 이동

```css
.character {
  position: absolute;
  transition: transform 0.8s ease-in-out;
  will-change: transform;
}
```

- `transform: translate(${x}px, ${y}px)` 로 위치 제어
- store에서 `current` 좌표를 업데이트하면 CSS transition이 자동 애니메이션
- `isMoving` 플래그로 walking 애니메이션 토글

### walking 애니메이션
- 이동 시작: `isMoving = true`, walking 스프라이트 2프레임을 300ms 간격 전환
- 이동 종료: `transitionend` 이벤트에서 `isMoving = false`

### 이동 트리거

| 이벤트 | 이동 |
|--------|------|
| 에이전트 클릭 (게임 화면) | 해당 에이전트 -> 사장실 호출 위치 |
| 채팅 전송 (supervisor 대상) | supervisor -> 사장실 호출 위치 |
| agent_status: working (일반) | 해당 에이전트 -> 자기 책상 |
| agent_status: working + delegated_to | supervisor -> delegated_to 에이전트 책상 |
| agent_status: idle | 해당 에이전트 -> 자기 책상 (이미 있으면 무시) |
| delegated_to 에이전트 idle 후 supervisor idle | supervisor -> 사장실 호출 위치 -> 자기 책상 |

## 디자인 토큰

### 색상
- 맵 배경: `#1E293B` (slate-800)
- 사장실 바닥: `#334155` (slate-700)
- 책상 영역 바닥: `#1E293B` (slate-800)
- 영역 구분선: `#475569` (slate-600), 1px dashed
- 말풍선 배경: `#F8FAFC` (slate-50)
- 말풍선 텍스트: `#1E293B` (slate-800)
- 상태바 배경: `#0F172A` (slate-900)

### 간격
- 맵 패딩: 16px
- 스프라이트 scale: 3x (12px -> 36px)
- 캐릭터 클릭 영역: 48x48px (스프라이트보다 넓게)
- 말풍선 offset: 캐릭터 상단 -48px

### 타이포그래피
- 말풍선: text-xs (12px), font-medium
- 상태바: text-xs (12px), font-normal
- 영역 라벨: text-[10px], font-medium, text-slate-500

## 레이아웃 구조

### 게임 모드 전체 화면
```
+----------------------------------------------+
| GameSidebar (w-80) | GameCanvas (flex-1)      |
|                    |                          |
| ChatHeader         | OfficeMap                |
| ChatMessageList    |  [Desk][Desk]            |
| ChatInput          |  [Boss][Agents...]       |
|                    |  [Desk][Desk]            |
| [마켓 버튼]         |                          |
+----------------------------------------------+
| StatusBar (h-10, 전체 너비)                    |
+----------------------------------------------+
```

### GameSidebar 구조
- 너비: 320px 고정
- 상단: ChatHeader (현재 대화 대상 표시)
- 중앙: ChatMessageList (메시지 목록, flex-1)
- 하단: ChatInput + 마켓 버튼
- 마켓 버튼 클릭 시 MarketPanel 모달 오버레이

### App.tsx 변경
- `mode === 'game'` 일 때 기존 `<GameLayout />` 대신 새 레이아웃 적용
- GameCanvas + GameSidebar + StatusBar 조합
- 기존 Sidebar 컴포넌트는 게임 모드에서 사용하지 않음

## 데이터 흐름

### 에이전트 상태 변화 흐름
```
WS agent_status 수신
  -> wsStore 핸들러
    -> agentRegistryStore.updateAgentStatus() (기존)
    -> gameStore.handleAgentStatus() (신규)
      -> delegated_to 있으면: moveAgentTo(supervisor, delegatedAgent.desk)
      -> working이면: returnAgentToDesk(agentId)
      -> idle이면: returnAgentToDesk(agentId)
```

### 에이전트 클릭 흐름
```
GameCanvas 에이전트 클릭
  -> agentRegistryStore.setSelectedAgent(agentId)
  -> chatStore.setTarget(agentId)
  -> gameStore.moveAgentTo(agentId, bossRoomPosition)
```

### 말풍선 흐름
```
CharacterSprite hover
  -> SpeechBubble 마운트
  -> agentTaskStore에서 해당 에이전트 최신 task 읽기
  -> 텍스트 표시 (없으면 "대기중")
```

## 파일 구조

### 신규 파일
| 파일 | 역할 |
|------|------|
| `src/components/game/sprites/spriteData.ts` | 에이전트별 12x12 픽셀 데이터, SpriteSheet 타입 |
| `src/components/game/sprites/PixelSprite.tsx` | box-shadow 렌더러 컴포넌트 |
| `src/components/game/OfficeMap.tsx` | 탑다운 사무실 배경 + 영역 레이아웃 |
| `src/components/game/CharacterSprite.tsx` | 에이전트 캐릭터 (이동 + 애니메이션) |
| `src/components/game/BossSprite.tsx` | 사장 캐릭터 (고정 위치) |
| `src/components/game/Desk.tsx` | 책상/컴퓨터 오브젝트 |
| `src/components/game/SpeechBubble.tsx` | hover 말풍선 |
| `src/components/game/GameCanvas.tsx` | 전체 게임 화면 (재작성) |
| `src/components/game/GameSidebar.tsx` | 게임 모드 전용 채팅 사이드바 |
| `src/components/game/StatusBar.tsx` | 하단 상태바 (재작성) |

### 수정 파일
| 파일 | 변경 내용 |
|------|----------|
| `src/types/game.ts` | AgentPosition, DeskConfig 타입 추가, RoomConfig/ROOM_CONFIGS 교체 |
| `src/stores/gameStore.ts` | agentPositions, moveAgentTo, returnAgentToDesk 추가, selectedAgentId 제거 |
| `src/components/sidebar/Sidebar.tsx` | 게임 모드 분기 제거 (GameSidebar가 대체) |
| `src/components/sidebar/ModeToggle.tsx` | 변경 없음 (Sidebar 내부에서 사용) |
| `src/App.tsx` | 게임 모드 레이아웃을 GameCanvas+GameSidebar+StatusBar로 변경 |
| `backend/app/api/chat.py` | _broadcast_agent_status에 delegated_to 파라미터 추가 |

### 삭제 파일
| 파일 | 사유 |
|------|------|
| `src/components/game/ChatPanel.tsx` | GameSidebar로 대체 |
| `src/components/game/OfficeRoom.tsx` | OfficeMap으로 대체 |
| `src/components/game/AgentSprite.tsx` | CharacterSprite + PixelSprite로 대체 |
| `src/components/game/SpriteAnimation.tsx` | PixelSprite 내부 애니메이션으로 대체 |
| `src/components/game/StatusRing.tsx` | CharacterSprite 상태 표시로 대체 |
| `src/components/game/GameLayout.tsx` | App.tsx 직접 레이아웃으로 대체 |
