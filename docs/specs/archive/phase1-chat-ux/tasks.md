# phase1-chat-ux -- 태스크

## Layer 1: Foundation
- [x] src/utils/formatTime.ts — 상대 시간 포맷 유틸 (방금, N분 전, 오후 3:42, 어제, 날짜)

## Layer 2: Component
- [x] src/components/chat/TargetSelector.tsx — 삭제
- [x] src/components/chat/ChatInput.tsx — TargetSelector 제거, target/onTargetChange props 제거
- [x] src/components/chat/ChatHeader.tsx — 현재 대상 에이전트 이름 + 상태 뱃지 표시 (agentRegistryStore 연동)
- [x] src/components/chat/ChatMessage.tsx — timestamp 상대 시간 표시 추가 (formatTime 사용)
- [x] src/components/chat/ChatMessageList.tsx — isSending 시 타이핑 인디케이터 표시 (점 3개 bounce)

## Layer 3: Integration
- [x] src/components/sidebar/AgentListPanel.tsx — 클릭 시 chatStore.setTarget 호출 추가
- [x] src/components/chat/ChatPage.tsx — target/onTargetChange props 제거, 사이드바 연동 반영

## Layer 4: Test
- [x] src/__tests__/formatTime.test.ts — formatTime 유틸 유닛 테스트
- [x] src/__tests__/ChatInput.test.tsx — TargetSelector 제거 반영, 전송 테스트
- [x] src/__tests__/ChatMessage.test.tsx — timestamp 표시 테스트 추가
- [x] src/__tests__/ChatPage.test.tsx — target 연동 변경 반영
- [x] e2e/chat-ux.spec.ts — 사이드바 클릭 → 채팅 대상 전환, 로딩 표시, timestamp E2E
