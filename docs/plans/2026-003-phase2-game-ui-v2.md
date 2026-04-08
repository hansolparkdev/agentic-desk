# Phase 2: Game UI v2 - RPG 스타일 2D 픽셀 사무실

## 핵심 컨셉
- RPG 스타일 2D 픽셀 사무실 (탑다운 뷰)
- CSS box-shadow 기반 12x12 픽셀아트 스프라이트
- 사장(사용자) 사장실 상주, 에이전트 각자 책상에서 작업
- 호출 시 에이전트가 사장실로 이동 -> 클릭 즉시 채팅 가능 (이동은 시각 장식)
- 태스크 받으면 자리 복귀하여 작업
- 팀장 위임: 팀장이 대상 에이전트 자리로 이동 -> 일 시킴 -> 결과 받아서 사장실 복귀
- 마우스 호버 시 말풍선 (store 캐시 데이터, API 호출 없음)
- 게임 모드: 사이드바 전체가 채팅창으로 전환 + 하단 마켓 모달 버튼

## 사무실 레이아웃 (탑다운, 개방형)
```
+---------------+----------------+
| 사장실         | 팀장 책상       |
| [사장]         | [팀장] PC      |
|               +----------------+
|               | 설치 에이전트    |
|               | [설치] PC      |
+---------------+----------------+
| 파일 에이전트   | DB 에이전트     |
| [파일] PC      | [DB] PC       |
+---------------+----------------+
```

## 이동 시스템
- transform: translate() + CSS transition (GPU 합성)
- 직선 이동 (개방형 맵, 벽 없음)
- 걷기: 2프레임 스프라이트 전환 CSS animation
- 이동과 채팅 디커플링 (이동 대기 없이 즉시 채팅)

## 팀장 위임 이동
- 백엔드 agent_status WS 이벤트에 delegated_to 필드 추가
- 팀장 working + delegated_to:"installer" -> 팀장이 installer 자리로 이동 -> 완료 후 사장실 복귀
- backend/app/api/chat.py의 _broadcast_agent_status 수정 필요

## 상태 애니메이션
- idle: 자리에서 미세 움직임
- walking: 2프레임 전환 (이동 중)
- working: 타이핑 모션 + 모니터 깜빡임

## 말풍선
- hover 시 position:absolute 툴팁
- agentTaskStore 캐시에서 최신 task 표시
- 없으면 "대기중"

## GameSidebar
- 게임 모드에서 사이드바 = ChatPage 구조 (ChatHeader + ChatMessageList + ChatInput)
- 하단에 "마켓" 버튼 -> MarketPanel 모달

## store 변경
- gameStore 확장: agentPositions (Record<string, {current, desk, isMoving}>), moveAgentTo, returnAgentToDesk
- gameStore.selectedAgentId 제거 -> agentRegistryStore.selectedAgentId 통일 사용
- chatStore/agentRegistryStore/wsStore 수정 없음

## 삭제 대상 (기존 game/*)
- ChatPanel.tsx, OfficeRoom.tsx, AgentSprite.tsx, SpriteAnimation.tsx, StatusRing.tsx, GameLayout.tsx

## 신규 파일
- src/components/game/sprites/spriteData.ts
- src/components/game/sprites/PixelSprite.tsx
- src/components/game/OfficeMap.tsx
- src/components/game/CharacterSprite.tsx
- src/components/game/BossSprite.tsx
- src/components/game/Desk.tsx
- src/components/game/SpeechBubble.tsx
- src/components/game/GameCanvas.tsx
- src/components/game/GameSidebar.tsx
- src/components/game/StatusBar.tsx
