---
status: verified
---

# phase1-chat-ux -- 기능 스펙

## 개요
채팅 UX를 개선하여 사용성을 높이는 슬라이스.
TargetSelector 드롭다운을 제거하고 사이드바로 채팅 대상 선택을 통일, 로딩 인디케이터 추가, 메시지 timestamp 표시.

## 의존 슬라이스
- phase1-core — 인증, WebSocket, DB
- phase1-chat — 채팅 UI, 스토어, 메시지 컴포넌트
- phase1-sidebar — 사이드바, 에이전트 레지스트리 스토어

## 기능 요구사항

### 1. TargetSelector 제거 + 사이드바-채팅 연동
- [ ] TargetSelector.tsx 삭제 (채팅 입력창 드롭다운 제거)
- [ ] ChatInput에서 메시지 입력만 남김 (target 관련 props 제거)
- [ ] 사이드바 에이전트 클릭 시 chatStore.target 변경 (채팅 대상 전환)
- [ ] ChatHeader에서 현재 대상 에이전트 이름/상태 표시
- [ ] 기본 대상은 supervisor(팀장) 유지
- [ ] 고용된 에이전트가 없으면 supervisor로 고정

### 2. 로딩 인디케이터
- [ ] 메시지 전송 후 응답 올 때까지 타이핑 애니메이션 표시
- [ ] 점 3개 bounce 애니메이션 (에이전트 메시지 스타일과 통일)
- [ ] chatStore.isSending 상태 활용

### 3. 메시지 timestamp 표시
- [ ] 각 메시지에 상대 시간 표시 (방금, N분 전, 오후 3:42 등)
- [ ] 오늘이면 시:분, 어제면 "어제", 그 이전이면 날짜 표시
- [ ] formatTime 유틸 함수 신규 작성

## API 인터페이스
변경 없음 (프론트엔드 전용 슬라이스)

## 상태 관리
- chatStore.target — 기존 유지, 사이드바 클릭으로 변경
- chatStore.isSending — 기존 유지, 로딩 인디케이터에 활용
- agentRegistryStore.selectedAgentId — chatStore.target과 동기화

## 비기능 요구사항
- 로딩 애니메이션은 CSS만 사용 (추가 라이브러리 없음)
- timestamp 포맷은 추가 라이브러리 없이 Intl API 활용
