# phase2-game-ui-v2 -- 태스크

## Layer 1: Foundation
- [x] src/types/game.ts -- 타입 재정의: AppMode 유지, RoomConfig 삭제, DeskConfig/AgentPosition/DESK_CONFIGS/BOSS_POSITION 추가, AGENT_SPRITE_EMOJI 삭제
- [x] src/components/game/sprites/spriteData.ts -- 에이전트별 12x12 픽셀 데이터 (boss, supervisor, installer, file_manager), SpriteFrame/SpriteSheet/SpriteData 타입, idle/walking/working 프레임 정의
- [x] src/styles/sprite-animations.css -- walking 2프레임 전환 keyframes, idle 미세 움직임 keyframes, working 타이핑 모션 keyframes, 모니터 깜빡임 keyframes

## Layer 2: Store
- [x] src/stores/gameStore.ts -- selectedAgentId 제거, agentPositions(Record<string, AgentPosition>) 추가, moveAgentTo/returnAgentToDesk/handleAgentStatus 액션 추가, DESK_CONFIGS 기반 초기 위치 설정

## Layer 3: Sprites
- [x] src/components/game/sprites/PixelSprite.tsx -- SpriteFrame을 받아 box-shadow CSS로 렌더링, scale prop(기본 3), useMemo로 shadow 문자열 캐싱
- [x] src/components/game/CharacterSprite.tsx -- PixelSprite + 이동(transform translate + CSS transition) + 상태별 프레임 전환 + 클릭 핸들러 + transitionend 이벤트로 isMoving 해제
- [x] src/components/game/BossSprite.tsx -- 사장 캐릭터, 사장실 고정 위치, idle 애니메이션만, 클릭 불가
- [x] src/components/game/Desk.tsx -- 책상+모니터 픽셀아트 오브젝트, working 상태 시 모니터 깜빡임 CSS 클래스 토글

## Layer 4: Map
- [x] src/components/game/OfficeMap.tsx -- 640x480 relative 컨테이너, 5개 영역(사장실+4책상) 배경 렌더링, 영역 구분선, 영역 라벨 텍스트
- [x] src/components/game/SpeechBubble.tsx -- position:absolute 말풍선, agentId prop으로 agentTaskStore에서 최신 task 읽기, 없으면 "대기중", 최대 글자 수 제한(30자 + 말줄임)
- [x] src/components/game/GameCanvas.tsx -- 재작성: OfficeMap + BossSprite + CharacterSprite(고용된 에이전트만) + SpeechBubble(hover 조건부) 조합, 에이전트 클릭 시 setSelectedAgent + setTarget + moveAgentTo 호출
- [x] src/components/game/StatusBar.tsx -- 재작성: 하단 고정 바, 고용된 에이전트 상태 아이콘 + 이름 + 상태 텍스트, working 에이전트 하이라이트

## Layer 5: Integration
- [x] src/components/game/GameSidebar.tsx -- 게임 모드 전용 사이드바(w-80), ChatHeader + ChatMessageList + ChatInput 재사용, 하단 "마켓" 버튼 + MarketPanel 모달 상태 관리
- [x] src/components/sidebar/Sidebar.tsx -- 게임 모드에서 Sidebar가 렌더되지 않도록 확인 (App.tsx 레벨에서 분기하므로 Sidebar 자체 수정은 최소화)
- [x] src/App.tsx -- 게임 모드 레이아웃 변경: GameLayout import 제거, GameCanvas + GameSidebar + StatusBar 조합으로 교체, gameStore.selectedAgentId 참조를 agentRegistryStore.selectedAgentId로 변경

## Layer 6: Backend
- [x] backend/app/api/chat.py -- _broadcast_agent_status에 delegated_to 파라미터 추가 (Optional[str]), agent_status WS 이벤트 payload에 delegated_to 필드 포함, _process_agent에서 위임 시 delegated_to 전달

## Layer 7: Cleanup
- [x] src/components/game/ChatPanel.tsx -- 삭제
- [x] src/components/game/OfficeRoom.tsx -- 삭제
- [x] src/components/game/AgentSprite.tsx -- 삭제
- [x] src/components/game/SpriteAnimation.tsx -- 삭제
- [x] src/components/game/StatusRing.tsx -- 삭제
- [x] src/components/game/GameLayout.tsx -- 삭제

## Layer 8: Test
- [x] src/components/game/sprites/__tests__/PixelSprite.test.tsx -- PixelSprite 렌더링: box-shadow 생성 확인, null 픽셀 제외 확인, scale 적용 확인
- [x] src/components/game/__tests__/CharacterSprite.test.tsx -- 위치 이동(translate 스타일), 상태별 프레임 전환, 클릭 이벤트 핸들링
- [x] src/components/game/__tests__/GameCanvas.test.tsx -- 고용된 에이전트만 렌더, 에이전트 클릭 시 store 업데이트, BossSprite 항상 렌더
- [x] src/components/game/__tests__/SpeechBubble.test.tsx -- task 데이터 표시, 데이터 없을 때 "대기중", 글자 수 제한
- [x] src/components/game/__tests__/GameSidebar.test.tsx -- 채팅 컴포넌트 렌더 확인, 마켓 버튼 클릭 시 모달 열림
- [x] src/stores/__tests__/gameStore.test.ts -- moveAgentTo 좌표 변경, returnAgentToDesk 복귀, handleAgentStatus delegated_to 처리
- [x] backend/tests/test_chat_delegated.py -- agent_status WS 이벤트에 delegated_to 필드 포함 확인, 위임 시나리오 통합 테스트
