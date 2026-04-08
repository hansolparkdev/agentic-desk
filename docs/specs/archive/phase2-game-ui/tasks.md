# phase2-game-ui -- 태스크 (재설계)

## Layer 1: Foundation
- [ ] src/types/game.ts — 재작성: Position, AgentMovement, RoomLayout, BubbleState, AppMode 타입
- [ ] src/assets/sprites/pixels.css — CSS 픽셀아트 스프라이트 정의 (사장/팀장/설치/파일/DB + 책상/컴퓨터)

## Layer 2: Store
- [ ] src/stores/gameStore.ts — 재작성: mode, agentPositions, movements, bubbles, 호출/복귀/위임 액션

## Layer 3: Components (기존 game/* 전부 삭제 후 재작성)
- [ ] src/components/game/PixelCharacter.tsx — CSS 픽셀 캐릭터 렌더러
- [ ] src/components/game/OfficeMap.tsx — 탑다운 사무실 맵 (타일 기반 배경, 방 구분)
- [ ] src/components/game/Desk.tsx — 책상 + 컴퓨터 오브젝트
- [ ] src/components/game/AgentAvatar.tsx — 캐릭터 + 위치 + 이동 애니메이션 + 상태
- [ ] src/components/game/SpeechBubble.tsx — 말풍선 (호버/작업중 자동 표시)
- [ ] src/components/game/GameCanvas.tsx — 전체 게임 화면 (맵 + 아바타 + 클릭)
- [ ] src/components/game/StatusBar.tsx — 하단 상태바

## Layer 4: Integration
- [ ] src/components/sidebar/Sidebar.tsx — 게임 모드 시 채팅창으로 전환 (수정)
- [ ] src/App.tsx — 게임 모드 레이아웃 (수정)

## Layer 5: Cleanup
- [ ] src/components/game/ChatPanel.tsx — 삭제
- [ ] src/components/game/GameLayout.tsx — 삭제 (App.tsx로 통합)
- [ ] src/components/game/StatusRing.tsx — 삭제
- [ ] src/components/game/SpriteAnimation.tsx — 삭제
- [ ] src/components/game/AgentSprite.tsx — 삭제
- [ ] src/components/game/OfficeRoom.tsx — 삭제

## Layer 6: Test
- [ ] src/__tests__/gameStore.test.ts — 재작성
- [ ] src/__tests__/AgentAvatar.test.tsx — 신규
- [ ] src/__tests__/GameCanvas.test.tsx — 재작성
- [ ] e2e/game-ui.spec.ts — 재작성
