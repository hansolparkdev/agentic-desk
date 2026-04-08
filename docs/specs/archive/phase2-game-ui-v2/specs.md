---
status: verified
---

# phase2-game-ui-v2 -- 기능 스펙

## 개요
기존 그리드 기반 게임 UI를 RPG 스타일 2D 픽셀 사무실(탑다운 뷰)로 전면 재작성하여, CSS box-shadow 기반 스프라이트, 에이전트 이동 애니메이션, 팀장 위임 시각화, 게임 모드 전용 사이드바를 구현한다.

## 의존 슬라이스
- 없음

## 기능 요구사항

### 픽셀 스프라이트 시스템
- [ ] 12x12 CSS box-shadow 기반 픽셀아트 렌더러 (PixelSprite)
- [ ] 에이전트별 스프라이트 데이터 정의 (사장, 팀장, 설치, 파일, DB)
- [ ] 상태별 프레임: idle(1프레임), walking(2프레임), working(1프레임)

### 사무실 맵
- [ ] 탑다운 개방형 사무실 레이아웃 렌더링 (OfficeMap)
- [ ] 사장실 + 4개 에이전트 책상 영역 배치
- [ ] 책상/컴퓨터 오브젝트 렌더링 (Desk)
- [ ] 사장 캐릭터 사장실 고정 배치 (BossSprite)

### 에이전트 이동
- [ ] transform: translate() + CSS transition 기반 직선 이동
- [ ] 이동 중 walking 2프레임 스프라이트 전환 애니메이션
- [ ] 에이전트 호출 시 사장실로 이동 (시각 장식, 채팅은 즉시 가능)
- [ ] 태스크 수신 시 자기 책상으로 복귀

### 팀장 위임 시각화
- [ ] 백엔드 agent_status WS 이벤트에 delegated_to 필드 추가
- [ ] 팀장 working + delegated_to 시 대상 에이전트 자리로 이동
- [ ] 위임 완료 후 팀장 사장실로 복귀

### 상태 애니메이션
- [ ] idle: 자리에서 미세 움직임 (CSS animation)
- [ ] walking: 2프레임 전환 (이동 중)
- [ ] working: 타이핑 모션 + 모니터 깜빡임

### 말풍선
- [ ] 에이전트 hover 시 position:absolute 말풍선 표시
- [ ] store 캐시(agentTaskStore)에서 최신 task 텍스트 표시
- [ ] 데이터 없으면 "대기중" 표시
- [ ] API 호출 없이 로컬 캐시만 사용

### 게임 사이드바 (GameSidebar)
- [ ] 게임 모드에서 사이드바를 ChatPage 구조로 전환 (ChatHeader + ChatMessageList + ChatInput)
- [ ] 하단 "마켓" 버튼 -> MarketPanel 모달 열기
- [ ] GPT 모드 사이드바와 독립 작동

### 하단 상태바 (StatusBar)
- [ ] 에이전트 상태 요약 표시 (재작성)
- [ ] 현재 작업 중인 에이전트 하이라이트

## API 인터페이스

### WebSocket 이벤트 (기존 확장)
```typescript
// agent_status 이벤트 payload 확장
interface AgentStatusPayload {
  agent_id: string
  status: 'working' | 'idle'
  delegated_to?: string | null  // 신규: 위임 대상 에이전트 ID
}
```

### 프론트엔드 store 변경
```typescript
// gameStore 확장
interface AgentPosition {
  current: { x: number; y: number }
  desk: { x: number; y: number }
  isMoving: boolean
}

// 추가 상태
agentPositions: Record<string, AgentPosition>
moveAgentTo: (agentId: string, target: { x: number; y: number }) => void
returnAgentToDesk: (agentId: string) => void

// 삭제: selectedAgentId (agentRegistryStore.selectedAgentId로 통일)
```

## 상태 관리
- gameStore.mode: 'gpt' | 'game' (기존 유지)
- gameStore.agentPositions: 에이전트별 현재 위치/책상 위치/이동 상태
- agentRegistryStore.selectedAgentId: 선택된 에이전트 (통일)
- agentRegistryStore.hiredAgents[].status: 에이전트 작업 상태
- chatStore: 수정 없음
- wsStore: 수정 없음 (agent_status 핸들러에서 delegated_to 처리 추가)

## 비기능 요구사항
- 성능: CSS transform + GPU 합성으로 60fps 이동 애니메이션 유지
- 성능: box-shadow 스프라이트는 will-change: box-shadow 사용하지 않음 (정적 렌더링, 프레임 전환만)
- 성능: 말풍선은 hover 이벤트 시에만 렌더 (조건부 마운트)
- 보안: 말풍선 데이터는 로컬 store 캐시만 사용 (API 호출 없음)
- 접근성: 에이전트 클릭 시 aria-label로 에이전트명/상태 제공
